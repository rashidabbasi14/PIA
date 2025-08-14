const mongoose = require('mongoose');
const Investment = require('./models/Investment');

// Test the ObjectId fix
async function testObjectIdFix() {
  try {
    // Connect to MongoDB (using same connection as main app)
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pia', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }

    console.log('Testing ObjectId fix...');
    
    // Create a test ObjectId
    const testUserId = new mongoose.Types.ObjectId();
    console.log('Test User ID:', testUserId);
    
    // Test the getPortfolioSummary method that was causing the error
    const result = await Investment.getPortfolioSummary(testUserId);
    console.log('✅ getPortfolioSummary method executed successfully!');
    console.log('Result:', result);
    
    console.log('🎉 ObjectId fix verified - no more TypeError!');
    
  } catch (error) {
    console.error('❌ Error testing ObjectId fix:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    // Don't close connection if it's being used by the main app
    if (mongoose.connection.readyState === 1) {
      console.log('MongoDB connection is active');
    }
  }
}

testObjectIdFix();