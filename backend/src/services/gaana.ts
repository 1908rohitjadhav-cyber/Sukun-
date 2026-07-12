import fetch from 'node-fetch';

const GAANA_BASE_URL = 'https://cyberboysumanjay.herokuapp.com/gaana';
// Note: The API might work without a key or you can add your own
const API_KEY = ''; // Add your API key if needed

export interface GaanaSong {
  song_id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  duration: number;
  stream_url: string;
}

export interface GaanaTrack {
  track_id: string;
  title: string;
  artist: string[];
  artwork: string;
  url: string;
}

export const getPopularTracks = async (): Promise<any> => {
  try {
    const url = API_KEY 
      ? `${GAANA_BASE_URL}/populartracks?key=${API_KEY}`
      : `${GAANA_BASE_URL}/populartracks`;
    
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Gaana API error (popular tracks):', error);
    return null;
  }
};

export const searchSongs = async (songName: string): Promise<any> => {
  try {
    const encodedName = encodeURIComponent(songName);
    const url = API_KEY
      ? `${GAANA_BASE_URL}/search?key=${API_KEY}&songname=${encodedName}`
      : `${GAANA_BASE_URL}/search?songname=${encodedName}`;
    
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Gaana API error (search):', error);
    return null;
  }
};

export const getAlbumInfo = async (albumId: string): Promise<any> => {
  try {
    const url = API_KEY
      ? `${GAANA_BASE_URL}/albuminfo?key=${API_KEY}&albumid=${albumId}`
      : `${GAANA_BASE_URL}/albuminfo?albumid=${albumId}`;
    
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Gaana API error (album info):', error);
    return null;
  }
};

export const getSongDetails = async (songUrl: string): Promise<any> => {
  try {
    const encodedUrl = encodeURIComponent(songUrl);
    const url = API_KEY
      ? `${GAANA_BASE_URL}/song?key=${API_KEY}&url=${encodedUrl}`
      : `${GAANA_BASE_URL}/song?url=${encodedUrl}`;
    
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Gaana API error (song details):', error);
    return null;
  }
};
