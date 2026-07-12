# Domain Setup - OPTIONAL (But Recommended!)

## Do You Need a Custom Domain?

### NO - Free Option (Good for Demo/School)
```
https://purple-harmony-xyz.vercel.app
✅ Works perfectly
✅ Completely free
✅ Easy to remember with short name
✅ Good enough for FYP presentation
```

### YES - Custom Domain (Professional)
```
https://purpleharmony.com
✅ Looks professional
✅ Easy to remember
✅ Shows ownership
⚠️ Costs $2-15/year
```

**For your Final Year Project, the free Vercel domain is perfectly fine!**

---

## Skip to Testing (Recommended)

If you don't need a custom domain, you can skip this and go to:
**→ Test Deployment on Mobile Browser**

---

## But If You Want a Custom Domain...

## Step 1: Buy a Domain

### Recommended Registrars (Cheap)

**Namecheap** - https://namecheap.com
- `.com` = ~$8.88/year
- `.app` = ~$10/year
- Easiest integration with Vercel

**GoDaddy** - https://godaddy.com
- `.com` = ~$9.99/year
- More expensive but known brand

**Google Domains** - https://domains.google
- `.com` = ~$12/year
- Integrates well with Google services

### Buying Steps

```
1. Go to registrar website
2. Search for your domain name
3. Add to cart
4. Checkout (pay ~$5-15/year)
5. Verify email
6. You own the domain!
```

---

## Step 2: Connect Domain to Vercel

### 2.1 Go to Vercel Dashboard

```
Your Project → Settings → Domains
```

### 2.2 Add Domain

```
1. Click "Add"
2. Enter your domain name
3. Click "Add"
```

### 2.3 Configure DNS

Vercel shows instructions:

```
Option A: Change Nameservers (Easier)
  Vercel gives you nameservers to use:
  - ns1.vercel-dns.com
  - ns2.vercel-dns.com
  
  Go to registrar settings:
  - Update nameservers to Vercel's
  - Wait 24-48 hours for DNS propagation
  - Done! Your domain works!

Option B: Add CNAME Records (Manual)
  Vercel shows exact CNAME records
  Add them to registrar DNS settings
  Wait 24-48 hours
  Done!
```

### 2.4 Verify Domain

```
Vercel dashboard shows status:
🟡 Pending (waiting for DNS)
🟢 Active (domain works!)

Takes 5 minutes to 48 hours
Usually 15-30 minutes
```

---

## Step 3: SSL Certificate

✅ **Vercel auto-generates SSL!**

```
Once domain is active:
✅ https://yourdomain.com (HTTPS)
✅ SSL certificate auto-generated
✅ Secure connection automatically
✅ No extra setup needed
```

---

## Step 4: Redirect www to Non-www

If you bought `example.com`, make sure:
- `example.com` → YOUR APP ✅
- `www.example.com` → YOUR APP ✅

Vercel handles this automatically!

---

## Troubleshooting Domain

### Issue 1: Domain Not Working After 24 Hours

```
DNS propagation might be slow
Try:
1. Clear browser cache (Ctrl+Shift+Delete)
2. Try incognito/private window
3. Wait another 24 hours
4. Restart your router
```

### Issue 2: HTTPS Not Working

```
Try:
1. Wait 24 hours for SSL
2. Check "Force HTTPS" in Vercel settings
3. Clear cache and retry
```

### Issue 3: DNS Showing Wrong Nameservers

```
Go back to registrar:
1. Login to registrar
2. Find DNS/Nameserver settings
3. Remove old nameservers
4. Add Vercel's nameservers
5. Wait 24 hours
```

---

## What You Get With Custom Domain

### Before
```
https://purple-harmony-xyz.vercel.app
```

### After
```
https://purpleharmony.com
```

### Benefits
✅ Professional looking
✅ Easy to remember
✅ Can put in resume/portfolio
✅ Shows you own the app

---

## Cost

```
Domain registration: $2-15/year
Vercel hosting: FREE
Railway backend: $0-5/month

Total: $5-35/year + $0-60/year hosting
```

Very affordable!

---

## For Your FYP

**You don't NEED a custom domain!**

The free Vercel domain works perfectly:
```
https://purple-harmony-xyz.vercel.app
```

Presenters won't care if it's `.vercel.app` or `.com` - they'll care about:
✅ Does the app work?
✅ Are all features working?
✅ Is it deployed to production?

The free domain is enough! ✅

---

## Skip Custom Domain?

**YES** → Go to: **Test Deployment on Mobile Browser**
**NO** → Follow steps above, then go to testing

---

## Summary

| Option | Cost | Time | Recommendation |
|--------|------|------|-----------------|
| Free Vercel Domain | $0 | 0 min | ✅ FOR FYP |
| Custom Domain | $2-15/yr | 30 min setup | For portfolio |

---

**Recommendation: Use free domain for FYP, add custom domain later if you want!**
