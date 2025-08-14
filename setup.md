# Pakistan Investment Analytics - Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Environment Setup
Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pakistan-investment-analytics
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d
```

### 3. MongoDB Setup (Optional)
The application can run without MongoDB for demo purposes. If you want full functionality:

**Option A: Local MongoDB**
- Install MongoDB locally
- Start MongoDB service
- The app will connect automatically

**Option B: MongoDB Atlas (Cloud)**
- Create a free account at mongodb.com
- Create a cluster
- Get connection string and update MONGODB_URI in .env

**Option C: Run without Database**
- The app will work with mock data
- Some features will be limited

### 4. Start the Application
```bash
# Start both frontend and backend
npm run dev

# Or start separately:
npm run server  # Backend only (port 5000)
npm run client  # Frontend only (port 3000)
```

### 5. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

### 6. Demo Login
Since registration requires database, use these demo credentials:
- Email: demo@example.com
- Password: demo123

## Troubleshooting

### Rate Limiting Error
If you see "X-Forwarded-For" errors, it's fixed in the latest version with `app.set('trust proxy', 1)`.

### MongoDB Connection Timeout
- Check if MongoDB is running
- Verify connection string in .env
- The app will continue running with limited functionality if DB is unavailable

### Frontend Build Issues
- Make sure all dependencies are installed: `cd client && npm install`
- Check if PostCSS config exists: `client/postcss.config.js`
- Verify Tailwind config: `client/tailwind.config.js`

### Port Already in Use
- Change PORT in .env file
- Or kill existing processes on ports 3000/5000

## Development Notes

### Project Structure
```
pakistan-investment-analytics/
├── server.js              # Express server
├── package.json           # Backend dependencies
├── .env                   # Environment variables
├── models/                # MongoDB schemas
├── routes/                # API endpoints
├── middleware/            # Auth & security
└── client/                # React frontend
    ├── src/
    ├── public/
    └── package.json       # Frontend dependencies
```

### Available Scripts
- `npm run dev` - Start both frontend and backend
- `npm run server` - Backend only
- `npm run client` - Frontend only
- `npm start` - Production server
- `npm run build` - Build frontend for production

### API Endpoints
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/psx/stocks` - PSX stocks data
- `GET /api/gold/prices` - Gold prices
- `GET /api/crypto/prices` - Crypto prices
- `GET /api/analytics/dashboard` - Dashboard data

## Production Deployment

### Environment Variables
Update .env for production:
```env
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_strong_production_secret
```

### Build Frontend
```bash
cd client
npm run build
cd ..
```

### Start Production Server
```bash
npm start
```

The built React app will be served from the Express server.