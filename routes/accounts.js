const express = require('express');
const { auth } = require('../middleware/auth');
const Investment = require('../models/Investment');

const router = express.Router();

// Pakistani banks data
const pakistaniBanks = [
  'Habib Bank Limited (HBL)',
  'United Bank Limited (UBL)',
  'MCB Bank Limited',
  'Allied Bank Limited (ABL)',
  'National Bank of Pakistan (NBP)',
  'Standard Chartered Bank Pakistan',
  'Askari Bank Limited',
  'Bank Alfalah Limited',
  'Faysal Bank Limited',
  'JS Bank Limited',
  'Soneri Bank Limited',
  'Bank Al Habib Limited',
  'Habib Metropolitan Bank Limited',
  'Meezan Bank Limited',
  'Dubai Islamic Bank Pakistan Limited',
  'BankIslami Pakistan Limited',
  'First Women Bank Limited',
  'Industrial Development Bank of Pakistan',
  'The Bank of Punjab',
  'The Bank of Khyber',
  'Sindh Bank Limited'
];

// @route   GET /api/accounts/banks
// @desc    Get list of Pakistani banks
// @access  Private
router.get('/banks', auth, async (req, res) => {
  try {
    res.json({
      success: true,
      data: { banks: pakistaniBanks }
    });
  } catch (error) {
    console.error('Get banks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching banks'
    });
  }
});

// @route   POST /api/accounts/savings
// @desc    Add savings account
// @access  Private
router.post('/savings', auth, async (req, res) => {
  try {
    const {
      bankName,
      accountNumber,
      balance,
      interestRate,
      minimumBalance,
      notes
    } = req.body;

    if (!bankName || !accountNumber || balance === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Bank name, account number, and balance are required'
      });
    }

    const investment = new Investment({
      userId: req.user._id,
      type: 'Savings',
      name: `${bankName} - Savings Account`,
      quantity: 1,
      purchasePrice: parseFloat(balance),
      currentPrice: parseFloat(balance),
      purchaseDate: new Date(),
      currency: 'PKR',
      accountData: {
        bankName,
        accountNumber,
        accountType: 'Savings',
        interestRate: parseFloat(interestRate) || 0,
        minimumBalance: parseFloat(minimumBalance) || 0
      },
      notes,
      isManualEntry: true,
      dataSource: 'Manual'
    });

    await investment.save();

    res.status(201).json({
      success: true,
      message: 'Savings account added successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Add savings account error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding savings account'
    });
  }
});

// @route   POST /api/accounts/current
// @desc    Add current account
// @access  Private
router.post('/current', auth, async (req, res) => {
  try {
    const {
      bankName,
      accountNumber,
      balance,
      minimumBalance,
      notes
    } = req.body;

    if (!bankName || !accountNumber || balance === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Bank name, account number, and balance are required'
      });
    }

    const investment = new Investment({
      userId: req.user._id,
      type: 'Current',
      name: `${bankName} - Current Account`,
      quantity: 1,
      purchasePrice: parseFloat(balance),
      currentPrice: parseFloat(balance),
      purchaseDate: new Date(),
      currency: 'PKR',
      accountData: {
        bankName,
        accountNumber,
        accountType: 'Current',
        minimumBalance: parseFloat(minimumBalance) || 0
      },
      notes,
      isManualEntry: true,
      dataSource: 'Manual'
    });

    await investment.save();

    res.status(201).json({
      success: true,
      message: 'Current account added successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Add current account error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding current account'
    });
  }
});

// @route   GET /api/accounts/investments
// @desc    Get user's bank accounts
// @access  Private
router.get('/investments', auth, async (req, res) => {
  try {
    const investments = await Investment.find({
      userId: req.user._id,
      type: { $in: ['Savings', 'Current'] },
      isActive: true
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { investments }
    });

  } catch (error) {
    console.error('Get account investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching account investments'
    });
  }
});

// @route   PUT /api/accounts/:id/balance
// @desc    Update account balance
// @access  Private
router.put('/:id/balance', auth, async (req, res) => {
  try {
    const { balance } = req.body;

    if (balance === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Balance is required'
      });
    }

    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.user._id,
      type: { $in: ['Savings', 'Current'] }
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    // Add transaction record
    investment.transactions.push({
      type: balance > investment.currentPrice ? 'Deposit' : 'Withdrawal',
      amount: Math.abs(balance - investment.currentPrice),
      date: new Date(),
      notes: 'Balance update'
    });

    investment.currentPrice = parseFloat(balance);
    investment.currentValue = parseFloat(balance);
    await investment.save();

    res.json({
      success: true,
      message: 'Account balance updated successfully',
      data: { investment }
    });

  } catch (error) {
    console.error('Update balance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating account balance'
    });
  }
});

module.exports = router;