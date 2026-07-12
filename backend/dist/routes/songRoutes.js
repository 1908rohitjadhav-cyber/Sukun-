"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const songController_1 = require("../controllers/songController");
const upload_1 = require("../middleware/upload");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Routes for fetching and streaming songs (accessible to all authenticated users)
router.get('/', auth_1.authenticateJWT, songController_1.getSongs);
router.get('/stream/:id', songController_1.streamSong); // streaming can be public so audio element has direct access
router.get('/:id', auth_1.authenticateJWT, songController_1.getSongById);
// Route for uploading songs (requires authentication)
router.post('/upload', auth_1.authenticateJWT, upload_1.upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 }
]), songController_1.uploadSong);
exports.default = router;
