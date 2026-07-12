const AUDIODB_API_KEY = '2'; // Free tier API key
const AUDIODB_BASE_URL = 'https://www.theaudiodb.com/api/v1/json';

export interface AudioDBTrack {
  idTrack: string;
  strTrack: string;
  strAlbum: string;
  strArtist: string;
  intDuration: string;
  strTrackThumb: string;
  strGenre: string;
}

export interface AudioDBArtist {
  idArtist: string;
  strArtist: string;
  strArtistThumb: string;
  strArtistLogo: string;
  strGenre: string;
  strBiography: string;
}

export const searchArtist = async (artistName: string): Promise<AudioDBArtist | null> => {
  try {
    const response = await fetch(
      `${AUDIODB_BASE_URL}/${AUDIODB_API_KEY}/search.php?s=${encodeURIComponent(artistName)}`
    );
    const data = await response.json();
    
    if (data.artists && data.artists.length > 0) {
      return data.artists[0];
    }
    return null;
  } catch (error) {
    console.error('AudioDB API error:', error);
    return null;
  }
};

export const searchTrack = async (artistName: string, trackName: string): Promise<AudioDBTrack | null> => {
  try {
    const response = await fetch(
      `${AUDIODB_BASE_URL}/${AUDIODB_API_KEY}/searchtrack.php?s=${encodeURIComponent(artistName)}&t=${encodeURIComponent(trackName)}`
    );
    const data = await response.json();
    
    if (data.track && data.track.length > 0) {
      return data.track[0];
    }
    return null;
  } catch (error) {
    console.error('AudioDB API error:', error);
    return null;
  }
};

export const getAlbumDetails = async (albumName: string): Promise<any> => {
  try {
    const response = await fetch(
      `${AUDIODB_BASE_URL}/${AUDIODB_API_KEY}/searchalbum.php?a=${encodeURIComponent(albumName)}`
    );
    const data = await response.json();
    
    if (data.album && data.album.length > 0) {
      return data.album[0];
    }
    return null;
  } catch (error) {
    console.error('AudioDB API error:', error);
    return null;
  }
};
