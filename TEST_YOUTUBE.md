# 🧪 TEST YOUTUBE PLAYBACK

## ⚠️ IMPORTANT: Don't use the HOME tab!

The **HOME tab** shows **fake local songs** (1.2KB dummy files) - they won't play!

---

## ✅ **CORRECT WAY TO TEST:**

### **Step 1: Go to SEARCH TAB** 🔍
Click the **Search icon** at the bottom (magnifying glass)

### **Step 2: Type a song name**
Try these:
- "starfall"
- "imagine dragons"  
- "weeknd"
- "dua lipa"

### **Step 3: Wait for results**
You should see YouTube songs with:
- ✅ Thumbnails
- ✅ Song titles
- ✅ Artist names
- ✅ Duration

### **Step 4: Click PLAY on any song**
Click on any song from the search results

### **Step 5: Check console**
Open browser DevTools (F12) → Console tab
Look for:
- `[Search] Searching YouTube for: ...`
- `[Search] YouTube results: ...`
- `[YouTubeController] Loading new video: ...`
- `[YouTubeController] Player ready`

---

## 🎵 **WHAT SHOULD HAPPEN:**

1. ✅ YouTube player loads (hidden)
2. ✅ Audio starts playing
3. ✅ Bottom player shows song info
4. ✅ Play/pause controls work

---

## ❌ **COMMON MISTAKES:**

### **MISTAKE 1: Using HOME tab**
- ❌ Home tab = Local songs (broken)
- ✅ Search tab = YouTube songs (working!)

### **MISTAKE 2: Not searching first**
- You MUST search for songs
- Trending loads automatically when you open Search tab

---

## 🐛 **IF IT STILL DOESN'T WORK:**

### **Check these in Console (F12):**

1. **Search working?**
   ```
   [Search] Searching YouTube for: starfall
   [Search] YouTube results: {results: Array(5)}
   ```

2. **YouTube player loading?**
   ```
   [YouTubeController] Loading new video: LMWuB_FO-o4
   [YouTubeController] Player ready
   ```

3. **Any errors?**
   Look for RED text errors

---

## 📸 **SCREENSHOT WHAT YOU SEE:**

If it's not working, take a screenshot of:
1. The Search page with results
2. The Console tab (F12)
3. The Network tab (F12) showing API requests

---

## 🔍 **QUICK DEBUG:**

Open Console (F12) and type:
```javascript
fetch('http://192.168.1.4:5000/api/youtube/search?q=test&limit=1')
  .then(r => r.json())
  .then(d => console.log('API Test:', d))
```

This should show:
```json
{
  "results": [{
    "videoId": "...",
    "title": "...",
    "artist": "..."
  }],
  "total": 1
}
```

If you see this, the API is working!

---

**Now try again from the SEARCH tab and tell me what happens!** 🎵
