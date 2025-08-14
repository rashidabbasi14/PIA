const express = require('express');
const { auth } = require('../middleware/auth');
const Investment = require('../models/Investment');

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get portfolio summary
    const portfolioSummary = await Investment.getPortfolioSummary(userId);
    
    // Calculate totals
    const totalInvestment = portfolioSummary.reduce((sum, item) => sum + item.totalInvestment, 0);
    const totalCurrentValue = portfolioSummary.reduce((sum, item) => sum + item.currentValue, 0);
    const totalProfitLoss = totalCurrentValue - totalInvestment;
    const totalProfitLossPercentage = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0;
    
    // Get top performers
    const topPerformers = await Investment.getTopPerformers(userId, 5);
    
    // Get recent investments
    const recentInvestments = await Investment.find({
      userId,
      isActive: true
    })
    .sort({ createdAt: -1 })
    .limit(5);

    const recentInvestmentsWithProfit = recentInvestments.map(inv => {
      const currentValue = inv.quantity * inv.currentPrice;
      const profitLoss = currentValue - inv.totalInvestment;
      const profitLossPercentage = inv.totalInvestment > 0 ? (profitLoss / inv.totalInvestment) * 100 : 0;
      return { ...inv.toObject(), currentValue, profitLoss, profitLossPercentage };
    });
    
    // Get investment distribution
    const investmentDistribution = portfolioSummary.map(item => ({
      type: item.type,
      value: item.currentValue,
      percentage: totalCurrentValue > 0 ? (item.currentValue / totalCurrentValue) * 100 : 0
    }));
    
    // Get monthly performance (mock data)
    const monthlyPerformance = generateMonthlyPerformance();
    
    // Get alerts count
    const alertsCount = await Investment.countDocuments({
      userId,
      isActive: true,
      'alerts.isActive': true,
      'alerts.triggered': false
    });
    
    res.json({
      success: true,
      data: {
        summary: {
          totalInvestment,
          totalCurrentValue,
          totalProfitLoss,
          totalProfitLossPercentage,
          totalInvestments: portfolioSummary.reduce((sum, item) => sum + item.count, 0)
        },
        portfolioSummary,
        investmentDistribution,
        topPerformers,
        recentInvestments: recentInvestmentsWithProfit,
        monthlyPerformance,
        alertsCount
      }
    });
    
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard analytics'
    });
  }
});

// @route   GET /api/analytics/performance
// @desc    Get performance analytics
// @access  Private
router.get('/performance', auth, async (req, res) => {
  try {
    const { period = '1Y', type } = req.query;
    const userId = req.user._id;
    
    const query = { userId, isActive: true };
    if (type) {
      query.type = type;
    }
    
    const investments = await Investment.find(query);
    
    // Calculate performance metrics
    const performanceMetrics = calculatePerformanceMetrics(investments, period);
    
    // Generate performance chart data
    const chartData = generatePerformanceChartData(period);
    
    // Get sector/type performance
    const sectorPerformance = calculateSectorPerformance(investments);
    
    res.json({
      success: true,
      data: {
        performanceMetrics,
        chartData,
        sectorPerformance,
        period
      }
    });
    
  } catch (error) {
    console.error('Performance analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching performance analytics'
    });
  }
});

// @route   GET /api/analytics/risk-analysis
// @desc    Get risk analysis
// @access  Private
router.get('/risk-analysis', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const investments = await Investment.find({
      userId,
      isActive: true
    });
    
    // Calculate risk metrics
    const riskMetrics = calculateRiskMetrics(investments);
    
    // Get diversification analysis
    const diversificationAnalysis = calculateDiversification(investments);
    
    // Get risk recommendations
    const recommendations = generateRiskRecommendations(investments, req.user.investmentProfile);
    
    res.json({
      success: true,
      data: {
        riskMetrics,
        diversificationAnalysis,
        recommendations
      }
    });
    
  } catch (error) {
    console.error('Risk analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching risk analysis'
    });
  }
});

// @route   GET /api/analytics/tax-report
// @desc    Get tax report
// @access  Private
router.get('/tax-report', auth, async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const userId = req.user._id;
    
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    
    // Get all transactions for the year
    const investments = await Investment.find({
      userId,
      $or: [
        { createdAt: { $gte: startDate, $lte: endDate } },
        { 'transactions.date': { $gte: startDate, $lte: endDate } }
      ]
    });
    
    // Calculate tax implications
    const taxReport = calculateTaxReport(investments, year);
    
    res.json({
      success: true,
      data: {
        taxReport,
        year: parseInt(year)
      }
    });
    
  } catch (error) {
    console.error('Tax report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating tax report'
    });
  }
});

// Helper functions
function generateMonthlyPerformance() {
  const months = [];
  const currentDate = new Date();
  
  for (let i = 11; i >= 0; i--) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    const monthName = date.toLocaleString('default', { month: 'short' });
    
    months.push({
      month: monthName,
      value: Math.floor(Math.random() * 50000) + 100000,
      profit: Math.floor(Math.random() * 10000) - 5000
    });
  }
  
  return months;
}

function calculatePerformanceMetrics(investments, period) {
  const totalInvestment = investments.reduce((sum, inv) => sum + inv.totalInvestment, 0);
  const totalCurrentValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const totalReturn = totalCurrentValue - totalInvestment;
  const totalReturnPercentage = totalInvestment > 0 ? (totalReturn / totalInvestment) * 100 : 0;
  
  // Mock additional metrics
  return {
    totalReturn,
    totalReturnPercentage,
    annualizedReturn: totalReturnPercentage * (365 / getDaysFromPeriod(period)),
    volatility: Math.random() * 20 + 5, // Mock volatility
    sharpeRatio: Math.random() * 2 + 0.5, // Mock Sharpe ratio
    maxDrawdown: Math.random() * 15 + 5, // Mock max drawdown
    winRate: Math.random() * 40 + 50 // Mock win rate
  };
}

