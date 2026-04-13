# 🚀 DukaPro Quick Start Guide

## What You'll Have at the End
- ✅ Frontend running on port 5173
- ✅ Backend API running on port 5000
- ✅ MongoDB connected
- ✅ Full prototype working locally
- ✅ Ready to deploy on Vercel

---

## 1️⃣ MongoDB Setup (5 minutes)

### Create Free MongoDB Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Sign Up"
3. Create account with Google or email

### Create Database
1. Click "Build a Database"
2. Select **M0 Free tier** (free forever)
3. Choose cloud provider (AWS recommended)
4. Select region close to you
5. Click "Create Deployment"

### Get Connection String
1. Click "Drivers"
2. Copy the connection string that looks like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Update Project
1. Open `.env` file in VS Code
2. Replace `MONGODB_URI` with the connection string from MongoDB
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/dukapro
   ```
3. Save

---

## 2️⃣ Run Frontend & Backend Locally

### Method A: Default (2 Terminals)

**Terminal 1 - Backend**
```bash
npm run server:dev
```
- Should show: `✅ MongoDB connected — cluster0.abc123.mongodb.net`
- Backend running on http://localhost:5000

**Terminal 2 - Frontend**
```bash
npm run dev
```
- Should show: `VITE v4.5.14 ready in XXX ms`
- Frontend running on http://localhost:5173

### Method B: One Command
```bash
./start.sh
# Or on Windows:
bash start.sh
```

### Test It's Working
1. Open http://localhost:5173 in browser
2. You should see the DukaPro inventory app
3. Try to create an item
4. Check http://localhost:5000/health
   - Should show: `{"status":"ok","mongoDB":"connected",...}`

---

## 3️⃣ Vercel Deployment

### Create Vercel Account
1. Go to https://vercel.com
2. Click "Sign Up"
3. Choose "GitHub"
4. Authorize Vercel to access your GitHub

### Deploy DukaPro
1. In Vercel, click "Add New..." → "Project"
2. Search for "DukaPro" repository
3. Click "Import"

### Set Environment Variables
1. In Vercel project, go to **Settings** → **Environment Variables**
2. Add these variables:

| Name | Value |
|------|-------|
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster0.mongodb.net/dukapro` |
| `JWT_SECRET` | `your-secret-key-here` |
| `MPESA_ENV` | `sandbox` |
| `MPESA_CONSUMER_KEY` | `your-key` |
| `MPESA_CONSUMER_SECRET` | `your-secret` |
| `STRIPE_SECRET_KEY` | `sk_test_xxx` |

3. Click "Deploy"
4. Wait for deployment to complete (~2-3 minutes)
5. Get your Vercel URL from the deployment URL

### Access Deployed App
- Your app will be at: `https://dukapro.vercel.app`

---

## 📝 Important Files

| File | Purpose |
|------|---------|
| `.env` | Local development config (DON'T COMMIT) |
| `.env.example` | Template (safe to commit) |
| `vercel.json` | Deployment configuration |
| `DEPLOYMENT.md` | Detailed deployment guide |
| `server.js` | Express backend |
| `src/App.jsx` | React frontend |

---

## ✅ Checklist

### Local Development
- [ ] MongoDB Atlas account created
- [ ] `.env` updated with MongoDB URI
- [ ] Backend starts without errors
- [ ] Frontend loads at http://localhost:5173
- [ ] Can create inventory items
- [ ] Health check endpoint works

### Ready to Deploy
- [ ] All code committed to GitHub
- [ ] Vercel account created
- [ ] Project imported to Vercel
- [ ] Environment variables set in Vercel
- [ ] Deployment completed successfully

---

## 🆘 Troubleshooting

### Backend won't start
```
Error: Cannot find module 'mongodb'
```
**Solution:** Run `npm install`

### Frontend shows blank screen
- Check browser console for errors (F12)
- Ensure backend is running
- Verify `.env` CLIENT_URL is correct

### MongoDB connection failed
```
Error: connect ECONNREFUSED
```
**Solution:**
- Verify MongoDB URI is correct
- Check IP whitelist in MongoDB Atlas (allow 0.0.0.0/0)
- Ensure database user credentials are correct

### Port 5173 already in use
```bash
# Kill process using port
lsof -ti:5173 | xargs kill -9
```

### Port 5000 already in use
```bash
# Kill process using port
lsof -ti:5000 | xargs kill -9
```

---

## 📱 What to Test

Once everything is running:

1. **Create Item**
   - Add a product with name, price, stock

2. **Record Sale**
   - Record a sale - inventory should decrease

3. **View Analytics**
   - Check dashboard metrics

4. **User Auth**
   - Register new user
   - Login with credentials

5. **Payment**
   - Test M-Pesa payment flow (sandbox mode)

---

## 🎉 You're Done!

Your DukaPro prototype is now:
- ✅ Running locally with MongoDB
- ✅ Deployed on Vercel
- ✅ Production-ready
- ✅ Scalable and secure

**Next Steps:**
- Configure M-Pesa production credentials
- Set up Stripe payment processing
- Add more inventory items to the database
- Customize styling/branding
- Deploy to production when ready

---

**Need Help?**
- Check `DEPLOYMENT.md` for detailed instructions
- See `.env.example` for all available variables
- Check browser console (F12) for error messages
