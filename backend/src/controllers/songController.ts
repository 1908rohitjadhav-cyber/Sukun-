import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { prisma } from '../services/db';

export const getSongs = async (req: Request, res: Response) => {
  try {
    const { search, genre, artist } = req.query;

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { artist: { contains: String(search), mode: 'insensitive' } },
        { album: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    if (genre) {
      whereClause.genre = { equals: String(genre), mode: 'insensitive' };
    }

    if (artist) {
      whereClause.artist = { contains: String(artist), mode: 'insensitive' };
    }

    const songs = await prisma.song.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    res.json(songs);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching songs' });
  }
};

export const getSongById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const song = await prisma.song.findUnique({ where: { id } });

    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    res.json(song);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching song' });
  }
};

export const streamSong = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const song = await prisma.song.findUnique({ where: { id } });

    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    let filePath = song.url;
    // Resolve relative paths (e.g. uploads/songs/file.mp3)
    if (!path.isAbsolute(filePath)) {
      filePath = path.resolve(process.cwd(), filePath);
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Audio file not found on server disk' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // Detect file type for correct Content-Type header
    const ext = path.extname(filePath).toLowerCase();
    let contentType = 'audio/mpeg'; // default to mp3
    if (ext === '.wav') contentType = 'audio/wav';
    else if (ext === '.aac') contentType = 'audio/aac';
    else if (ext === '.m4a') contentType = 'audio/mp4';
    else if (ext === '.ogg') contentType = 'audio/ogg';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize) {
        return res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
      }

      const chunkSize = (end - start) + 1;
      const fileStream = fs.createReadStream(filePath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
      };

      res.writeHead(206, head);
      fileStream.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
      };

      res.writeHead(200, head);
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error streaming song' });
  }
};

export const uploadSong = async (req: Request, res: Response) => {
  try {
    const { title, artist, album, genre, duration } = req.body;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    if (!title || !artist) {
      return res.status(400).json({ error: 'Title and artist are required' });
    }

    if (!files || !files['audio'] || files['audio'].length === 0) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    const audioFile = files['audio'][0];
    const coverImageFile = files['coverImage'] ? files['coverImage'][0] : null;

    // Build static URL paths relative to the uploads folder
    const audioUrl = `uploads/songs/${audioFile.filename}`;
    const coverImageUrl = coverImageFile 
      ? `uploads/covers/${coverImageFile.filename}`
      : 'uploads/covers/default.png'; // default fallback artwork

    const parsedDuration = duration ? parseInt(duration, 10) : 180; // default 3 minutes

    const song = await prisma.song.create({
      data: {
        title,
        artist,
        album: album || 'Unknown Album',
        genre: genre || 'Unknown Genre',
        duration: parsedDuration,
        url: audioUrl,
        coverImage: coverImageUrl,
      },
    });

    res.status(201).json(song);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error uploading song' });
  }
};
