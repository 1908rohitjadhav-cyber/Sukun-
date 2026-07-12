# 🌐 Web Audio Testing Guide

## ✅ Web Server Status: RUNNING

- **Frontend**: http://localhost:8082 ✅
- **Backend**: http://192.168.1.4:5000 ✅

## 🎵 Test Web Audio Now

### Step 1: Open Browser
Navigate to: **http://localhost:8082**

### Step 2: Login
Use your existing credentials

### Step 3: Test Audio

#### Option A: Search Tab (JioSaavn - Millions of Songs)
1. Click the **Search** tab (magnifying glass icon)
2. Type any song name (e.g., "biba", "vaaroon", "starfall")
3. Wait for results to load (from JioSaavn API)
4. **Click any song** - Audio should play immediately!

#### Option B: Home Tab (Local Songs)
1. Click the **Home** tab
2. You'll see 7 local songs
3. **Click any song** - Audio should play

### Step 4: Test Playback Controls
Once a song is playing:
- ▶️ **Play/Pause button** - Should work
- ⏭️ **Next/Previous** - Should skip songs
- 🔊 **Volume slider** - Should adjust volume
- ⏱️ **Seek bar** - Should jump to position

## 🔍 What To Look For

### ✅ Success Signs:
- Song starts playing within 2-3 seconds
- Progress bar moves
- Time counter increases
- You hear audio!

### ❌ Error Signs:
- Console shows "Error code 4"
- "Format error" messages
- Audio doesn't start after 5 seconds
- No sound despite progress bar moving

## 🐛 If Audio Doesn't Work

### Check Console (F12 → Console Tab)

**Look for these errors**:

1. **CORS Error**:
   ```
   Access to fetch ... has been blocked by CORS policy
   ```
   **Fix**: Backend CORS already configured, should not happen

2. **Format Error (Code 4)**:
   ```
   MEDIA_ELEMENT_ERROR: Format error
   ```
   **Fix**: This means the URL is not a valid audio file
   - For JioSaavn: URL should be `http://h.saavncdn.com/...mp3`
   - For local: URL should be `http://192.168.1.4:5000/api/songs/stream/[id]`

3. **Network Error**:
   ```
   Failed to fetch
   ```
   **Fix**: Backend might be down - check `http://192.168.1.4:5000/api/songs`

## 🎯 Expected Behavior

### JioSaavn Songs:
- **Source URL Format**: `http://h.saavncdn.com/987/cd902d048c13e5ce6ca84cc409746a5d.mp3`
- **Audio Format**: MP3
- **Bitrate**: Usually 128-320 kbps
- **Should work**: Direct streaming, no proxy needed

### Local Songs:
- **Source URL Format**: `http://192.168.1.4:5000/api/songs/stream/499433e7-2aa3-41cc-be57-be21b32cb9da`
- **Audio Format**: MP3
- **Should work**: Backend streams the MP3 file

## 📊 Test Results Template

```
Date/Time: _______________

✅ / ❌  Web app loads
✅ / ❌  Login works
✅ / ❌  Search tab shows results
✅ / ❌  JioSaavn songs play
✅ / ❌  Local songs play
✅ / ❌  Play/pause works
✅ / ❌  Next/previous works
✅ / ❌  Volume control works
✅ / ❌  Seek bar works

Notes:
________________________
________________________
________________________
```

## 🔊 Audio Troubleshooting Commands

### 1. Check if backend is accessible:
```bash
curl http://192.168.1.4:5000/api/songs
```

### 2. Test a specific song stream:
```bash
# Replace [song-id] with actual ID from backend
curl -I http://192.168.1.4:5000/api/songs/stream/[song-id]
```

### 3. Test JioSaavn search:
```bash
curl "http://192.168.1.4:5000/api/jiosaavn/search?q=biba&limit=5"
```

### 4. Check if JioSaavn CDN URL is accessible:
```bash
# Test a real JioSaavn URL
curl -I "http://h.saavncdn.com/987/cd902d048c13e5ce6ca84cc409746a5d.mp3"
```

## 📱 After Web Testing

Once web audio works perfectly:

1. **Debug Mobile Build** - Check EAS build logs
2. **Rebuild APK** - With react-native-track-player
3. **Test on Phone** - Install and test mobile audio

---

**Current Status**: 
- ✅ Shaka-player installed - Web should load without errors
- ✅ Servers running
- ⏳ Waiting for your test results!
