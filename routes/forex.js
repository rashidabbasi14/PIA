const express = require('express');
const { auth } = require('../middleware/auth');
const Investment = require('../models/Investment');

const router = express.Router();

// Mock forex rates (PKR as base currency)
const mockForexRates = {
  'USD/PKR': {
    pair: 'USD/PKR',
    rate: 278.50,
    change: 1.25,
    changePercent: 0.45,
    bid: 278.45,
    ask: 278.55,
    high: 279.20,
    low: 277.80
  },
  'EUR/PKR': {
    pair: 'EUR/PKR',
    rate: 305.75,
    change: -0.85,
    changePercent: -0.28,
    bid: 305.70,
    ask: 305.80,
    high: 306.50,
    low: 304.90
  },
  'GBP/PKR': {
    pair: 'GBP/PKR',
    rate: 352.30,
    change: 2.15,
    changePercent: 0.61,
    bid: 352.25,
    ask: 352.35,
    high: 353.00,
    low: 350.80
  },
  'AED/PKR': {
    pair: 'AED/PKR',
    rate: 75.85,
    change: 0.35,
    changePercent: 0.46,
    bid: 75.82,
    ask: 75.88,
    high: 76.00,
    low: 75.60
  },
  'SAR/PKR': {
    pair: 'SAR/PKR',
    rate: 74.25,
    change: 0.30,
    changePercent: 0.40,
    bid: 74.22,
    ask: 74.28,
    high: 74.45,
    low: 74.00
  }
};

// @route   GET /api/forex/rates
// @desc    Get current forex rates
// @access  Private
router.get('/rates', auth, async (req, res) => {
  try {
    const { pairs } = req.query;
    
    let rates = mockForexRates;
    
    if (pairs) {
      const requestedPairs = pairs.split(',');
      rates = {};
      requestedPairs.forEach(pair => {
        if (mockForexRates[pair.toUpperCase()]) {
          rates[pair.toUpperCase()] = mockForexRates[pair.toUpperCase()];
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        rates,
        lastUpdated: new Date(),
        baseCurrency: 'PKR'
      }
    });
  } catch (error) {
    console.error('Forex rates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching forex rates'
    });
  }
});

// @route   GET /api/forex/pairs
// @desc    Get available currency pairs
// @access  Private
router.get('/pairs', auth, async (req, res) => {
  try {
    const pairs = Object.keys(mockForexRates);
    
    res.json({
      success: true,
      data: { pairs }
    });
  } catch (error) {
    console.error('Get forex pairs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching forex pairs'
    });
  }
});

// @route   POST /api/forex/investment
// @desc    Add forex investment
// @access  Private
router.post('/investment', auth, async (req, res) => {
  try {
    const {
      pair,
      amount,
      exchangeRate,
      broker,
      leverage,
      purchaseDate,
      notes
    } = req.body;

    if (!pair || !amount || !exchangeRate) {
      return res.status(400).json({
        success: false,
        message: 'Currency pair, amount, and exchange rate are required'
      });
    }

    const [baseCurrency, quoteCurrency] = pair.split('/');
    const currentRate = mockForexRates[pair]?.rate || exchangeRate;

    const investment = new Investment({
      userId: req.user._id,
      type: 'Forex',
      name: `${pair} Position`,
      symbol: pair,
      quantity: parseFloat(amount),
      purchasePrice: parseFloat(exchangeRate),
      currentPrice: currentRate,
      purchaseDate: purchaseDate || new Date(),
      currency: quoteCurrency || 'PKR',
      forexData: {
        baseCurrency,
        quoteCurrency,
        leverage: parseFloat(leverage) || 1,
        broker: broker || 'Manual Entry'
      },
      notes,
      isManualEntry: true,
      dataSource: 'Manual'
    });

    await investment.save();

    res.status(201).json({
      success: true,
      message: 'Forex investment added successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Add forex investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding forex investment'
    });
  }
});

// @route   GET /api/forex/investments
// @desc    Get user's forex investments
// @access  Private
router.get('/investments', auth, async (req, res) => {
  try {
    const investments = await Investment.find({
      userId: req.user._id,
      type: 'Forex',
      isActive: true
    }).sort({ createdAt: -1 });

    // Update current prices
    const updatedInvestments = investments.map(investment => {
      const currentRate = mockForexRates[investment.symbol]?.rate;
      if (currentRate) {
        investment.currentPrice = currentRate;
        investment.currentValue = investment.quantity * currentRate;
        investment.profitLoss = investment.currentValue - investment.totalInvestment;
        investment.profitLossPercentage = investment.totalInvestment > 0 ? 
          (investment.profitLoss / investment.totalInvestment) * 100 : 0;
      }
      return investment;
    });

    res.json({
      success: true,
      data: { investments: updatedInvestments }
    });

  } catch (error) {
    console.error('Get forex investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching forex investments'
    });
  }
});

module.exports = router;