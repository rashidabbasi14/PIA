const express = require('express');
const { auth } = require('../middleware/auth');
const Investment = require('../models/Investment');

const router = express.Router();

// Pakistani mutual fund companies
const mutualFundCompanies = [
  'Al Meezan Investment Management Limited',
  'Alfalah GHP Investment Management Limited',
  'Al Habib Asset Management Limited',
  'Atlas Asset Management Limited',
  'BMA Asset Management Company Limited',
  'Faysal Asset Management Limited',
  'First Capital Mutual Fund Limited',
  'HBL Asset Management Limited',
  'JS Investments Limited',
  'KTK Investment Management Limited',
  'Lakson Investments Limited',
  'MCB-Arif Habib Savings and Investments Limited',
  'NBP Fullerton Asset Management Limited',
  'NAFA Asset Management Limited',
  'Orion Asset Management Limited',
  'Pakistan Asset Management Company Limited',
  'UBL Fund Managers Limited'
];

// Mock mutual fund data
const mockMutualFunds = {
  'Al Meezan Mutual Fund': {
    name: 'Al Meezan Mutual Fund',
    fundHouse: 'Al Meezan Investment Management Limited',
    category: 'Shariah Compliant',
    nav: 125.50,
    change: 1.25,
    changePercent: 1.01,
    expenseRatio: 1.5,
    minimumInvestment: 5000,
    riskLevel: 'Medium'
  },
  'HBL Growth Fund': {
    name: 'HBL Growth Fund',
    fundHouse: 'HBL Asset Management Limited',
    category: 'Equity',
    nav: 98.75,
    change: -0.85,
    changePercent: -0.85,
    expenseRatio: 2.0,
    minimumInvestment: 10000,
    riskLevel: 'High'
  }
};

// @route   GET /api/funds/mutual-fund-companies
// @desc    Get list of mutual fund companies
// @access  Private
router.get('/mutual-fund-companies', auth, async (req, res) => {
  try {
    res.json({
      success: true,
      data: { companies: mutualFundCompanies }
    });
  } catch (error) {
    console.error('Get mutual fund companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching mutual fund companies'
    });
  }
});

// @route   GET /api/funds/mutual-funds
// @desc    Get available mutual funds
// @access  Private
router.get('/mutual-funds', auth, async (req, res) => {
  try {
    const { category, fundHouse } = req.query;
    
    let funds = Object.values(mockMutualFunds);
    
    if (category) {
      funds = funds.filter(fund => fund.category.toLowerCase().includes(category.toLowerCase()));
    }
    
    if (fundHouse) {
      funds = funds.filter(fund => fund.fundHouse.toLowerCase().includes(fundHouse.toLowerCase()));
    }
    
    res.json({
      success: true,
      data: { funds }
    });
  } catch (error) {
    console.error('Get mutual funds error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching mutual funds'
    });
  }
});

// @route   POST /api/funds/provident
// @desc    Add provident fund
// @access  Private
router.post('/provident', auth, async (req, res) => {
  try {
    const {
      employerName,
      employeeContribution,
      employerContribution,
      contributionPercentage,
      currentBalance,
      vestingPeriod,
      maturityDate,
      notes
    } = req.body;

    if (!employerName || !currentBalance) {
      return res.status(400).json({
        success: false,
        message: 'Employer name and current balance are required'
      });
    }

    const investment = new Investment({
      userId: req.user._id,
      type: 'Provident',
      name: `${employerName} - Provident Fund`,
      quantity: 1,
      purchasePrice: parseFloat(currentBalance),
      currentPrice: parseFloat(currentBalance),
      purchaseDate: new Date(),
      currency: 'PKR',
      providentData: {
        employerName,
        employeeContribution: parseFloat(employeeContribution) || 0,
        employerContribution: parseFloat(employerContribution) || 0,
        contributionPercentage: parseFloat(contributionPercentage) || 0,
        vestingPeriod: parseInt(vestingPeriod) || 0,
        maturityDate: maturityDate ? new Date(maturityDate) : null
      },
      notes,
      isManualEntry: true,
      dataSource: 'Manual'
    });

    await investment.save();

    res.status(201).json({
      success: true,
      message: 'Provident fund added successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Add provident fund error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding provident fund'
    });
  }
});

