# Purple Harmony - Production Deployment Guide

## Recommended Setup (FREE + CHEAP)

### Architecture
```
Frontend (React Native Web)  →  Vercel (FREE)
Backend (Node.js + SQLite)  →  Railway ($5/month or free tier)
Database (SQLite)           →  Local on Railway
Domain                      →  Optional (Vercel gives free domain)
```

**Total Monthly Cost:** $0-5

---

## Option 1: RECOMMENDED (Easiest)

### Backend: Railway.app

Railway is perfect for deploying Node.js apps. Free for first $5 credit/month.

#### Step 1: Prepare Backend for Production

1. **Check your backend code is ready:**
```bash
cd d:\music\backend
npm run build  # Verify it builds
```

2. **Create `.railwayignore` file** in backend folder:
```
node_modules
.env.local
*.log
dist
```

3. **Update `package.json`** to specify Node version:
```json
{
  "engines": {
    "node": "18.x"
  },
  "scripts": {
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts",
    "build": "tsc"
  }
}
```

#### Step 2: Deploy to Railway

1. **Go to https://railway.app**
2. **Click "Start New Project"**
3. **Select "Deploy from GitHub"** (or upload ZIP)
4. **Connect your GitHub account** (or create free account)
5. **Select your music repository**
6. **Railway auto-detects Node.js project**
7. **It will deploy automatically!**

#### Step 3: Set Environment Variables on Railway

