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
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';

const ProvidentFunds = () => {
  const [showAddModal, setShowAddModal] = useState(false);

  // Fetch Provident Fund investments
  const { data: investmentsData, isLoading, refetch } = useQuery(
    'providentFunds',
    async () => {
      const response = await axios.get('/api/investments?type=Provident');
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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-PK');
  };

  const getMaturityStatus = (maturityDate) => {
    const today = new Date();
    const maturity = new Date(maturityDate);
    const diffTime = maturity - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { status: 'Matured', color: 'bg-green-100 text-green-800' };
    } else if (diffDays < 365) {
      return { status: `${diffDays} days left`, color: 'bg-yellow-100 text-yellow-800' };
    } else {
      const years = Math.floor(diffDays / 365);
      return { status: `${years} year${years > 1 ? 's' : ''} left`, color: 'bg-blue-100 text-blue-800' };
    }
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
  const totalEmployeeContribution = investments.reduce((sum, inv) => sum + (inv.providentData?.employeeContribution || 0), 0);
  const totalEmployerContribution = investments.reduce((sum, inv) => sum + (inv.providentData?.employerContribution || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Provident Funds</h1>
          <p className="text-gray-600">Employee retirement benefit schemes</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Provident Fund
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BuildingOfficeIcon className="h-8 w-8 text-orange-600" />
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
              <CurrencyDollarIcon className="h-8 w-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Contributions</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalInvestment)}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-orange-600" />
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
              <p className="text-sm font-medium text-gray-500">Total Growth</p>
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

      {/* Provident Funds Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Your Provident Fund Accounts</h3>
        </div>
        
        {investments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contribution %
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee Contribution
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employer Contribution
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Contributions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Maturity Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Growth
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {investments.map((investment) => {
                  const maturityInfo = investment.providentData?.maturityDate ? 
                    getMaturityStatus(investment.providentData.maturityDate) : 
                    { status: 'N/A', color: 'bg-gray-100 text-gray-800' };
                  
                  return (
                    <tr key={investment._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {investment.providentData?.employerName || investment.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            Provident Fund
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {investment.providentData?.contributionPercentage ? 
                          `${investment.providentData.contributionPercentage}%` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(investment.providentData?.employeeContribution || 0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(investment.providentData?.employerContribution || 0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(investment.totalInvestment)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(investment.quantity * investment.currentPrice)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${maturityInfo.color}`}>
                          {maturityInfo.status}
                        </span>
                        {investment.providentData?.maturityDate && (
                          <div className="text-xs text-gray-500 mt-1">
                            {formatDate(investment.providentData.maturityDate)}
                          </div>
                        )}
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
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <BuildingOfficeIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No provident funds</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by adding your first provident fund account.
            </p>
            <div className="mt-6">
              <button 
                onClick={() => setShowAddModal(true)}
                className="btn-primary"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Provident Fund
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Fund Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Contribution Breakdown</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <h4 className="text-sm font-medium text-blue-800">Employee Contributions</h4>
                <p className="text-2xl font-bold text-blue-900">
                  {formatCurrency(totalEmployeeContribution)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-700">
                  {totalInvestment > 0 ? 
                    `${((totalEmployeeContribution / totalInvestment) * 100).toFixed(1)}%` : '0%'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <h4 className="text-sm font-medium text-green-800">Employer Contributions</h4>
                <p className="text-2xl font-bold text-green-900">
                  {formatCurrency(totalEmployerContribution)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-green-700">
                  {totalInvestment > 0 ?
                    `${((totalEmployerContribution / totalInvestment) * 100).toFixed(1)}%` : '0%'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Retirement Planning</h3>
          <div className="space-y-4">
            <div className="bg-orange-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-orange-800 mb-2">Fund Performance</h4>
              <p className="text-sm text-orange-700">
                Your provident funds show a {formatPercentage(Math.abs(totalProfitLossPercentage))}
                {totalProfitLoss >= 0 ? ' growth' : ' decline'} with total contributions of {formatCurrency(totalInvestment)}.
              </p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Retirement Tips</h4>
              <p className="text-sm text-blue-700">
                Maximize employer matching contributions and consider the vesting period when changing jobs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProvidentFunds;