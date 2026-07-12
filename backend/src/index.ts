import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load environment variables
dotenv.config();

import authRoutes from './routes/authRoutes';
import songRoutes from './routes/songRoutes';
import playlistRoutes from './routes/playlistRoutes';
import favoriteRoutes from './routes/favoriteRoutes';
import historyRoutes from './routes/historyRoutes';
import audiodbRoutes from './routes/audiodbRoutes';
import gaanaRoutes from './routes/gaanaRoutes';
import jiosaavnRoutes from './routes/jiosaavnRoutes';
import youtubeRoutes from './routes/youtubeRoutes';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend connections (web, mobile emulation)
app.use(cors());

// Parse requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static upload directories (for cover art and audio direct access if needed)
const uploadsPath = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// Serve public directory for test pages
const publicPath = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicPath)) {
  fs.mkdirSync(publicPath, { recursive: true });
}
app.use('/public', express.static(publicPath));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/audiodb', audiodbRoutes);
app.use('/api/gaana', gaanaRoutes);
app.use('/api/jiosaavn', jiosaavnRoutes);
app.use('/api/youtube', youtubeRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Sukun Music Streaming API',
    version: '1.0.0',
    status: 'online',
    testPages: {
      streamTest: '/public/test-stream.html',
      playerTest: '/public/test-player.html'
    }
  });
});

// Shortcut to test page
app.get('/test-stream.html', (req, res) => {
  res.redirect('/public/test-stream.html');
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`[Server] Sukun server is running on http://localhost:${PORT}`);
  console.log(`[Server] Serving uploads from: ${uploadsPath}`);
});
