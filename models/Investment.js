const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['PSX', 'Gold', 'Savings', 'Current', 'Provident', 'Mutual', 'Forex', 'Crypto'],
    index: true
  },
  subType: {
    type: String,
    required: function() {
      return ['PSX', 'Mutual', 'Crypto'].includes(this.type);
    }
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  symbol: {
    type: String,
    uppercase: true,
    trim: true,
    required: function() {
      return ['PSX', 'Crypto', 'Forex'].includes(this.type);
    }
  },
  // PSX specific fields
  psxData: {
    sector: String,
    marketCap: Number,
    peRatio: Number,
    dividendYield: Number,
    bookValue: Number,
    eps: Number,
    faceValue: {
      type: Number,
      default: 10
    }
  },
  // Gold specific fields
  goldData: {
    purity: {
      type: String,
      enum: ['24K', '22K', '21K', '18K'],
      default: '24K'
    },
    weight: Number, // in grams
    unit: {
      type: String,
      enum: ['grams', 'ounces', 'tola'],
      default: 'grams'
    },
    dealer: String,
    certificate: String
  },
  // Bank Account specific fields
  accountData: {
    bankName: String,
    accountNumber: String,
    accountType: {
      type: String,
      enum: ['Savings', 'Current', 'Fixed Deposit', 'Term Deposit']
    },
    interestRate: Number,
    maturityDate: Date,
    minimumBalance: Number
  },
  // Provident Fund specific fields
  providentData: {
    employerName: String,
    employeeContribution: Number,
    employerContribution: Number,
    contributionPercentage: Number,
    vestingPeriod: Number, // in years
    maturityDate: Date
  },
  // Mutual Fund specific fields
  mutualFundData: {
    fundHouse: String,
    fundManager: String,
    category: {
      type: String,
      enum: ['Equity', 'Debt', 'Hybrid', 'Money Market', 'Index', 'Shariah Compliant']
    },
    nav: Number, // Net Asset Value
    expenseRatio: Number,
    minimumInvestment: Number,
    exitLoad: Number,
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High']
    }
  },
  // Forex specific fields
  forexData: {
    baseCurrency: {
      type: String,
      default: 'PKR'
    },
    quoteCurrency: String,
    leverage: Number,
    spread: Number,
    broker: String
  },
  // Crypto specific fields
  cryptoData: {
    exchange: {
      type: String,
      default: 'Binance'
    },
    network: String,
    walletAddress: String,
    stakingRewards: Number,
    lockPeriod: Number // in days
  },
  // Common investment fields
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  purchasePrice: {
    type: Number,
    required: true,
    min: 0
  },
  currentPrice: {
    type: Number,
    default: 0
  },
  purchaseDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  currency: {
    type: String,
    default: 'PKR',
    enum: ['PKR', 'USD', 'EUR', 'GBP', 'AED', 'SAR']
  },
  // Calculated fields
  totalInvestment: {
    type: Number,
    default: function() {
      return this.quantity * this.purchasePrice;
    }
  },
  // Transaction history
  transactions: [{
    type: {
      type: String,
      enum: ['Buy', 'Sell', 'Dividend', 'Bonus', 'Split', 'Interest', 'Deposit', 'Withdrawal'],
      required: true
    },
    quantity: Number,
    price: Number,
    amount: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    fees: {
      type: Number,
      default: 0
    },
    notes: String
  }],
  // Performance tracking
  performance: {
    dayChange: Number,
    dayChangePercent: Number,
    weekChange: Number,
    weekChangePercent: Number,
    monthChange: Number,
    monthChangePercent: Number,
    yearChange: Number,
    yearChangePercent: Number,
    allTimeHigh: Number,
    allTimeLow: Number,
    lastUpdated: Date
  },
  // Alerts and notifications
  alerts: [{
    type: {
      type: String,
      enum: ['Price Target', 'Stop Loss', 'Take Profit', 'Volume', 'News']
    },
    condition: String, // 'above', 'below', 'equals'
    value: Number,
    isActive: {
      type: Boolean,
      default: true
    },
    triggered: {
      type: Boolean,
      default: false
    },
    triggeredAt: Date
  }],
  // Additional metadata
  tags: [String],
  notes: String,
  isActive: {
    type: Boolean,
    default: true
  },
  isManualEntry: {
    type: Boolean,
    default: false
  },
  dataSource: {
    type: String,
    enum: ['API', 'Manual', 'Import'],
    default: 'Manual'
  },
  lastSyncAt: Date,
  syncErrors: [String]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
investmentSchema.index({ userId: 1, type: 1 });
investmentSchema.index({ symbol: 1 });
investmentSchema.index({ purchaseDate: -1 });
investmentSchema.index({ 'performance.lastUpdated': -1 });

// Virtual for total return
investmentSchema.virtual('totalReturn').get(function() {
  return this.currentValue - this.totalInvestment;
});

// Virtual for return percentage
investmentSchema.virtual('returnPercentage').get(function() {
  if (this.totalInvestment === 0) return 0;
  return ((this.currentValue - this.totalInvestment) / this.totalInvestment) * 100;
});

// Pre-save middleware to calculate values
investmentSchema.pre('save', function(next) {
  // Calculate total investment
  this.totalInvestment = this.quantity * this.purchasePrice;
  
  next();
});

// Static method to get user's portfolio summary
investmentSchema.statics.getPortfolioSummary = async function(userId) {
  return await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), isActive: true } },
    {
      $group: {
        _id: '$type',
        totalInvestment: { $sum: '$totalInvestment' },
        currentValue: { $sum: { $multiply: ['$quantity', '$currentPrice'] } },
        count: { $sum: 1 }
      }
    },
    {
      $project: {
        type: '$_id',
        totalInvestment: 1,
        currentValue: 1,
        profitLoss: { $subtract: ['$currentValue', '$totalInvestment'] },
        profitLossPercentage: {
          $cond: {
            if: { $eq: ['$totalInvestment', 0] },
            then: 0,
            else: { $multiply: [{ $divide: [{ $subtract: ['$currentValue', '$totalInvestment'] }, '$totalInvestment'] }, 100] }
          }
        },
        count: 1,
        _id: 0
      }
    }
  ]);
};

// Static method to get top performers
investmentSchema.statics.getTopPerformers = async function(userId, limit = 5) {
  const investments = await this.find({
    userId: userId,
    isActive: true
  });

  // Calculate profitLossPercentage at runtime
  const investmentsWithProfit = investments.map(inv => {
    const currentValue = inv.quantity * inv.currentPrice;
    const profitLoss = currentValue - inv.totalInvestment;
    const profitLossPercentage = inv.totalInvestment > 0 ? (profitLoss / inv.totalInvestment) * 100 : 0;
    return { ...inv.toObject(), profitLossPercentage, currentValue };
  });

  // Sort by profitLossPercentage and return top performers
  return investmentsWithProfit
    .filter(inv => inv.profitLossPercentage > 0)
    .sort((a, b) => b.profitLossPercentage - a.profitLossPercentage)
    .slice(0, limit);
};

module.exports = mongoose.model('Investment', investmentSchema);