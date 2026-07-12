"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const prisma = new client_1.PrismaClient();
// A tiny silent MP3 base64 string (approx 2 seconds of silence)
const SILENT_MP3_BASE64 = 'SUQzBAAAAAAAI1RTU0UAAAAPAAADTGFtZTMuOTguNlVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVV//uQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEluZm' +
    '8AAAAPAAAAEgAAACwAOFdVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVV//uQZAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVV//uQZCwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVV//uQZDoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVV';
// A tiny 1x1 transparent PNG base64 string
const MINI_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk' +
    'YAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
async function main() {
    console.log('[Seed] Starting database seeding...');
    // 1. Ensure directories exist
    const uploadsDir = path_1.default.join(process.cwd(), 'uploads');
    const songsDir = path_1.default.join(uploadsDir, 'songs');
    const coversDir = path_1.default.join(uploadsDir, 'covers');
    fs_1.default.mkdirSync(songsDir, { recursive: true });
    fs_1.default.mkdirSync(coversDir, { recursive: true });
    // Helper to write file from base64
    const writeBase64File = (filePath, base64Content) => {
        if (!fs_1.default.existsSync(filePath)) {
            fs_1.default.writeFileSync(filePath, Buffer.from(base64Content, 'base64'));
        }
    };
    // Write default artwork
    const defaultArtPath = path_1.default.join(coversDir, 'default.png');
    writeBase64File(defaultArtPath, MINI_PNG_BASE64);
    // 2. Clean Database
    await prisma.favorite.deleteMany({});
    await prisma.history.deleteMany({});
    await prisma.playlistSong.deleteMany({});
    await prisma.playlist.deleteMany({});
    await prisma.song.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('[Seed] Cleaned database.');
    // 3. Create Demo User
    const demoPasswordHash = await bcrypt_1.default.hash('password123', 10);
    const demoUser = await prisma.user.create({
        data: {
            name: 'Demo User',
            email: 'demo@example.com',
            password: demoPasswordHash,
        },
    });
    console.log(`[Seed] Created demo user: ${demoUser.email} (password: password123)`);
    // 4. Seed Songs
    const songsData = [
        {
            title: 'Odyssey',
            artist: 'Roary',
            album: 'Odyssey Album',
            genre: 'Ambient',
            duration: 176, // 2:56
            audioFilename: 'odyssey.mp3',
            coverFilename: 'odyssey.png',
        },
        {
            title: 'Beautiful Now',
            artist: 'Zedd & Marshmello',
            album: 'Beautiful Now Album',
            genre: 'Dance',
            duration: 203, // 3:23
            audioFilename: 'beautiful_now.mp3',
            coverFilename: 'beautiful_now.png',
        },
        {
            title: 'Towards Home',
            artist: 'Shawn Williams',
            album: 'Towards Home Album',
            genre: 'Acoustic',
            duration: 232, // 3:52
            audioFilename: 'towards_home.mp3',
            coverFilename: 'towards_home.png',
        },
        {
            title: 'Loyal',
            artist: 'Chris Brown',
            album: 'Loyal Album',
            genre: 'R&B',
            duration: 222, // 3:42
            audioFilename: 'loyal.mp3',
            coverFilename: 'loyal.png',
        },
        {
            title: 'Icon',
            artist: 'Roary',
            album: 'Icon Album',
            genre: 'Ambient',
            duration: 174, // 2:54
            audioFilename: 'icon.mp3',
            coverFilename: 'icon.png',
        },
        {
            title: 'The First Day',
            artist: 'Lights & Motion',
            album: 'The First Day Album',
            genre: 'Post-Rock',
            duration: 163, // 2:43
            audioFilename: 'the_first_day.mp3',
            coverFilename: 'the_first_day.png',
        },
        {
            title: 'Starfall',
            artist: 'Roary',
            album: 'Starfall Album',
            genre: 'Ambient',
            duration: 208, // 3:28
            audioFilename: 'starfall.mp3',
            coverFilename: 'starfall.png',
        },
    ];
    const dbSongs = [];
    for (const item of songsData) {
        const audioPath = path_1.default.join(songsDir, item.audioFilename);
        const coverPath = path_1.default.join(coversDir, item.coverFilename);
        // Create file placeholders
        writeBase64File(audioPath, SILENT_MP3_BASE64);
        writeBase64File(coverPath, MINI_PNG_BASE64);
        const song = await prisma.song.create({
            data: {
                title: item.title,
                artist: item.artist,
                album: item.album,
                genre: item.genre,
                duration: item.duration,
                url: `uploads/songs/${item.audioFilename}`,
                coverImage: `uploads/covers/${item.coverFilename}`,
            },
        });
        dbSongs.push(song);
    }
    console.log(`[Seed] Created ${dbSongs.length} songs.`);
    // 5. Create default Playlist
    const playlist = await prisma.playlist.create({
        data: {
            name: 'Chill Vibes',
            userId: demoUser.id,
        },
    });
    // Add first 3 songs to playlist
    for (let i = 0; i < 3; i++) {
        await prisma.playlistSong.create({
            data: {
                playlistId: playlist.id,
                songId: dbSongs[i].id,
            },
        });
    }
    console.log(`[Seed] Created playlist 'Chill Vibes' and added 3 songs.`);
    // 6. Seed Favorites
    await prisma.favorite.create({
        data: {
            userId: demoUser.id,
            songId: dbSongs[0].id, // Odyssey
        },
    });
    await prisma.favorite.create({
        data: {
            userId: demoUser.id,
            songId: dbSongs[1].id, // Beautiful Now
        },
    });
    console.log('[Seed] Seeded favorites.');
    // 7. Seed History
    await prisma.history.create({
        data: {
            userId: demoUser.id,
            songId: dbSongs[2].id, // Towards Home
        },
    });
    console.log('[Seed] Seeded play history.');
    console.log('[Seed] Seeding completed successfully!');
}
main()
    .catch((e) => {
    console.error('[Seed] Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
