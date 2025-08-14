const express = require('express');
const axios = require('axios');
const { auth } = require('../middleware/auth');
const Investment = require('../models/Investment');

const router = express.Router();

// PSX API configuration
const PSX_BASE_URL = process.env.PSX_BASE_URL || 'https://dps.psx.com.pk';

// PSX Stock data - This would typically come from a real API or database
// For now, we'll use this as reference data for stock information
const PSX_STOCKS_DATA = {
  'OGDC': {
    symbol: 'OGDC',
    name: 'Oil & Gas Development Company Limited',
    sector: 'Oil & Gas Exploration Companies',
    marketCap: 365000000000,
    peRatio: 4.2,
    dividendYield: 8.5,
    faceValue: 10
  },
  'HUBCO': {
    symbol: 'HUBCO',
    name: 'The Hub Power Company Limited',
    sector: 'Power Generation & Distribution',
    marketCap: 185000000000,
    peRatio: 6.8,
    dividendYield: 6.2,
    faceValue: 10
  },
  'ENGRO': {
    symbol: 'ENGRO',
    name: 'Engro Corporation Limited',
    sector: 'Fertilizer',
    marketCap: 320000000000,
    peRatio: 8.5,
    dividendYield: 4.8,
    faceValue: 10
  },
  'LUCKY': {
    symbol: 'LUCKY',
    name: 'Lucky Cement Limited',
    sector: 'Cement',
    marketCap: 145000000000,
    peRatio: 12.3,
    dividendYield: 3.2,
    faceValue: 10
  },
  'UBL': {
    symbol: 'UBL',
    name: 'United Bank Limited',
    sector: 'Commercial Banks',
    marketCap: 210000000000,
    peRatio: 5.2,
    dividendYield: 7.8,
    faceValue: 10
  }
};

// Function to get current market prices (would integrate with real PSX API)
const getCurrentMarketPrices = async () => {
  // This would call real PSX API in production
  // For now, return simulated current prices
  return {
    'OGDC': 85.50 + (Math.random() - 0.5) * 2,
    'HUBCO': 72.30 + (Math.random() - 0.5) * 2,
    'ENGRO': 245.80 + (Math.random() - 0.5) * 5,
    'LUCKY': 520.00 + (Math.random() - 0.5) * 10,
    'UBL': 142.50 + (Math.random() - 0.5) * 3
  };
};

// @route   GET /api/psx/stocks
// @desc    Get list of PSX stocks
// @access  Private
router.get('/stocks', auth, async (req, res) => {
  try {
    const { search, sector, limit = 50, page = 1 } = req.query;
    
    // Get current market prices
    const currentPrices = await getCurrentMarketPrices();
    
    // Build stocks array with current prices
    let stocks = Object.keys(PSX_STOCKS_DATA).map(symbol => {
      const stockInfo = PSX_STOCKS_DATA[symbol];
      const currentPrice = currentPrices[symbol] || 0;
      const previousClose = currentPrice * (0.98 + Math.random() * 0.04); // Simulate previous close
      const change = currentPrice - previousClose;
      const changePercent = (change / previousClose) * 100;
      
      return {
        ...stockInfo,
        currentPrice: parseFloat(currentPrice.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2)),
        volume: Math.floor(Math.random() * 5000000) + 100000,
        high: currentPrice * 1.02,
        low: currentPrice * 0.98,
        open: previousClose,
        close: currentPrice
      };
    });
    
    // Filter by search term
    if (search) {
      stocks = stocks.filter(stock =>
        stock.symbol.toLowerCase().includes(search.toLowerCase()) ||
        stock.name.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Filter by sector
    if (sector) {
      stocks = stocks.filter(stock =>
        stock.sector.toLowerCase().includes(sector.toLowerCase())
      );
    }
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedStocks = stocks.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: {
        stocks: paginatedStocks,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(stocks.length / limit),
          count: paginatedStocks.length,
          totalRecords: stocks.length
        }
      }
    });
    
  } catch (error) {
    console.error('PSX stocks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching PSX stocks'
    });
  }
});

