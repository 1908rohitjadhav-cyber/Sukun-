# 📱 Test Mobile App with Expo Go

## ✅ **FIXED ISSUES:**
- ❌ Removed TrackPlayer dependency (causes crashes in Expo Go)
- ✅ Using expo-av for mobile audio playback
- ✅ VLCPlayerController handles all mobile playback
- ✅ App should now open in Expo Go!

---

## 📲 **HOW TO TEST ON YOUR PHONE:**

### **Step 1: Install Expo Go**
Download from Play Store:
```
https://play.google.com/store/apps/details?id=host.exp.exponent
```

### **Step 2: Make sure Expo is running**
In your terminal, you should see:
```
› Scan the QR code above to open in a development build
› Metro: exp+frontend://expo-development-client/?url=http://192.168.1.4:8081
› Web: http://localhost:8081
```

### **Step 3: Scan QR Code**
1. Open Expo Go app on your phone
2. Tap "Scan QR Code"
3. Scan the QR code in your terminal
4. App should load!

---

## 🎵 **TESTING YOUTUBE PLAYBACK:**

### **What Works:**
- ✅ Login/Register
- ✅ Search YouTube songs
- ✅ Browse songs with thumbnails
- ✅ See song details

### **What to Test:**
1. **Login**: Use demo@example.com / password123
2. **Search**: Go to Search tab, type "starfall"
3. **Play**: Click on a song
4. **Check**: Audio should play through expo-av!

---

## 🐛 **IF APP CRASHES:**

### **Error: "Invariant Violation" or "Element type is invalid"**
- The route files might have export issues
- Check that all screen files have `export default function`

### **Error: "Network request failed"**
- Backend not running or phone not on same WiFi
- Check: `http://192.168.1.4:5000` is accessible

### **Error: "Cannot read property of undefined"**
- This should be fixed now with conditional imports
- Restart Expo: `Ctrl+C` then `npx expo start` again

---

## 🔧 **CURRENT SETUP:**

### **Web Platform:**
- Uses `react-youtube` player
- ✅ Working perfectly!

### **Mobile Platform (Expo Go):**
- Uses `expo-av` via VLCPlayerController
- Backend extracts YouTube audio URL
- Mobile plays the direct audio stream

---

## 📊 **ARCHITECTURE:**

```
Mobile App (Expo Go)
   ↓
Search YouTube (via backend API)
   ↓
User clicks Play
   ↓
VLCPlayerController fetches audio URL from backend
   ↓
Backend extracts URL (/api/youtube/audio/:videoId)
   ↓
expo-av plays the audio stream
   ↓
🎵 Music plays!
```

---

## ⚠️ **KNOWN LIMITATIONS IN EXPO GO:**

1. **No background playback** (need custom build)
2. **No media controls** (need custom build)
3. **Basic audio only** (no advanced features)

**For full features, need to build APK with EAS**

---

## 🚀 **QUICK TEST:**

```bash
# Make sure backend is running
cd d:\music\backend
npm run dev

# In another terminal, start Expo
cd d:\music\frontend
npx expo start

# Scan QR with Expo Go app on phone
```

---

## ✅ **SUCCESS CHECKLIST:**

- [ ] App opens in Expo Go
- [ ] Login works
- [ ] Search shows YouTube songs
- [ ] Songs have thumbnails
- [ ] Clicking play loads the song
- [ ] Audio plays (even if briefly)

---

## 💡 **TIPS:**

1. **Same WiFi**: Phone and PC must be on same network
2. **Backend Running**: Port 5000 must be accessible
3. **Clear Cache**: In Expo Go, shake phone → "Reload"
4. **Restart Expo**: `Ctrl+C` then `npx expo start` if issues

---

**The app should now work in Expo Go! Try it and let me know! 📱🎵**
