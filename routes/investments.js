const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth } = require('../middleware/auth');
const Investment = require('../models/Investment');

const router = express.Router();

// @route   GET /api/investments
// @desc    Get user's investments
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { type, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const query = { userId: req.user._id, isActive: true };
    if (type) {
      query.type = type;
    }
    
    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
    
    const investments = await Investment.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Investment.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        investments,
        pagination: {
          current: parseInt(page),
          total: Math.ceil(total / limit),
          count: investments.length,
          totalRecords: total
        }
      }
    });
    
  } catch (error) {
    console.error('Get investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching investments'
    });
  }
});

// @route   GET /api/investments/:id
// @desc    Get single investment
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }
    
    res.json({
      success: true,
      data: { investment }
    });
    
  } catch (error) {
    console.error('Get investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching investment'
    });
  }
});

// @route   POST /api/investments
// @desc    Create new investment
// @access  Private
router.post('/', [
  auth,
  body('type')
    .isIn(['PSX', 'Gold', 'Savings', 'Current', 'Provident', 'Mutual', 'Forex', 'Crypto'])
    .withMessage('Invalid investment type'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Investment name is required'),
  body('quantity')
    .isFloat({ min: 0 })
    .withMessage('Quantity must be a positive number'),
  body('purchasePrice')
    .isFloat({ min: 0 })
    .withMessage('Purchase price must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const investmentData = {
      ...req.body,
      userId: req.user._id,
      isManualEntry: true,
      dataSource: 'Manual'
    };
    
    const investment = new Investment(investmentData);
    await investment.save();
    
    res.status(201).json({
      success: true,
      message: 'Investment created successfully',
      data: { investment }
    });
    
  } catch (error) {
    console.error('Create investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating investment'
    });
  }
});

// @route   PUT /api/investments/:id
// @desc    Update investment
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }
    
    const allowedUpdates = [
      'name', 'quantity', 'purchasePrice', 'currentPrice', 'notes', 'tags',
      'psxData', 'goldData', 'accountData', 'providentData', 'mutualFundData',
      'forexData', 'cryptoData', 'alerts'
    ];
    
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });
    
    Object.assign(investment, updates);
    await investment.save();
    
    res.json({
      success: true,
      message: 'Investment updated successfully',
      data: { investment }
    });
    
  } catch (error) {
    console.error('Update investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating investment'
    });
  }
});

// @route   DELETE /api/investments/:id
// @desc    Delete investment (soft delete)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }
    
    investment.isActive = false;
    await investment.save();
    
    res.json({
      success: true,
      message: 'Investment deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting investment'
    });
  }
});

// @route   POST /api/investments/:id/transaction
// @desc    Add transaction to investment
// @access  Private
router.post('/:id/transaction', [
  auth,
  body('type')
    .isIn(['Buy', 'Sell', 'Dividend', 'Bonus', 'Split', 'Interest', 'Deposit', 'Withdrawal'])
    .withMessage('Invalid transaction type'),
  body('amount')
    .isFloat({ min: 0 })
    .withMessage('Amount must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }
    
    const transaction = {
      ...req.body,
      date: req.body.date || new Date()
    };
    
    investment.transactions.push(transaction);
    
    // Update investment quantity and values based on transaction type
    if (req.body.type === 'Buy') {
      investment.quantity += req.body.quantity || 0;
    } else if (req.body.type === 'Sell') {
      investment.quantity -= req.body.quantity || 0;
    }
    
    await investment.save();
    
    res.status(201).json({
      success: true,
      message: 'Transaction added successfully',
      data: { investment }
    });
    
  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding transaction'
    });
  }
});

// @route   GET /api/investments/portfolio/summary
// @desc    Get portfolio summary
// @access  Private
router.get('/portfolio/summary', auth, async (req, res) => {
  try {
    const portfolioSummary = await Investment.getPortfolioSummary(req.user._id);
    
    const totalInvestment = portfolioSummary.reduce((sum, item) => sum + item.totalInvestment, 0);
    const totalCurrentValue = portfolioSummary.reduce((sum, item) => sum + item.currentValue, 0);
    const totalProfitLoss = totalCurrentValue - totalInvestment;
    const totalProfitLossPercentage = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0;
    
    res.json({
      success: true,
      data: {
        summary: {
          totalInvestment,
          totalCurrentValue,
          totalProfitLoss,
          totalProfitLossPercentage
        },
        breakdown: portfolioSummary
      }
    });
    
  } catch (error) {
    console.error('Portfolio summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching portfolio summary'
    });
  }
});

// @route   GET /api/investments/portfolio/performance
// @desc    Get portfolio performance
// @access  Private
router.get('/portfolio/performance', auth, async (req, res) => {
  try {
    const { period = '1M' } = req.query;
    
    // Get top performers
    const topPerformers = await Investment.getTopPerformers(req.user._id, 5);
    
    // Get recent investments
    const recentInvestments = await Investment.find({
      userId: req.user._id,
      isActive: true
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('name type totalInvestment currentValue profitLossPercentage createdAt');
    
    // Mock performance data (in production, calculate from historical data)
    const performanceData = generateMockPerformanceData(period);
    
    res.json({
      success: true,
      data: {
        topPerformers,
        recentInvestments,
        performanceChart: performanceData
      }
    });
    
  } catch (error) {
    console.error('Portfolio performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching portfolio performance'
    });
  }
});

// Helper function to generate mock performance data
function generateMockPerformanceData(period) {
  const data = [];
  let days;
  
  switch (period) {
    case '1W': days = 7; break;
    case '1M': days = 30; break;
    case '3M': days = 90; break;
    case '6M': days = 180; break;
    case '1Y': days = 365; break;
    default: days = 30;
  }
  
  let baseValue = 100000;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const randomChange = (Math.random() - 0.5) * 5000;
    baseValue = Math.max(baseValue + randomChange, 50000);
    
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(baseValue)
    });
  }
  
  return data;
}

module.exports = router;