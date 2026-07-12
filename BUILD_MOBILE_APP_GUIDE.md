# 📱 Build Custom Mobile App - Complete Guide

## 🎯 Goal

Build a **custom development APK** with native audio support that you can install on your Android phone.

---

## ⚡ Quick Start (Recommended Method)

### **Prerequisites:**

1. ✅ Android phone with USB debugging enabled
2. ✅ USB cable to connect phone to computer
3. ✅ Node.js installed (you already have this)

---

## 🚀 Method 1: Local Build (Direct Install)

This builds and installs directly on your connected phone.

### **Step 1: Enable USB Debugging on Phone**

1. Open **Settings** on your Android phone
2. Go to **About Phone**
3. Tap **Build Number** 7 times (enables Developer Options)
4. Go back to **Settings** → **Developer Options**
5. Enable **USB Debugging**
6. Connect phone to computer via USB
7. Accept the USB debugging prompt on phone

### **Step 2: Install Android SDK**

```powershell
# Using Chocolatey (package manager for Windows)
choco install androidstudio

# OR download directly from:
# https://developer.android.com/studio
```

**Note:** If you don't have Chocolatey, you can skip Android Studio and just use the build process below. Expo will download what it needs.

### **Step 3: Build and Install**

```bash
cd d:\music\frontend

# Generate native Android code
npx expo prebuild --clean

# This might take 5-10 minutes first time
# It will ask some questions, press Enter for defaults

# Build and install on connected phone
npx expo run:android

# This will:
# 1. Download Android SDK if needed
# 2. Build the APK
# 3. Install on your phone
# 4. Launch the app
```

**Time:** 15-20 minutes first time, 5 minutes after that

---

## 🌐 Method 2: EAS Build (Cloud Build - Easier!)

This builds the APK in the cloud and gives you a download link.

### **Step 1: Install EAS CLI**

```bash
npm install -g eas-cli
```

### **Step 2: Create/Login to Expo Account**

```bash
# Create account or login
eas login

# If you don't have an account, you'll be prompted to create one
```

### **Step 3: Configure Your Project**

```bash
cd d:\music\frontend

# Initialize EAS configuration
eas build:configure
```

This creates `eas.json` file with build profiles.

### **Step 4: Build Development APK**

```bash
# Build for Android (cloud)
eas build --platform android --profile development

# This will:
# 1. Upload your code to Expo servers
# 2. Build the APK in the cloud
# 3. Give you a download link
```

**Time:** 10-15 minutes

### **Step 5: Install on Phone**

1. When build completes, you'll get a download link
2. Open the link on your phone's browser
3. Download the APK
4. Install it (may need to allow "Install from unknown sources")

---

## 📋 Detailed Steps for Method 1 (Local Build)

### **1. Prepare Your Project**

```bash
cd d:\music\frontend

# Make sure all dependencies are installed
npm install

# Check if expo is working
npx expo --version
```

### **2. Check Phone Connection**

```bash
# Install Android platform tools if not installed
npm install -g adb

# Check if phone is connected
adb devices

# You should see your device listed
# If not, check USB debugging is enabled
```

### **3. Run Prebuild**

```bash
npx expo prebuild --clean

# This will ask questions:
# - Android package name: com.yourname.purpleharmony (or keep default)
# - iOS bundle identifier: (press Enter to skip)
```

**What this does:**
- Creates `android/` folder with native code
- Configures native modules (expo-av for audio)
- Sets up build configuration

### **4. Build and Run**

```bash
# Make sure phone is connected and unlocked
npx expo run:android

# This will:
# - Build the app (first time takes 10-15 minutes)
# - Install on your phone
# - Launch automatically
```

**If you get errors:**

```bash
# Clear cache and try again
npx expo run:android --clear

# Or specify device
adb devices  # Get device ID
npx expo run:android --device YOUR_DEVICE_ID
```

---

## 🔧 Troubleshooting

### **Error: "Android SDK not found"**

**Solution:**

```bash
# Set ANDROID_HOME environment variable
# For PowerShell:
$env:ANDROID_HOME = "C:\Users\Dell\AppData\Local\Android\Sdk"
$env:PATH += ";$env:ANDROID_HOME\platform-tools"
$env:PATH += ";$env:ANDROID_HOME\tools"

# For permanent (add to System Environment Variables):
# 1. Search "Environment Variables" in Windows
# 2. Add ANDROID_HOME: C:\Users\Dell\AppData\Local\Android\Sdk
# 3. Add to PATH: %ANDROID_HOME%\platform-tools
```

