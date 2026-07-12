# Deployment Testing - Mobile Browser

## Before Testing

Make sure you have:
```
✅ Backend deployed to Railway (have the URL)
✅ Frontend deployed to Vercel (have the URL)
✅ Backend CORS updated with Vercel URL
✅ Both services redeployed after changes
✅ Internet connection (on phone & computer)
```

---

## Test on Desktop First

### Step 1: Open Vercel URL

```
Open browser:
https://your-frontend.vercel.app
```

### Step 2: Check for Errors

Press `F12` to open Developer Console:

```
Look for:
✅ No red errors
✅ App loads completely
✅ No "Failed to fetch" messages
❌ If errors, take note of exact message
```

### Step 3: Login

```
Email: demo@example.com
Password: password123

Should see:
✅ Login form disappears
✅ Home screen shows with songs
❌ If login fails, check console errors
```

### Step 4: Test Core Features

```
✅ Can you see songs in Trending?
✅ Can you click a song to play?
✅ Does the song play (you hear audio)?
✅ Does play/pause work?
✅ Does next/previous work?
✅ Can you see progress bar?
```

### Step 5: Check Console

```
Press F12 → Console tab

Look for logs like:
✅ [Playback] YouTube song detected
✅ [YouTubeController] 🎥 Ready
✅ [Playback] ▶️ Playing

NOT:
❌ CORS error
❌ Failed to fetch
❌ 404 Not Found
```

---

## If Desktop Tests Fail

### Error: "Failed to fetch from API"

```
Cause: Backend URL wrong or not accessible

Fix:
1. Check Config.ts has correct Railway URL
2. Check Railway backend is running
3. Check CORS in backend includes Vercel URL
4. Check no typos in URLs
5. Redeploy backend if changed
```

### Error: "CORS error"

```
Cause: Backend doesn't allow Vercel URL

Fix:
1. Open backend src/index.ts
2. Add your Vercel URL to CORS origin array
3. Verify it matches exactly (https://...)
4. Push to GitHub
5. Wait for Railway to redeploy
6. Reload frontend
```

### Error: Blank Page

```
Cause: JavaScript error

Fix:
1. Check browser console (F12)
2. Look for red error messages
3. Screenshot the error
4. Check all dependencies installed
5. Try different browser
```

---

## Test on Mobile Browser

### Prerequisites

```
✅ Phone on same WiFi as computer (or any network)
✅ Phone has internet connection
✅ Safari (iOS) or Chrome (Android)
```

### Step 1: Get Vercel URL on Phone

```
Open phone browser
Type: https://your-frontend.vercel.app

(Don't use http://, use https://)
```

### Step 2: Login on Mobile

```
Email: demo@example.com
Password: password123

Should see:
✅ Home screen appears
✅ Songs list visible
✅ Buttons clickable
✅ UI looks good
```

### Step 3: Test Playback on Mobile

```
1. Scroll down to Trending songs
2. Tap any song
3. Look for "Now Playing" screen

Should see:
✅ Album cover
✅ Song title
✅ Play button
✅ Audio playing (you hear music)
```

### Step 4: Test Background Audio (IMPORTANT!)

```
1. Play a song
2. Verify audio is playing
3. Minimize browser (tap home button or app switcher)
4. Wait 10 seconds
5. Return to browser

Expected:
✅ Audio continues during minimization
✅ No interruption
✅ Song is at same position or further

If audio stopped:
❌ Background audio not working
❌ Check keep-alive in playbackStore.ts
❌ Verify on desktop first
```

### Step 5: Test on Lock Screen

```
1. Play a song
2. Lock the phone screen
3. Wait 30 seconds
4. Unlock phone

Expected:
✅ Audio continues (you hear it even locked)
✅ Lock screen shows song info (if supported)
✅ Can play/pause from lock screen (if supported)

If audio stopped:
❌ Lock screen handling issue
```

### Step 6: Test Controls on Mobile

```
Test each:
✅ Play/Pause button
✅ Next button (skips to next song)
✅ Previous button (goes back)
✅ Volume slider
✅ Progress bar (drag to seek)
✅ Shuffle button
✅ Repeat button
```

### Step 7: Test Navigation

```
Tap each tab at bottom:
✅ Home - See songs
✅ Search - Can search (if quota available)
✅ Playlists - See your playlists
✅ Library - See favorites/history

All should work!
```

### Step 8: Test Playlists

```
1. Go to Playlists tab
2. Select a playlist
3. Tap a song
4. Song should play

Expected:
✅ Song from playlist plays
✅ Audio works
✅ No errors
```

### Step 9: Test Favorites

```
1. Play any song
2. Tap heart icon
3. Check Favorites section

Expected:
✅ Song appears in favorites
✅ Heart icon turns red
✅ Can add/remove
```