Railway automatically detects and sets up:
- PORT (Railway's port)
- DATABASE_URL (for Postgres if you add it)

But you need to set:

1. Go to Railway Dashboard → Your Project → Variables
2. Add these:
```
DATABASE_URL=file:./dev.db
PORT=3000
JWT_SECRET=your_super_secret_key_here_at_least_32_chars
YOUTUBE_API_KEY=your_youtube_api_key
JIOSAAVN_API=https://api.jiosaavn.com
```

#### Step 4: Get Your Backend URL

Railway gives you a public URL like:
```
https://purple-harmony-backend.railway.app
```

Copy this - you'll need it for the frontend.

---

### Frontend: Vercel

Vercel is perfect for React/Expo web apps. FREE tier works great.

#### Step 1: Prepare Frontend for Production

1. **Update API URL in frontend:**

Open `d:\music\frontend\src\constants\Config.ts`:
```typescript
export const API_URL = process.env.REACT_APP_API_URL || 'https://purple-harmony-backend.railway.app/api';
```

2. **Build the frontend:**
```bash
cd d:\music\frontend
npm run build
# Creates: frontend/.expo/web
```

#### Step 2: Deploy to Vercel

**Option A: Using Vercel CLI (Easiest)**

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy:**
```bash
cd d:\music\frontend
vercel
```

3. **Follow the prompts:**
   - Create free Vercel account (if needed)
   - Confirm project name
   - Select "Expo" or "Web" framework
   - Vercel deploys automatically!

**Option B: Using GitHub**

1. **Push your code to GitHub**
2. **Go to vercel.com**
3. **Click "New Project"**
4. **Import your GitHub repository**
5. **Select `frontend` folder**
6. **Add environment variables:**
   - `REACT_APP_API_URL` = `https://purple-harmony-backend.railway.app/api`
7. **Deploy!**

#### Step 3: Get Your Frontend URL

Vercel gives you a free URL like:
```
https://purple-harmony.vercel.app
```

**That's your app!** 🎉

---

## Option 2: Alternative (More Control)

If you want more control, use:

**Backend:** Render.com or Heroku
**Frontend:** Netlify

### Render.com (Backend)
- Free tier available
- Go to render.com → "New Web Service"
- Connect GitHub
- Select Node.js
- Deploy

### Netlify (Frontend)
- Free tier available
- Go to netlify.com → "New site from Git"
- Connect GitHub
- Select `frontend` folder
- Deploy

---

## Database Setup

### Option A: Keep SQLite (Recommended for demo)
- SQLite file stored locally on Railway
- Works great for small databases
- No extra cost
- Backup: Download from Railway dashboard

### Option B: Upgrade to PostgreSQL
1. **On Railway Dashboard:**
   - Click "+" → Add Plugin → PostgreSQL
   - Railway creates PostgreSQL database
   - Get connection string automatically

2. **Update `package.json`:**
```bash
npm install @prisma/client@latest
```

3. **Update Prisma schema** (d:\music\backend\prisma\schema.prisma):
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

4. **Redeploy to Railway**

---

## Step-by-Step Deployment

### QUICK START (15 minutes)

#### 1. Prepare Backend (2 min)
```bash
cd d:\music\backend
npm run build
```

#### 2. Deploy Backend to Railway (5 min)
- Go to railway.app
- Click "New Project" → "Deploy from GitHub"
- Connect to your repo
- Railway auto-deploys
- Copy your backend URL: `https://your-backend.railway.app`

#### 3. Prepare Frontend (2 min)
```bash
cd d:\music\frontend
# Update API_URL in Config.ts to your Railway URL
npm run build
```

#### 4. Deploy Frontend to Vercel (3 min)
```bash
npm install -g vercel
vercel
```
Follow prompts, done!

#### 5. Test (3 min)
- Open your Vercel URL on mobile browser
- Test all features
- Play music
- Minimize browser
- ✅ Should work!

---

## Full Deployment Checklist

### Backend
- [ ] `npm run build` works without errors
- [ ] `.env` has all required variables
- [ ] Database initialized with migrations
- [ ] Connected to Railway
- [ ] Environment variables set on Railway
- [ ] Backend URL copied

### Frontend
- [ ] `npm run build` works
- [ ] `Config.ts` updated with backend URL
- [ ] Build output created
- [ ] Connected to Vercel
- [ ] Environment variables set
- [ ] Frontend URL works on mobile

### Testing
- [ ] Login works
- [ ] Search works (if quota available)
- [ ] Playlists work
- [ ] Favorites work
- [ ] Background audio works on mobile
- [ ] No errors in browser console

---

## Production Configuration

### Backend `.env` (on Railway)
```
DATABASE_URL=file:./dev.db
PORT=3000
JWT_SECRET=generate_random_32_char_string_here
YOUTUBE_API_KEY=your_youtube_key
JIOSAAVN_API=https://api.jiosaavn.com
NODE_ENV=production
```

### Frontend `.env` (on Vercel)
```
REACT_APP_API_URL=https://your-backend.railway.app/api
```

---

## Domain Setup (Optional)

### Option 1: Free Vercel Domain
Vercel gives you free domain:
- `yourproject.vercel.app`
- No additional setup needed!

### Option 2: Custom Domain
1. **Buy domain:** Namecheap, GoDaddy (~$2-5/year)
2. **On Vercel Dashboard:**
   - Project Settings → Domains
   - Add custom domain
   - Point nameservers to Vercel
3. **Vercel auto-generates SSL certificate**
4. **Your app is now at `yourapp.com`**

---

## Cost Breakdown

| Service | Free Tier | Cost |
|---------|-----------|------|
| Vercel | ✅ Full | $0 |
| Railway | ✅ $5 credit/month | $0-5 |
| Netlify | ✅ Full | $0 |
| Custom Domain | ❌ | ~$2-5/year |
| **TOTAL** | | **$0-5/month** |

---

## Troubleshooting

### Frontend Can't Connect to Backend
```
Error: Failed to fetch from API
```
**Fix:**
1. Check backend URL in `Config.ts`
2. Verify backend is running on Railway
3. Check CORS is enabled in backend
4. Check environment variables are set

### Build Fails on Vercel
```
Build error: Cannot find module
```
**Fix:**
1. Check `package.json` has all dependencies
2. Run `npm install` locally to verify
3. Check Node version matches
4. Redeploy

### Database Not Persisting
**If using Railway's ephemeral storage:**
- Railway deletes files on restart
- **Solution:** Use PostgreSQL plugin instead of SQLite

---

## After Deployment

### URL to Share
```
Frontend: https://purple-harmony.vercel.app
(Mobile browser: Same URL works on phone!)
```

### Credentials
```
Email: demo@example.com
Password: password123
```

### Monitor Your App
- **Vercel:** Dashboard shows logs and analytics
- **Railway:** Dashboard shows real-time logs
- Check logs if something breaks

### Updating Code
1. **Push to GitHub**
2. **Vercel auto-redeploys on push**
3. **Railway auto-redeploys on push**
4. **Your app updates automatically!**

---

## YouTube API Quota Issue

On production, you'll quickly hit free tier quota (10,000/day).

### Solutions:
1. **Option A: Use JioSaavn primarily**
   - Set JioSaavn as primary source
   - Use YouTube as fallback
   - Doesn't have quota limits

2. **Option B: Upgrade YouTube API**
   - Pay $5-10/month
   - Get much higher quota
   - Go to Google Cloud Console → APIs → YouTube Data API v3

3. **Option C: Cache search results**
   - Cache trending songs
   - Reduce search API calls
   - More work to implement

---

## Security for Production

### Add These:

1. **HTTPS** (Automatic on Vercel/Railway)
2. **CORS Configuration** (Update backend):
```typescript
app.use(cors({
  origin: ['https://your-frontend-url.vercel.app'],
  credentials: true
}));
```

3. **Rate Limiting:**
```bash
npm install express-rate-limit
```

4. **Environment Variables** (Never commit .env)
5. **JWT Secret** (Use strong random string)

---

## Deployment Summary

### In 5 Minutes:
1. ✅ Push code to GitHub (if not already)
2. ✅ Deploy backend to Railway
3. ✅ Update frontend API URL
4. ✅ Deploy frontend to Vercel
5. ✅ Test on mobile browser

### Your app is now LIVE! 🚀

Share the Vercel URL with anyone, they can use it on their mobile browser!

---

## Next Steps

1. **Choose Platform** (Recommended: Railway + Vercel)
2. **Follow Step-by-Step above**
3. **Test on real mobile browser**
4. **Share URL with friends/reviewers**

---

**Good luck with deployment! 🎵**

Questions? Check logs on Vercel/Railway dashboards for error messages.
