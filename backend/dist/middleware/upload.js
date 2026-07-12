"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const uploadDirectory = process.env.UPLOADS_DIR || './uploads';
// Ensure uploads directory exists
if (!fs_1.default.existsSync(uploadDirectory)) {
    fs_1.default.mkdirSync(uploadDirectory, { recursive: true });
}
// Create subdirectories for songs and covers
const songsDir = path_1.default.join(uploadDirectory, 'songs');
const coversDir = path_1.default.join(uploadDirectory, 'covers');
if (!fs_1.default.existsSync(songsDir)) {
    fs_1.default.mkdirSync(songsDir, { recursive: true });
}
if (!fs_1.default.existsSync(coversDir)) {
    fs_1.default.mkdirSync(coversDir, { recursive: true });
}
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === 'audio') {
            cb(null, songsDir);
        }
        else if (file.fieldname === 'coverImage') {
            cb(null, coversDir);
        }
        else {
            cb(null, uploadDirectory);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});
const fileFilter = (req, file, cb) => {
    if (file.fieldname === 'audio') {
        // Allow mp3, wav, aac, m4a, ogg
        if (file.mimetype.startsWith('audio/') ||
            /\.(mp3|wav|aac|m4a|ogg)$/i.test(file.originalname)) {
            cb(null, true);
        }
        else {
            cb(new Error('Only audio files are allowed for the audio field!'));
        }
    }
    else if (file.fieldname === 'coverImage') {
        // Allow images
        if (file.mimetype.startsWith('image/') ||
            /\.(jpg|jpeg|png|webp)$/i.test(file.originalname)) {
            cb(null, true);
        }
        else {
            cb(new Error('Only image files are allowed for the coverImage field!'));
        }
    }
    else {
        cb(null, true);
    }
};
exports.upload = (0, multer_1.default)({
    storage,
    fileFilter,
    limits: {
        fileSize: 15 * 1024 * 1024 // Limit files to 15MB
    }
});
