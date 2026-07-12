# 📱 Mobile App Not Opening? Troubleshooting Guide

## ✅ Pre-Installation Checklist

### **1. Backend Must Be Running**

```powershell
cd d:\music\backend
npm run dev
```

Should see: `[Server] Purple Harmony server is running on http://localhost:5000`

### **2. Phone on Same Wi-Fi**

- Phone and computer **must be on same Wi-Fi network**
- Check phone's Wi-Fi settings
- Should be connected to same network as computer

### **3. Check Computer's IP Address**

```powershell
ipconfig
```

Look for: `IPv4 Address. . . . : 192.168.x.x`

**If different from `192.168.1.4`**, you need to update the app!

---

## 🔧 Fix IP Address (If Changed)

### **Step 1: Check Current IP**

```powershell
ipconfig | findstr IPv4
```

Example output: `IPv4 Address. . . . : 192.168.1.10`

### **Step 2: Update Config**

Edit `d:\music\frontend\src\constants\Config.ts`:

```typescript
const DEV_HOST = '192.168.1.10'; // Change to YOUR IP
```

### **Step 3: Rebuild**

```bash
cd d:\music\frontend
eas build --platform android --profile development
```

Wait 10-15 minutes for new build.

---

## 🔥 Allow Through Firewall

### **Option 1: Disable Firewall Temporarily (Testing Only)**

1. Search "Windows Defender Firewall"
2. Click "Turn Windows Defender Firewall on or off"
3. Turn off for **Private networks** only
4. Test app
5. **Turn back on after testing**

### **Option 2: Add Firewall Rule**

```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "Node.js Server" -Direction Inbound -Program "C:\Program Files\nodejs\node.exe" -Action Allow
```

---

## 📊 Test Backend from Phone

### **Method 1: Use Phone's Browser**

1. Open browser on phone
2. Go to: `http://192.168.1.4:5000`
3. Should see: `{"message":"Welcome to the Purple Harmony..."}`

If you see this, backend is accessible! ✅

If you get an error, check:
- Backend is running
- Phone on same Wi-Fi
- IP address is correct
- Firewall allows connections

### **Method 2: Test Specific Endpoint**

On phone's browser:
```
http://192.168.1.4:5000/api/jiosaavn/search?q=test
```

Should see JSON response with songs.

---

## 🐛 Common Issues

### **Issue 1: App Crashes Immediately**

**Cause:** Backend not accessible

**Fix:**
1. Check backend is running
2. Test backend URL in phone's browser
3. Check firewall settings

### **Issue 2: App Opens But Shows Error**

**Cause:** Wrong IP address or backend not responding

**Fix:**
1. Verify IP: `ipconfig`
2. Update `Config.ts` with correct IP
3. Rebuild app

### **Issue 3: Can't Install APK**

**Cause:** Unknown sources blocked

**Fix:**
1. Go to **Settings** → **Security**
2. Enable **Install unknown apps**
3. Allow your browser/file manager

### **Issue 4: Audio Doesn't Play**

**Cause:** JioSaavn URLs might need proxy or are preview-only

**Test:**
1. Try searching for "BIBA"
2. Click a song
3. Check if player appears
4. JioSaavn provides 30-second previews

---

## ✅ Quick Test Procedure

### **Before Installing App:**

1. ✅ Backend running: `cd d:\music\backend && npm run dev`
2. ✅ Check IP: `ipconfig` (note the IPv4 address)
3. ✅ Phone on same Wi-Fi
4. ✅ Test in phone browser: `http://YOUR_IP:5000`

### **After Installing App:**

1. Open Purple Harmony
2. If crashes → Check backend accessibility
3. If opens → Login with demo account
4. Go to Search
5. Search for "BIBA"
6. Try playing a song

---

## 🎯 Current Configuration

Your app is configured to connect to:
```
API_URL: http://192.168.1.4:5000/api
```

**If your IP is different:**

1. Update `d:\music\frontend\src\constants\Config.ts`
2. Rebuild: `eas build --platform android --profile development`

---

## 📞 Still Not Working?

### **Test Backend Locally First:**

```powershell
# On your computer
Invoke-RestMethod http://localhost:5000
```

Should return: `{"message":"Welcome to the Purple Harmony..."}`

### **Check Logs:**

```powershell
# Backend logs
cd d:\music\backend
npm run dev
# Watch for connection attempts
```

### **Alternative: Test on Web First**

```
http://localhost:8082
```

Web version should work perfectly if backend is running.

---

## 💡 Pro Tip: Use ngrok for Testing

If local network isn't working, use ngrok:

```bash
# Install ngrok
choco install ngrok

# Expose backend
ngrok http 5000

# Copy the HTTPS URL (e.g., https://abc123.ngrok.io)
# Update Config.ts with this URL
# Rebuild app
```

This gives you a public URL that works anywhere!

---

## ✅ Success Indicators

You'll know it's working when:

1. ✅ App opens without crashing
2. ✅ Login screen appears
3. ✅ Can login successfully
4. ✅ Search returns results
5. ✅ Songs appear with album art
6. ✅ Player controls work
7. ✅ Audio plays (even if just preview)

---

**Your APK Download Link:**
```
https://expo.dev/artifacts/eas/6shHWBuN41S-Q4LX4rClNv2DfzXv73OfXRRtUG_QdbU.apk
```

Download, install, and test! 🚀
