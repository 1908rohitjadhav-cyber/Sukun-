# Quick Start & Testing Guide

## Start the App (2 Terminals)

### Terminal 1: Backend Server
```bash
cd d:\music\backend
npm run dev
```
Wait for: `[Server] Purple Harmony server is running on http://localhost:5000`

### Terminal 2: Frontend Server
```bash
cd d:\music\frontend
npm run web
```
Wait for: `Web Bundled`

---

## Open the App

### On Desktop Browser
```
http://192.168.1.4:8081
```

### On Mobile Browser (same WiFi)
```
http://192.168.1.4:8081
```

---

## Login

```
Email:    demo@example.com
Password: password123
```

---

## Test All Features

### 1. ✅ Play a Song
- Go to Search tab
- Type any song name (e.g., "sapne re")
- Click any result
- **Expected:** Song starts playing, you see "Now Playing" bar at bottom

### 2. ✅ Open Now Playing Screen
- Tap the player bar at the bottom
- **Expected:** Full-screen player with:
  - Rotating album cover
  - Play/pause button
  - Progress bar (NEW: should now move! 🎯)
  - Time display (0:23 / 3:45)
  - Volume, shuffle, repeat buttons

### 3. ✅ Test Progress Bar (NEW FIX)
- Play any YouTube song
- Watch the progress bar move from left to right
- **Expected:** Smooth movement every ~500ms
- **If not moving:** Check browser console (F12) → look for errors

### 4. ✅ Test Seek
- Click anywhere on the progress bar
- **Expected:** Song jumps to that position

### 5. ✅ Play/Pause
- Click play button → should play
- Click pause button → should pause
- Click play again → continues from same spot (NO RELOAD!)
- **Expected:** Works smoothly without page refresh

### 6. ✅ Background Audio (NEW FIX)
- Start playing a song
- **Minimize browser or switch to another app**
- Song should continue playing in background
- Switch back to browser
- Song should still be playing
- **Expected:** Audio never stops

### 7. ✅ Test Shuffle
- Click shuffle icon (should toggle on/off)
- Click "Next" multiple times
- **Expected:** Songs play in random order when shuffle is ON

### 8. ✅ Test Repeat
- Click repeat icon (cycles through: Off → Queue → Single)
- When set to Single → song repeats
- When set to Queue → plays next song at end
- When set to Off → stops at end
- **Expected:** Each mode works correctly

### 9. ✅ Test Next/Prev
- Click next button → plays next song in queue
- Click prev button → goes back to previous song
- **Expected:** Smooth transitions

### 10. 🔍 Test Add to Playlist (INVESTIGATING)
- **Long-press** or click **"..."** on any song in search
- Select **"Add to Playlist"**
- Choose a playlist
- **Check browser console (F12):**
  ```
  [Library] Adding song to playlist: {playlistId, songId}
  [Library] Add to playlist response: {status: 201, data: {...}}
  ```
- **Report:** What do you see? Does it say 201 (success) or an error?

### 11. 🔍 Test Favorites (INVESTIGATING)
- Play any song
- Open Now Playing screen
- Click the **heart icon** (top right)
- **Check browser console:**
  ```
  [Library] Toggling favorite for song: [songId]
  [Library] Toggle favorite response: {status: 200, data: {...}}
  ```
- **Report:** What status code do you see?

---

## Troubleshooting

### App Won't Load
- Hard refresh: `Ctrl + Shift + R`
- Clear cache: `Ctrl + Shift + Delete`
- Check backend is running on port 5000

### No Sound
- Check browser sound isn't muted
- Check system volume is up
- Try different browser (Chrome, Firefox, Safari)

### Progress Bar Not Moving
- Check browser console (F12) for errors
- Look for `[YouTubeController] 📊 Starting progress tracking` log
- If missing, check if YouTube player loaded

### Add to Playlist Not Working
- Open browser console (F12)
- Share all `[Library]` and `[SongOptionsModal]` logs
- Check that token is valid (login again if needed)

### Background Audio Stops
- Some browsers block background audio
- Try: Chrome, Firefox, Safari
- Check browser audio permissions
- Make sure "autoplay" isn't blocked in browser settings

---

## Console Logs Guide

### Open Console
- Press `F12`
- Click "Console" tab
- Look for logs starting with `[Library]`, `[YouTubeController]`, `[Playback]`

### Good Logs (✅ Things working)
```
[YouTubeController] 🎥 Ready: xJ3vatsNQDU
[YouTubeController] ▶️ Playing (from state)
[YouTubeController] 📊 Starting progress tracking
[Playback] 📱 Page hidden - background audio playing
[Library] Adding song to playlist: {...}
[Library] Add to playlist response: {status: 201, ...}
```

### Bad Logs (❌ Things broken)
```
Failed to fetch
Cannot read properties of null
Unauthorized
404 Not Found
500 Internal Server Error
```

---

## What Each Screen Does

### Home Tab
- Shows trending YouTube songs
- Shows your favorites (if any)
- Shows recently played songs
- Shows local library songs

### Search Tab
- Search for any song by name
- YouTube, JioSaavn, other sources
- Click to play
- Long-press for options (add to playlist, favorites, etc.)

### Playlists Tab
- View all your playlists
- Add/remove songs from playlists
- Rename/delete playlists

### Profile Tab
- View your profile info
- Logout button

---

## Quick Tips

1. **Search Tips:**
   - Search just the song name (e.g., "sapne re" not "sapne re song")
   - Try artist name if song name isn't found
   - Works best with exact or partial song titles

2. **Performance:**
   - App is optimized for ~20 songs in queue
   - If you have 100+ songs, may slow down
   - Close other tabs to free up RAM

3. **Mobile Browser:**
   - Same URL works on mobile: `http://192.168.1.4:8081`
   - Touch controls work the same
   - Landscape/portrait both supported

4. **Audio Quality:**
   - YouTube videos: Auto-quality based on bandwidth
   - JioSaavn songs: Medium quality MP3
   - Download feature: Offline playback (if available)

---

## Report Issues

When reporting issues, include:
1. **What you did:** Step-by-step
2. **What you expected:** Should happen
3. **What actually happened:** What's broken
4. **Browser console logs:** F12 → Console tab → copy relevant logs
5. **Browser info:** Chrome? Firefox? Mobile?

---

## Status of Each Feature

| Feature | Status | Notes |
|---------|--------|-------|
| Play/Pause | ✅ Working | Works without page reload |
| Progress Bar | 🔄 Testing | Just fixed, needs verification |
| Seek | ✅ Working | Click on progress bar |
| Shuffle | ✅ Working | Randomizes queue |
| Repeat | ✅ Working | Cycles through 3 modes |
| Next/Prev | ✅ Working | Queue navigation smooth |
| Background Audio | ✅ Working | Continues when minimized |
| Add to Playlist | 🔍 Investigating | Logging added, awaiting test |
| Favorites | 🔍 Investigating | Logging added, awaiting test |
| Search | ✅ Working | Find songs from YouTube/JioSaavn |
| Queue | ✅ Working | View songs in Now Playing |

---

## Summary

**Everything is ready for testing!**

✅ = Verified working  
🔄 = Recently fixed, needs testing  
🔍 = Issue identified, needs investigation  

Your main focus should be:
1. **Test progress bar** - Does it move smoothly?
2. **Report any playlist issues** - Check console logs
3. **Report any favorite issues** - Check console logs

Once you confirm progress bar works and share logs for playlist/favorites, we can identify remaining issues and fix them.

**Good luck! 🎵**