### **Error: "No devices found"**

**Solutions:**
1. Check USB cable (try different cable)
2. Check USB debugging is enabled
3. Revoke USB debugging authorizations on phone, then re-enable
4. Try `adb kill-server` then `adb start-server`

### **Error: "Build failed"**

**Solution:**

```bash
# Clean everything
cd d:\music\frontend
rm -rf node_modules
rm -rf android
npm install
npx expo prebuild --clean
npx expo run:android
```

### **Error: "JAVA_HOME not set"**

**Solution:**

```bash
# Install Java JDK
choco install openjdk11

# Or download from:
# https://www.oracle.com/java/technologies/downloads/
```

---

## 📱 Alternative: Use Emulator

If you don't want to use your physical phone:

### **Install Android Emulator:**

```bash
# Install Android Studio (includes emulator)
choco install androidstudio

# Start Android Studio
# Go to: Tools → Device Manager
# Create new virtual device (e.g., Pixel 5)
# Start the emulator
```

### **Build for Emulator:**

```bash
cd d:\music\frontend
npx expo run:android

# Expo will detect the emulator and install there
```

---

## ✅ Success Indicators

You'll know it worked when:

1. ✅ Build completes without errors
2. ✅ App installs on your phone
3. ✅ App launches automatically
4. ✅ You see the Purple Harmony login screen
5. ✅ **Audio plays when you select a song!**

---

## 🎵 After Build: Testing Audio

Once the app is installed:

1. **Login** with demo account:
   - Email: `demo@example.com`
   - Password: `password123`

2. **Go to Search tab**

3. **Search for "BIBA"** (will use JioSaavn)

4. **Click any song** → Should play with audio!

5. **Test all features:**
   - Play/pause
   - Next/previous
   - Seek
   - Volume
   - Playlists
   - Favorites

---

## 📊 Build Options Comparison

| Method | Time | Requirements | Difficulty |
|--------|------|--------------|------------|
| **EAS Cloud** | 10-15 min | Expo account | ⭐ Easy |
| **Local Build** | 15-20 min | Android SDK | ⭐⭐ Medium |
| **Emulator** | 20-30 min | Android Studio | ⭐⭐⭐ Hard |

**Recommendation:** Try **EAS Cloud** first (easiest!)

---

## 🚀 Quick Command Reference

### **EAS Build (Recommended):**

```bash
npm install -g eas-cli
eas login
cd d:\music\frontend
eas build:configure
eas build --platform android --profile development
# Download APK from link provided
```

### **Local Build:**

```bash
cd d:\music\frontend
npx expo prebuild --clean
npx expo run:android
```

### **Check Connection:**

```bash
adb devices
```

### **Clean Build:**

```bash
cd d:\music\frontend
rm -rf node_modules android
npm install
npx expo prebuild --clean
```

---

## 📞 Need Help?

### **Common Issues:**

1. **Phone not detected:**
   - Check USB debugging
   - Try different USB port
   - Restart adb: `adb kill-server && adb start-server`

2. **Build fails:**
   - Clear cache: `npx expo run:android --clear`
   - Check Node.js version: `node -v` (should be 16+)
   - Free up disk space (build needs 2-3 GB)

3. **App crashes:**
   - Check backend is running: `http://localhost:5000`
   - Check phone can reach backend (use phone's IP)
   - Check logs: `adb logcat | grep -i expo`

---

## 🎯 Next Steps After Build

1. ✅ **Test on phone** - All features should work
2. ✅ **Try JioSaavn search** - Millions of songs
3. ✅ **Test audio playback** - Should work now!
4. ✅ **Demo for FYP** - You're ready!

---

## 💡 Pro Tips

1. **Keep backend running:**
   ```bash
   cd d:\music\backend
   npm run dev
   ```

2. **Phone must be on same Wi-Fi** as your computer

3. **First build takes longest** (10-20 min), subsequent builds are faster (2-5 min)

4. **Update app:**
   ```bash
   cd d:\music\frontend
   npx expo run:android
   # Rebuilds and reinstalls
   ```

---

## ✅ Ready to Build!

**Choose your method and follow the steps above.**

**Easiest:** EAS Cloud Build  
**Fastest:** Local Build (if you have Android SDK)

Let me know if you run into any issues! 🚀
