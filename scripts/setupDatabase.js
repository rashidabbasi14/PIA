const mongoose = require('mongoose');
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

// Create database collections and indexes
const setupDatabase = async () => {
  try {
    console.log('🚀 Setting up Pakistan Investment Analytics Database...\n');
    
    await connectDB();
    
    // Create collections if they don't exist
    console.log('🔄 Creating database collections...');
    
    // Ensure collections exist
    await User.createCollection();
    await Investment.createCollection();
    
    console.log('✅ Collections created successfully');
    
    // Helper function to create index safely
    const createIndexSafely = async (collection, indexSpec, options = {}) => {
      try {
        await collection.createIndex(indexSpec, options);
        console.log(`✅ Index created: ${JSON.stringify(indexSpec)}`);
      } catch (error) {
        if (error.code === 85 || error.message.includes('existing index')) {
          console.log(`ℹ️  Index already exists: ${JSON.stringify(indexSpec)}`);
        } else {
          throw error;
        }
      }
    };
    
    console.log('\n🔄 Creating database indexes...');
    
    // User indexes for optimal performance
    await createIndexSafely(User.collection, { email: 1 }, { unique: true });
    await createIndexSafely(User.collection, { cnic: 1 }, { sparse: true });
    await createIndexSafely(User.collection, { createdAt: -1 });
    await createIndexSafely(User.collection, { status: 1 });
    await createIndexSafely(User.collection, { role: 1 });
    
    // Investment indexes for portfolio queries
    await createIndexSafely(Investment.collection, { userId: 1, type: 1 });
    await createIndexSafely(Investment.collection, { userId: 1, isActive: 1 });
    await createIndexSafely(Investment.collection, { symbol: 1 });
    await createIndexSafely(Investment.collection, { type: 1 });
    await createIndexSafely(Investment.collection, { purchaseDate: -1 });
    await createIndexSafely(Investment.collection, { createdAt: -1 });
    await createIndexSafely(Investment.collection, { 'performance.lastUpdated': -1 });
    await createIndexSafely(Investment.collection, { dataSource: 1 });
    
    // Compound indexes for complex queries
    await createIndexSafely(Investment.collection, { userId: 1, type: 1, isActive: 1 });
    await createIndexSafely(Investment.collection, { userId: 1, purchaseDate: -1 });
    
    console.log('✅ Database indexes created successfully');
    
    // Display database statistics
    console.log('\n📊 Database Statistics:');
    const userCount = await User.countDocuments();
    const investmentCount = await Investment.countDocuments();
    const activeInvestments = await Investment.countDocuments({ isActive: true });
    
    console.log(`   Users: ${userCount}`);
    console.log(`   Total Investments: ${investmentCount}`);
    console.log(`   Active Investments: ${activeInvestments}`);
    
    // Display investment types breakdown
    const investmentTypes = await Investment.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    if (investmentTypes.length > 0) {
      console.log('\n📈 Investment Types:');
      investmentTypes.forEach(type => {
        console.log(`   ${type._id}: ${type.count}`);
      });
    }
    
    console.log('\n✅ Database setup completed successfully!');
    console.log('\n🔗 Your application is ready to use:');
    console.log('   1. Start the application: npm run dev');
    console.log('   2. Open browser: http://localhost:3000');
    console.log('   3. Register a new account or login');
    console.log('   4. Start adding your investments!');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

// Clean database (remove all data)
const cleanDatabase = async () => {
  try {
    console.log('🧹 Cleaning database...');
    
    await connectDB();
    
    // Drop all collections
    await User.deleteMany({});
    await Investment.deleteMany({});
    
    console.log('✅ Database cleaned successfully');
    
  } catch (error) {
    console.error('❌ Database cleaning failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

// Display help information
const showHelp = () => {
  console.log(`
🚀 Pakistan Investment Analytics - Database Setup

Usage: node scripts/setupDatabase.js [command]

Commands:
  setup    - Create collections and indexes (default)
  clean    - Remove all data from database
  help     - Show this help message

Examples:
  node scripts/setupDatabase.js setup
  node scripts/setupDatabase.js clean
  node scripts/setupDatabase.js help

Database Collections:
  📋 users        - User accounts and profiles
  💰 investments  - All investment records

Investment Types Supported:
  📈 PSX          - Pakistan Stock Exchange
  🥇 Gold         - Gold investments
  💳 Savings      - Savings accounts
  💳 Current      - Current accounts
  🏦 Provident    - Provident funds
  📊 Mutual       - Mutual funds
  💱 Forex        - Foreign exchange
  ₿  Crypto       - Cryptocurrency

For more information, see DATABASE_SETUP.md
`);
};

// Main execution
const command = process.argv[2] || 'setup';

switch (command) {
  case 'setup':
    setupDatabase();
    break;
  case 'clean':
    cleanDatabase();
    break;
  case 'help':
    showHelp();
    break;
  default:
    console.log(`❌ Unknown command: ${command}`);
    showHelp();
    process.exit(1);
}

module.exports = { setupDatabase, cleanDatabase };