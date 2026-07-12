# 🎥 YouTube Audio Streaming - Setup Guide

## ✅ WHAT I'VE DONE:

1. ✅ Installed dependencies (`@distube/ytdl-core`, `googleapis`)
2. ✅ Created YouTube service (`youtube.ts`)
3. ✅ Created YouTube API routes
4. ✅ Integrated with backend

---

## 🔑 STEP 1: GET YOUR API KEY (5 MINUTES)

### Go through these steps:

1. **Open**: https://console.cloud.google.com/

2. **Sign in** with your Google account

3. **Create new project**:
   - Click "Select a project" (top bar)
   - Click "NEW PROJECT"
   - Project name: `Music Streaming App`
   - Click "CREATE"
   - Wait ~30 seconds for project to be created

4. **Enable YouTube Data API v3**:
   - Make sure your new project is selected
   - Click "☰" menu → "APIs & Services" → "Library"
   - Search: `YouTube Data API v3`
   - Click on it
   - Click "ENABLE"
   - Wait for it to enable

5. **Create API Key**:
   - Click "CREATE CREDENTIALS" (top right)
   - Select "API Key"
   - Copy the key (looks like: `AIzaSyXXXXXXXXXXXXXXXXXXX`)
   - Click "CLOSE"

**YOUR API KEY**: `AIzaSy_________________________` (you'll paste this below)

---

## 📝 STEP 2: ADD API KEY TO BACKEND

### Open this file:
```
d:\music\backend\.env
```

### Add this line at the end:
```
YOUTUBE_API_KEY=YOUR_API_KEY_HERE
```

**Replace `YOUR_API_KEY_HERE` with your actual key!**

### Example:
```
PORT=5000
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="your-secret-key-here"
YOUTUBE_API_KEY=AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Save the file!**

---

## 🔄 STEP 3: RESTART BACKEND

The backend should auto-restart. Check the terminal for:
```
[Server] Purple Harmony server is running on http://localhost:5000
```

If not, stop and restart:
```bash
# Press Ctrl+C to stop
# Then run:
npm run dev
```

---

## 🧪 STEP 4: TEST THE API

### Test 1: Search
Open in browser:
```
http://192.168.1.4:5000/api/youtube/search?q=starfall&limit=5
```

**Expected**: JSON with 5 YouTube songs

### Test 2: Get Audio URL
Copy a `videoId` from the search results, then:
```
http://192.168.1.4:5000/api/youtube/audio/VIDEO_ID_HERE
```

**Expected**: JSON with `audioUrl`

### Test 3: Stream Audio
```
http://192.168.1.4:5000/api/youtube/stream/VIDEO_ID_HERE
```

**Expected**: MP3 audio starts playing/downloading

---

## 🎯 STEP 5: UPDATE FRONTEND

Once backend tests work, I'll update the frontend to:
1. Search YouTube instead of JioSaavn
2. Play full songs from YouTube
3. Show video thumbnails
4. Display proper metadata

---

## 📊 WHAT THIS GIVES YOU:

✅ **Billions of songs** from YouTube
✅ **Full-length audio** (not 30-second previews!)
✅ **High quality** (up to 256kbps)
✅ **Free** (10,000 searches per day)
✅ **Album art** from video thumbnails
✅ **Works on mobile & web**

---

## ⚠️ QUOTA INFORMATION:

**Free Tier**: 10,000 quota units per day

**Costs**:
- Search: 100 units (100 searches per day)
- Video details: 1 unit (10,000 per day)
- Audio extraction: 0 units (unlimited!)

**For Your FYP**: More than enough!

---

## 🐛 TROUBLESHOOTING:

### "API key not valid"
- Check `.env` file has correct key
- Make sure no extra spaces
- Restart backend

### "YouTube Data API has not been used"
- Go back to Google Console
- Make sure API is enabled
- Wait a few minutes

### "Daily quota exceeded"
- You've used 10,000 units today
- Resets at midnight Pacific Time
- For FYP demo, this shouldn't happen

---

## 📋 CHECKLIST:

Before testing, make sure:
- [ ] Got API key from Google Console
- [ ] Added key to `.env` file
- [ ] Saved `.env` file
- [ ] Backend restarted (auto or manual)
- [ ] Test search API returns results

---

## 🚀 NEXT STEPS:

Once you tell me **"API key added and backend tests work"**, I'll:
1. Update frontend to use YouTube API
2. Remove JioSaavn code
3. Test full song playback
4. Make it look professional

**TELL ME WHEN YOU'RE READY!** 🎵
