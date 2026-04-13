# DukaPro Deployment Setup Guide

## Step 1: MongoDB Setup

### Option A: MongoDB Cloud (Recommended for Production)

1. **Create Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free

2. **Create Cluster**
   - Click "Create Deployment"
   - Select "M0 Free" tier
   - Choose your cloud provider (AWS, Google Cloud, or Azure)
   - Select region closest to you

3. **Setup Security**
   - Create database user credentials
   - Allow access from anywhere (0.0.0.0/0) for development
   - In production, restrict to your Vercel IP

4. **Get Connection String**
   - Click "Connect"
   - Choose "Drivers"
   - Copy connection string: `mongodb+srv://username:password@cluster.mongodb.net/dukapro?retryWrites=true&w=majority`

5. **Update .env**
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dukapro
   ```

### Option B: Local MongoDB (Development Only)

```bash
# Install MongoDB
brew install mongodb-community  # macOS
sudo apt-get install mongodb    # Linux

# Start MongoDB
brew services start mongodb-community  # macOS
sudo systemctl start mongodb           # Linux

# Update .env
MONGODB_URI=mongodb://localhost:27017/dukapro
```

---

## Step 2: Environment Variables Setup

Create `.env` file in project root:

```env
# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb+srv://your_user:your_password@cluster.mongodb.net/dukapro

# JWT
JWT_SECRET=your_very_secure_random_string_here

# M-Pesa
MPESA_ENV=sandbox
MPESA_CONSUMER_KEY=your_consumer_key
MPESA_CONSUMER_SECRET=your_consumer_secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your_passkey
MPESA_CALLBACK_URL=https://yourdomain.com/api/payments/mpesa/callback

# Stripe
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret
```

---

## Step 3: Run Locally

### Terminal 1 - Backend Server
```bash
npm run server:dev
# Runs on http://localhost:5000
```

### Terminal 2 - Frontend Development
```bash
npm run dev
# Runs on http://localhost:5173
```

### Access Application
- Frontend: http://localhost:5173
- API: http://localhost:5000/api
- Health Check: http://localhost:5000/health

---

## Step 4: Vercel Deployment

### Option A: Deploy via VS Code Git Extension (Easiest)

1. **Ensure code is committed to GitHub**
   - All changes should be pushed to your repository
   - Visit: https://github.com/jasonMwaurambugua/DukaPro

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Sign up with GitHub
   - Click "Import Project" → select DukaPro repository

3. **Configure Environment Variables**
   - In Vercel dashboard, go to Settings → Environment Variables
   - Add all variables from `.env`:
     - `MONGODB_URI`
     - `JWT_SECRET`
     - `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`
     - `STRIPE_SECRET_KEY`
     - etc.

4. **Deploy**
   - Click "Deploy"
   - Vercel builds and deploys automatically
   - Access at: `https://dukapro.vercel.app`

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Follow prompts to set environment variables
```

---

## Step 5: MongoDB Atlas Configuration for Production

1. **Create Database User**
   - Atlas Dashboard → Security → Database Access
   - Click "Add New Database User"
   - Username: `dukapro`
   - Password: (auto-generate strong one)
   - Add User

2. **Whitelist IP Addresses**
   - Atlas Dashboard → Security → Network Access
   - Click "Add IP Address"
   - For development: `0.0.0.0/0` (anywhere)
   - For production: Add Vercel IP ranges:
     - `76.75.126.0/24`
     - `52.89.214.238/32`

3. **Create Database**
   - Collections → Create Database
   - Database name: `dukapro`
   - Collection name: `items`

---

## Quick Start Commands

### Development Mode (All-in-One)
```bash
# Terminal 1
npm run dev

# Terminal 2
npm run server:dev
```

### Production Build & Run
```bash
npm run prod
```

### Just Build Frontend
```bash
npm run build
# Output in /dist folder
```

---

## Post-Deployment Checklist

- [ ] Frontend loads at Vercel URL
- [ ] Backend API responds to health check
- [ ] MongoDB connection successful
- [ ] Can create/read items in inventory
- [ ] Authentication working (register/login)
- [ ] Sales transactions process correctly
- [ ] Payment APIs configured
- [ ] Environment variables secured in Vercel

---

## Troubleshooting

### MongoDB Connection Error
- Verify MongoDB URI in .env
- Check IP whitelist in MongoDB Atlas
- Ensure database user credentials are correct

### CORS Errors
- Check `CLIENT_URL` in .env matches frontend domain
- Verify CORS origins in server.js

### Env Variables Not Loading
- Ensure .env file exists in project root
- Variables in Vercel Dashboard take precedence
- Restart server after updating .env

### Build Fails
- Run `npm install` to ensure all dependencies
- Check Node version: `node --version` (need v16+)
- Clear cache: `rm -rf node_modules && npm install`

---

## Support Resources

- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
- [Vercel Deployment](https://vercel.com/docs)
- [Express.js Guide](https://expressjs.com/)
- [React Docs](https://react.dev/)
