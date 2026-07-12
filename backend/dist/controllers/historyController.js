"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHistory = exports.addToHistory = void 0;
const db_1 = require("../services/db");
const addToHistory = async (req, res) => {
    try {
        const { songId } = req.body;
        const userId = req.user?.userId;
        if (!songId) {
            return res.status(400).json({ error: 'songId is required' });
        }
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        // Verify song exists
        const song = await db_1.prisma.song.findUnique({ where: { id: songId } });
        if (!song) {
            return res.status(404).json({ error: 'Song not found' });
        }
        // Create history entry
        const historyEntry = await db_1.prisma.history.create({
            data: {
                userId,
                songId,
            },
            include: {
                song: true,
            },
        });
        res.status(201).json(historyEntry.song);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error adding to history' });
    }
};
exports.addToHistory = addToHistory;
const getHistory = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        // Fetch top 50 recently played history items
        const history = await db_1.prisma.history.findMany({
            where: { userId },
            include: {
                song: true,
            },
            orderBy: { playedAt: 'desc' },
            take: 50,
        });
        // Deduplicate history entries to return unique songs in order of play
        const uniqueSongsMap = new Map();
        const uniqueSongs = [];
        for (const entry of history) {
            if (!uniqueSongsMap.has(entry.songId)) {
                uniqueSongsMap.set(entry.songId, true);
                uniqueSongs.push(entry.song);
            }
        }
        res.json(uniqueSongs.slice(0, 20)); // Limit to the 20 most recent unique songs
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching history' });
    }
};
exports.getHistory = getHistory;