// @route   POST /api/funds/mutual
// @desc    Add mutual fund investment
// @access  Private
router.post('/mutual', auth, async (req, res) => {
  try {
    const {
      fundName,
      fundHouse,
      category,
      units,
      nav,
      investmentAmount,
      purchaseDate,
      notes
    } = req.body;

    if (!fundName || (!units && !investmentAmount)) {
      return res.status(400).json({
        success: false,
        message: 'Fund name and either units or investment amount are required'
      });
    }

    const fundData = mockMutualFunds[fundName] || {};
    const currentNav = nav || fundData.nav || 100;
    const calculatedUnits = units || (investmentAmount / currentNav);
    const totalInvestment = investmentAmount || (units * currentNav);

    const investment = new Investment({
      userId: req.user._id,
      type: 'Mutual',
      subType: category || fundData.category || 'Equity',
      name: fundName,
      quantity: parseFloat(calculatedUnits),
      purchasePrice: parseFloat(currentNav),
      currentPrice: parseFloat(currentNav),
      purchaseDate: purchaseDate || new Date(),
      currency: 'PKR',
      mutualFundData: {
        fundHouse: fundHouse || fundData.fundHouse,
        fundManager: fundData.fundManager,
        category: category || fundData.category,
        nav: parseFloat(currentNav),
        expenseRatio: fundData.expenseRatio || 0,
        minimumInvestment: fundData.minimumInvestment || 0,
        riskLevel: fundData.riskLevel || 'Medium'
      },
      notes,
      isManualEntry: true,
      dataSource: 'Manual'
    });

    await investment.save();

    res.status(201).json({
      success: true,
      message: 'Mutual fund investment added successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Add mutual fund error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding mutual fund investment'
    });
  }
});

// @route   GET /api/funds/investments
// @desc    Get user's fund investments
// @access  Private
router.get('/investments', auth, async (req, res) => {
  try {
    const { type } = req.query;
    
    const query = {
      userId: req.user._id,
      type: type ? type : { $in: ['Provident', 'Mutual'] },
      isActive: true
    };

    const investments = await Investment.find(query).sort({ createdAt: -1 });

    // Update current prices for mutual funds
    const updatedInvestments = investments.map(investment => {
      if (investment.type === 'Mutual') {
        const fundData = mockMutualFunds[investment.name];
        if (fundData) {
          investment.currentPrice = fundData.nav;
          investment.currentValue = investment.quantity * fundData.nav;
          investment.profitLoss = investment.currentValue - investment.totalInvestment;
          investment.profitLossPercentage = investment.totalInvestment > 0 ? 
            (investment.profitLoss / investment.totalInvestment) * 100 : 0;
        }
      }
      return investment;
    });

    res.json({
      success: true,
      data: { investments: updatedInvestments }
    });

  } catch (error) {
    console.error('Get fund investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching fund investments'
    });
  }
});

// @route   PUT /api/funds/provident/:id/contribution
// @desc    Add monthly contribution to provident fund
// @access  Private
router.put('/provident/:id/contribution', auth, async (req, res) => {
  try {
    const { employeeContribution, employerContribution } = req.body;

    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.user._id,
      type: 'Provident'
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Provident fund not found'
      });
    }

    const totalContribution = (employeeContribution || 0) + (employerContribution || 0);

    // Add transaction record
    investment.transactions.push({
      type: 'Deposit',
      amount: totalContribution,
      date: new Date(),
      notes: `Monthly contribution - Employee: ${employeeContribution || 0}, Employer: ${employerContribution || 0}`
    });

    // Update current balance
    investment.currentPrice += totalContribution;
    investment.currentValue = investment.currentPrice;

    // Update contribution data
    if (employeeContribution) {
      investment.providentData.employeeContribution += employeeContribution;
    }
    if (employerContribution) {
      investment.providentData.employerContribution += employerContribution;
    }

    await investment.save();

    res.json({
      success: true,
      message: 'Contribution added successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Add contribution error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding contribution'
    });
  }
});

module.exports = router;