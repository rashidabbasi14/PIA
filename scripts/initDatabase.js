const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Investment = require('../models/Investment');

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pakistan-investment-analytics', {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Create sample users
const createSampleUsers = async () => {
  try {
    console.log('🔄 Creating sample users...');
    
    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log('ℹ️  Users already exist, skipping user creation');
      return;
    }

    // Hash password for demo user
    const hashedPassword = await bcrypt.hash('demo123', 12);

    const sampleUsers = [
      {
        firstName: 'Demo',
        lastName: 'User',
        email: 'demo@example.com',
        password: hashedPassword,
        phone: '03001234567',
        cnic: '12345-1234567-1',
        dateOfBirth: new Date('1990-01-01'),
        address: {
          street: '123 Main Street',
          city: 'Karachi',
          province: 'Sindh',
          postalCode: '75500',
          country: 'Pakistan'
        },
        investmentProfile: {
          riskTolerance: 'Moderate',
          investmentGoals: ['Retirement', 'Wealth Building'],
          monthlyIncome: 150000,
          investmentBudget: 50000,
          investmentExperience: 'Intermediate'
        },
        preferences: {
          currency: 'PKR',
          language: 'en',
          notifications: {
            email: true,
            sms: false,
            push: true
          }
        },
        isEmailVerified: true,
        role: 'user',
        status: 'active'
      },
      {
        firstName: 'Ahmed',
        lastName: 'Khan',
        email: 'ahmed.khan@example.com',
        password: hashedPassword,
        phone: '03219876543',
        cnic: '54321-7654321-2',
        dateOfBirth: new Date('1985-05-15'),
        address: {
          street: '456 Investment Avenue',
          city: 'Lahore',
          province: 'Punjab',
          postalCode: '54000',
          country: 'Pakistan'
        },
        investmentProfile: {
          riskTolerance: 'Aggressive',
          investmentGoals: ['Wealth Building', 'Education'],
          monthlyIncome: 200000,
          investmentBudget: 75000,
          investmentExperience: 'Advanced'
        },
        preferences: {
          currency: 'PKR',
          language: 'en'
        },
        isEmailVerified: true,
        role: 'user',
        status: 'active'
      },
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.com',
        password: hashedPassword,
        phone: '03000000000',
        address: {
          street: 'Admin Office',
          city: 'Islamabad',
          province: 'Punjab',
          postalCode: '44000',
          country: 'Pakistan'
        },
        isEmailVerified: true,
        role: 'admin',
        status: 'active'
      }
    ];

    await User.insertMany(sampleUsers);
    console.log('✅ Sample users created successfully');
    
  } catch (error) {
    console.error('❌ Error creating sample users:', error.message);
  }
};

