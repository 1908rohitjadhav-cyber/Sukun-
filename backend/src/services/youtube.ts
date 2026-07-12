import { google } from 'googleapis';
import ytdl from 'ytdl-core';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || '';

const youtube = google.youtube({
  version: 'v3',
  auth: YOUTUBE_API_KEY,
});

interface YouTubeSong {
  id: string;
  videoId: string;
  title: string;
  artist: string;
  duration: number;
  thumbnail: string;
  audioUrl?: string;
}

interface YouTubeSearchResult {
  results: YouTubeSong[];
  total: number;
}

/**
 * Search for songs on YouTube
 */
export async function searchSongs(query: string, limit = 20): Promise<YouTubeSearchResult> {
  try {
    console.log('[YouTube] Searching for:', query);
    
    const response = await youtube.search.list({
      part: ['snippet'],
      q: query + ' audio',
      type: ['video'],
      videoCategoryId: '10', // Music category
      maxResults: limit,
      safeSearch: 'none',
    });

    const items = response.data.items || [];
    
    // Get video details for duration
    const videoIds = items.map(item => item.id?.videoId).filter(Boolean) as string[];
    
    const detailsResponse = await youtube.videos.list({
      part: ['contentDetails', 'snippet'],
      id: videoIds,
    });

    const videos = detailsResponse.data.items || [];
    
    const songs: YouTubeSong[] = videos.map(video => {
      const snippet = video.snippet;
      const duration = parseDuration(video.contentDetails?.duration || 'PT0S');
      
      // Extract artist from title (usually "Artist - Song" format)
      const title = snippet?.title || 'Unknown';
      const [artist, songTitle] = extractArtistAndTitle(title);
      
      return {
        id: video.id || '',
        videoId: video.id || '',
        title: songTitle,
        artist: artist,
        duration: duration,
        thumbnail: snippet?.thumbnails?.high?.url || snippet?.thumbnails?.default?.url || '',
      };
    });

    console.log('[YouTube] Found', songs.length, 'songs');
    
    return {
      results: songs,
      total: songs.length,
    };
  } catch (error: any) {
    console.error('[YouTube] Search error:', error.message);
    throw new Error('Failed to search YouTube: ' + error.message);
  }
}

/**
 * Get audio stream URL for a YouTube video
 * Returns direct URL that can be played by client
 */
export async function getAudioUrl(videoId: string): Promise<{ url: string; duration: number; title: string; format: string }> {
  try {
    console.log('[YouTube] Getting audio URL for:', videoId);
    
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
    
    // Get video info with options to help bypass restrictions
    const info = await ytdl.getInfo(videoUrl, {
      requestOptions: {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      }
    });
    
    // Get all formats
    const formats = info.formats;
    
    console.log('[YouTube] Total formats available:', formats.length);
    
    // Filter for audio-only formats
    const audioFormats = formats.filter(f => 
      f.hasAudio && !f.hasVideo && f.url
    );
    
    console.log('[YouTube] Audio-only formats:', audioFormats.length);
    
    // If no audio-only, try formats with audio
    let bestFormat;
    
    if (audioFormats.length > 0) {
      // Sort by audio quality (bitrate)
      bestFormat = audioFormats.sort((a, b) => {
        const aBitrate = parseInt(a.audioBitrate as any) || 0;
        const bBitrate = parseInt(b.audioBitrate as any) || 0;
        return bBitrate - aBitrate;
      })[0];
    } else {
      // Fallback to any format with audio and URL
      const formatsWithAudio = formats.filter(f => f.hasAudio && f.url);
      console.log('[YouTube] Formats with audio:', formatsWithAudio.length);
      
      if (formatsWithAudio.length === 0) {
        throw new Error('No audio formats with valid URLs found');
      }
      
      bestFormat = formatsWithAudio[0];
    }
    
    if (!bestFormat || !bestFormat.url) {
      throw new Error('Could not find a playable audio format');
    }
    
    const duration = parseInt(info.videoDetails.lengthSeconds || '0');
    const title = info.videoDetails.title;
    const mimeType = bestFormat.mimeType || 'audio/mp4';
    
    console.log('[YouTube] Selected format:');
    console.log('[YouTube]   Quality:', bestFormat.quality);
    console.log('[YouTube]   Audio bitrate:', bestFormat.audioBitrate);
    console.log('[YouTube]   MIME type:', mimeType);
    console.log('[YouTube]   Has URL:', !!bestFormat.url);
    
    return {
      url: bestFormat.url,
      duration: duration,
      title: title,
      format: mimeType
    };
  } catch (error: any) {
    console.error('[YouTube] Get audio URL error:', error.message);
    throw new Error('Failed to get audio URL: ' + error.message);
  }
}

/**
 * Parse ISO 8601 duration to seconds
 * Example: PT4M13S = 253 seconds
 */
function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  
  const hours = parseInt(match[1] || '0');
  const minutes = parseInt(match[2] || '0');
  const seconds = parseInt(match[3] || '0');
  
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Extract artist and title from YouTube video title
 * Handles formats like:
 * - "Artist - Song Title"
 * - "Artist: Song Title"
 * - "Song Title (Official Audio)"
 * - "Song Title"
 */
function extractArtistAndTitle(fullTitle: string): [string, string] {
  // Remove common suffixes
  let title = fullTitle
    .replace(/\s*\(Official.*?\)/gi, '')
    .replace(/\s*\[Official.*?\]/gi, '')
    .replace(/\s*\(Audio\)/gi, '')
    .replace(/\s*\[Audio\]/gi, '')
    .replace(/\s*\(Lyrics?\)/gi, '')
    .replace(/\s*\[Lyrics?\]/gi, '')
    .trim();
  
  // Try to split by common delimiters
  if (title.includes(' - ')) {
    const parts = title.split(' - ');
    return [parts[0].trim(), parts.slice(1).join(' - ').trim()];
  }
  
  if (title.includes(': ')) {
    const parts = title.split(': ');
    return [parts[0].trim(), parts.slice(1).join(': ').trim()];
  }
  
  if (title.includes('|')) {
    const parts = title.split('|');
    return [parts[0].trim(), parts.slice(1).join('|').trim()];
  }
  
  // No clear artist, return title as both
  return ['Unknown Artist', title];
}

/**
 * Get trending music videos
 */
export async function getTrendingSongs(limit = 20): Promise<YouTubeSearchResult> {
  try {
    const response = await youtube.videos.list({
      part: ['snippet', 'contentDetails'],
      chart: 'mostPopular',
      videoCategoryId: '10', // Music category
      maxResults: limit,
      regionCode: 'US',
    });

    const videos = response.data.items || [];
    
    const songs: YouTubeSong[] = videos.map(video => {
      const snippet = video.snippet;
      const duration = parseDuration(video.contentDetails?.duration || 'PT0S');
      const title = snippet?.title || 'Unknown';
      const [artist, songTitle] = extractArtistAndTitle(title);
      
      return {
        id: video.id || '',
        videoId: video.id || '',
        title: songTitle,
        artist: artist,
        duration: duration,
        thumbnail: snippet?.thumbnails?.high?.url || snippet?.thumbnails?.default?.url || '',
      };
    });

    return {
      results: songs,
      total: songs.length,
    };
  } catch (error: any) {
    console.error('[YouTube] Trending error:', error.message);
    throw new Error('Failed to get trending songs');
  }
}
