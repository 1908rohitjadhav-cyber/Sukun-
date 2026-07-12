import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDirectory = process.env.UPLOADS_DIR || './uploads';

// Ensure uploads directory exists
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Create subdirectories for songs and covers
const songsDir = path.join(uploadDirectory, 'songs');
const coversDir = path.join(uploadDirectory, 'covers');

if (!fs.existsSync(songsDir)) {
  fs.mkdirSync(songsDir, { recursive: true });
}
if (!fs.existsSync(coversDir)) {
  fs.mkdirSync(coversDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'audio') {
      cb(null, songsDir);
    } else if (file.fieldname === 'coverImage') {
      cb(null, coversDir);
    } else {
      cb(null, uploadDirectory);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.fieldname === 'audio') {
    // Allow mp3, wav, aac, m4a, ogg
    if (
      file.mimetype.startsWith('audio/') ||
      /\.(mp3|wav|aac|m4a|ogg)$/i.test(file.originalname)
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed for the audio field!'));
    }
  } else if (file.fieldname === 'coverImage') {
    // Allow images
    if (
      file.mimetype.startsWith('image/') ||
      /\.(jpg|jpeg|png|webp)$/i.test(file.originalname)
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for the coverImage field!'));
    }
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024 // Limit files to 15MB
  }
});