// Create sample investments
const createSampleInvestments = async () => {
  try {
    console.log('🔄 Creating sample investments...');
    
    // Check if investments already exist
    const existingInvestments = await Investment.countDocuments();
    if (existingInvestments > 0) {
      console.log('ℹ️  Investments already exist, skipping investment creation');
      return;
    }

    // Get demo user
    const demoUser = await User.findOne({ email: 'demo@example.com' });
    if (!demoUser) {
      console.log('❌ Demo user not found, skipping investment creation');
      return;
    }

    const sampleInvestments = [
      // PSX Investments
      {
        userId: demoUser._id,
        type: 'PSX',
        subType: 'Equity',
        name: 'Oil & Gas Development Company Limited',
        symbol: 'OGDC',
        quantity: 1000,
        purchasePrice: 82.50,
        currentPrice: 85.50,
        purchaseDate: new Date('2024-01-15'),
        currency: 'PKR',
        psxData: {
          sector: 'Oil & Gas Exploration Companies',
          marketCap: 365000000000,
          peRatio: 4.2,
          dividendYield: 8.5,
          bookValue: 95.30,
          eps: 20.24,
          faceValue: 10
        },
        transactions: [
          {
            type: 'Buy',
            quantity: 1000,
            price: 82.50,
            amount: 82500,
            date: new Date('2024-01-15'),
            fees: 825,
            notes: 'Initial purchase'
          }
        ],
        dataSource: 'API',
        lastSyncAt: new Date()
      },
      {
        userId: demoUser._id,
        type: 'PSX',
        subType: 'Equity',
        name: 'Lucky Cement Limited',
        symbol: 'LUCKY',
        quantity: 500,
        purchasePrice: 510.00,
        currentPrice: 520.00,
        purchaseDate: new Date('2024-02-01'),
        currency: 'PKR',
        psxData: {
          sector: 'Cement',
          marketCap: 145000000000,
          peRatio: 12.3,
          dividendYield: 3.2,
          bookValue: 420.50,
          eps: 42.28,
          faceValue: 10
        },
        dataSource: 'API',
        lastSyncAt: new Date()
      },
      
      // Gold Investment
      {
        userId: demoUser._id,
        type: 'Gold',
        name: 'Gold 24K - 50 grams',
        quantity: 50,
        purchasePrice: 15600,
        currentPrice: 15850,
        purchaseDate: new Date('2024-01-20'),
        currency: 'PKR',
        goldData: {
          purity: '24K',
          weight: 50,
          unit: 'grams',
          dealer: 'Karachi Gold Market',
          certificate: 'KGM-2024-001'
        },
        dataSource: 'Manual'
      },
      
      // Crypto Investment
      {
        userId: demoUser._id,
        type: 'Crypto',
        subType: 'BTC',
        name: 'Bitcoin',
        symbol: 'BTC',
        quantity: 0.5,
        purchasePrice: 11000000, // PKR equivalent
        currentPrice: 12000000,
        purchaseDate: new Date('2024-01-10'),
        currency: 'PKR',
        cryptoData: {
          exchange: 'Binance',
          network: 'Bitcoin',
          walletAddress: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'
        },
        dataSource: 'API'
      },
      
      // Bank Account
      {
        userId: demoUser._id,
        type: 'Savings',
        name: 'HBL - Savings Account',
        quantity: 1,
        purchasePrice: 500000,
        currentPrice: 525000,
        purchaseDate: new Date('2023-12-01'),
        currency: 'PKR',
        accountData: {
          bankName: 'Habib Bank Limited (HBL)',
          accountNumber: '****-****-1234',
          accountType: 'Savings',
          interestRate: 5.5,
          minimumBalance: 10000
        },
        transactions: [
          {
            type: 'Deposit',
            amount: 25000,
            date: new Date('2024-01-01'),
            notes: 'Monthly savings'
          }
        ],
        dataSource: 'Manual'
      },
      
      // Mutual Fund
      {
        userId: demoUser._id,
        type: 'Mutual',
        subType: 'Equity',
        name: 'Al Meezan Mutual Fund',
        quantity: 2000,
        purchasePrice: 120.00,
        currentPrice: 125.50,
        purchaseDate: new Date('2024-01-05'),
        currency: 'PKR',
        mutualFundData: {
          fundHouse: 'Al Meezan Investment Management Limited',
          category: 'Shariah Compliant',
          nav: 125.50,
          expenseRatio: 1.5,
          minimumInvestment: 5000,
          riskLevel: 'Medium'
        },
        dataSource: 'API'
      },
      
      // Forex Investment
      {
        userId: demoUser._id,
        type: 'Forex',
        name: 'USD/PKR Position',
        symbol: 'USD/PKR',
        quantity: 1000,
        purchasePrice: 275.50,
        currentPrice: 278.50,
        purchaseDate: new Date('2024-01-25'),
        currency: 'PKR',
        forexData: {
          baseCurrency: 'USD',
          quoteCurrency: 'PKR',
          leverage: 1,
          broker: 'Manual Entry'
        },
        dataSource: 'Manual'
      }
    ];

    await Investment.insertMany(sampleInvestments);
    console.log('✅ Sample investments created successfully');
    
  } catch (error) {
    console.error('❌ Error creating sample investments:', error.message);
  }
};

// Create database indexes
const createIndexes = async () => {
  try {
    console.log('🔄 Creating database indexes...');
    
    // Helper function to create index safely
    const createIndexSafely = async (collection, indexSpec, options = {}) => {
      try {
        await collection.createIndex(indexSpec, options);
      } catch (error) {
        if (error.code === 85 || error.message.includes('existing index')) {
          // Index already exists, skip
          console.log(`ℹ️  Index already exists: ${JSON.stringify(indexSpec)}`);
        } else {
          throw error;
        }
      }
    };
    
    // User indexes
    await createIndexSafely(User.collection, { email: 1 }, { unique: true });
    await createIndexSafely(User.collection, { cnic: 1 }, { sparse: true });
    await createIndexSafely(User.collection, { createdAt: -1 });
    
    // Investment indexes
    await createIndexSafely(Investment.collection, { userId: 1, type: 1 });
    await createIndexSafely(Investment.collection, { symbol: 1 });
    await createIndexSafely(Investment.collection, { purchaseDate: -1 });
    await createIndexSafely(Investment.collection, { 'performance.lastUpdated': -1 });
    
    console.log('✅ Database indexes created successfully');
    
  } catch (error) {
    console.error('❌ Error creating indexes:', error.message);
  }
};

// Main initialization function
const initializeDatabase = async () => {
  try {
    console.log('🚀 Starting database initialization...\n');
    
    await connectDB();
    await createSampleUsers();
    await createSampleInvestments();
    await createIndexes();
    
    console.log('\n✅ Database initialization completed successfully!');
    console.log('\n📋 Sample Login Credentials:');
    console.log('   Email: demo@example.com');
    console.log('   Password: demo123');
    console.log('\n📋 Admin Login:');
    console.log('   Email: admin@example.com');
    console.log('   Password: demo123');
    console.log('\n🔗 Start your application with: npm run dev');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Run initialization
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase, createSampleUsers, createSampleInvestments };