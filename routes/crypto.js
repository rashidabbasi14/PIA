const express = require('express');
const { auth } = require('../middleware/auth');
const Investment = require('../models/Investment');

const router = express.Router();

// Mock crypto prices (in USD, will convert to PKR)
const mockCryptoPrices = {
  'BTC': {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 43250.50,
    change: 1250.30,
    changePercent: 2.98,
    volume: 15000000000,
    marketCap: 850000000000,
    high24h: 44100.00,
    low24h: 42800.00
  },
  'ETH': {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 2650.75,
    change: -85.25,
    changePercent: -3.11,
    volume: 8500000000,
    marketCap: 320000000000,
    high24h: 2750.00,
    low24h: 2620.00
  },
  'BNB': {
    symbol: 'BNB',
    name: 'Binance Coin',
    price: 315.80,
    change: 12.45,
    changePercent: 4.10,
    volume: 1200000000,
    marketCap: 47000000000,
    high24h: 320.00,
    low24h: 305.00
  },
  'ADA': {
    symbol: 'ADA',
    name: 'Cardano',
    price: 0.485,
    change: 0.025,
    changePercent: 5.43,
    volume: 450000000,
    marketCap: 17000000000,
    high24h: 0.495,
    low24h: 0.465
  },
  'DOT': {
    symbol: 'DOT',
    name: 'Polkadot',
    price: 7.25,
    change: -0.35,
    changePercent: -4.61,
    volume: 280000000,
    marketCap: 9500000000,
    high24h: 7.65,
    low24h: 7.15
  },
  'USDT': {
    symbol: 'USDT',
    name: 'Tether',
    price: 1.00,
    change: 0.001,
    changePercent: 0.10,
    volume: 25000000000,
    marketCap: 95000000000,
    high24h: 1.002,
    low24h: 0.998
  }
};

const USD_TO_PKR = 278.50; // Current USD to PKR rate

// @route   GET /api/crypto/prices
// @desc    Get current crypto prices
// @access  Private
router.get('/prices', auth, async (req, res) => {
  try {
    const { symbols, currency = 'USD' } = req.query;
    
    let prices = mockCryptoPrices;
    
    if (symbols) {
      const requestedSymbols = symbols.split(',');
      prices = {};
      requestedSymbols.forEach(symbol => {
        if (mockCryptoPrices[symbol.toUpperCase()]) {
          prices[symbol.toUpperCase()] = mockCryptoPrices[symbol.toUpperCase()];
        }
      });
    }
    
    // Convert to PKR if requested
    if (currency === 'PKR') {
      Object.keys(prices).forEach(symbol => {
        prices[symbol] = {
          ...prices[symbol],
          price: prices[symbol].price * USD_TO_PKR,
          change: prices[symbol].change * USD_TO_PKR,
          high24h: prices[symbol].high24h * USD_TO_PKR,
          low24h: prices[symbol].low24h * USD_TO_PKR
        };
      });
    }
    
    res.json({
      success: true,
      data: {
        prices,
        currency,
        lastUpdated: new Date(),
        usdToPkr: USD_TO_PKR
      }
    });
  } catch (error) {
    console.error('Crypto prices error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crypto prices'
    });
  }
});

// @route   GET /api/crypto/symbols
// @desc    Get available crypto symbols
// @access  Private
router.get('/symbols', auth, async (req, res) => {
  try {
    const symbols = Object.keys(mockCryptoPrices).map(symbol => ({
      symbol,
      name: mockCryptoPrices[symbol].name
    }));
    
    res.json({
      success: true,
      data: { symbols }
    });
  } catch (error) {
    console.error('Get crypto symbols error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crypto symbols'
    });
  }
});

// @route   POST /api/crypto/investment
// @desc    Add crypto investment
// @access  Private
router.post('/investment', auth, async (req, res) => {
  try {
    const {
      symbol,
      quantity,
      purchasePrice,
      exchange = 'Binance',
      walletAddress,
      network,
      purchaseDate,
      notes
    } = req.body;

    if (!symbol || !quantity || !purchasePrice) {
      return res.status(400).json({
        success: false,
        message: 'Symbol, quantity, and purchase price are required'
      });
    }

    const cryptoData = mockCryptoPrices[symbol.toUpperCase()];
    if (!cryptoData) {
      return res.status(404).json({
        success: false,
        message: 'Cryptocurrency not found'
      });
    }

    const currentPriceUSD = cryptoData.price;
    const currentPricePKR = currentPriceUSD * USD_TO_PKR;

    const investment = new Investment({
      userId: req.user._id,
      type: 'Crypto',
      subType: symbol.toUpperCase(),
      name: cryptoData.name,
      symbol: symbol.toUpperCase(),
      quantity: parseFloat(quantity),
      purchasePrice: parseFloat(purchasePrice),
      currentPrice: currentPricePKR,
      purchaseDate: purchaseDate || new Date(),
      currency: 'PKR',
      cryptoData: {
        exchange,
        network,
        walletAddress
      },
      notes,
      isManualEntry: true,
      dataSource: 'Manual'
    });

    await investment.save();

    res.status(201).json({
      success: true,
      message: 'Crypto investment added successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Add crypto investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding crypto investment'
    });
  }
});

