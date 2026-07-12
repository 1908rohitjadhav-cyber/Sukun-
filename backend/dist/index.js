"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
// Load environment variables
dotenv_1.default.config();
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const songRoutes_1 = __importDefault(require("./routes/songRoutes"));
const playlistRoutes_1 = __importDefault(require("./routes/playlistRoutes"));
const favoriteRoutes_1 = __importDefault(require("./routes/favoriteRoutes"));
const historyRoutes_1 = __importDefault(require("./routes/historyRoutes"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Enable CORS for frontend connections (web, mobile emulation)
app.use((0, cors_1.default)());
// Parse requests
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Serve static upload directories (for cover art and audio direct access if needed)
const uploadsPath = path_1.default.join(process.cwd(), 'uploads');
if (!fs_1.default.existsSync(uploadsPath)) {
    fs_1.default.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express_1.default.static(uploadsPath));
// API routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/songs', songRoutes_1.default);
app.use('/api/playlists', playlistRoutes_1.default);
app.use('/api/favorites', favoriteRoutes_1.default);
app.use('/api/history', historyRoutes_1.default);
// Base route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the Purple Harmony Music Streaming API',
        version: '1.0.0',
        status: 'online'
    });
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error'
    });
});
// Start listening
app.listen(PORT, () => {
    console.log(`[Server] Purple Harmony server is running on http://localhost:${PORT}`);
    console.log(`[Server] Serving uploads from: ${uploadsPath}`);
});
