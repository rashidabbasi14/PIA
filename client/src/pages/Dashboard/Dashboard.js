import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  ChartBarIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  // Fetch dashboard data from API
  const { data: dashboardData, isLoading, error } = useQuery(
    'dashboardData',
    async () => {
      const response = await axios.get('/api/analytics/dashboard');
      return response.data.data;
    },
    {
      refetchInterval: 30000, // Refetch every 30 seconds
      staleTime: 10000, // Consider data stale after 10 seconds
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to load dashboard</h3>
          <p className="text-gray-600">Please check your connection and try again.</p>
        </div>
      </div>
    );
  }

  const portfolioStats = dashboardData?.summary || {
    totalInvestment: 0,
    totalCurrentValue: 0,
    totalProfitLoss: 0,
    totalProfitLossPercentage: 0
  };

  const investments = dashboardData?.portfolioSummary || [];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's your investment overview.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Last updated</p>
          <p className="text-sm font-medium text-gray-900">
            {new Date().toLocaleString('en-PK')}
          </p>
        </div>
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
              <ArrowTrendingUpIcon className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Profit</p>
              <p className="text-2xl font-bold text-success-600">
                {formatCurrency(portfolioStats.totalProfitLoss)}
              </p>
              <p className="text-sm text-success-600">
                +{portfolioStats.totalProfitLossPercentage?.toFixed(2) || 0}%
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-primary-600" />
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
              <p className="text-sm font-medium text-gray-500">Total Return</p>
              <p className={`text-2xl font-bold ${
                portfolioStats.totalProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {formatCurrency(Math.abs(portfolioStats.totalProfitLoss))}
              </p>
              <p className={`text-sm ${
                portfolioStats.totalProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {portfolioStats.totalProfitLoss >= 0 ? '+' : '-'}{Math.abs(portfolioStats.totalProfitLossPercentage)?.toFixed(2) || 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Investment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Allocation */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Asset Allocation</h3>
          <div className="space-y-4">
            {investments.length > 0 ? investments.map((investment, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-primary-600 mr-3"></div>
                  <span className="text-sm font-medium text-gray-900">
                    {investment.type}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(investment.currentValue)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {((investment.value / portfolioStats.totalCurrentValue) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            )) : (
              <div className="text-center py-4">
                <p className="text-gray-500">No investments yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Performance */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Performance</h3>
          <div className="space-y-4">
            {investments.length > 0 ? investments.map((investment, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">
                  {investment.type}
                </span>
                <div className="flex items-center">
                  <span className={`text-sm font-medium ${
                    investment.profitLossPercentage >= 0 ? 'text-success-600' : 'text-danger-600'
                  }`}>
                    {investment.profitLossPercentage >= 0 ? '+' : ''}{investment.profitLossPercentage?.toFixed(2) || 0}%
                  </span>
                  {investment.profitLossPercentage >= 0 ? (
                    <ArrowTrendingUpIcon className="h-4 w-4 text-success-600 ml-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="h-4 w-4 text-danger-600 ml-1" />
                  )}
                </div>
              </div>
            )) : (
              <div className="text-center py-4">
                <p className="text-gray-500">No performance data yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="btn-primary">
            Add Investment
          </button>
          <button className="btn-outline">
            View Portfolio
          </button>
          <button className="btn-outline">
            Analytics
          </button>
          <button className="btn-outline">
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;