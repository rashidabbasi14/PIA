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
  ScaleIcon
} from '@heroicons/react/24/outline';
import AddInvestmentModal from '../../components/Layout/AddInvestmentModal';

const GoldInvestments = () => {
  const [showAddModal, setShowAddModal] = useState(false);

  // Fetch Gold investments
  const { data: investmentsData, isLoading, refetch } = useQuery(
    'goldInvestments',
    async () => {
      const response = await axios.get('/api/investments?type=Gold');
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

  const formatWeight = (weight, unit = 'grams') => {
    return `${weight} ${unit}`;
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
  const totalWeight = investments.reduce((sum, inv) => sum + (inv.goldData?.weight || inv.quantity), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gold Investments</h1>
          <p className="text-gray-600">Physical gold and gold-backed investments</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Gold Investment
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ScaleIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Weight</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatWeight(totalWeight, 'grams')}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-yellow-600" />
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
              <CurrencyDollarIcon className="h-8 w-8 text-yellow-600" />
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

      {/* Investments Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Your Gold Holdings</h3>
        </div>
        
        {investments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gold Item
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Purity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Weight
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Purchase Price/g
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Price/g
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
                          {investment.goldData?.dealer || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        {investment.goldData?.purity || '24K'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatWeight(investment.goldData?.weight || investment.quantity, investment.goldData?.unit || 'grams')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(investment.purchasePrice)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(investment.currentPrice)}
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
            <ScaleIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No gold investments</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding your first gold investment.
            </p>
            <div className="mt-6">
              <button 
                onClick={() => setShowAddModal(true)}
                className="btn-primary"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Gold Investment
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Gold Market Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Purity Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(
              investments.reduce((acc, inv) => {
                const purity = inv.goldData?.purity || '24K';
                if (!acc[purity]) {
                  acc[purity] = { weight: 0, value: 0, count: 0 };
                }
                acc[purity].weight += inv.goldData?.weight || inv.quantity;
                acc[purity].value += inv.currentValue;
                acc[purity].count += 1;
                return acc;
              }, {})
            ).map(([purity, data]) => (
              <div key={purity} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-yellow-600 mr-3"></div>
                  <span className="text-sm font-medium text-gray-900">{purity}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-gray-900">
                    {formatWeight(data.weight, 'g')}
                  </span>
                  <p className="text-xs text-gray-500">
                    {formatCurrency(data.value)} • {data.count} items
                  </p>
                </div>
              </div>
            ))}
            {investments.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                No gold investments to analyze
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Market Insights</h3>
          <div className="space-y-4">
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-yellow-800 mb-2">Gold Price Trend</h4>
              <p className="text-sm text-yellow-700">
                Gold prices have been {totalProfitLoss >= 0 ? 'rising' : 'declining'} recently. 
                Your portfolio shows a {formatPercentage(Math.abs(totalProfitLossPercentage))} 
                {totalProfitLoss >= 0 ? ' gain' : ' loss'}.
              </p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Portfolio Diversification</h4>
              <p className="text-sm text-blue-700">
                You have {investments.length} gold investments with a total weight of {formatWeight(totalWeight, 'grams')}.
                Consider diversifying across different purities and forms.
              </p>
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <AddInvestmentModal type="Gold" setShowModal={setShowAddModal} />
      )}
    </div>
  );
};

export default GoldInvestments;