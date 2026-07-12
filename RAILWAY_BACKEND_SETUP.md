# Railway Backend Deployment - Complete Setup

## What is Railway?

Railway is a simple platform to deploy Node.js apps. FREE for first $5/month!

---

## Prerequisites

✅ Node.js installed  
✅ Backend code ready (`d:\music\backend`)  
✅ GitHub account (free)  
✅ Railway account (free)

---

## Step 1: Prepare Backend for Production

### 1.1 Verify Backend Builds

```bash
cd d:\music\backend
npm run build
```

Expected output:
```
✅ dist/ folder created
✅ TypeScript compiled successfully
```

### 1.2 Update package.json

Open `d:\music\backend\package.json` and ensure it has:

```json
{
  "name": "purple-harmony-backend",
  "version": "1.0.0",
  "description": "Purple Harmony Music Streaming Backend",
  "main": "dist/index.js",
  "engines": {
    "node": "18"
  },
  "scripts": {
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts",
    "build": "tsc",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "@prisma/client": "^5.0.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "dotenv": "^16.0.3",
    "multer": "^1.4.5-lts.1",
    "axios": "^1.4.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "ts-node": "^10.9.1",
    "@types/express": "^4.17.17",
    "@types/node": "^20.0.0",
    "@types/cors": "^2.8.13",
    "prisma": "^5.0.0"
  }
}
```

### 1.3 Create Railway Configuration Files

**Create `.railwayignore` in backend folder:**

```bash
# In d:\music\backend directory
echo "node_modules
.env.local
*.log
dist
.DS_Store
uploads
prisma/dev.db" > .railwayignore
```

**Verify `.gitignore` exists:**

```bash
# Should already exist, contains:
node_modules/
dist/
*.log
.env
.env.local
.DS_Store
```

### 1.4 Check Environment Variables

Verify `d:\music\backend\.env` exists with:

```
DATABASE_URL="file:./dev.db"
PORT=3000
JWT_SECRET=your_secret_key_change_in_production
YOUTUBE_API_KEY=your_youtube_key_here
JIOSAAVN_API=https://api.jiosaavn.com
NODE_ENV=development
```

---

## Step 2: Push to GitHub

Railway deploys from GitHub, so push your code:

```bash
# In backend folder
cd d:\music\backend

# Initialize git if not already done
git init
git add .
git commit -m "Backend ready for production"

# Add your GitHub repo as remote
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push to GitHub
git branch -M main
git push -u origin main
```

If GitHub repo doesn't exist:
1. Go to github.com
2. Click "New repository"
3. Name it (e.g., "purple-harmony")
4. Create repository
5. Follow the push instructions above

---

## Step 3: Create Railway Account

1. **Go to https://railway.app**
2. **Click "Start For Free"**
3. **Sign up with GitHub** (recommended)
4. **Authorize Railway**

---

## Step 4: Create New Project on Railway

### 4.1 Start New Project

```
On Railway Dashboard:
1. Click "New Project"
2. Select "Deploy from GitHub"
```

### 4.2 Connect GitHub

```
1. Railway asks for permission to access GitHub
2. Select your repository
3. Select "purple-harmony" (or your repo name)
4. Railway auto-detects it's Node.js!
```

### 4.3 Railway Auto-Deploys

```
Railway will:
✅ Install dependencies (npm install)
✅ Run build script (npm run build)
✅ Start your app (npm start)
✅ Give you a public URL

Wait 2-3 minutes...
✅ Your backend is LIVE!
```

---

## Step 5: Set Environment Variables on Railway

Railway auto-detects environment from `.env`, but you should set them in dashboard:

### 5.1 Go to Railway Project Dashboard

```
Your Project → Variables tab
```

### 5.2 Add Variables

Click "New Variable" and add each:

**1. DATABASE_URL**
```
Key: DATABASE_URL
Value: file:./dev.db
```

**2. PORT** (Railway sets this, but confirm)
```
Key: PORT
Value: 3000
```

**3. JWT_SECRET** (IMPORTANT: Use secure random string)
```bash
# Generate a secure secret on Windows PowerShell:
$random = New-Object Random
$bytes = New-Object Byte[] 32
$random.NextBytes($bytes)
$secret = [Convert]::ToBase64String($bytes)
$secret
```

Copy the output, then:
```
Key: JWT_SECRET
Value: [paste the generated secret]
```

**4. YOUTUBE_API_KEY**
```
Key: YOUTUBE_API_KEY
Value: [your YouTube API key]
```

**5. JIOSAAVN_API**
```
Key: JIOSAAVN_API
Value: https://api.jiosaavn.com
```

