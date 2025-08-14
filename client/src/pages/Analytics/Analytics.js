import React, { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';

const Analytics = () => {
  const { theme } = useTheme();
  const [period, setPeriod] = useState('1Y');
  const [riskAnalysisType, setRiskAnalysisType] = useState('riskScore');

  const { data: analyticsData, isLoading } = useQuery(
    ['analytics', period],
    async () => {
      const response = await axios.get(`/api/analytics/performance?period=${period}`);
      return response.data.data;
    },
    { refetchInterval: 60000 }
  );

  const { data: riskData, isLoading: isRiskLoading } = useQuery(
    'riskAnalysis',
    async () => {
      const response = await axios.get('/api/analytics/risk-analysis');
      return response.data.data;
    },
    { refetchInterval: 60000 }
  );

  const formatCurrency = (amount) => new Intl.NumberFormat('en-PK', {
    style: 'currency', currency: 'PKR', minimumFractionDigits: 0, maximumFractionDigits: 0
  }).format(amount);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF1943', '#19D4FF'];

  if (isLoading || isRiskLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const performanceMetrics = analyticsData?.performanceMetrics || {};
  const chartData = analyticsData?.chartData || [];
  const sectorPerformance = analyticsData?.sectorPerformance || [];
  const riskMetrics = riskData?.riskMetrics || {};
  const diversificationAnalysis = riskData?.diversificationAnalysis || {};

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400">Advanced investment analytics and insights</p>
        </div>
        <div className="flex space-x-2">
          {['1W', '1M', '3M', '6M', '1Y'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                period === p ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Return</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(performanceMetrics.totalReturn)}</p>
          <p className={`text-sm ${performanceMetrics.totalReturnPercentage >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
            {performanceMetrics.totalReturnPercentage?.toFixed(2)}%
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Annualized Return</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{performanceMetrics.annualizedReturn?.toFixed(2)}%</p>
        </div>
        <div className="stat-card">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Volatility</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{performanceMetrics.volatility?.toFixed(2)}%</p>
        </div>
        <div className="stat-card">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Sharpe Ratio</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{performanceMetrics.sharpeRatio?.toFixed(2)}</p>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Portfolio Performance Over Time</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <XAxis dataKey="date" stroke={theme === 'dark' ? '#9CA3AF' : '#6B7280'} />
            <YAxis stroke={theme === 'dark' ? '#9CA3AF' : '#6B7280'} tickFormatter={formatCurrency} />
            <Tooltip
              contentStyle={{
                backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
                borderColor: theme === 'dark' ? '#4B5563' : '#E5E7EB'
              }}
            />
            <Area type="monotone" dataKey="value" stroke="#8884d8" fill="#8884d8" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Asset Allocation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={diversificationAnalysis.typeDistribution} dataKey="value" nameKey="type" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                {diversificationAnalysis.typeDistribution?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Sector Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sectorPerformance}>
              <XAxis dataKey="sector" stroke={theme === 'dark' ? '#9CA3AF' : '#6B7280'} />
              <YAxis stroke={theme === 'dark' ? '#9CA3AF' : '#6B7280'} tickFormatter={(value) => `${value.toFixed(0)}%`} />
              <Tooltip
                formatter={(value) => `${value.toFixed(2)}%`}
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#1F2937' : '#FFFFFF',
                  borderColor: theme === 'dark' ? '#4B5563' : '#E5E7EB'
                }}
              />
              <Bar dataKey="returnPercentage" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Risk Analysis</h3>
        <div className="flex justify-center mb-4">
          {['riskScore', 'beta', 'var95'].map(type => (
            <button
              key={type}
              onClick={() => setRiskAnalysisType(type)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors mx-2 ${
                riskAnalysisType === type ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {type === 'riskScore' ? 'Risk Score' : type === 'beta' ? 'Beta' : 'Value at Risk (95%)'}
            </button>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={diversificationAnalysis.typeDistribution}>
            <PolarGrid />
            <PolarAngleAxis dataKey="type" />
            <PolarRadiusAxis />
            <Radar name="Risk" dataKey={riskAnalysisType === 'riskScore' ? 'percentage' : 'value'} stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Analytics;