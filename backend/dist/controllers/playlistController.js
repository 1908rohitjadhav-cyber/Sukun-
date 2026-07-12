"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeSongFromPlaylist = exports.addSongToPlaylist = exports.deletePlaylist = exports.renamePlaylist = exports.getPlaylistById = exports.getPlaylists = exports.createPlaylist = void 0;
const db_1 = require("../services/db");
const createPlaylist = async (req, res) => {
    try {
        const { name } = req.body;
        const userId = req.user?.userId;
        if (!name) {
            return res.status(400).json({ error: 'Playlist name is required' });
        }
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const playlist = await db_1.prisma.playlist.create({
            data: {
                name,
                userId,
            },
        });
        res.status(201).json(playlist);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error creating playlist' });
    }
};
exports.createPlaylist = createPlaylist;
const getPlaylists = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const playlists = await db_1.prisma.playlist.findMany({
            where: { userId },
            include: {
                songs: {
                    include: {
                        song: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        // Format output to flatten playlist songs
        const formattedPlaylists = playlists.map((p) => ({
            id: p.id,
            name: p.name,
            userId: p.userId,
            createdAt: p.createdAt,
            songs: p.songs.map((ps) => ps.song),
        }));
        res.json(formattedPlaylists);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching playlists' });
    }
};
exports.getPlaylists = getPlaylists;
const getPlaylistById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const playlist = await db_1.prisma.playlist.findFirst({
            where: { id, userId },
            include: {
                songs: {
                    include: {
                        song: true,
                    },
                },
            },
        });
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }
        const formattedPlaylist = {
            id: playlist.id,
            name: playlist.name,
            userId: playlist.userId,
            createdAt: playlist.createdAt,
            songs: playlist.songs.map((ps) => ps.song),
        };
        res.json(formattedPlaylist);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching playlist' });
    }
};
exports.getPlaylistById = getPlaylistById;
const renamePlaylist = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;
        const userId = req.user?.userId;
        if (!name) {
            return res.status(400).json({ error: 'Playlist name is required' });
        }
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const playlist = await db_1.prisma.playlist.findFirst({
            where: { id, userId },
        });
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }
        const updatedPlaylist = await db_1.prisma.playlist.update({
            where: { id },
            data: { name },
        });
        res.json(updatedPlaylist);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error renaming playlist' });
    }
};
exports.renamePlaylist = renamePlaylist;
const deletePlaylist = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const playlist = await db_1.prisma.playlist.findFirst({
            where: { id, userId },
        });
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found or access denied' });
        }
        await db_1.prisma.playlist.delete({
            where: { id },
        });
        res.json({ message: 'Playlist deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error deleting playlist' });
    }
};
exports.deletePlaylist = deletePlaylist;
const addSongToPlaylist = async (req, res) => {
    try {
        const { playlistId, songId } = req.body;
        const userId = req.user?.userId;
        if (!playlistId || !songId) {
            return res.status(400).json({ error: 'playlistId and songId are required' });
        }
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        // Verify playlist belongs to user
        const playlist = await db_1.prisma.playlist.findFirst({
            where: { id: playlistId, userId },
        });
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }
        // Verify song exists
        const song = await db_1.prisma.song.findUnique({
            where: { id: songId },
        });
        if (!song) {
            return res.status(404).json({ error: 'Song not found' });
        }
        // Check if song already in playlist
        const existingLink = await db_1.prisma.playlistSong.findUnique({
            where: {
                playlistId_songId: { playlistId, songId },
            },
        });
        if (existingLink) {
            return res.status(400).json({ error: 'Song is already in this playlist' });
        }
        const playlistSong = await db_1.prisma.playlistSong.create({
            data: {
                playlistId,
                songId,
            },
            include: {
                song: true,
            },
        });
        res.status(201).json(playlistSong.song);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error adding song to playlist' });
    }
};
exports.addSongToPlaylist = addSongToPlaylist;
const removeSongFromPlaylist = async (req, res) => {
    try {
        const { playlistId, songId } = req.params;
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        // Verify playlist belongs to user
        const playlist = await db_1.prisma.playlist.findFirst({
            where: { id: playlistId, userId },
        });
        if (!playlist) {
            return res.status(404).json({ error: 'Playlist not found' });
        }
        // Check if link exists
        const existingLink = await db_1.prisma.playlistSong.findUnique({
            where: {
                playlistId_songId: { playlistId, songId },
            },
        });
        if (!existingLink) {
            return res.status(404).json({ error: 'Song is not in this playlist' });
        }
        await db_1.prisma.playlistSong.delete({
            where: {
                playlistId_songId: { playlistId, songId },
            },
        });
        res.json({ message: 'Song removed from playlist successfully' });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error removing song from playlist' });
    }
};
exports.removeSongFromPlaylist = removeSongFromPlaylist;
