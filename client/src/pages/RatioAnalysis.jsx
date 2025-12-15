import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle, XCircle, AlertCircle, TrendingUp, BarChart3, DollarSign, Target, Award } from 'lucide-react';
import { calculateRealRatios } from '../utils/realDataCalculations';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const RatioAnalysis = () => {
  const { user } = useAuth();
  const [companyData, setCompanyData] = useState(null);
  const [realRatios, setRealRatios] = useState(null);
  
  const loadCompanyData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyData(company);
    
    // Calculate real ratios from financial statements
    if (company && company.financialStatements) {
      const ratios = calculateRealRatios(company);
      setRealRatios(ratios);
      console.log('📊 Ratio Analysis using REAL DATA:', ratios);
    }
  }, [user]);
  
  useEffect(() => {
    loadCompanyData();
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading ratio analysis');
      loadCompanyData();
    };
    
    // Listen for financial data updates
    const handleFinancialUpdate = () => {
      loadCompanyData();
    };
    
    window.addEventListener('companySwitched', handleCompanySwitch);
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    return () => {
      window.removeEventListener('companySwitched', handleCompanySwitch);
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
    };
  }, [user, loadCompanyData]);

  // Check if we have real data (use safe defaults)
  const hasData = realRatios && companyData && companyData.years && companyData.years.length > 0;
  const years = hasData ? realRatios.years : [];
  const latestRatios = hasData ? (realRatios.latestRatios || {}) : {};
  const ratiosData = hasData ? (realRatios.ratios || []) : [];
  
  console.log('📊 Ratio Analysis - Data Status:');
  console.log('  Has Data:', hasData);
  console.log('  Years:', years);
  console.log('  Years Length:', years.length);
  console.log('  Company:', companyData?.name);

  // ROE Trend Chart - ALWAYS call useMemo
  const roeChartData = useMemo(() => ({
    labels: years.map(y => `FY${y}`),
    datasets: [{
      label: 'ROE %',
      data: ratiosData.map(r => r.roe || 0),
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4,
      borderWidth: 2
    }]
  }), [years, ratiosData]);

  // EBIT Margin Trend Chart
  const ebitMarginChartData = useMemo(() => ({
    labels: years.map(y => `FY${y}`),
    datasets: [{
      label: 'EBIT Margin %',
      data: ratiosData.map(r => r.ebitMargin || 0),
      borderColor: 'rgb(16, 185, 129)',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
      borderWidth: 2
    }]
  }), [years, ratiosData]);

  // Net Profit Margin Trend Chart
  const netProfitMarginChartData = useMemo(() => ({
    labels: years.map(y => `FY${y}`),
    datasets: [{
      label: 'Net Profit Margin %',
      data: ratiosData.map(r => r.netProfitMargin || 0),
      borderColor: 'rgb(139, 92, 246)',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      fill: true,
      tension: 0.4,
      borderWidth: 2
    }]
  }), [years, ratiosData]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 10, weight: '500' },
          padding: 8,
          usePointStyle: true
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 10,
        titleFont: { size: 11, weight: '600' },
        bodyFont: { size: 10 },
        cornerRadius: 6,
        displayColors: true
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          font: { size: 9 },
          padding: 6
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
          drawBorder: false
        }
      },
      x: {
        ticks: {
          font: { size: 9 },
          padding: 6
        },
        grid: {
          display: false
        }
      }
    }
  }), []);

  // Helper functions
  const getScoreColor = (value, thresholds, reverse = false) => {
    if (value === undefined || value === null) return null;
    const good = reverse ? thresholds.ok : thresholds.good;
    const ok = reverse ? thresholds.good : thresholds.ok;
    if (value >= good) return 'green';
    if (value >= ok) return 'yellow';
    return 'red';
  };

  const getScoreIcon = (color) => {
    switch (color) {
      case 'green':
        return <CheckCircle className="h-3 w-3 text-green-600" />;
      case 'yellow':
        return <AlertCircle className="h-3 w-3 text-yellow-600" />;
      case 'red':
        return <XCircle className="h-3 w-3 text-red-600" />;
      default:
        return null;
    }
  };

  const ratioDefinitions = [
    {
      name: 'ROE (Return on Equity)',
      value: latestRatios.roe,
      unit: '%',
      thresholds: { good: 15, ok: 10 },
      description: 'Measures profitability relative to shareholders\' equity',
      category: 'Profitability',
      icon: TrendingUp
    },
    {
      name: 'ROIC (Return on Invested Capital)',
      value: latestRatios.roic,
      unit: '%',
      thresholds: { good: 12, ok: 8 },
      description: 'Measures return on total capital invested',
      category: 'Profitability',
      icon: Target
    },
    {
      name: 'EBIT Margin',
      value: latestRatios.ebitMargin,
      unit: '%',
      thresholds: { good: 15, ok: 10 },
      description: 'Operating profit as percentage of revenue',
      category: 'Profitability',
      icon: BarChart3
    },
    {
      name: 'Net Profit Margin',
      value: latestRatios.netProfitMargin,
      unit: '%',
      thresholds: { good: 10, ok: 5 },
      description: 'Net profit as percentage of revenue',
      category: 'Profitability',
      icon: DollarSign
    },
    {
      name: 'Gross Margin',
      value: latestRatios.grossMargin,
      unit: '%',
      thresholds: { good: 30, ok: 20 },
      description: 'Gross profit as percentage of revenue',
      category: 'Profitability',
      icon: BarChart3
    },
    {
      name: 'Current Ratio',
      value: latestRatios.currentRatio,
      unit: 'x',
      thresholds: { good: 2, ok: 1.5 },
      description: 'Current assets to current liabilities',
      category: 'Liquidity',
      icon: TrendingUp
    },
    {
      name: 'Quick Ratio',
      value: latestRatios.quickRatio,
      unit: 'x',
      thresholds: { good: 1.5, ok: 1.0 },
      description: 'Quick assets to current liabilities',
      category: 'Liquidity',
      icon: TrendingUp
    },
    {
      name: 'Cash Ratio',
      value: latestRatios.cashRatio,
      unit: 'x',
      thresholds: { good: 0.5, ok: 0.3 },
      description: 'Cash and equivalents to current liabilities',
      category: 'Liquidity',
      icon: DollarSign
    },
    {
      name: 'P/E Ratio',
      value: 0, // Will need share price data
      unit: 'x',
      thresholds: { good: 15, ok: 25 },
      description: 'Price to earnings multiple',
      category: 'Valuation',
      reverse: true,
      icon: DollarSign
    },
    {
      name: 'P/B Ratio',
      value: 0, // Will need share price data
      unit: 'x',
      thresholds: { good: 2, ok: 3 },
      description: 'Price to book value multiple',
      category: 'Valuation',
      reverse: true,
      icon: BarChart3
    },
    {
      name: 'EV/EBITDA',
      value: 0, // Will need market cap data
      unit: 'x',
      thresholds: { good: 10, ok: 15 },
      description: 'Enterprise value to EBITDA multiple',
      category: 'Valuation',
      reverse: true,
      icon: Target
    },
    {
      name: 'Price to Sales',
      value: 0, // Will need market cap data
      unit: 'x',
      thresholds: { good: 1, ok: 2 },
      description: 'Market cap to revenue multiple',
      category: 'Valuation',
      reverse: true,
      icon: DollarSign
    },
    {
      name: 'Asset Turnover',
      value: latestRatios.assetTurnover,
      unit: 'x',
      thresholds: { good: 1.0, ok: 0.5 },
      description: 'Revenue generation efficiency from assets',
      category: 'Efficiency',
      icon: TrendingUp
    },
    {
      name: 'Debt to Equity',
      value: latestRatios.debtToEquity,
      unit: 'x',
      thresholds: { good: 0.5, ok: 1.0 },
      description: 'Total debt to shareholders\' equity',
      category: 'Leverage',
      reverse: true,
      icon: BarChart3
    },
    {
      name: 'Debt to Assets',
      value: latestRatios.debtToAssets,
      unit: 'x',
      thresholds: { good: 0.3, ok: 0.5 },
      description: 'Total debt to total assets',
      category: 'Leverage',
      reverse: true,
      icon: BarChart3
    }
  ];

  // Show "No data" message if no financial statements
  if (!hasData) {
    return (
      <div className="w-full px-6 py-6">
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl shadow-sm p-8 text-center">
          <AlertCircle className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-3">No Financial Data Available</h3>
          <p className="text-base text-gray-600 mb-6">
            Please enter financial data in the <strong>Financial Statements</strong> page first to calculate ratios.
          </p>
          <button
            onClick={() => window.location.href = '/dashboard/financial-statements'}
            className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
          >
            Go to Financial Statements
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-6 py-6 space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Ratio Analysis</h1>
            <p className="text-base text-gray-600">Comprehensive financial ratios and performance indicators</p>
          </div>
          {companyData && (
            <div className="flex items-center gap-3 px-4 py-2 bg-green-50 border border-green-200 rounded-lg shadow-sm">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-green-700">
                Live Sync ({companyData.years?.length || 0} years)
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Key Performance Indicators - TOP SECTION */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Award className="h-6 w-6 text-blue-600" />
          <h2 className="text-lg font-bold text-gray-900">Key Performance Indicators (KPIs)</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-white border-2 border-blue-200 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-sm">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">ROE</p>
            </div>
            <p className="text-3xl font-bold text-blue-600">{(latestRatios.roe || 0).toFixed(1)}%</p>
            <p className="text-xs text-gray-500 mt-1">Return on Equity</p>
          </div>
          <div className="bg-white border-2 border-green-200 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-sm">
                <Target className="h-5 w-5 text-white" />
              </div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">ROIC</p>
            </div>
            <p className="text-3xl font-bold text-green-600">{(latestRatios.roic || 0).toFixed(1)}%</p>
            <p className="text-xs text-gray-500 mt-1">Return on Invested Capital</p>
          </div>
          <div className="bg-white border-2 border-purple-200 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-sm">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">EBIT Margin</p>
            </div>
            <p className="text-3xl font-bold text-purple-600">{(latestRatios.ebitMargin || 0).toFixed(1)}%</p>
            <p className="text-xs text-gray-500 mt-1">Operating Profit Margin</p>
          </div>
          <div className="bg-white border-2 border-orange-200 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-sm">
                <DollarSign className="h-5 w-5 text-white" />
              </div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Net Margin</p>
            </div>
            <p className="text-3xl font-bold text-orange-600">{(latestRatios.netProfitMargin || 0).toFixed(1)}%</p>
            <p className="text-xs text-gray-500 mt-1">Net Profit Margin</p>
          </div>
          <div className="bg-white border-2 border-pink-200 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-gradient-to-br from-pink-500 to-pink-600 rounded-lg shadow-sm">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Current Ratio</p>
            </div>
            <p className="text-3xl font-bold text-pink-600">{(latestRatios.currentRatio || 0).toFixed(2)}x</p>
            <p className="text-xs text-gray-500 mt-1">Liquidity Ratio</p>
          </div>
        </div>
      </div>

      {/* Key Ratios Table - Using Real Data */}
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
        <div className="mb-3 px-4 pt-4">
          <h2 className="text-xl font-bold text-red-600">KEY RATIOS</h2>
          <p className="text-xs text-green-600 font-semibold mt-1">✓ Using data from Financial Statements</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead>
              <tr>
                <th className="border border-gray-300 px-4 py-3 text-left font-bold bg-blue-900 text-white min-w-[250px] sticky left-0 z-10">
                  Ratio Name
                </th>
                {years.map(year => (
                  <th key={year} className="border border-gray-300 px-3 py-3 text-center font-bold bg-blue-900 text-white min-w-[120px]">
                    FY{year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Profitability Ratios */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  PROFITABILITY RATIOS
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  EBIT Margin %
                  </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${
                    (r.ebitMargin || 0) < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {(r.ebitMargin || 0).toFixed(1)}%
                    </td>
                  ))}
                </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Net Profit Margin %
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${
                    (r.netProfitMargin || 0) < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {(r.netProfitMargin || 0).toFixed(1)}%
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Gross Margin %
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${
                    (r.grossMargin || 0) < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {(r.grossMargin || 0).toFixed(1)}%
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  ROIC %
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${
                    (r.roic || 0) < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {(r.roic || 0).toFixed(1)}%
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  ROE %
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${
                    (r.roe || 0) < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {(r.roe || 0).toFixed(1)}%
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  ROA %
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${
                    (r.roa || 0) < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {(r.roa || 0).toFixed(1)}%
                  </td>
                ))}
              </tr>
              
              {/* Liquidity Ratios */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  LIQUIDITY RATIOS
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Current Ratio
                    </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.currentRatio || 0).toFixed(2)}x
                    </td>
                ))}
                  </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Quick Ratio
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.quickRatio || 0).toFixed(2)}x
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Cash Ratio
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.cashRatio || 0).toFixed(2)}x
                  </td>
                ))}
              </tr>
              
              {/* Leverage Ratios */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  LEVERAGE RATIOS
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Debt to Equity
                    </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.debtToEquity || 0).toFixed(2)}x
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Debt to Assets
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.debtToAssets || 0).toFixed(2)}x
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Equity Ratio
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.equityRatio || 0).toFixed(2)}x
                  </td>
                ))}
              </tr>
              
              {/* Efficiency Ratios */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  EFFICIENCY RATIOS
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Asset Turnover
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.assetTurnover || 0).toFixed(2)}x
                  </td>
                ))}
              </tr>
              
              {/* Cash Flow Ratios */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  CASH FLOW RATIOS
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Free Cash Flow
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${
                    (r.freeCashFlow || 0) < 0 ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {(r.freeCashFlow || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </td>
                ))}
                  </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  FCF Yield %
                </td>
                {ratiosData.map((r, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(r.fcfYield || 0).toFixed(1)}%
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>


      {/* Ratio Trend Charts - Finbox Style */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-gray-900">ROE Trend</h3>
            <p className="text-xs text-gray-500 mt-0.5">Return on Equity Over Time</p>
          </div>
          <div className="h-56">
            <Line 
              data={roeChartData}
              options={chartOptions}
              key="roe-chart"
              id="roe-chart"
            />
          </div>
        </div>
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-gray-900">EBIT Margin Trend</h3>
            <p className="text-xs text-gray-500 mt-0.5">Operating Profitability</p>
          </div>
          <div className="h-56">
            <Line 
              data={ebitMarginChartData}
              options={chartOptions}
              key="ebit-margin-chart"
              id="ebit-margin-chart"
            />
          </div>
        </div>
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-gray-900">Net Profit Margin Trend</h3>
            <p className="text-xs text-gray-500 mt-0.5">Bottom Line Performance</p>
          </div>
          <div className="h-56">
            <Line 
              data={netProfitMarginChartData}
              options={chartOptions}
              key="net-profit-margin-chart"
              id="net-profit-margin-chart"
            />
          </div>
        </div>
      </div>

      {/* Financial Ratios by Category - Finbox Style */}
      {['Profitability', 'Liquidity', 'Valuation', 'Growth', 'Leverage'].map(category => {
        const categoryRatios = ratioDefinitions.filter(r => r.category === category);
        if (categoryRatios.length === 0) return null;

        const getCategoryStyles = (category) => {
          switch(category) {
            case 'Profitability':
              return {
                accentColor: 'bg-blue-500',
                bgColor: 'bg-blue-100',
                textColor: 'text-blue-600'
              };
            case 'Liquidity':
              return {
                accentColor: 'bg-green-500',
                bgColor: 'bg-green-100',
                textColor: 'text-green-600'
              };
            case 'Valuation':
              return {
                accentColor: 'bg-purple-500',
                bgColor: 'bg-purple-100',
                textColor: 'text-purple-600'
              };
            case 'Growth':
              return {
                accentColor: 'bg-orange-500',
                bgColor: 'bg-orange-100',
                textColor: 'text-orange-600'
              };
            case 'Leverage':
              return {
                accentColor: 'bg-red-500',
                bgColor: 'bg-red-100',
                textColor: 'text-red-600'
              };
            default:
              return {
                accentColor: 'bg-gray-500',
                bgColor: 'bg-gray-100',
                textColor: 'text-gray-600'
              };
          }
        };

        const categoryStyles = getCategoryStyles(category);

        return (
          <div key={category} className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-1 h-6 ${categoryStyles.accentColor} rounded-full`}></div>
              <h2 className="text-lg font-bold text-gray-900">{category} Ratios</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryRatios.map((ratio, idx) => {
                const scoreColor = ratio.value !== undefined
                  ? getScoreColor(
                      ratio.value,
                      ratio.reverse
                        ? { good: ratio.thresholds.ok, ok: ratio.thresholds.good }
                        : ratio.thresholds,
                      ratio.reverse
                    )
                  : null;
                const Icon = ratio.icon;

                return (
                  <div key={idx} className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`p-2 ${categoryStyles.bgColor} rounded-lg`}>
                          <Icon className={`h-4 w-4 ${categoryStyles.textColor}`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-sm font-bold text-gray-900 mb-1">{ratio.name}</h3>
                          <p className="text-xs text-gray-500 leading-tight">{ratio.description}</p>
                        </div>
                      </div>
                      {scoreColor && (
                        <div className="ml-2">
                          {getScoreIcon(scoreColor)}
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className={`text-2xl font-bold ${
                        scoreColor === 'green' ? 'text-green-600' :
                        scoreColor === 'yellow' ? 'text-yellow-600' :
                        scoreColor === 'red' ? 'text-red-600' : 'text-gray-400'
                      }`}>
                        {ratio.value !== undefined
                          ? `${ratio.value.toFixed(2)}${ratio.unit}`
                          : 'N/A'
                        }
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Advanced Metrics Section - Finbox Style */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">Advanced Metrics</h2>
          <p className="text-xs text-gray-500 mt-0.5">Sophisticated Financial Indicators</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
            <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">ROE</p>
            <p className="text-2xl font-bold text-blue-600">{(latestRatios.roe || 0).toFixed(1)}%</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
            <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">ROIC</p>
            <p className="text-2xl font-bold text-green-600">{(latestRatios.roic || 0).toFixed(1)}%</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
            <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">ROA</p>
            <p className="text-2xl font-bold text-purple-600">{(latestRatios.roa || 0).toFixed(1)}%</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg border-2 border-orange-200">
            <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Equity Ratio</p>
            <p className="text-2xl font-bold text-orange-600">{(latestRatios.equityRatio || 0).toFixed(2)}x</p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg border-2 border-red-200">
            <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Debt to Equity</p>
            <p className="text-2xl font-bold text-red-600">{(latestRatios.debtToEquity || 0).toFixed(2)}x</p>
          </div>
          <div className="p-4 bg-indigo-50 rounded-lg border-2 border-indigo-200">
            <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Asset Turnover</p>
            <p className="text-2xl font-bold text-indigo-600">{(latestRatios.assetTurnover || 0).toFixed(2)}x</p>
          </div>
        </div>
      </div>

      {/* DuPont Analysis & ROIC vs WACC - Finbox Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* DuPont Analysis Chart */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-gray-900">DuPont Analysis (ROE Breakdown)</h3>
            <p className="text-xs text-gray-500 mt-0.5">Return on Equity Components</p>
          </div>
          <div className="h-64">
            <Line 
              data={{
                labels: years.map(y => `FY${y}`),
                datasets: [
                  {
                    label: 'Net Profit Margin %',
                    data: ratiosData.map(r => r.netProfitMargin || 0),
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3
                  },
                  {
                    label: 'Asset Turnover',
                    data: ratiosData.map(r => (r.assetTurnover || 0) * 100), // Scale for visibility
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3
                  }
                ]
              }}
              options={chartOptions}
              key="dupont-chart"
              id="dupont-chart"
            />
          </div>
          <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-semibold text-gray-700 mb-2">ROE = Net Profit Margin × Asset Turnover × Equity Multiplier</p>
            <p className="text-xs text-gray-600">
              Latest ROE: <span className="font-bold text-gray-900">{(latestRatios.roe || 0).toFixed(1)}%</span> • Net Margin: <span className="font-bold text-blue-600">{(latestRatios.netProfitMargin || 0).toFixed(1)}%</span> • Asset Turnover: <span className="font-bold text-green-600">{(latestRatios.assetTurnover || 0).toFixed(2)}x</span>
            </p>
          </div>
        </div>

        {/* ROIC vs WACC Gauge - Enhanced Finbox Style */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-gray-900">ROIC vs WACC</h3>
            <p className="text-xs text-gray-500 mt-0.5">Value Creation Analysis</p>
          </div>
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <div className="relative w-56 h-56 mx-auto">
                {/* Enhanced gauge visualization */}
                <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 120 120">
                  {/* Background circle */}
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                  />
                  {/* ROIC arc */}
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${((latestRatios.roic || 0) / 100) * 314} 314`}
                    className="transition-all duration-500"
                  />
                  {/* WACC marker */}
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="4"
                    strokeDasharray="4 4"
                    strokeDashoffset={`${314 - (10 / 100) * 314}`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">ROIC</p>
                    <p className="text-3xl font-bold text-green-600 mb-2">{(latestRatios.roic || 0).toFixed(1)}%</p>
                    <div className="h-px bg-gray-200 w-16 mx-auto my-2"></div>
                    <p className="text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">WACC</p>
                    <p className="text-xl font-bold text-red-600 mb-2">10.0%</p>
                    <div className="mt-2 px-3 py-1 bg-green-50 rounded-full border border-green-200 inline-block">
                      <p className="text-xs font-bold text-green-600">
                        Spread: +{((latestRatios.roic || 0) - 10).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200 text-center">
            <p className="text-xs font-semibold text-green-700">ROIC significantly exceeds WACC, indicating strong value creation</p>
          </div>
        </div>
      </div>

      {/* Liquidity/Leverage Heatmap - Finbox Style */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-gray-900">Liquidity & Leverage Heatmap</h3>
          <p className="text-xs text-gray-500 mt-0.5">5-Year Trend Analysis with Color Coding</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-bold text-gray-700">Metric</th>
                {years.map(year => (
                  <th key={year} className="px-4 py-3 text-center font-bold text-gray-700">FY{year}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {/* Liquidity Ratios */}
              <tr className="bg-blue-50">
                <td colSpan={years.length + 1} className="px-4 py-3 font-bold text-blue-900 uppercase tracking-wide">Liquidity Ratios</td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">Current Ratio</td>
                {ratiosData.map((r, idx) => {
                  const val = r.currentRatio || 0;
                  const color = val >= 2 ? 'bg-green-500 border-green-600' : val >= 1.5 ? 'bg-yellow-500 border-yellow-600' : 'bg-red-500 border-red-600';
                  return (
                    <td key={idx} className="px-4 py-3 text-center">
                      <div className={`${color} text-white rounded-lg px-3 py-2 font-bold border-2 shadow-sm`}>
                        {val.toFixed(2)}x
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">Quick Ratio</td>
                {ratiosData.map((r, idx) => {
                  const val = r.quickRatio || 0;
                  const color = val >= 1.5 ? 'bg-green-500 border-green-600' : val >= 1.0 ? 'bg-yellow-500 border-yellow-600' : 'bg-red-500 border-red-600';
                  return (
                    <td key={idx} className="px-4 py-3 text-center">
                      <div className={`${color} text-white rounded-lg px-3 py-2 font-bold border-2 shadow-sm`}>
                        {val.toFixed(2)}x
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">Cash Ratio</td>
                {ratiosData.map((r, idx) => {
                  const val = r.cashRatio || 0;
                  const color = val >= 0.5 ? 'bg-green-500 border-green-600' : val >= 0.3 ? 'bg-yellow-500 border-yellow-600' : 'bg-red-500 border-red-600';
                  return (
                    <td key={idx} className="px-4 py-3 text-center">
                      <div className={`${color} text-white rounded-lg px-3 py-2 font-bold border-2 shadow-sm`}>
                        {val.toFixed(2)}x
                      </div>
                    </td>
                  );
                })}
              </tr>
              {/* Leverage Ratios */}
              <tr className="bg-orange-50">
                <td colSpan={years.length + 1} className="px-4 py-3 font-bold text-orange-900 uppercase tracking-wide">Leverage Ratios</td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">Debt to Equity</td>
                {ratiosData.map((r, idx) => {
                  const val = r.debtToEquity || 0;
                  const color = val <= 0.5 ? 'bg-green-500 border-green-600' : val <= 1.0 ? 'bg-yellow-500 border-yellow-600' : 'bg-red-500 border-red-600';
                  return (
                    <td key={idx} className="px-4 py-3 text-center">
                      <div className={`${color} text-white rounded-lg px-3 py-2 font-bold border-2 shadow-sm`}>
                        {val.toFixed(2)}x
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">Debt to Assets</td>
                {ratiosData.map((r, idx) => {
                  const val = r.debtToAssets || 0;
                  const color = val <= 0.3 ? 'bg-green-500 border-green-600' : val <= 0.5 ? 'bg-yellow-500 border-yellow-600' : 'bg-red-500 border-red-600';
                  return (
                    <td key={idx} className="px-4 py-3 text-center">
                      <div className={`${color} text-white rounded-lg px-3 py-2 font-bold border-2 shadow-sm`}>
                        {val.toFixed(2)}x
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">Equity Ratio</td>
                {ratiosData.map((r, idx) => {
                  const val = r.equityRatio || 0;
                  const color = val >= 0.5 ? 'bg-green-500 border-green-600' : val >= 0.3 ? 'bg-yellow-500 border-yellow-600' : 'bg-red-500 border-red-600';
                  return (
                    <td key={idx} className="px-4 py-3 text-center">
                      <div className={`${color} text-white rounded-lg px-3 py-2 font-bold border-2 shadow-sm`}>
                        {val.toFixed(2)}x
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center justify-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-green-500 rounded border-2 border-green-600 shadow-sm"></div>
            <span className="font-semibold text-gray-700">Good</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-yellow-500 rounded border-2 border-yellow-600 shadow-sm"></div>
            <span className="font-semibold text-gray-700">Fair</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-red-500 rounded border-2 border-red-600 shadow-sm"></div>
            <span className="font-semibold text-gray-700">Poor</span>
          </div>
        </div>
      </div>

      {/* Gauge Indicators Legend - Finbox Style */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Award className="h-5 w-5 text-blue-600" />
          <h3 className="text-base font-bold text-blue-900">Scoring System</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border-2 border-green-200">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-green-700 mb-0.5">Good</p>
              <p className="text-xs text-gray-600">Meets or exceeds target threshold</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border-2 border-yellow-200">
            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-yellow-700 mb-0.5">Fair</p>
              <p className="text-xs text-gray-600">Below target but acceptable</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border-2 border-red-200">
            <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-red-700 mb-0.5">Poor</p>
              <p className="text-xs text-gray-600">Below acceptable threshold</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RatioAnalysis;