// @route   GET /api/psx/stock/:symbol
// @desc    Get detailed stock information
// @access  Private
router.get('/stock/:symbol', auth, async (req, res) => {
  try {
    const { symbol } = req.params;
    
    const stockInfo = PSX_STOCKS_DATA[symbol.toUpperCase()];
    if (!stockInfo) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found'
      });
    }
    
    // Get current market prices
    const currentPrices = await getCurrentMarketPrices();
    const currentPrice = currentPrices[symbol.toUpperCase()] || 0;
    const previousClose = currentPrice * (0.98 + Math.random() * 0.04);
    const change = currentPrice - previousClose;
    const changePercent = (change / previousClose) * 100;
    
    const stockData = {
      ...stockInfo,
      currentPrice: parseFloat(currentPrice.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      volume: Math.floor(Math.random() * 5000000) + 100000,
      high: currentPrice * 1.02,
      low: currentPrice * 0.98,
      open: previousClose,
      close: currentPrice
    };
    
    // Add historical data
    const historicalData = generateMockHistoricalData(symbol, 30);
    
    res.json({
      success: true,
      data: {
        ...stockData,
        historical: historicalData,
        lastUpdated: new Date()
      }
    });
    
  } catch (error) {
    console.error('PSX stock detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock details'
    });
  }
});

// @route   GET /api/psx/sectors
// @desc    Get PSX sectors
// @access  Private
router.get('/sectors', auth, async (req, res) => {
  try {
    const sectors = [
      'Oil & Gas Exploration Companies',
      'Power Generation & Distribution',
      'Fertilizer',
      'Cement',
      'Commercial Banks',
      'Textile Composite',
      'Automobile Assembler',
      'Technology & Communication',
      'Pharmaceuticals',
      'Food & Personal Care Products',
      'Chemicals',
      'Steel & Allied Products',
      'Sugar & Allied Industries',
      'Paper & Board',
      'Engineering',
      'Insurance',
      'Investment Banks/Investment Companies/Securities Companies',
      'Leasing Companies',
      'Modarabas',
      'Mutual Funds',
      'Real Estate Investment Trust',
      'Transport',
      'Vanaspati & Allied Industries',
      'Woollen'
    ];
    
    res.json({
      success: true,
      data: { sectors }
    });
    
  } catch (error) {
    console.error('PSX sectors error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching PSX sectors'
    });
  }
});

// @route   POST /api/psx/investment
// @desc    Add PSX investment
// @access  Private
router.post('/investment', auth, async (req, res) => {
  try {
    const {
      symbol,
      quantity,
      purchasePrice,
      purchaseDate,
      notes
    } = req.body;
    
    // Validate required fields
    if (!symbol || !quantity || !purchasePrice) {
      return res.status(400).json({
        success: false,
        message: 'Symbol, quantity, and purchase price are required'
      });
    }
    
    // Get stock data
    const stockData = mockPSXData[symbol.toUpperCase()];
    if (!stockData) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found'
      });
    }
    
    // Create investment record
    const investment = new Investment({
      userId: req.user._id,
      type: 'PSX',
      name: stockData.name,
      symbol: symbol.toUpperCase(),
      quantity: parseFloat(quantity),
      purchasePrice: parseFloat(purchasePrice),
      currentPrice: stockData.currentPrice,
      purchaseDate: purchaseDate || new Date(),
      currency: 'PKR',
      psxData: {
        sector: stockData.sector,
        marketCap: stockData.marketCap,
        peRatio: stockData.peRatio,
        dividendYield: stockData.dividendYield
      },
      notes,
      dataSource: 'API',
      lastSyncAt: new Date()
    });
    
    await investment.save();
    
    res.status(201).json({
      success: true,
      message: 'PSX investment added successfully',
      data: { investment }
    });
    
  } catch (error) {
    console.error('Add PSX investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding PSX investment'
    });
  }
});

// @route   GET /api/psx/investments
// @desc    Get user's PSX investments
// @access  Private
router.get('/investments', auth, async (req, res) => {
  try {
    const investments = await Investment.find({
      userId: req.user._id,
      type: 'PSX',
      isActive: true
    }).sort({ createdAt: -1 });
    
    // Update current prices with real market data
    const currentPrices = await getCurrentMarketPrices();
    const updatedInvestments = await Promise.all(investments.map(async (investment) => {
      const currentPrice = currentPrices[investment.symbol];
      if (currentPrice) {
        investment.currentPrice = currentPrice;
        investment.currentValue = investment.quantity * currentPrice;
        investment.profitLoss = investment.currentValue - investment.totalInvestment;
        investment.profitLossPercentage = investment.totalInvestment > 0 ?
          (investment.profitLoss / investment.totalInvestment) * 100 : 0;
        
        // Update performance data
        investment.performance = {
          ...investment.performance,
          lastUpdated: new Date()
        };
        
        // Save updated prices to database for caching
        try {
          await investment.save();
        } catch (err) {
          console.error('Error updating investment:', err);
        }
      }
      return investment;
    }));
    
    res.json({
      success: true,
      data: { investments: updatedInvestments }
    });
    
  } catch (error) {
    console.error('Get PSX investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching PSX investments'
    });
  }
});

// @route   GET /api/psx/market-summary
// @desc    Get PSX market summary
// @access  Private
router.get('/market-summary', auth, async (req, res) => {
  try {
    // Mock market summary data
    const marketSummary = {
      kse100: {
        index: 45250.85,
        change: 125.30,
        changePercent: 0.28,
        volume: 125000000,
        value: 8500000000,
        marketCap: 7850000000000
      },
      kse30: {
        index: 18750.42,
        change: -45.20,
        changePercent: -0.24,
        volume: 85000000,
        value: 6200000000
      },
      kmiAllShare: {
        index: 32150.75,
        change: 85.60,
        changePercent: 0.27,
        volume: 145000000,
        value: 9200000000
      },
      topGainers: [
        { symbol: 'LUCKY', name: 'Lucky Cement Limited', change: 8.50, changePercent: 1.66 },
        { symbol: 'ENGRO', name: 'Engro Corporation Limited', change: 3.20, changePercent: 1.32 },
        { symbol: 'OGDC', name: 'Oil & Gas Development Company Limited', change: 1.25, changePercent: 1.48 }
      ],
      topLosers: [
        { symbol: 'HUBCO', name:'The Hub Power Company Limited', change: -0.85, changePercent: -1.16 },
        { symbol: 'UBL', name: 'United Bank Limited', change: -1.80, changePercent: -1.25 }
      ],
      mostActive: [
        { symbol: 'UBL', volume: 3200000 },
        { symbol: 'OGDC', volume: 2500000 },
        { symbol: 'HUBCO', volume: 1800000 }
      ]
    };
    
    res.json({
      success: true,
      data: marketSummary
    });
    
  } catch (error) {
    console.error('PSX market summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching market summary'
    });
  }
});

// Helper function to generate mock historical data
function generateMockHistoricalData(symbol, days) {
  const data = [];
  const basePrice = mockPSXData[symbol]?.currentPrice || 100;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const randomChange = (Math.random() - 0.5) * 10;
    const price = Math.max(basePrice + randomChange, 1);
    
    data.push({
      date: date.toISOString().split('T')[0],
      open: price * (0.98 + Math.random() * 0.04),
      high: price * (1.01 + Math.random() * 0.03),
      low: price * (0.97 + Math.random() * 0.02),
      close: price,
      volume: Math.floor(Math.random() * 1000000) + 100000
    });
  }
  
  return data;
}

module.exports = router;