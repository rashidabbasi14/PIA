import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  ChartPieIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const Portfolio = () => {
  const [selectedType, setSelectedType] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'

  // Fetch portfolio summary
  const { data: portfolioData, isLoading: portfolioLoading } = useQuery(
    'portfolioSummary',
    async () => {
      const response = await axios.get('/api/investments/portfolio/summary');
      return response.data.data;
    },
    {
      refetchInterval: 30000,
    }
  );

  // Fetch all investments
  const { data: investmentsData, isLoading: investmentsLoading } = useQuery(
    ['investments', selectedType],
    async () => {
      const params = selectedType !== 'all' ? `?type=${selectedType}` : '';
      const response = await axios.get(`/api/investments${params}`);
      return response.data.data;
    },
    {
      refetchInterval: 30000,
    }
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (percentage) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const getTypeColor = (type) => {
    const colors = {
      'PSX': 'bg-blue-100 text-blue-800',
      'Gold': 'bg-yellow-100 text-yellow-800',
      'Crypto': 'bg-purple-100 text-purple-800',
      'Forex': 'bg-green-100 text-green-800',
      'Savings': 'bg-gray-100 text-gray-800',
      'Current': 'bg-gray-100 text-gray-800',
      'Mutual': 'bg-indigo-100 text-indigo-800',
      'Provident': 'bg-orange-100 text-orange-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  if (portfolioLoading || investmentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const portfolioStats = portfolioData?.summary || {
    totalInvestment: 0,
    totalCurrentValue: 0,
    totalProfitLoss: 0,
    totalProfitLossPercentage: 0
  };

  const investments = investmentsData?.investments || [];
  const portfolioBreakdown = portfolioData?.breakdown || [];

  const investmentTypes = ['all', 'PSX', 'Gold', 'Crypto', 'Forex', 'Savings', 'Current', 'Mutual', 'Provident'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>
          <p className="text-gray-600">Comprehensive view of your investment portfolio</p>
        </div>
        <button className="btn-primary flex items-center">
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Investment
        </button>
      </div>

      {/* Portfolio Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Portfolio</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(portfolioStats.totalCurrentValue)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartPieIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Investment</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(portfolioStats.totalInvestment)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {portfolioStats.totalProfitLoss >= 0 ? (
                <ArrowTrendingUpIcon className="h-8 w-8 text-success-600" />
              ) : (
                <ArrowTrendingDownIcon className="h-8 w-8 text-danger-600" />
              )}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total P&L</p>
              <p className={`text-2xl font-bold ${
                portfolioStats.totalProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {formatCurrency(portfolioStats.totalProfitLoss)}
              </p>
              <p className={`text-sm ${
                portfolioStats.totalProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {formatPercentage(portfolioStats.totalProfitLossPercentage)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartPieIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Investments</p>
              <p className="text-2xl font-bold text-gray-900">
                {investments.length}
              </p>
              <p className="text-sm text-gray-500">
                {investmentTypes.length - 1} types
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Asset Allocation */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Asset Allocation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolioBreakdown.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-primary-600 mr-3"></div>
                <div>
                  <span className="text-sm font-medium text-gray-900">{item.type}</span>
                  <p className="text-xs text-gray-500">{item.count} investments</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {formatCurrency(item.currentValue)}
                </p>
                <p className="text-xs text-gray-500">
                  {((item.currentValue / portfolioStats.totalCurrentValue) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Investment Filters and View Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex flex-wrap gap-2">
          {investmentTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedType === type
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? 'All Types' : type}
            </button>
          ))}
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}
          >
            <ChartPieIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded ${viewMode === 'table' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}
          >
            <EyeIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Investments Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {investments.map((investment) => (
            <div key={investment._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{investment.name}</h4>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(investment.type)}`}>
                    {investment.type}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button className="p-1 text-gray-400 hover:text-primary-600">
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-primary-600">
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-danger-600">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Quantity:</span>
                  <span className="text-sm font-medium">{investment.quantity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Purchase Price:</span>
                  <span className="text-sm font-medium">{formatCurrency(investment.purchasePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Current Price:</span>
                  <span className="text-sm font-medium">{formatCurrency(investment.currentPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Total Investment:</span>
                  <span className="text-sm font-medium">{formatCurrency(investment.totalInvestment)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Current Value:</span>
                  <span className="text-sm font-medium">{formatCurrency(investment.quantity * investment.currentPrice)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-sm text-gray-500">P&L:</span>
                  <div className="text-right">
                    <span className={`text-sm font-medium ${
                      (investment.quantity * investment.currentPrice) - investment.totalInvestment >= 0 ? 'text-success-600' : 'text-danger-600'
                    }`}>
                      {formatCurrency((investment.quantity * investment.currentPrice) - investment.totalInvestment)}
                    </span>
                    <div className={`text-xs ${
                      (investment.quantity * investment.currentPrice) - investment.totalInvestment >= 0 ? 'text-success-600' : 'text-danger-600'
                    }`}>
                      {formatPercentage(((investment.quantity * investment.currentPrice) - investment.totalInvestment) / investment.totalInvestment * 100)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Investment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Investment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    P&L
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {investments.map((investment) => (
                  <tr key={investment._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{investment.name}</div>
                        <div className="text-sm text-gray-500">{investment.symbol}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(investment.type)}`}>
                        {investment.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investment.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(investment.totalInvestment)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(investment.quantity * investment.currentPrice)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm">
                        <div className={`font-medium ${
                          (investment.quantity * investment.currentPrice) - investment.totalInvestment >= 0 ? 'text-success-600' : 'text-danger-600'
                        }`}>
                          {formatCurrency((investment.quantity * investment.currentPrice) - investment.totalInvestment)}
                        </div>
                        <div className={`text-xs ${
                          (investment.quantity * investment.currentPrice) - investment.totalInvestment >= 0 ? 'text-success-600' : 'text-danger-600'
                        }`}>
                          {formatPercentage(((investment.quantity * investment.currentPrice) - investment.totalInvestment) / investment.totalInvestment * 100)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-primary-600 hover:text-primary-900">
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button className="text-primary-600 hover:text-primary-900">
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button className="text-danger-600 hover:text-danger-900">
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {investments.length === 0 && (
        <div className="card">
          <div className="text-center py-12">
            <ChartPieIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No investments</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding your first investment.
            </p>
            <div className="mt-6">
              <button className="btn-primary">
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Investment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Portfolio;