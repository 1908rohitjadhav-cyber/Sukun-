# 🚀 Build Android App - Quick Instructions

## ⚡ SUPER QUICK START

### **Method 1: Use the Build Script** ⭐ **EASIEST**

```powershell
cd d:\music\frontend
.\build-android.ps1
```

Then select option **1** (EAS Cloud Build)

**That's it!** In 10-15 minutes you'll have a download link for your APK.

---

## 📱 Method 2: Manual EAS Build

```bash
# Install EAS CLI (one time)
npm install -g eas-cli

# Go to frontend directory
cd d:\music\frontend

# Login to Expo (creates account if needed)
eas login

# Configure project (one time)
eas build:configure

# Build the APK
eas build --platform android --profile development
```

**Wait 10-15 minutes** → Download APK from link → Install on phone

---

## 🔨 Method 3: Local Build (Direct Install)

**Requirements:** Phone connected via USB with USB debugging enabled

```bash
cd d:\music\frontend

# Generate native code
npx expo prebuild --clean

# Build and install on phone
npx expo run:android
```

**Time:** 15-20 minutes first time

---

## 📋 Enable USB Debugging on Phone

1. **Settings** → **About Phone**
2. Tap **Build Number** 7 times
3. Go back → **Developer Options**
4. Enable **USB Debugging**
5. Connect phone to computer
6. Accept prompt on phone

---

## ✅ After Installation

1. Open **Purple Harmony** app on phone
2. Login: `demo@example.com` / `password123`
3. Go to **Search** tab
4. Search for **"BIBA"**
5. Click any song → **AUDIO PLAYS!** 🎵

---

## 🎯 Recommended: EAS Cloud Build

**Why?**
- ✅ No Android SDK needed
- ✅ No phone connection needed
- ✅ Works on any computer
- ✅ Just download and install

**How?**

```bash
npm install -g eas-cli
cd d:\music\frontend
eas login
eas build --platform android --profile development
```

**Download link appears in terminal after 10-15 minutes**

---

## 📞 Quick Help

### **Phone not detected?**
```bash
adb devices
# If empty, check USB debugging and cable
```

### **Build fails?**
```bash
cd d:\music\frontend
rm -rf node_modules android
npm install
npx expo prebuild --clean
```

### **Which method should I use?**
- **Easiest:** EAS Cloud Build (option 1)
- **Fastest:** Local build if you have Android SDK
- **Best:** EAS Cloud Build

---

## 🎉 You're Ready!

Pick a method above and build your app!

**Need detailed guide?** See `BUILD_MOBILE_APP_GUIDE.md`

**Need help?** Run `.\build-android.ps1` in frontend folder
