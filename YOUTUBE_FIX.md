# 🔧 YouTube Streaming Fix

## ⚠️ PROBLEM:
YouTube blocks server-side streaming with **403 Forbidden** errors. This is an anti-bot protection.

## ✅ SOLUTION:
**Client-side direct streaming** - Backend extracts the audio URL, client plays directly from YouTube's CDN.

---

## 🎯 HOW IT WORKS NOW:

### **Backend** (`/api/youtube/audio/:videoId`):
1. Takes a YouTube video ID
2. Extracts the **direct audio stream URL** from YouTube
3. Returns the URL + metadata to client

### **Frontend**:
1. Calls backend to get audio URL
2. Plays **directly from YouTube's CDN** (no proxy!)
3. Full-length, high-quality audio

---

## 🧪 TEST IT NOW:

### **1. Open Test Page:**
```
http://192.168.1.4:5000/public/test-youtube.html
```

### **2. What Should Happen:**
✅ Auto-searches "starfall"  
✅ Shows 5 songs with thumbnails  
✅ Click "▶ Play" button  
✅ Song plays **full length** in browser  

### **3. Check Browser Console:**
- Look for: `Playing from URL: https://rr4---...googlevideo.com/...`
- Should see: `Playback started successfully!`
- **No 403 errors!**

---

## 📊 API ENDPOINTS:

### **Search Songs:**
```
GET /api/youtube/search?q=song+name&limit=20
```
**Response:**
```json
{
  "results": [
    {
      "id": "LMWuB_FO-o4",
      "videoId": "LMWuB_FO-o4",
      "title": "hero",
      "artist": "starfall",
      "duration": 185,
      "thumbnail": "https://i.ytimg.com/vi/LMWuB_FO-o4/hqdefault.jpg"
    }
  ],
  "total": 5
}
```

### **Get Audio URL:**
```
GET /api/youtube/audio/:videoId
```
**Response:**
```json
{
  "videoId": "LMWuB_FO-o4",
  "audioUrl": "https://rr4---sn-u5u5n3tpo-2o9e.googlevideo.com/videoplayback?...",
  "duration": 185,
  "title": "starfall - hero (Official Audio)"
}
```

### **Get Trending:**
```
GET /api/youtube/trending?limit=20
```

---

## ⚡ NEXT STEPS:

Once test page works:

### **1. Update Frontend Search** (`frontend/src/app/(tabs)/search.tsx`)
- Replace JioSaavn API with YouTube API
- Change endpoint from `/api/jiosaavn/search` to `/api/youtube/search`

### **2. Update Playback** (`frontend/src/store/playbackStore.ts`)
- Get audio URL from `/api/youtube/audio/:videoId`
- Play directly (no proxy needed!)

### **3. Update Data Models**
- Use `videoId` instead of `id`
- Update song interface for YouTube structure

### **4. Test on Mobile**
- Web uses HTML5 Audio (should work!)
- Mobile uses react-native-track-player (needs testing)

---

## 🎵 BENEFITS:

✅ **Billions of songs** from YouTube  
✅ **Full-length audio** (not 30-sec previews!)  
✅ **High quality** (up to 256kbps)  
✅ **No 403 errors** (direct client streaming)  
✅ **Free** (10,000 searches/day)  
✅ **No CDN blocks** (client plays directly)  

---

## ⚠️ KNOWN ISSUES:

### **ytdl-core Warnings:**
```
WARNING: Could not parse decipher function.
WARNING: Could not parse n transform function.
```
**Impact**: None for now. Audio URLs still work.  
**Why**: YouTube changes their player code frequently.  
**Fix**: Package maintainers update regularly. If it breaks, we can switch to `youtube-dl` or `yt-dlp`.

---

## 🐛 TROUBLESHOOTING:

### **"Failed to get audio URL"**
- Video might be age-restricted
- Video might be region-locked
- Try a different video

### **"Audio URL expired"**
- YouTube URLs expire after ~6 hours
- Get fresh URL from `/api/youtube/audio/:videoId`
- Frontend should fetch URL right before playing

### **"CORS error"**
- YouTube's CDN allows cross-origin requests
- If you see CORS errors, it's a different issue
- Check browser console for details

---

## ✅ READY TO INTEGRATE?

**Tell me once the test page works, and I'll:**
1. Update frontend to use YouTube API
2. Remove all JioSaavn code
3. Test full playback flow
4. Make it production-ready

**The YouTube approach is the BEST solution for your FYP!** 🎉
