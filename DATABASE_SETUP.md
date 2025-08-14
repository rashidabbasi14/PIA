# Database Setup Guide - Pakistan Investment Analytics

## 🚀 Quick Database Setup (Recommended)

### One-Command Setup
```bash
# This will install dependencies, setup frontend, and initialize database
npm run setup
```

### Manual Step-by-Step Setup
```bash
# 1. Install backend dependencies
npm install

# 2. Install frontend dependencies
cd client && npm install && cd ..

# 3. Initialize database with sample data
npm run init-db
```

## 🗄️ What Gets Created

### Collections Created:
1. **users** - User accounts and profiles
2. **investments** - All investment records

### Sample Data Included:

#### 👤 Sample Users:
1. **Demo User**
   - Email: `demo@example.com`
   - Password: `demo123`
   - Role: User
   - Complete investment portfolio

2. **Ahmed Khan**
   - Email: `ahmed.khan@example.com`
   - Password: `demo123`
   - Role: User
   - Advanced investor profile

3. **Admin User**
   - Email: `admin@example.com`
   - Password: `demo123`
   - Role: Admin
   - Full system access

#### 💰 Sample Investments (for Demo User):

**PSX Stocks:**
- OGDC (Oil & Gas Development Company) - 1,000 shares
- LUCKY (Lucky Cement Limited) - 500 shares

**Gold Investment:**
- 24K Gold - 50 grams from Karachi Gold Market

**Cryptocurrency:**
- Bitcoin - 0.5 BTC (PKR equivalent)

**Bank Account:**
- HBL Savings Account - PKR 525,000

**Mutual Fund:**
- Al Meezan Mutual Fund - 2,000 units

**Forex:**
- USD/PKR position - $1,000

### Database Indexes Created:
- User email (unique)
- User CNIC (sparse)
- Investment userId + type
- Investment symbol
- Investment purchase date
- Performance last updated

## 🔧 Database Configuration

### Environment Variables Required:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

### Supported MongoDB Options:
- **MongoDB Atlas** (Cloud - Recommended)
- **Local MongoDB** Installation
- **Docker MongoDB** Container

## 📋 Verification Steps

### 1. Check Database Connection
```bash
npm run init-db
```

**Expected Output:**
```
✅ MongoDB connected successfully
✅ Sample users created successfully
✅ Sample investments created successfully
✅ Database indexes created successfully
✅ Database initialization completed successfully!
```

### 2. Start Application
```bash
npm run dev
```

**Expected Console Output:**
```
MongoDB connected successfully: your-cluster-name
Server running on port 5000
```

### 3. Test Login
- Go to: http://localhost:3000
- Email: `demo@example.com`
- Password: `demo123`
- Should see dashboard with sample investments

## 🔍 Database Schema

### User Schema:
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  cnic: String,
  dateOfBirth: Date,
  address: {
    street: String,
    city: String,
    province: String,
    postalCode: String,
    country: String
  },
  investmentProfile: {
    riskTolerance: String,
    investmentGoals: [String],
    monthlyIncome: Number,
    investmentBudget: Number,
    investmentExperience: String
  },
  preferences: {
    currency: String,
    language: String,
    notifications: Object
  },
  role: String,
  status: String,
  isEmailVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Investment Schema:
```javascript
{
  userId: ObjectId,
  type: String, // PSX, Gold, Crypto, Forex, Savings, etc.
  name: String,
  symbol: String,
  quantity: Number,
  purchasePrice: Number,
  currentPrice: Number,
  purchaseDate: Date,
  currency: String,
  
  // Type-specific data
  psxData: Object,
  goldData: Object,
  cryptoData: Object,
  forexData: Object,
  accountData: Object,
  mutualFundData: Object,
  
  // Calculated fields
  totalInvestment: Number,
  currentValue: Number,
  profitLoss: Number,
  profitLossPercentage: Number,
  
  // Transaction history
  transactions: [Object],
  
  // Performance tracking
  performance: Object,
  
  // Metadata
  dataSource: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🛠️ Troubleshooting

### Issue: "Database initialization failed"
**Solutions:**
1. Check MongoDB connection string in `.env`
2. Ensure MongoDB service is running
3. Verify network connectivity
4. Check database permissions

### Issue: "Users already exist"
**Solution:**
```bash
# This is normal - script skips creation if data exists
# To reset database, drop collections manually:
# In MongoDB shell: db.users.drop(); db.investments.drop();
```

### Issue: "Connection timeout"
**Solutions:**
1. Check internet connection
2. Verify MongoDB Atlas IP whitelist
3. Confirm database credentials
4. Try local MongoDB instead

## 🔄 Reset Database

### To Reset All Data:
```javascript
// In MongoDB shell or Compass:
use pakistan-investment-analytics
db.users.drop()
db.investments.drop()

// Then run initialization again:
npm run init-db
```

### To Add More Sample Data:
Edit `scripts/initDatabase.js` and add more entries to the sample arrays, then run:
```bash
npm run init-db
```

## 📊 Database Statistics

After initialization, you'll have:
- **3 Users** (Demo, Ahmed, Admin)
- **6 Investments** (Various types for demo user)
- **Multiple Transactions** (Buy/sell history)
- **Complete Indexes** (Optimized queries)

## 🔗 Next Steps

1. **✅ Database Setup Complete**
2. **Start Application:** `npm run dev`
3. **Login:** http://localhost:3000
4. **Explore Features:** Add more investments, view analytics
5. **Customize:** Modify sample data as needed

Your Pakistan Investment Analytics database is now fully configured with realistic sample data!