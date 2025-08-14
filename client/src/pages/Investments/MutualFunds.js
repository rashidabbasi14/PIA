import React, { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const MutualFunds = () => {
  const [showAddModal, setShowAddModal] = useState(false);

  // Fetch Mutual Fund investments
  const { data: investmentsData, isLoading, refetch } = useQuery(
    'mutualFunds',
    async () => {
      const response = await axios.get('/api/investments?type=Mutual');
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

  const formatNAV = (nav) => {
    return nav.toFixed(4);
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Equity': 'bg-blue-100 text-blue-800',
      'Debt': 'bg-green-100 text-green-800',
      'Hybrid': 'bg-purple-100 text-purple-800',
      'Money Market': 'bg-yellow-100 text-yellow-800',
      'Index': 'bg-indigo-100 text-indigo-800',
      'Shariah Compliant': 'bg-emerald-100 text-emerald-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getRiskColor = (riskLevel) => {
    const colors = {
      'Low': 'bg-green-100 text-green-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'High': 'bg-red-100 text-red-800'
    };
    return colors[riskLevel] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const investments = investmentsData?.investments || [];
  
  // Calculate totals
  const totalInvestment = investments.reduce((sum, inv) => sum + inv.totalInvestment, 0);
  const totalCurrentValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const totalProfitLoss = totalCurrentValue - totalInvestment;
  const totalProfitLossPercentage = totalInvestment > 0 ? (totalProfitLoss / totalInvestment) * 100 : 0;
  const totalUnits = investments.reduce((sum, inv) => sum + inv.quantity, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mutual Funds</h1>
          <p className="text-gray-600">Professional fund management and diversification</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Mutual Fund
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Funds</p>
              <p className="text-2xl font-bold text-gray-900">{investments.length}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Investment</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalInvestment)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Current Value</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalCurrentValue)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {totalProfitLoss >= 0 ? (
                <ArrowTrendingUpIcon className="h-8 w-8 text-success-600" />
              ) : (
                <ArrowTrendingDownIcon className="h-8 w-8 text-danger-600" />
              )}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total P&L</p>
              <p className={`text-2xl font-bold ${
                totalProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {formatCurrency(totalProfitLoss)}
              </p>
              <p className={`text-sm ${
                totalProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {formatPercentage(totalProfitLossPercentage)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mutual Funds Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Your Mutual Fund Holdings</h3>
        </div>
        
        {investments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fund Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Risk Level
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Units
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Purchase NAV
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current NAV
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
                        <div className="text-sm font-medium text-gray-900">
                          {investment.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {investment.mutualFundData?.fundHouse || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(investment.mutualFundData?.category)}`}>
                        {investment.mutualFundData?.category || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(investment.mutualFundData?.riskLevel)}`}>
                        {investment.mutualFundData?.riskLevel || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investment.quantity.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatNAV(investment.purchasePrice)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatNAV(investment.currentPrice)}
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
        ) : (
          <div className="text-center py-12">
            <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No mutual funds</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by investing in your first mutual fund.
            </p>
            <div className="mt-6">
              <button 
                onClick={() => setShowAddModal(true)}
                className="btn-primary"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Mutual Fund
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Fund Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Category Allocation</h3>
          <div className="space-y-3">
            {Object.entries(
              investments.reduce((acc, inv) => {
                const category = inv.mutualFundData?.category || 'Other';
                if (!acc[category]) {
                  acc[category] = { value: 0, funds: 0 };
                }
                acc[category].value += inv.currentValue;
                acc[category].funds += 1;
                return acc;
              }, {})
            ).map(([category, data]) => (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-indigo-600 mr-3"></div>
                  <span className="text-sm font-medium text-gray-900">{category}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(data.value)}
                  </span>
                  <p className="text-xs text-gray-500">
                    {((data.value / totalCurrentValue) * 100).toFixed(1)}% • {data.funds} funds
                  </p>
                </div>
              </div>
            ))}
            {investments.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                No funds to analyze
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Fund Performance</h3>
          <div className="space-y-4">
            <div className="bg-indigo-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-indigo-800 mb-2">Portfolio Performance</h4>
              <p className="text-sm text-indigo-700">
                Your mutual fund portfolio shows a {formatPercentage(Math.abs(totalProfitLossPercentage))}
                {totalProfitLoss >= 0 ? ' gain' : ' loss'} with {totalUnits.toLocaleString()} total units.
              </p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Investment Tips</h4>
              <p className="text-sm text-blue-700">
                Consider diversifying across different fund categories and review expense ratios for cost efficiency.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MutualFunds;