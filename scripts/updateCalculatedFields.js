const mongoose = require('mongoose');
const Investment = require('../models/Investment');
require('dotenv').config();

const updateCalculatedFields = async () => {
  try {
    // Connect to MongoDB if not already connected
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }

    console.log('Fetching all investments...');
    const investments = await Investment.find({});

    console.log(`Found ${investments.length} investments to update.`);

    for (const investment of investments) {
      await investment.save();
    }

    console.log('All investments have been re-saved successfully.');
  } catch (error) {
    console.error('Error updating calculated fields:', error.message);
  } finally {
    if (mongoose.connection.readyState === 1) {
      mongoose.connection.close();
    }
  }
};

if (require.main === module) {
  updateCalculatedFields();
}

module.exports = { updateCalculatedFields };