import fetch from 'node-fetch';
import * as crypto from 'crypto';

const JIOSAAVN_BASE_URL = 'https://www.jiosaavn.com/api.php';

interface JioSaavnSong {
  id: string;
  title: string;
  album: string;
  album_url: string;
  duration: string;
  image_url: string;
  singers: string;
  url: string;
  year: string;
  language: string;
  perma_url: string;
}

interface JioSaavnSearchResult {
  results: JioSaavnSong[];
  total: number;
}

/**
 * Helper to build query string
 */
function buildUrl(params: Record<string, string>): string {
  const query = new URLSearchParams(params).toString();
  return `${JIOSAAVN_BASE_URL}?${query}`;
}

/**
 * Decrypt JioSaavn media URL
 * Based on https://github.com/sumitkolhe/jiosaavn-api
 */
function decryptUrl(encryptedUrl: string): string {
  if (!encryptedUrl) return '';
  
  try {
    // JioSaavn uses DES-ECB encryption
    const key = '38346591';
    
    // Create 24-byte key for DES3 (triple DES)
    const keyBuffer = Buffer.concat([
      Buffer.from(key, 'utf-8'),
      Buffer.from(key, 'utf-8'),
      Buffer.from(key, 'utf-8'),
    ]).slice(0, 24);
    
    const decipher = crypto.createDecipheriv('des-ede3', keyBuffer, Buffer.alloc(0));
    decipher.setAutoPadding(false);
    
    let decrypted = decipher.update(encryptedUrl, 'base64', 'utf-8');
    decrypted += decipher.final('utf-8');
    
    // Remove ALL padding characters (null bytes, control characters)
    decrypted = decrypted.replace(/[\x00-\x1F]+$/g, '').trim();
    
    // Replace quality markers to get best quality
    const url = decrypted
      .replace(/_96\.mp4/g, '_320.mp3')
      .replace(/96\.mp4/g, '320.mp3')
      .replace(/_160\.mp3/g, '_320.mp3')
      .replace(/_96\.mp3/g, '_320.mp3');
    
    return url;
  } catch (error) {
    console.error('[JioSaavn] Decrypt error:', error);
    return '';
  }
}

/**
 * Search for songs on JioSaavn
 */
export async function searchSongs(query: string, limit = 20): Promise<JioSaavnSearchResult> {
  try {
    const url = buildUrl({
      __call: 'search.getResults',
      _format: 'json',
      _marker: '0',
      api_version: '4',
      ctx: 'web6dot0',
      q: query,
      n: String(limit),
      p: '1',
    });

    const response = await fetch(url);
    const data: any = await response.json();

    const songs = data?.results || [];
    
    return {
      results: songs.slice(0, limit).map(formatSong),
      total: data?.total || songs.length,
    };
  } catch (error: any) {
    console.error('[JioSaavn] Search error:', error.message);
    throw new Error('Failed to search JioSaavn');
  }
}

/**
 * Get song details by ID
 */
export async function getSongById(songId: string): Promise<JioSaavnSong> {
  try {
    const url = buildUrl({
      __call: 'song.getDetails',
      cc: 'in',
      _marker: '0',
      _format: 'json',
      pids: songId,
    });

    const response = await fetch(url);
    const data: any = await response.json();

    const songData = data?.[songId];
    if (!songData) {
      throw new Error('Song not found');
    }

    return formatSong(songData);
  } catch (error: any) {
    console.error('[JioSaavn] Get song error:', error.message);
    throw new Error('Failed to get song details');
  }
}

/**
 * Get trending/popular songs
 */
export async function getTrendingSongs(limit = 20): Promise<JioSaavnSearchResult> {
  try {
    const url = buildUrl({
      __call: 'content.getTopSearches',
      _format: 'json',
      _marker: '0',
      ctx: 'web6dot0',
    });

    const response = await fetch(url);
    const data: any = await response.json();

    // Top searches might not return songs directly, so search for "trending"
    return searchSongs('trending bollywood', limit);
  } catch (error: any) {
    console.error('[JioSaavn] Trending error:', error.message);
    return searchSongs('bollywood hits', limit);
  }
}

/**
 * Format song data to consistent structure
 */
function formatSong(song: any): JioSaavnSong {
  let mediaUrl = '';
  
  // Try to decrypt the encrypted media URL
  if (song.encrypted_media_url) {
    mediaUrl = decryptUrl(song.encrypted_media_url);
  } else if (song.media_url) {
    mediaUrl = decryptUrl(song.media_url);
  } else if (song.more_info?.encrypted_media_url) {
    mediaUrl = decryptUrl(song.more_info.encrypted_media_url);
  }
  
  // Fallback: try media_preview_url
  if (!mediaUrl && song.media_preview_url) {
    mediaUrl = song.media_preview_url;
  }
  
  return {
    id: song.id || song.songid || song.perma_url?.split('/').pop() || '',
    title: song.title || song.song || '',
    album: song.album || song.more_info?.album || 'Unknown Album',
    album_url: song.album_url || '',
    duration: String(song.duration || song.more_info?.duration || '180'),
    image_url: (song.image || song.image_url || '')
      .replace('150x150', '500x500')
      .replace('50x50', '500x500'),
    singers: song.singers || song.primary_artists || song.more_info?.artistMap?.primary_artists?.map((a: any) => a.name).join(', ') || song.more_info?.singers || '',
    url: mediaUrl,
    year: song.year || song.more_info?.release_date?.split('-')[0] || '',
    language: song.language || 'hindi',
    perma_url: song.perma_url || '',
  };
}

/**
 * Get album details
 */
export async function getAlbum(albumId: string) {
  try {
    const url = buildUrl({
      __call: 'content.getAlbumDetails',
      _format: 'json',
      cc: 'in',
      _marker: '0',
      albumid: albumId,
    });

    const response = await fetch(url);
    const data = await response.json();

    return data;
  } catch (error: any) {
    console.error('[JioSaavn] Get album error:', error.message);
    throw new Error('Failed to get album details');
  }
}

/**
 * Get playlist details
 */
export async function getPlaylist(playlistId: string) {
  try {
    const url = buildUrl({
      __call: 'playlist.getDetails',
      _format: 'json',
      cc: 'in',
      _marker: '0',
      listid: playlistId,
    });

    const response = await fetch(url);
    const data = await response.json();

    return data;
  } catch (error: any) {
    console.error('[JioSaavn] Get playlist error:', error.message);
    throw new Error('Failed to get playlist details');
  }
}
