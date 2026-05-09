# SmartBank Voice Assistant - Secure Deployment Guide

## 🔒 Security Overview

Your Cohere API key is now secured using Vercel serverless functions. The API key is never exposed in frontend code or browser DevTools.

---

## 📋 What Changed

### ✅ Completed Security Changes

1. **Created Serverless Function** (`api/cohere.js`)
   - Handles all Cohere API calls securely
   - API key stored in Vercel Environment Variables
   - Never exposed to frontend

2. **Updated Frontend Files**
   - `index.html` - Removed API key, now calls `/api/cohere`
   - `assistant.js` - Removed API key, now calls `/api/cohere`
   - `voiceAssistant.js` - Removed API key, now calls `/api/cohere`

3. **Configuration Files**
   - `.env.example` - Template for environment variables
   - `vercel.json` - Vercel deployment configuration
   - `.gitignore` - Already excludes `.env` files

---

## 🚀 Deployment Instructions

### Step 1: Add Your API Key to Vercel

1. **Push your code to GitHub** (if not already done)
2. **Go to Vercel Dashboard**: https://vercel.com/dashboard
3. **Import your repository**
4. **Configure Environment Variables**:
   - Go to Settings → Environment Variables
   - Add: `COHERE_API_KEY`
   - Value: Your Cohere API key (get from https://dashboard.cohere.ai/api-keys)
   - Select: `Production`, `Preview`, `Development`

5. **Deploy**
   - Click "Deploy"
   - Vercel will build and deploy your site

### Step 2: Verify Deployment

1. **Visit your Vercel URL**
2. **Open DevTools** (F12)
3. **Go to Network tab**
4. **Test voice assistant**
5. **Verify**: You should see requests to `/api/cohere` NOT to Cohere directly
6. **Check**: No API key appears in browser

---

## 🛡️ Security Verification

### ✅ GitHub Secret Scanning

Your repository will NOT be blocked by GitHub secret scanning because:
- No API keys in any frontend files
- API key only in Vercel Environment Variables (not in code)
- `.env` files are excluded by `.gitignore`

### ✅ Browser Security

API key is NEVER exposed because:
- Frontend calls `/api/cohere` (your own endpoint)
- Serverless function calls Cohere API with the key
- Key never reaches the browser

---

## 📁 File Structure

```
Bank manage/
├── api/
│   └── cohere.js          # Serverless function (secure)
├── index.html             # Main app (no API key)
├── assistant.js           # Voice assistant (no API key)
├── voiceAssistant.js      # Voice assistant (no API key)
├── .env.example           # Environment template
├── .gitignore             # Excludes .env files
├── vercel.json            # Vercel configuration
└── DEPLOYMENT_SECURITY.md # This file
```

---

## 🔧 Local Development

For local development without Vercel:

1. **Create `.env` file**:
   ```bash
   cp .env.example .env
   ```

2. **Add your API key to `.env`**:
   ```
   COHERE_API_KEY=cohere_YRlYQIXv5yuyChSYwThmE7y2OxW2USqzz5kI78S03aQjxJ
   ```

3. **Use a local server** (Vercel CLI or similar):
   ```bash
   npm install -g vercel
   vercel dev
   ```

4. **The serverless function will work locally** with the `.env` file

---

## ⚠️ Important Notes

1. **NEVER commit `.env` file** - it's in `.gitignore`
2. **NEVER share your API key** - only add to Vercel Environment Variables
3. **Always use HTTPS** - Required for Web Speech API
4. **Test on localhost** before deploying - Voice API requires HTTPS or localhost

---

## 🔄 Rolling Back

If you need to revert changes:

```bash
git checkout HEAD~1 index.html
git checkout HEAD~1 assistant.js
git checkout HEAD~1 voiceAssistant.js
```

---

## 🎯 Checklist Before Deploy

- [ ] API key removed from all frontend files
- [ ] Serverless function created at `api/cohere.js`
- [ ] `.env.example` file created
- [ ] `.gitignore` includes `.env`
- [ ] `vercel.json` created
- [ ] Repository pushed to GitHub
- [ ] API key added to Vercel Environment Variables
- [ ] Voice assistant tested locally
- [ ] Deployed to Vercel
- [ ] Voice assistant tested on production

---

## 📞 Support

If you encounter issues:

1. **Check Vercel logs** for serverless function errors
2. **Verify API key** in Vercel Environment Variables
3. **Check browser console** for frontend errors
4. **Verify HTTPS** is enabled on production

---

## ✨ Summary

Your Cohere API key is now production-ready and secure. The voice assistant will work exactly the same, but your API key is protected from exposure.

**Deployment URL:** Your Vercel URL after deployment
**Serverless Endpoint:** `https://your-domain.vercel.app/api/cohere`
