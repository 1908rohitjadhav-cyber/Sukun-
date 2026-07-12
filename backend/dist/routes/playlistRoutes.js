"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const playlistController_1 = require("../controllers/playlistController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Protect all playlist routes
router.use(auth_1.authenticateJWT);
router.post('/', playlistController_1.createPlaylist);
router.get('/', playlistController_1.getPlaylists);
router.get('/:id', playlistController_1.getPlaylistById);
router.put('/:id', playlistController_1.renamePlaylist);
router.delete('/:id', playlistController_1.deletePlaylist);
// Managing songs inside the playlist
router.post('/add-song', playlistController_1.addSongToPlaylist);
router.delete('/:playlistId/songs/:songId', playlistController_1.removeSongFromPlaylist);
exports.default = router;