function generatePerformanceChartData(period) {
  const data = [];
  const days = getDaysFromPeriod(period);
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

function calculateSectorPerformance(investments) {
  const sectorMap = {};
  
  investments.forEach(investment => {
    const sector = investment.type;
    if (!sectorMap[sector]) {
      sectorMap[sector] = {
        totalInvestment: 0,
        currentValue: 0,
        count: 0
      };
    }
    
    sectorMap[sector].totalInvestment += investment.totalInvestment;
    sectorMap[sector].currentValue += investment.currentValue;
    sectorMap[sector].count += 1;
  });
  
  return Object.keys(sectorMap).map(sector => ({
    sector,
    ...sectorMap[sector],
    returnPercentage: sectorMap[sector].totalInvestment > 0 ? 
      ((sectorMap[sector].currentValue - sectorMap[sector].totalInvestment) / sectorMap[sector].totalInvestment) * 100 : 0
  }));
}

function calculateRiskMetrics(investments) {
  const totalValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  
  // Calculate portfolio beta (mock)
  const beta = Math.random() * 0.5 + 0.8;
  
  // Calculate Value at Risk (mock)
  const var95 = totalValue * 0.05; // 5% VaR
  
  // Risk score based on investment types
  let riskScore = 0;
  const riskWeights = {
    'PSX': 0.7,
    'Crypto': 0.9,
    'Forex': 0.8,
    'Gold': 0.4,
    'Mutual': 0.6,
    'Savings': 0.1,
    'Current': 0.1,
    'Provident': 0.2
  };
  
  investments.forEach(investment => {
    const weight = investment.currentValue / totalValue;
    const typeRisk = riskWeights[investment.type] || 0.5;
    riskScore += weight * typeRisk;
  });
  
  return {
    riskScore: riskScore * 100,
    beta,
    var95,
    riskLevel: riskScore < 0.3 ? 'Low' : riskScore < 0.6 ? 'Medium' : 'High'
  };
}

function calculateDiversification(investments) {
  const typeDistribution = {};
  const totalValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  
  investments.forEach(investment => {
    if (!typeDistribution[investment.type]) {
      typeDistribution[investment.type] = 0;
    }
    typeDistribution[investment.type] += investment.currentValue;
  });
  
  // Calculate Herfindahl-Hirschman Index for diversification
  let hhi = 0;
  Object.values(typeDistribution).forEach(value => {
    const share = value / totalValue;
    hhi += share * share;
  });
  
  const diversificationScore = (1 - hhi) * 100;
  
  return {
    diversificationScore,
    typeDistribution: Object.keys(typeDistribution).map(type => ({
      type,
      value: typeDistribution[type],
      percentage: (typeDistribution[type] / totalValue) * 100
    })),
    diversificationLevel: diversificationScore > 70 ? 'High' : diversificationScore > 40 ? 'Medium' : 'Low'
  };
}

function generateRiskRecommendations(investments, investmentProfile) {
  const recommendations = [];
  
  // Basic recommendations based on portfolio
  if (investments.length < 5) {
    recommendations.push({
      type: 'diversification',
      message: 'Consider diversifying your portfolio with more investment types',
      priority: 'high'
    });
  }
  
  const cryptoInvestments = investments.filter(inv => inv.type === 'Crypto');
  const totalValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const cryptoPercentage = cryptoInvestments.reduce((sum, inv) => sum + inv.currentValue, 0) / totalValue * 100;
  
  if (cryptoPercentage > 20) {
    recommendations.push({
      type: 'risk',
      message: 'Crypto investments exceed 20% of portfolio. Consider reducing exposure.',
      priority: 'medium'
    });
  }
  
  return recommendations;
}

function calculateTaxReport(investments, year) {
  // Mock tax calculations for Pakistan
  const capitalGains = [];
  const dividends = [];
  
  investments.forEach(investment => {
    investment.transactions.forEach(transaction => {
      const transactionYear = new Date(transaction.date).getFullYear();
      if (transactionYear === parseInt(year)) {
        if (transaction.type === 'Sell') {
          // Calculate capital gain/loss
          const gain = transaction.amount - (investment.purchasePrice * transaction.quantity);
          capitalGains.push({
            investment: investment.name,
            gain,
            date: transaction.date
          });
        } else if (transaction.type === 'Dividend') {
          dividends.push({
            investment: investment.name,
            amount: transaction.amount,
            date: transaction.date
          });
        }
      }
    });
  });
  
  const totalCapitalGains = capitalGains.reduce((sum, gain) => sum + gain.gain, 0);
  const totalDividends = dividends.reduce((sum, div) => sum + div.amount, 0);
  
  return {
    capitalGains,
    dividends,
    totalCapitalGains,
    totalDividends,
    estimatedTax: (totalCapitalGains * 0.15) + (totalDividends * 0.10) // Mock tax rates
  };
}

function getDaysFromPeriod(period) {
  switch (period) {
    case '1W': return 7;
    case '1M': return 30;
    case '3M': return 90;
    case '6M': return 180;
    case '1Y': return 365;
    default: return 365;
  }
}

module.exports = router;