// @route   GET /api/crypto/investments
// @desc    Get user's crypto investments
// @access  Private
router.get('/investments', auth, async (req, res) => {
  try {
    const investments = await Investment.find({
      userId: req.user._id,
      type: 'Crypto',
      isActive: true
    }).sort({ createdAt: -1 });

    // Update current prices
    const updatedInvestments = investments.map(investment => {
      const cryptoData = mockCryptoPrices[investment.symbol];
      if (cryptoData) {
        const currentPricePKR = cryptoData.price * USD_TO_PKR;
        investment.currentPrice = currentPricePKR;
        investment.currentValue = investment.quantity * currentPricePKR;
        investment.profitLoss = investment.currentValue - investment.totalInvestment;
        investment.profitLossPercentage = investment.totalInvestment > 0 ? 
          (investment.profitLoss / investment.totalInvestment) * 100 : 0;
        
        // Add performance data
        investment.performance = {
          dayChange: cryptoData.change * USD_TO_PKR,
          dayChangePercent: cryptoData.changePercent,
          lastUpdated: new Date()
        };
      }
      return investment;
    });

    res.json({
      success: true,
      data: { investments: updatedInvestments }
    });

  } catch (error) {
    console.error('Get crypto investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crypto investments'
    });
  }
});

// @route   GET /api/crypto/market-summary
// @desc    Get crypto market summary
// @access  Private
router.get('/market-summary', auth, async (req, res) => {
  try {
    const totalMarketCap = Object.values(mockCryptoPrices)
      .reduce((sum, crypto) => sum + crypto.marketCap, 0);
    
    const totalVolume = Object.values(mockCryptoPrices)
      .reduce((sum, crypto) => sum + crypto.volume, 0);
    
    const topGainers = Object.values(mockCryptoPrices)
      .filter(crypto => crypto.changePercent > 0)
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 5);
    
    const topLosers = Object.values(mockCryptoPrices)
      .filter(crypto => crypto.changePercent < 0)
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 5);
    
    const mostActive = Object.values(mockCryptoPrices)
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 5);

    res.json({
      success: true,
      data: {
        totalMarketCap,
        totalVolume,
        topGainers,
        topLosers,
        mostActive,
        lastUpdated: new Date(),
        currency: 'USD'
      }
    });

  } catch (error) {
    console.error('Crypto market summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crypto market summary'
    });
  }
});

// @route   GET /api/crypto/:symbol/history
// @desc    Get crypto price history
// @access  Private
router.get('/:symbol/history', auth, async (req, res) => {
  try {
    const { symbol } = req.params;
    const { period = '30d' } = req.query;
    
    const cryptoData = mockCryptoPrices[symbol.toUpperCase()];
    if (!cryptoData) {
      return res.status(404).json({
        success: false,
        message: 'Cryptocurrency not found'
      });
    }
    
    // Generate mock historical data
    const history = generateMockCryptoHistory(symbol, period, cryptoData.price);
    
    res.json({
      success: true,
      data: {
        symbol: symbol.toUpperCase(),
        name: cryptoData.name,
        history,
        period
      }
    });

  } catch (error) {
    console.error('Crypto history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crypto history'
    });
  }
});

// Helper function to generate mock crypto history
function generateMockCryptoHistory(symbol, period, currentPrice) {
  const data = [];
  let days;
  
  switch (period) {
    case '7d': days = 7; break;
    case '30d': days = 30; break;
    case '90d': days = 90; break;
    case '1y': days = 365; break;
    default: days = 30;
  }
  
  let basePrice = currentPrice;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const volatility = symbol === 'BTC' ? 0.05 : 0.08; // Bitcoin less volatile than altcoins
    const randomChange = (Math.random() - 0.5) * volatility * basePrice;
    basePrice = Math.max(basePrice + randomChange, currentPrice * 0.1);
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: Math.round(basePrice * 100) / 100,
      volume: Math.floor(Math.random() * 1000000000) + 100000000
    });
  }
  
  return data;
}

module.exports = router;