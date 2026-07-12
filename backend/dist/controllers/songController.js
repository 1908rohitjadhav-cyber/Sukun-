"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadSong = exports.streamSong = exports.getSongById = exports.getSongs = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const db_1 = require("../services/db");
const getSongs = async (req, res) => {
    try {
        const { search, genre, artist } = req.query;
        const whereClause = {};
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
        const songs = await db_1.prisma.song.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
        });
        res.json(songs);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching songs' });
    }
};
exports.getSongs = getSongs;
const getSongById = async (req, res) => {
    try {
        const { id } = req.params;
        const song = await db_1.prisma.song.findUnique({ where: { id } });
        if (!song) {
            return res.status(404).json({ error: 'Song not found' });
        }
        res.json(song);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching song' });
    }
};
exports.getSongById = getSongById;
const streamSong = async (req, res) => {
    const { id } = req.params;
    try {
        const song = await db_1.prisma.song.findUnique({ where: { id } });
        if (!song) {
            return res.status(404).json({ error: 'Song not found' });
        }
        let filePath = song.url;
        // Resolve relative paths (e.g. uploads/songs/file.mp3)
        if (!path_1.default.isAbsolute(filePath)) {
            filePath = path_1.default.resolve(process.cwd(), filePath);
        }
        if (!fs_1.default.existsSync(filePath)) {
            return res.status(404).json({ error: 'Audio file not found on server disk' });
        }
        const stat = fs_1.default.statSync(filePath);
        const fileSize = stat.size;
        const range = req.headers.range;
        // Detect file type for correct Content-Type header
        const ext = path_1.default.extname(filePath).toLowerCase();
        let contentType = 'audio/mpeg'; // default to mp3
        if (ext === '.wav')
            contentType = 'audio/wav';
        else if (ext === '.aac')
            contentType = 'audio/aac';
        else if (ext === '.m4a')
            contentType = 'audio/mp4';
        else if (ext === '.ogg')
            contentType = 'audio/ogg';
        if (range) {
            const parts = range.replace(/bytes=/, '').split('-');
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            if (start >= fileSize) {
                return res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
            }
            const chunkSize = (end - start) + 1;
            const fileStream = fs_1.default.createReadStream(filePath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunkSize,
                'Content-Type': contentType,
            };
            res.writeHead(206, head);
            fileStream.pipe(res);
        }
        else {
            const head = {
                'Content-Length': fileSize,
                'Content-Type': contentType,
                'Accept-Ranges': 'bytes',
            };
            res.writeHead(200, head);
            fs_1.default.createReadStream(filePath).pipe(res);
        }
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error streaming song' });
    }
};
exports.streamSong = streamSong;
const uploadSong = async (req, res) => {
    try {
        const { title, artist, album, genre, duration } = req.body;
        const files = req.files;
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
        const song = await db_1.prisma.song.create({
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
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error uploading song' });
    }
};
exports.uploadSong = uploadSong;
