"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFavorites = exports.toggleFavorite = void 0;
const db_1 = require("../services/db");
const toggleFavorite = async (req, res) => {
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
        // Check if already favorited
        const existingFavorite = await db_1.prisma.favorite.findUnique({
            where: {
                userId_songId: { userId, songId },
            },
        });
        if (existingFavorite) {
            // Remove from favorites
            await db_1.prisma.favorite.delete({
                where: {
                    userId_songId: { userId, songId },
                },
            });
            return res.json({ favorited: false, message: 'Song removed from favorites' });
        }
        else {
            // Add to favorites
            await db_1.prisma.favorite.create({
                data: {
                    userId,
                    songId,
                },
            });
            return res.json({ favorited: true, message: 'Song added to favorites' });
        }
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error toggling favorite' });
    }
};
exports.toggleFavorite = toggleFavorite;
const getFavorites = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const favorites = await db_1.prisma.favorite.findMany({
            where: { userId },
            include: {
                song: true,
            },
            orderBy: {
                // Order by latest favorited
                song: {
                    createdAt: 'desc',
                },
            },
        });
        // Flatten and return the song objects
        const songs = favorites.map((fav) => fav.song);
        res.json(songs);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching favorites' });
    }
};
exports.getFavorites = getFavorites;
