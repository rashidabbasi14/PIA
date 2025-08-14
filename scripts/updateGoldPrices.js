const cron = require('node-cron');
const axios = require('axios');
const mongoose = require('mongoose');
const Investment = require('../models/Investment');
require('dotenv').config();

const updateGoldPrices = async () => {
  try {
    // Connect to MongoDB if not already connected
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }

    console.log('Fetching latest gold price...');
    const goldResponse = await axios.get(process.env.GOLD_BASE_URL);

    if (goldResponse.data && goldResponse.data['pax-gold'] && goldResponse.data['pax-gold'].usd) {
      const goldPriceUSD = goldResponse.data['pax-gold'].usd;
      console.log(`Current gold price: ${goldPriceUSD} USD`);

      // Fetch USD to PKR conversion rate
      const forexResponse = await axios.get('https://api.exchangerate-api.com/v4/latest/USD');
      if (forexResponse.data && forexResponse.data.rates && forexResponse.data.rates.PKR) {
        const usdToPkrRate = forexResponse.data.rates.PKR;
        const currentPrice = goldPriceUSD * usdToPkrRate;
        console.log(`Current gold price: ${currentPrice} PKR`);

        // Update all gold investments
        const result = await Investment.updateMany(
          { type: 'Gold' },
          { $set: { currentPrice: currentPrice } }
        );

        console.log(`${result.nModified} gold investments updated successfully.`);
      } else {
        console.log('Could not fetch USD to PKR conversion rate.');
      }
    } else {
      console.log('Could not fetch gold price.');
    }
  } catch (error) {
    console.error('Error updating gold prices:', error.message);
    console.log('Using mock gold price as a fallback.');
    const currentPrice = process.env.MOCK_GOLD_PRICE;
    const result = await Investment.updateMany(
      { type: 'Gold' },
      { $set: { currentPrice: currentPrice } }
    );
    console.log(`${result.nModified} gold investments updated successfully with mock price.`);
  }
};

// Schedule the job to run every hour
cron.schedule('0 * * * *', () => {
  console.log('Running scheduled job: updateGoldPrices');
  updateGoldPrices();
});

if (require.main === module) {
  updateGoldPrices().then(() => {
    if (mongoose.connection.readyState === 1) {
      mongoose.connection.close();
    }
  });
}

module.exports = { updateGoldPrices };