---

## Complete Mobile Checklist

### Playback
- [ ] App loads on mobile browser
- [ ] Can login
- [ ] Can see songs
- [ ] Can play songs
- [ ] Audio plays
- [ ] Play/pause works
- [ ] Background audio works
- [ ] Lock screen audio works
- [ ] No errors in console

### Navigation
- [ ] Home tab works
- [ ] Search tab works
- [ ] Playlists tab works
- [ ] Library tab works
- [ ] All buttons clickable

### Features
- [ ] Can add to playlist
- [ ] Can play from playlist
- [ ] Can add to favorites
- [ ] Can remove from favorites
- [ ] Shuffle works
- [ ] Repeat works
- [ ] Next/Previous work

### Performance
- [ ] App loads in <3 seconds
- [ ] No lag when clicking buttons
- [ ] Smooth animations
- [ ] No crashes

### Responsive Design
- [ ] Looks good on phone width
- [ ] All text readable
- [ ] Buttons are clickable size
- [ ] Images display correctly

---

## Performance Testing

### Check Load Time

```
On phone browser:
1. Open DevTools (Chrome: Menu → More tools → Developer tools)
2. Go to Network tab
3. Reload page
4. Watch load time

Good: <3 seconds
Acceptable: <5 seconds
Poor: >5 seconds
```

### Check Mobile Performance

```
Open DevTools → Lighthouse → Mobile

Run test, should show:
✅ Performance > 80
✅ Accessibility > 90
✅ Best Practices > 90
✅ SEO > 90
```

---

## Test Across Multiple Devices

If possible, test on:

```
✅ iPhone (Safari)
✅ Android phone (Chrome)
✅ Android tablet
✅ Desktop browser
✅ Different WiFi networks (if possible)
```

Different devices may behave differently!

---

## Share with Others

Once tested and working:

```
Share this URL:
https://your-frontend.vercel.app

They can:
✅ Open on any mobile browser
✅ Use it without installation
✅ Access from anywhere
✅ Works on any device
```

---

## What to Tell Your Reviewers

When demoing:

```
"This is Purple Harmony, a music streaming app
that works on any mobile browser.

You can access it at: [your URL]

Key features:
✅ Search YouTube and JioSaavn music
✅ Create and manage playlists
✅ Add favorites
✅ Background audio continues when minimized
✅ Works on any device with a browser

Backend: Railway
Frontend: Vercel
Deployed globally for easy access"
```

---

## Post-Deployment Monitoring

After you deploy, monitor:

### Vercel Dashboard
```
Check daily:
✅ Are deployments succeeding?
✅ Any errors in logs?
✅ Performance metrics
✅ Visitor analytics
```

### Railway Dashboard
```
Check daily:
✅ Is backend running?
✅ CPU/Memory usage normal?
✅ Any error logs?
✅ Database size
```

### Real Usage Testing
```
Every few days:
✅ Can you still login?
✅ Can you still play songs?
✅ Are features working?
✅ Any new bugs?
```

---

## Troubleshooting Mobile Issues

### App Won't Load

```
1. Check internet connection
2. Try different browser
3. Clear browser cache
4. Try incognito/private mode
5. Hard refresh (pull down to refresh)
```

### Login Not Working

```
1. Check credentials: demo@example.com / password123
2. Check backend is running on Railway
3. Check console for errors
4. Try desktop first
5. Hard refresh and retry
```

### Audio Not Playing

```
1. Check phone volume is up
2. Check phone mute switch (iOS)
3. Check system audio isn't blocked
4. Try different song
5. Try desktop first
6. Check browser audio permissions
```

### Slow Loading

```
1. Check internet speed
2. Try different network
3. Close other tabs
4. Restart phone
5. Clear browser cache
```

---

## If Something Breaks in Production

### Quick Fixes

```
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+Shift+R on desktop, pull-refresh on mobile)
3. Try incognito/private mode
4. Try different browser
5. Restart phone
6. Check internet connection
```

### Check Deployment Status

```
Vercel:
  Dashboard → Deployments → Check status
  If failed, check build logs

Railway:
  Dashboard → Logs → Check for errors
  If crashed, redeploy
```

### Rollback If Critical

```
If backend broken:
  Railway → Deployments → Click previous working version

If frontend broken:
  Vercel → Deployments → Click previous working version
```

---

## Success!

When everything works:

```
✅ App loads on mobile browser
✅ Can login
✅ Can play songs
✅ Background audio works
✅ All features work
✅ No errors
✅ Fast and responsive

You're done! 🎉
```

---

## Next: Document Everything

Move to: **Document Deployment Instructions**
