# 📱 Android APK Build Guide - YouTube Music App

## ✅ **WHAT'S READY:**

- ✅ VLC Player component created
- ✅ Mobile controller integrated
- ✅ Android permissions configured
- ✅ EAS build config ready
- ✅ YouTube playback working on web

---

## 🚀 **BUILD ANDROID APK:**

### **Option 1: Build with EAS (Recommended)**

```bash
cd d:\music\frontend
npx eas build --platform android --profile preview
```

**What happens:**
1. EAS will ask you to login (use your Expo account)
2. Build starts on Expo's servers (takes ~10-15 minutes)
3. APK download link provided when done
4. Download APK to your phone and install

### **Option 2: Local Build (Faster)**

If you have Android Studio installed:

```bash
cd d:\music\frontend
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

APK location: `android/app/build/outputs/apk/release/app-release.apk`

---

## 📦 **BEFORE BUILDING:**

### **1. Update Backend URL for Mobile**

The mobile app needs to connect to your backend. Update `Config.ts`:

**Current:**
```typescript
export const API_URL = 'http://192.168.1.4:5000/api';
```

**Make sure this IP is correct!** Your phone must be on the same WiFi network.

To find your IP:
```bash
ipconfig
# Look for "IPv4 Address" under your WiFi adapter
```

### **2. Check VLC Installation**

The VLC player library is installed. If build fails, we may need to link it manually.

---

## 📲 **AFTER BUILDING:**

### **Install APK on Phone:**

1. **Download APK** from EAS build page
2. **Transfer to phone** (USB, email, or direct download)
3. **Enable "Install from Unknown Sources"** in Android settings
4. **Install the APK**

### **First Run:**

1. **Connect to same WiFi** as your computer
2. **Open the app**
3. **Login** (demo@example.com / password123)
4. **Go to Search tab**
5. **Search for a song** (e.g., "starfall")
6. **Click Play** 🎵

---

## 🧪 **TEST CHECKLIST:**

After installing on Android:

- [ ] App opens successfully
- [ ] Login works
- [ ] Search loads YouTube songs
- [ ] Thumbnails display correctly
- [ ] Click play on a song
- [ ] **AUDIO PLAYS!** 🔊
- [ ] Play/pause controls work
- [ ] Volume control works
- [ ] Next/previous songs work
- [ ] App doesn't crash

---

## 🐛 **TROUBLESHOOTING:**

### **Build fails with "VLC not found":**

Add to `package.json`:
```json
{
  "expo": {
    "plugins": [
      "react-native-vlc-media-player"
    ]
  }
}
```

### **App crashes on startup:**

Check logs with ADB:
```bash
adb logcat | grep -i "react"
```

### **No audio playing:**

1. Check backend is running: `http://YOUR_IP:5000`
2. Check phone is on same WiFi
3. Check API_URL in Config.ts
4. Look for errors in React Native logs

### **YouTube URL not loading in VLC:**

This is expected - VLC might not support YouTube URLs directly. We'll need to extract the actual video URL using the backend.

**If this happens, we'll switch to Option B: Backend extracts video URL, mobile plays it.**

---

## 🔄 **ALTERNATIVE APPROACH (If VLC doesn't work):**

### **Plan B: Backend extracts audio URL**

1. Backend gets direct audio URL from YouTube
2. Mobile plays the direct URL (not youtube.com URL)
3. This bypasses YouTube restrictions

We already tried this approach on web and it had issues, but for mobile it might work better.

---

## 📊 **EXPECTED BEHAVIOR:**

### **Web (Current - Working ✅):**
```
Search → YouTube API → React YouTube Player → Audio plays
```

### **Mobile (Target):**
```
Search → YouTube API → VLC Player → YouTube URL → Audio plays
```

### **Mobile Plan B (If needed):**
```
Search → YouTube API → Backend extracts URL → VLC/Native Player → Audio plays
```

---

## 🎯 **BUILD COMMANDS SUMMARY:**

### **Full rebuild:**
```bash
cd d:\music\frontend
npx eas build --platform android --profile preview
```

### **Quick test (Expo Go):**
```bash
npx expo start
# Scan QR code with Expo Go app
# NOTE: VLC won't work in Expo Go, need full build
```

### **Check build status:**
```bash
npx eas build:list
```

---

## 💡 **TIPS:**

1. **WiFi connection is crucial** - Phone and PC must be on same network
2. **Backend must be running** before testing mobile
3. **First build takes longest** (~15 minutes)
4. **Subsequent builds are faster** (~5-10 minutes)
5. **Test on web first** to verify backend is working

---

## 🚀 **READY TO BUILD?**

Run this command:

```bash
cd d:\music\frontend
npx eas build --platform android --profile preview
```

**EAS will:**
1. Upload your project
2. Install dependencies
3. Build APK with VLC support
4. Provide download link

**Build time: ~10-15 minutes**

---

## 📝 **WHAT TO TELL ME:**

After building:
- ✅ "Build successful! Installed on phone"
- ✅ "Audio playing on mobile!" 🎵
- ❌ "Build failed" (share error message)
- ❌ "App crashes" (share crash logs)
- ❌ "No audio" (we'll try Plan B)

---

**Ready to build the APK? Let me know if you want me to guide you through it step by step!** 📱