**6. NODE_ENV**
```
Key: NODE_ENV
Value: production
```

### 5.3 Save Variables

Click "Save" after adding each variable.

---

## Step 6: Get Your Backend URL

### 6.1 Find Public URL

```
Railway Dashboard → Your Project
Look for "Public URL" or "Service URL"

It looks like:
https://purple-harmony-prod-xyz.railway.app
```

### 6.2 Test Backend

```bash
# Test if backend is running:
curl https://your-railway-url/api/health

Expected response:
{"status": "ok"}
```

Or open in browser:
```
https://your-railway-url/api/health
```

### 6.3 Copy This URL!

You'll need it for frontend configuration:
```
BACKEND_URL = https://your-railway-url
```

---

## Step 7: Check Logs

If something doesn't work, check logs:

```
Railway Dashboard → Your Project → Logs tab

Look for:
✅ "Server is running on port"
✅ "Connected to database"
✅ "Listening on port 3000"

Or errors:
❌ "Cannot find module"
❌ "Port already in use"
```

---

## Common Issues & Fixes

### Issue 1: Build Failed

```
Error: npm ERR! ERR! code ENOENT
       npm ERR! File not found
```

**Fix:**
1. Check `package.json` exists
2. Verify `npm install` works locally
3. Redeploy

### Issue 2: Database Error

```
Error: SQLITE_CANTOPEN
```

**Fix:**
1. Ensure `DATABASE_URL=file:./dev.db`
2. Railway allows file storage
3. Or switch to PostgreSQL plugin

### Issue 3: Port Already in Use

```
Error: listen EADDRINUSE :::3000
```

**Fix:**
1. Railway manages ports automatically
2. Remove hardcoded PORT from code
3. Use `process.env.PORT || 3000`

---

## Verify Backend is Working

### Test Endpoints

```bash
# Get health
curl https://your-backend-url/api/health

# Try login (should return error or token)
curl -X POST https://your-backend-url/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test"}'

# Get playlists (might require auth)
curl https://your-backend-url/api/playlists
```

All endpoints should respond (not timeout or 500 error).

---

## Enable CORS for Frontend

Your backend needs CORS enabled. Check `src/index.ts`:

```typescript
import cors from 'cors';

app.use(cors({
  origin: [
    'http://localhost:8081',  // Dev
    'http://localhost:3000',   // Dev
    'https://your-vercel-url.vercel.app',  // Production
  ],
  credentials: true
}));
```

Update the Vercel URL once you deploy frontend.

---

## Database: SQLite vs PostgreSQL

### Current: SQLite (file:./dev.db)
```
✅ No setup needed
✅ Free
✅ Works for demo
⚠️ Not persisted if Railway restarts (ephemeral)
```

### Better: PostgreSQL Plugin
```
✅ Data persists
✅ Production-ready
⚠️ Slightly more complex

To add:
1. Railway Dashboard → + Add
2. Select PostgreSQL
3. Railway auto-configures
4. Update prisma schema provider to "postgresql"
5. Redeploy
```

---

## Auto-Redeploy on Push

Once connected to GitHub:

```bash
# Make changes locally
git add .
git commit -m "Updated API"
git push origin main

# Railway automatically:
✅ Detects push
✅ Rebuilds
✅ Redeploys
✅ New version LIVE! (no manual action needed)
```

---

## Monitoring & Logs

### View Logs
```
Railway Dashboard → Project → Logs

Shows real-time:
- Server startup
- API requests
- Errors
- Database connections
```

### View Metrics
```
Railway Dashboard → Metrics tab

Shows:
- CPU usage
- Memory usage
- Response times
```

---

## SSL/HTTPS

✅ Railway automatically provides HTTPS!

Your URL is:
```
https://your-railway-url  (SECURE! ✅)
```

No additional setup needed.

---

## What to Do Next

After backend is deployed:

1. ✅ Note down your Railway URL
2. ✅ Update frontend `Config.ts` with this URL
3. ✅ Deploy frontend to Vercel
4. ✅ Update CORS in backend with Vercel URL
5. ✅ Test integration

---

## Summary

| Step | Done? |
|------|-------|
| Backend code ready | ✅ |
| Pushed to GitHub | ✅ |
| Created Railway account | ✅ |
| Connected GitHub repo | ✅ |
| Set environment variables | ✅ |
| Deployed backend | ✅ |
| Got Railway URL | ✅ |
| Tested health endpoint | ✅ |

You're done! Backend is LIVE! 🚀

---

## Your Railway URL

```
https://your-backend.railway.app
```

**Keep this safe! You'll need it for frontend.**

---

Next: Deploy frontend to Vercel
