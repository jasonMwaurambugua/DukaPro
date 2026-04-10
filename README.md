# DukaPro - Inventory Management System

Production-ready inventory management application built with React, Express, and MongoDB.

## Features
- **Inventory Management**: Add, update, delete items with real-time tracking
- **Sales Processing**: Track sales with automatic inventory deduction
- **Expense Tracking**: Monitor business expenses
- **User Authentication**: JWT-based secure authentication
- **Payment Integration**: M-Pesa and Stripe payment processing
- **Analytics Dashboard**: Real-time business metrics

## Prerequisites
- Node.js >= 18.x
- MongoDB 4.4+
- npm or yarn

## Installation

### 1. Clone and Install
```bash
git clone <repository-url>
cd dukapro
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

Update `.env` with your production values:
- MongoDB connection string (Atlas recommended)
- JWT secret key (generate a secure random string)
- M-Pesa API credentials
- Stripe API keys

## Development

Start the development server:
```bash
npm run dev          # React frontend (Vite)
npm run server:dev   # Express backend with hot reload
```

## Production Build

### Build Frontend
```bash
npm run build
```

### Start Server
```bash
npm start
```

Or use the combined command:
```bash
npm run prod  # Builds frontend and starts server
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile (protected)

### Items
- `GET /api/items` - List all items
- `POST /api/items` - Create new item
- `PATCH /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

### Sales
- `POST /api/sales` - Record sale (deducts inventory)
- `GET /api/sales` - Get sales history
- `PATCH /api/sales/:id` - Update sale

### Expenses
- `POST /api/expenses` - Record expense
- `GET /api/expenses` - Get expense history

### Payments
- `POST /api/payments/mpesa/stkpush` - Initiate M-Pesa payment
- `POST /api/payments/stripe/intent` - Create Stripe payment intent

## Deployment

### MongoDB Atlas
1. Create a cluster at mongodb.com/cloud/atlas
2. Generate connection string
3. Update `MONGODB_URI` in `.env`

### Environment Variables for Production
```
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dukapro
JWT_SECRET=<generate-secure-random-string>
MPESA_ENV=production
MPESA_CONSUMER_KEY=<your-key>
MPESA_CONSUMER_SECRET=<your-secret>
STRIPE_SECRET_KEY=sk_live_<your-key>
```

### Options for Hosting
- **Render.com** - Free tier available
- **Railway.app** - Simple deployment
- **Heroku** - Production-ready (paid)
- **AWS** - EC2/ECS for scaling

## Security Checklist
- [ ] Change JWT_SECRET before deployment
- [ ] Use strong MongoDB password
- [ ] Enable HTTPS in production
- [ ] Set secure CORS origin
- [ ] Rotate API credentials regularly
- [ ] Enable rate limiting (already configured)
- [ ] Use helmet.js for headers (already enabled)

## Error Handling
All API errors return standardized format:
```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

## Monitoring
Health check endpoint: `GET /health`

## License
Private - All Rights Reserved
