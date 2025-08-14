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
  BuildingLibraryIcon
} from '@heroicons/react/24/outline';

const BankAccounts = () => {
  const [showAddModal, setShowAddModal] = useState(false);

  // Fetch Bank Account investments
  const { data: investmentsData, isLoading, refetch } = useQuery(
    'bankAccounts',
    async () => {
      const response = await axios.get('/api/investments?type=Savings,Current');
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

  const getAccountTypeColor = (type) => {
    const colors = {
      'Savings': 'bg-green-100 text-green-800',
      'Current': 'bg-blue-100 text-blue-800',
      'Fixed Deposit': 'bg-purple-100 text-purple-800',
      'Term Deposit': 'bg-orange-100 text-orange-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bank Accounts</h1>
          <p className="text-gray-600">Savings and current accounts management</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Bank Account
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BuildingLibraryIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Accounts</p>
              <p className="text-2xl font-bold text-gray-900">{investments.length}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Deposits</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalInvestment)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Current Balance</p>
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
              <p className="text-sm font-medium text-gray-500">Interest Earned</p>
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

      {/* Accounts Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Your Bank Accounts</h3>
        </div>
        
        {investments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Account
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Account Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Interest Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Initial Deposit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Balance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Interest Earned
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
                          {investment.accountData?.bankName || investment.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {investment.name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getAccountTypeColor(investment.accountData?.accountType || investment.type)}`}>
                        {investment.accountData?.accountType || investment.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investment.accountData?.accountNumber || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investment.accountData?.interestRate ? `${investment.accountData.interestRate}%` : 'N/A'}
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
            <BuildingLibraryIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No bank accounts</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding your first bank account.
            </p>
            <div className="mt-6">
              <button 
                onClick={() => setShowAddModal(true)}
                className="btn-primary"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Bank Account
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Banking Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Account Types</h3>
          <div className="space-y-3">
            {Object.entries(
              investments.reduce((acc, inv) => {
                const type = inv.accountData?.accountType || inv.type;
                if (!acc[type]) {
                  acc[type] = { balance: 0, count: 0 };
                }
                acc[type].balance += inv.currentValue;
                acc[type].count += 1;
                return acc;
              }, {})
            ).map(([type, data]) => (
              <div key={type} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-600 mr-3"></div>
                  <span className="text-sm font-medium text-gray-900">{type}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(data.balance)}
                  </span>
                  <p className="text-xs text-gray-500">
                    {((data.balance / totalCurrentValue) * 100).toFixed(1)}% • {data.count} accounts
                  </p>
                </div>
              </div>
            ))}
            {investments.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                No accounts to analyze
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Interest Summary</h3>
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-green-800 mb-2">Total Interest Earned</h4>
              <p className="text-2xl font-bold text-green-900">
                {formatCurrency(totalProfitLoss)}
              </p>
              <p className="text-sm text-green-700">
                Average return: {formatPercentage(totalProfitLossPercentage)}
              </p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Banking Tips</h4>
              <p className="text-sm text-blue-700">
                Consider diversifying across different banks and account types for better returns and security.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankAccounts;