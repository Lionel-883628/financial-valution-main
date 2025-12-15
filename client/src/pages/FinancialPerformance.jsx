import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { TrendingUp, TrendingDown, BarChart3, DollarSign, Activity, Target, TrendingUp as TrendUp } from 'lucide-react';
import { calculateDashboardMetrics, getAllValues } from '../utils/realDataCalculations';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const FinancialPerformance = () => {
  const { user } = useAuth();
  const [companyData, setCompanyData] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);
  
  const loadCompanyData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyData(company);
    
    console.log('📊 Financial Performance - Loading data');
    
    // Calculate real metrics from financial statements
    if (company && company.financialStatements) {
      const metrics = calculateDashboardMetrics(company);
      setRealMetrics(metrics);
      console.log('✅ Financial Performance using REAL DATA:', metrics);
      console.log('  Years:', company.years);
      console.log('  Revenue:', metrics?.revenue);
      console.log('  EBIT:', metrics?.ebit);
      console.log('  Net Profit:', metrics?.netProfit);
    } else {
      console.log('⚠️ No financial statements data available');
    }
  }, [user]);
  
  useEffect(() => {
    loadCompanyData();
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading financial performance');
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

  const formatNumber = (value) => {
    if (!value || isNaN(value)) return '-';
    const num = parseFloat(value);
    if (num >= 1000000000) return `$${(num / 1000000000).toFixed(2)}B`;
    if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  // Use real data from Financial Statements (or defaults)
  const hasData = realMetrics && companyData && companyData.years && companyData.years.length > 0;
  const years = hasData ? companyData.years : [];
  const revenueData = hasData ? realMetrics.revenue : [];
  const ebitData = hasData ? realMetrics.ebit : [];
  const ebitdaData = hasData ? realMetrics.ebitda : [];
  const netProfitData = hasData ? realMetrics.netProfit : [];
  const capexData = hasData ? realMetrics.capex : [];
  
  console.log('📊 Financial Performance - Data Status:');
  console.log('  Has Data:', hasData);
  console.log('  Years:', years);
  console.log('  Years Length:', years.length);
  console.log('  Company:', companyData?.name);
  
  const latestRevenue = revenueData[revenueData.length - 1] || 0;
  const prevRevenue = revenueData[revenueData.length - 2] || 0;
  const revenueGrowth = prevRevenue > 0 ? ((latestRevenue - prevRevenue) / prevRevenue) * 100 : 0;
  const latestEBITDA = ebitdaData[ebitdaData.length - 1] || 0;
  const ebitdaMargin = latestRevenue > 0 ? (latestEBITDA / latestRevenue) * 100 : 0;
  const latestEBIT = ebitData[ebitData.length - 1] || 0;

  // Revenue & Profit Trend Chart
  const revenueChartData = useMemo(() => ({
    labels: years.map(y => `FY${y}`),
    datasets: [
      {
        label: 'Revenue (Millions)',
        data: revenueData.map(v => (parseFloat(v) || 0) / 1000000),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        yAxisID: 'y'
      },
      {
        label: 'Net Profit (Millions)',
        data: netProfitData.map(v => (parseFloat(v) || 0) / 1000000),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        yAxisID: 'y'
      }
    ]
  }), [years, revenueData, netProfitData]);

  // Margin Analysis Chart
  const marginChartData = useMemo(() => {
    // Calculate margins from real data
    const ebitMargins = revenueData.map((rev, idx) => {
      const r = parseFloat(rev) || 0;
      const e = parseFloat(ebitData[idx]) || 0;
      return r > 0 ? (e / r) * 100 : 0;
    });
    
    const ebitdaMargins = revenueData.map((rev, idx) => {
      const r = parseFloat(rev) || 0;
      const e = parseFloat(ebitdaData[idx]) || 0;
      return r > 0 ? (e / r) * 100 : 0;
    });
    
    const netProfitMargins = revenueData.map((rev, idx) => {
      const r = parseFloat(rev) || 0;
      const n = parseFloat(netProfitData[idx]) || 0;
      return r > 0 ? (n / r) * 100 : 0;
    });
    
    return {
      labels: years.map(y => `FY${y}`),
      datasets: [
        {
          label: 'EBIT Margin %',
          data: ebitMargins,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2
        },
        {
          label: 'EBITDA Margin %',
          data: ebitdaMargins,
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2
        },
        {
          label: 'Net Profit Margin %',
          data: netProfitMargins,
          borderColor: 'rgb(139, 92, 246)',
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2
        }
      ]
    };
  }, [years, revenueData, ebitData, ebitdaData, netProfitData]);

  // Growth Trend Chart
  const growthChartData = useMemo(() => {
    // Calculate YoY growth rates
    const growthRates = revenueData.slice(1).map((rev, idx) => {
      const current = parseFloat(rev) || 0;
      const previous = parseFloat(revenueData[idx]) || 0;
      return previous > 0 ? ((current - previous) / previous) * 100 : 0;
    });
    
    return {
      labels: years.slice(1).map(y => `FY${y}`),
      datasets: [{
        label: 'Year-over-Year Growth %',
        data: growthRates,
        backgroundColor: growthRates.map(g => g >= 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)'),
        borderColor: growthRates.map(g => g >= 0 ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)'),
        borderWidth: 2
      }]
    };
  }, [years, revenueData]);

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

  // Show "No data" message if no financial statements
  if (!hasData) {
    return (
      <div className="w-full px-6 py-6">
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl shadow-sm p-8 text-center">
          <Activity className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-3">No Financial Data Available</h3>
          <p className="text-base text-gray-600 mb-6">
            Please enter financial data in the <strong>Financial Statements</strong> page first.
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Performance</h1>
            <p className="text-base text-gray-600">Display financial metrics and historical trends</p>
          </div>
          {companyData && companyData.years && (
            <div className="flex items-center gap-3 px-4 py-2 bg-green-50 border border-green-200 rounded-lg shadow-sm">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-green-700">
                Live Sync ({companyData.years.length} years)
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Key Metrics Cards - Finbox Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border-2 border-green-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-sm">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div className={`flex items-center gap-1.5 text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-200`}>
              <TrendUp className="h-3 w-3" />
              <span className="text-xs font-bold">{revenueGrowth.toFixed(2)}%</span>
            </div>
          </div>
          <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Revenue Growth</p>
          <p className="text-2xl font-bold text-gray-900">{revenueGrowth.toFixed(2)}%</p>
        </div>

        <div className="bg-white border-2 border-blue-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-sm">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">EBITDA Margin</p>
          <p className="text-2xl font-bold text-gray-900">{ebitdaMargin.toFixed(2)}%</p>
        </div>

        <div className="bg-white border-2 border-purple-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-sm">
              <DollarSign className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Latest Revenue</p>
          <p className="text-2xl font-bold text-gray-900">{formatNumber(latestRevenue)}</p>
        </div>

        <div className="bg-white border-2 border-orange-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-sm">
              <Target className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Latest EBIT</p>
          <p className="text-2xl font-bold text-gray-900">{formatNumber(latestEBIT)}</p>
        </div>
      </div>

      {/* Additional Performance Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
        <div className="bg-white border border-gray-200 rounded-lg p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <Activity className="h-3 w-3 text-blue-600" />
            <p className="text-[9px] font-medium text-gray-600">Net Profit</p>
          </div>
          <p className="text-sm font-bold text-gray-900">{formatNumber(netProfitData[netProfitData.length - 1])}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <BarChart3 className="h-3 w-3 text-green-600" />
            <p className="text-[9px] font-medium text-gray-600">CapEx</p>
          </div>
          <p className="text-sm font-bold text-gray-900">{formatNumber(Math.abs(capexData[capexData.length - 1] || 0))}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <DollarSign className="h-3 w-3 text-purple-600" />
            <p className="text-[9px] font-medium text-gray-600">Interest Expense</p>
          </div>
          <p className="text-sm font-bold text-gray-900">{formatNumber(realMetrics?.interestExpense?.[realMetrics.interestExpense.length - 1] || 0)}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <Target className="h-3 w-3 text-indigo-600" />
            <p className="text-[9px] font-medium text-gray-600">Total Assets</p>
          </div>
          <p className="text-sm font-bold text-gray-900">{formatNumber(realMetrics?.totalAssets?.[realMetrics.totalAssets.length - 1] || 0)}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <TrendingUp className="h-3 w-3 text-pink-600" />
            <p className="text-[9px] font-medium text-gray-600">Total Equity</p>
          </div>
          <p className="text-sm font-bold text-gray-900">{formatNumber(realMetrics?.totalEquity?.[realMetrics.totalEquity.length - 1] || 0)}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-2">
          <div className="flex items-center gap-1.5 mb-1">
            <Activity className="h-3 w-3 text-red-600" />
            <p className="text-[9px] font-medium text-gray-600">Total Debt</p>
          </div>
          <p className="text-sm font-bold text-gray-900">{formatNumber(realMetrics?.totalDebt?.[realMetrics.totalDebt.length - 1] || 0)}</p>
        </div>
      </div>

      {/* Charts - Finbox Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue & Profit Trend */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">Revenue & Profit Trends</h3>
              <p className="text-xs text-gray-500 mt-0.5">5-Year Historical Performance</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">Net Profit</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <Line 
              data={revenueChartData} 
              options={chartOptions}
              key="revenue-trend-chart"
              id="revenue-trend-chart"
            />
          </div>
        </div>

        {/* Margin Analysis */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">Margin Analysis</h3>
              <p className="text-xs text-gray-500 mt-0.5">Profitability Metrics</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">EBIT</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">EBITDA</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full shadow-sm"></div>
                <span className="text-gray-700 font-medium">Net</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <Line 
              data={marginChartData} 
              options={chartOptions}
              key="margin-chart"
              id="margin-chart"
            />
          </div>
        </div>
      </div>

      {/* Growth Chart - Finbox Style */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-bold text-gray-900">Year-over-Year Growth</h3>
          <p className="text-xs text-gray-500 mt-0.5">Revenue Growth Rate Analysis</p>
        </div>
        <div className="h-64">
          <Bar 
            data={growthChartData} 
            options={chartOptions}
            key="growth-chart"
            id="growth-chart"
          />
        </div>
      </div>

      {/* Financial Summary Table - Matching the exact format */}
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
        <div className="mb-3 px-4 pt-4">
          <h2 className="text-xl font-bold text-red-600">FINANCIALS SUMMARY</h2>
          <p className="text-xs text-green-600 font-semibold mt-1">✓ Using data from Financial Statements</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-sm">
            {/* Header Row */}
            <thead>
              <tr>
                <th className="border border-gray-300 px-4 py-3 text-left font-bold bg-blue-900 text-white min-w-[250px] sticky left-0 z-10">
                  {companyData?.name || 'Company Name'}
                </th>
                {years.map(year => (
                  <th key={year} className="border border-gray-300 px-3 py-3 text-center font-bold bg-blue-900 text-white min-w-[120px]">
                    FY{year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* INCOME STATEMENT Section */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  INCOME STATEMENT
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Revenue
                </td>
                {revenueData.map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Gross Profit
                </td>
                {(realMetrics.grossProfit || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  EBIT
                </td>
                {ebitData.map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Net Profit
                </td>
                {netProfitData.map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>

              {/* CASHFLOW STATEMENT Section */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  CASHFLOW STATEMENT
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Net cashflow from operations
                </td>
                {(realMetrics.netCashflowOperating || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Cash and cash equivalents
                </td>
                {(realMetrics.cash || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Free cashflow
                </td>
                {(realMetrics.freeCashFlow || []).map((val, idx) => {
                  const freeCashflow = parseFloat(val) || 0;
                  const isNegative = freeCashflow < 0;
                  return (
                    <td key={idx} className={`border border-gray-300 px-3 py-2 text-right ${isNegative ? 'text-red-600' : 'text-gray-900'}`}>
                      {freeCashflow.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Capex
                </td>
                {capexData.map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {Math.abs(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>

              {/* BALANCE SHEET Section */}
              <tr>
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold bg-blue-800 text-white">
                  BALANCE SHEET
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Non Current Assets
                </td>
                {(realMetrics.nonCurrentAssets || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Current Assets
                </td>
                {(realMetrics.currentAssets || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Intangible Assets
                </td>
                {(realMetrics.intangibleAssets || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-500">
                    {(parseFloat(val) || 0) > 0 ? (parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : '-'}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Short-term debt
                </td>
                {(realMetrics.shortTermDebt || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Long-term debt
                </td>
                {(realMetrics.longTermDebt || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Non Current Liabilities
                </td>
                {(realMetrics.nonCurrentLiabilities || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Current liabilities
                </td>
                {(realMetrics.currentLiabilities || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 bg-gray-50 font-medium text-left sticky left-0 z-10">
                  Equity
                </td>
                {(realMetrics.totalEquity || []).map((val, idx) => (
                  <td key={idx} className="border border-gray-300 px-3 py-2 text-right text-gray-900">
                    {(parseFloat(val) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>


      {/* Sources & Uses of Cash & ROIC vs WACC - Finbox Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sources & Uses of Cash */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-gray-900">Sources & Uses of Cash</h3>
            <p className="text-xs text-gray-500 mt-0.5">Cash Flow Analysis</p>
          </div>
          <div className="h-64">
            {(() => {
              // Calculate Sources & Uses from latest year
              const latestNetProfit = netProfitData[netProfitData.length - 1] || 0;
              const latestDepreciation = Math.abs(realMetrics.depreciation?.[realMetrics.depreciation.length - 1] || 0);
              const latestCapex = Math.abs(capexData[capexData.length - 1] || 0);
              
              const sources = latestNetProfit + latestDepreciation;
              const uses = latestCapex;
              
              return (
                <Bar 
                  data={{
                    labels: ['Sources', 'Uses'],
                    datasets: [
                      {
                        label: 'Sources of Cash',
                        data: [sources / 1000000, 0],
                        backgroundColor: 'rgba(16, 185, 129, 0.8)',
                        borderColor: 'rgb(16, 185, 129)',
                        borderWidth: 2
                      },
                      {
                        label: 'Uses of Cash',
                        data: [0, uses / 1000000],
                        backgroundColor: 'rgba(239, 68, 68, 0.8)',
                        borderColor: 'rgb(239, 68, 68)',
                        borderWidth: 2
                      }
                    ]
                  }}
                  options={chartOptions}
                  key="sources-uses-chart"
                  id="sources-uses-chart"
                />
              );
            })()}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
            <div>
              <p className="text-gray-600 mb-1">Sources:</p>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span>Net Income:</span>
                  <span className="font-semibold">{formatNumber(netProfitData[netProfitData.length - 1])}</span>
                </div>
                <div className="flex justify-between">
                  <span>Depreciation:</span>
                  <span className="font-semibold">{formatNumber(Math.abs(realMetrics.depreciation?.[realMetrics.depreciation.length - 1] || 0))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Debt Issuance:</span>
                  <span className="font-semibold">-</span>
                </div>
              </div>
            </div>
            <div>
              <p className="text-gray-600 mb-1">Uses:</p>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span>CapEx:</span>
                  <span className="font-semibold">{formatNumber(Math.abs(capexData[capexData.length - 1] || 0))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dividends:</span>
                  <span className="font-semibold">-</span>
                </div>
                <div className="flex justify-between">
                  <span>Debt Repayment:</span>
                  <span className="font-semibold">-</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ROIC vs WACC Trend */}
        <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-gray-900">ROIC vs WACC Trend</h3>
            <p className="text-xs text-gray-500 mt-0.5">Value Creation Analysis</p>
          </div>
          <div className="h-64">
            <Line 
              data={{
                labels: years.map(y => `FY${y}`),
                datasets: [
                  {
                    label: 'ROIC %',
                    data: realMetrics.roic || [],
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2
                  },
                  {
                    label: 'WACC %',
                    data: realMetrics.wacc || [],
                    borderColor: 'rgb(239, 68, 68)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2,
                    borderDash: [5, 5]
                  }
                ]
              }}
              options={chartOptions}
              key="roic-wacc-chart"
              id="roic-wacc-chart"
            />
          </div>
          <div className="mt-2 text-[10px] text-gray-600">
            <p>
              {realMetrics.roic && realMetrics.roic.length > 0 ? 
                (realMetrics.roic[realMetrics.roic.length - 1] > realMetrics.wacc[realMetrics.wacc.length - 1] ? 
                  'ROIC exceeds WACC, indicating value creation ✓' : 
                  'ROIC below WACC - review capital allocation') :
                'Calculating ROIC from financial data...'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialPerformance;
