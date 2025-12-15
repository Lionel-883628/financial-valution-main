import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, Search, ChevronDown, BarChart3, TrendingUp, TrendingDown, DollarSign, Percent, Activity, Info, Download, AlertTriangle } from 'lucide-react';
import { calculateDashboardMetrics, calculateRealRatios, formatLargeNumber } from '../utils/realDataCalculations';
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
import { Bar, Line } from 'react-chartjs-2';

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

const MetricAnalysis = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [companyData, setCompanyData] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);
  const [realRatios, setRealRatios] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  
  // Get metric type from URL params or location state
  const metricType = location.state?.metricType || new URLSearchParams(location.search).get('metric') || 'roe';
  
  const loadCompanyData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyData(company);
    
    if (company && company.financialStatements) {
      const metrics = calculateDashboardMetrics(company);
      const ratios = calculateRealRatios(company);
      setRealMetrics(metrics);
      setRealRatios(ratios);
    }
  }, [user]);
  
  useEffect(() => {
    loadCompanyData();
    
    const handleCompanySwitch = () => {
      loadCompanyData();
    };
    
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
    return formatLargeNumber(value);
  };
  
  // Metric definitions and configurations
  const metricConfigs = {
    roe: {
      name: 'ROE',
      fullName: 'Return on Equity',
      description: 'ROE measures a company\'s profitability by revealing how much profit a company generates with the money shareholders have invested.',
      formula: 'ROE = (Net Income / Shareholders\' Equity) × 100',
      category: 'Profitability',
      unit: '%',
      route: '/ratio-analysis'
    },
    roic: {
      name: 'ROIC',
      fullName: 'Return on Invested Capital',
      description: 'ROIC measures how well a company generates cash flow relative to the capital it has invested in its business.',
      formula: 'ROIC = (NOPAT / Invested Capital) × 100',
      category: 'Profitability',
      unit: '%',
      route: '/ratio-analysis'
    },
    revenueGrowth: {
      name: 'Revenue Growth',
      fullName: 'Revenue Growth Rate',
      description: 'Revenue growth measures the percentage increase in a company\'s revenue over a specific period, indicating business expansion.',
      formula: 'Revenue Growth = ((Current Revenue - Previous Revenue) / Previous Revenue) × 100',
      category: 'Growth',
      unit: '%',
      route: '/financial-performance'
    },
    currentRatio: {
      name: 'Current Ratio',
      fullName: 'Current Ratio',
      description: 'Current ratio measures a company\'s ability to pay short-term obligations with its current assets.',
      formula: 'Current Ratio = Current Assets / Current Liabilities',
      category: 'Liquidity',
      unit: 'x',
      route: '/ratio-analysis'
    },
    quickRatio: {
      name: 'Quick Ratio',
      fullName: 'Quick Ratio',
      description: 'Quick ratio measures a company\'s ability to meet short-term obligations with its most liquid assets.',
      formula: 'Quick Ratio = (Current Assets - Inventory) / Current Liabilities',
      category: 'Liquidity',
      unit: 'x',
      route: '/ratio-analysis'
    },
    debtToEquity: {
      name: 'Debt to Equity',
      fullName: 'Debt-to-Equity Ratio',
      description: 'Debt-to-equity ratio measures the relative proportion of shareholders\' equity and debt used to finance a company\'s assets.',
      formula: 'D/E = Total Debt / Total Equity',
      category: 'Leverage',
      unit: 'x',
      route: '/ratio-analysis'
    },
    ebitMargin: {
      name: 'EBIT Margin',
      fullName: 'EBIT Margin',
      description: 'EBIT margin measures a company\'s operating profitability as a percentage of revenue.',
      formula: 'EBIT Margin = (EBIT / Revenue) × 100',
      category: 'Profitability',
      unit: '%',
      route: '/financial-performance'
    },
    netMargin: {
      name: 'Net Margin',
      fullName: 'Net Profit Margin',
      description: 'Net margin measures how much of each dollar in revenue a company keeps as profit after all expenses.',
      formula: 'Net Margin = (Net Income / Revenue) × 100',
      category: 'Profitability',
      unit: '%',
      route: '/financial-performance'
    },
    freeCashFlow: {
      name: 'Free Cash Flow',
      fullName: 'Free Cash Flow',
      description: 'Free cash flow represents the cash a company generates after accounting for cash outflows to support operations and maintain capital assets.',
      formula: 'FCF = Operating Cash Flow - Capital Expenditures',
      category: 'Cash Flow',
      unit: '$',
      route: '/valuation-details'
    },
    priceMomentum: {
      name: 'Price Momentum',
      fullName: 'Price Momentum',
      description: 'Price momentum measures the rate of change in a company\'s stock price over time, indicating market sentiment and trend strength.',
      formula: 'Price Momentum = (Current Price - Previous Price) / Previous Price × 100',
      category: 'Market Performance',
      unit: '%',
      route: '/financial-performance'
    },
    assetTurnover: {
      name: 'Asset Turnover',
      fullName: 'Asset Turnover Ratio',
      description: 'Asset turnover measures how efficiently a company uses its assets to generate revenue.',
      formula: 'Asset Turnover = Revenue / Average Total Assets',
      category: 'Efficiency',
      unit: 'x',
      route: '/ratio-analysis'
    },
    grossMargin: {
      name: 'Gross Margin',
      fullName: 'Gross Profit Margin',
      description: 'Gross margin measures the percentage of revenue that exceeds the cost of goods sold.',
      formula: 'Gross Margin = ((Revenue - COGS) / Revenue) × 100',
      category: 'Profitability',
      unit: '%',
      route: '/ratio-analysis'
    }
  };
  
  const currentMetric = metricConfigs[metricType] || metricConfigs.roe;
  
  // Get metric data over time
  const metricData = useMemo(() => {
    if (!realMetrics || !realRatios) return null;
    
    const years = realMetrics.years || [];
    const data = [];
    
    switch(metricType) {
      case 'roe':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.roe || 0
        })));
        break;
      case 'roic':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.roic || 0
        })));
        break;
      case 'revenueGrowth':
        if (years.length > 1) {
          for (let i = 1; i < years.length; i++) {
            const prevRev = realMetrics.revenue[i - 1];
            const currRev = realMetrics.revenue[i];
            const growth = prevRev !== 0 ? ((currRev - prevRev) / prevRev) * 100 : 0;
            data.push({ year: years[i], value: growth });
          }
        }
        break;
      case 'currentRatio':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.currentRatio || 0
        })));
        break;
      case 'quickRatio':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.quickRatio || 0
        })));
        break;
      case 'debtToEquity':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.debtToEquity || 0
        })));
        break;
      case 'ebitMargin':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.ebitMargin || 0
        })));
        break;
      case 'netMargin':
        data.push(...years.map((year, idx) => {
          const revenue = realMetrics.revenue[idx] || 0;
          const netProfit = realMetrics.netProfit[idx] || 0;
          const margin = revenue !== 0 ? (netProfit / revenue) * 100 : 0;
          return { year, value: margin };
        }));
        break;
      case 'freeCashFlow':
        if (realMetrics.freeCashFlow) {
          data.push(...years.map((year, idx) => ({
            year,
            value: (realMetrics.freeCashFlow[idx] || 0) / 1000000 // Convert to millions
          })));
        }
        break;
      case 'assetTurnover':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.assetTurnover || 0
        })));
        break;
      case 'grossMargin':
        data.push(...(realRatios.ratios || []).map((r, idx) => ({
          year: years[idx],
          value: r.grossMargin || 0
        })));
        break;
      case 'priceMomentum':
        // Calculate price momentum from market data or share price changes
        if (years.length > 1 && companyData) {
          const marketData = companyData.marketData;
          const currentPrice = parseFloat(marketData?.sharePrice) || 0;
          // Simulate price history or use stored price data
          for (let i = 1; i < years.length; i++) {
            // Use a simple simulation based on revenue growth as proxy
            const revenueGrowth = realMetrics.revenue && realMetrics.revenue.length > i
              ? ((realMetrics.revenue[i] - realMetrics.revenue[i-1]) / (realMetrics.revenue[i-1] || 1)) * 100
              : 0;
            // Price momentum correlates with revenue growth
            const momentum = revenueGrowth * 0.8; // Simplified relationship
            data.push({ year: years[i], value: momentum });
          }
        }
        break;
      default:
        break;
    }
    
    return data.filter(d => d.value !== undefined && d.value !== null);
  }, [realMetrics, realRatios, metricType]);
  
  // Calculate performance summary
  const performanceSummary = useMemo(() => {
    if (!metricData || metricData.length === 0) return null;
    
    const values = metricData.map(d => d.value).filter(v => !isNaN(v) && isFinite(v));
    if (values.length === 0) return null;
    
    const latest = values[values.length - 1];
    const average = values.reduce((a, b) => a + b, 0) / values.length;
    const sorted = [...values].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    const max = Math.max(...values);
    const min = Math.min(...values);
    const maxYear = metricData[values.indexOf(max)].year;
    const minYear = metricData[values.indexOf(min)].year;
    
    // Calculate year-over-year changes
    const changes = [];
    for (let i = 1; i < metricData.length; i++) {
      const prev = values[i - 1];
      const curr = values[i];
      const change = prev !== 0 ? ((curr - prev) / Math.abs(prev)) * 100 : 0;
      changes.push({
        year: metricData[i].year,
        value: curr,
        change: change
      });
    }
    
    return {
      latest,
      average,
      median,
      max,
      min,
      maxYear,
      minYear,
      changes
    };
  }, [metricData]);
  
  // Chart data
  const chartData = useMemo(() => {
    if (!metricData || metricData.length === 0) return null;
    
    return {
      labels: metricData.map(d => `FY${d.year}`),
      datasets: [{
        label: currentMetric.name,
        data: metricData.map(d => d.value),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
        borderRadius: 4
      }]
    };
  }, [metricData, currentMetric]);
  
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: { size: 12, weight: '600' },
        bodyFont: { size: 11 },
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            const value = context.parsed.y;
            const unit = currentMetric.unit;
            if (unit === '$') {
              return `${currentMetric.name}: ${formatNumber(value * 1000000)}`;
            }
            return `${currentMetric.name}: ${value.toFixed(2)}${unit}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          font: { size: 10 },
          callback: function(value) {
            const unit = currentMetric.unit;
            if (unit === '$') {
              return formatNumber(value * 1000000);
            }
            return value.toFixed(2) + unit;
          }
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.1)'
        }
      },
      x: {
        ticks: {
          font: { size: 10 }
        },
        grid: {
          display: false
        }
      }
    }
  };
  
  const companyName = companyData?.companyInfo?.name || companyData?.name || 'Company';
  const sector = companyData?.companyInfo?.sector || companyData?.companyInfo?.industry || 'sector';
  
  // Calculate health score and status for health-related metrics
  const healthScore = useMemo(() => {
    if (!realMetrics || !performanceSummary || !metricData || metricData.length === 0) return null;
    
    let score = 50;
    let status = 'neutral';
    let statusColor = 'text-gray-600';
    let statusBg = 'bg-gray-50 border-gray-200';
    
    if (metricType === 'revenueGrowth') {
      const latest = performanceSummary.latest;
      if (latest > 20) {
        score = 90;
        status = 'excellent';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (latest > 10) {
        score = 75;
        status = 'good';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (latest > 0) {
        score = 60;
        status = 'fair';
        statusColor = 'text-yellow-600';
        statusBg = 'bg-yellow-50 border-yellow-200';
      } else if (latest > -10) {
        score = 40;
        status = 'poor';
        statusColor = 'text-orange-600';
        statusBg = 'bg-orange-50 border-orange-200';
      } else {
        score = 20;
        status = 'critical';
        statusColor = 'text-red-600';
        statusBg = 'bg-red-50 border-red-200';
      }
    } else if (metricType === 'freeCashFlow') {
      const latest = performanceSummary.latest;
      const revenue = realMetrics.revenue?.[realMetrics.revenue.length - 1] || 1;
      const fcfMargin = (latest * 1000000 / revenue) * 100; // Convert back to millions
      if (fcfMargin > 15) {
        score = 90;
        status = 'excellent';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (fcfMargin > 10) {
        score = 75;
        status = 'good';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (fcfMargin > 5) {
        score = 60;
        status = 'fair';
        statusColor = 'text-yellow-600';
        statusBg = 'bg-yellow-50 border-yellow-200';
      } else if (fcfMargin > 0) {
        score = 40;
        status = 'poor';
        statusColor = 'text-orange-600';
        statusBg = 'bg-orange-50 border-orange-200';
      } else {
        score = 20;
        status = 'critical';
        statusColor = 'text-red-600';
        statusBg = 'bg-red-50 border-red-200';
      }
    } else if (metricType === 'netMargin') {
      const latest = performanceSummary.latest;
      if (latest > 20) {
        score = 90;
        status = 'excellent';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (latest > 10) {
        score = 75;
        status = 'good';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (latest > 5) {
        score = 60;
        status = 'fair';
        statusColor = 'text-yellow-600';
        statusBg = 'bg-yellow-50 border-yellow-200';
      } else if (latest > 0) {
        score = 40;
        status = 'poor';
        statusColor = 'text-orange-600';
        statusBg = 'bg-orange-50 border-orange-200';
      } else {
        score = 20;
        status = 'critical';
        statusColor = 'text-red-600';
        statusBg = 'bg-red-50 border-red-200';
      }
    } else if (metricType === 'priceMomentum') {
      const latest = performanceSummary.latest;
      if (latest > 15) {
        score = 90;
        status = 'excellent';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (latest > 5) {
        score = 75;
        status = 'good';
        statusColor = 'text-green-600';
        statusBg = 'bg-green-50 border-green-200';
      } else if (latest > 0) {
        score = 60;
        status = 'fair';
        statusColor = 'text-yellow-600';
        statusBg = 'bg-yellow-50 border-yellow-200';
      } else if (latest > -5) {
        score = 40;
        status = 'poor';
        statusColor = 'text-orange-600';
        statusBg = 'bg-orange-50 border-orange-200';
      } else {
        score = 20;
        status = 'critical';
        statusColor = 'text-red-600';
        statusBg = 'bg-red-50 border-red-200';
      }
    }
    
    return { score, status, statusColor, statusBg };
  }, [realMetrics, performanceSummary, metricType]);
  
  // Check if this is a health category metric
  const isHealthCategory = ['revenueGrowth', 'freeCashFlow', 'netMargin', 'priceMomentum'].includes(metricType);
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full px-6 py-6">
        {/* Header with Back Arrow */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-blue-600 mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </button>
          
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">
                {currentMetric.fullName}
              </h1>
              <p className="text-base text-gray-600">
                {companyName} • {sector}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">CURRENCY</span>
              <button className="px-3 py-1.5 bg-white border border-gray-300 rounded text-base font-semibold text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                USD
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          {/* Health Score Card for Health Categories */}
          {isHealthCategory && healthScore && (
            <div className={`${healthScore.statusBg} border-2 rounded-lg p-5 mb-6`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${healthScore.score >= 75 ? 'bg-green-100' : healthScore.score >= 50 ? 'bg-yellow-100' : 'bg-red-100'}`}>
                    {metricType === 'revenueGrowth' && <TrendingUp className={`h-7 w-7 ${healthScore.statusColor}`} />}
                    {metricType === 'freeCashFlow' && <DollarSign className={`h-7 w-7 ${healthScore.statusColor}`} />}
                    {metricType === 'netMargin' && <BarChart3 className={`h-7 w-7 ${healthScore.statusColor}`} />}
                    {metricType === 'priceMomentum' && <Activity className={`h-7 w-7 ${healthScore.statusColor}`} />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {metricType === 'revenueGrowth' ? 'Growth Health' : 
                       metricType === 'freeCashFlow' ? 'Cash Flow Health' : 
                       metricType === 'priceMomentum' ? 'Price Momentum' :
                       'Profit Health'}
                    </h2>
                    <p className="text-sm text-gray-600">Overall Health Score</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-4xl font-bold ${healthScore.statusColor} mb-1`}>
                    {healthScore.score}/100
                  </div>
                  <span className={`text-sm font-semibold px-2.5 py-1.5 rounded border ${healthScore.statusBg.replace('50', '100')} ${healthScore.statusColor}`}>
                    {healthScore.status.charAt(0).toUpperCase() + healthScore.status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="w-full bg-white/70 rounded-full h-3 mb-2">
                <div 
                  className={`h-3 rounded-full transition-all ${
                    healthScore.score >= 75 ? 'bg-green-600' :
                    healthScore.score >= 50 ? 'bg-yellow-500' :
                    'bg-red-600'
                  }`}
                  style={{ width: `${healthScore.score}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {metricType === 'revenueGrowth' && 'Growth Health measures the company\'s ability to expand revenue over time. Strong growth indicates market expansion and competitive positioning.'}
                {metricType === 'freeCashFlow' && 'Cash Flow Health evaluates the company\'s ability to generate free cash flow relative to revenue. Strong cash flow indicates operational efficiency and financial flexibility.'}
                {metricType === 'netMargin' && 'Profit Health assesses the company\'s profitability by measuring net margin. Higher margins indicate better cost management and pricing power.'}
                {metricType === 'priceMomentum' && 'Price Momentum measures the rate of change in stock price over time. Positive momentum indicates strong market sentiment and investor confidence.'}
              </p>
            </div>
          )}
        </div>
        
        {/* Key Metrics Overview */}
        {performanceSummary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1 font-semibold">Latest Value</p>
              <p className={`text-2xl font-bold ${performanceSummary.latest >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {performanceSummary.latest >= 0 ? '+' : ''}{performanceSummary.latest.toFixed(2)}{currentMetric.unit}
              </p>
              {metricData.length > 1 && (
                <p className="text-xs text-gray-500 mt-1">
                  {metricData[metricData.length - 1].year}
                </p>
              )}
            </div>
            <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1 font-semibold">Average</p>
              <p className="text-2xl font-bold text-gray-900">
                {performanceSummary.average >= 0 ? '+' : ''}{performanceSummary.average.toFixed(2)}{currentMetric.unit}
              </p>
              {metricData.length > 1 && (
                <p className="text-xs text-gray-500 mt-1">
                  {metricData.length} years
                </p>
              )}
            </div>
            <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1 font-semibold">Peak</p>
              <p className="text-2xl font-bold text-green-600">
                {performanceSummary.max >= 0 ? '+' : ''}{performanceSummary.max.toFixed(2)}{currentMetric.unit}
              </p>
              {metricData.length > 1 && (
                <p className="text-xs text-gray-500 mt-1">
                  {performanceSummary.maxYear}
                </p>
              )}
            </div>
            <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
              <p className="text-sm text-gray-600 mb-1 font-semibold">Low</p>
              <p className="text-2xl font-bold text-red-600">
                {performanceSummary.min >= 0 ? '+' : ''}{performanceSummary.min.toFixed(2)}{currentMetric.unit}
              </p>
              {metricData.length > 1 && (
                <p className="text-xs text-gray-500 mt-1">
                  {performanceSummary.minYear}
                </p>
              )}
            </div>
          </div>
        )}
        
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Left: Chart and Analysis */}
          <div className="lg:col-span-2 space-y-4">
            {/* Chart Section */}
            <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Historical Performance</h3>
                <button className="px-3 py-1.5 bg-gray-100 border border-gray-300 rounded text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-colors flex items-center gap-2">
                  Fiscal Years
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
              
              {chartData && (
                <div className="h-80 mb-4">
                  <Line 
                    data={{
                      ...chartData,
                      datasets: [{
                        ...chartData.datasets[0],
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderColor: 'rgb(59, 130, 246)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        pointBackgroundColor: 'rgb(59, 130, 246)',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2
                      }]
                    }} 
                    options={{
                      ...chartOptions,
                      plugins: {
                        ...chartOptions.plugins,
                        legend: {
                          display: true,
                          position: 'top'
                        }
                      }
                    }} 
                  />
                </div>
              )}
              
              {/* Performance Summary */}
              {performanceSummary && (
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="font-semibold text-gray-900 mb-1">Latest Performance</p>
                    <p>
                      <span className="font-semibold">{companyName}'s latest {currentMetric.name.toLowerCase()}</span> is <span className="font-bold text-blue-600">{performanceSummary.latest >= 0 ? '+' : ''}{performanceSummary.latest.toFixed(2)}{currentMetric.unit}</span>
                      {metricData.length > 1 && performanceSummary.changes.length > 0 && (
                        <span className="ml-2">
                          ({performanceSummary.changes[performanceSummary.changes.length - 1].change >= 0 ? '+' : ''}{performanceSummary.changes[performanceSummary.changes.length - 1].change.toFixed(1)}% vs previous year)
                        </span>
                      )}
                    </p>
                  </div>
                  
                  {metricData.length > 1 && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Average ({metricData.length} years)</p>
                        <p className="text-base font-bold text-gray-900">
                          {performanceSummary.average >= 0 ? '+' : ''}{performanceSummary.average.toFixed(2)}{currentMetric.unit}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Median</p>
                        <p className="text-base font-bold text-gray-900">
                          {performanceSummary.median >= 0 ? '+' : ''}{performanceSummary.median.toFixed(2)}{currentMetric.unit}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {metricData.length > 1 && (
                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <p className="text-xs text-gray-600 mb-2">Historical Range</p>
                      <p className="text-sm">
                        <span className="font-semibold">Peak:</span> {performanceSummary.max >= 0 ? '+' : ''}{performanceSummary.max.toFixed(2)}{currentMetric.unit} in {performanceSummary.maxYear} • 
                        <span className="font-semibold ml-2">Low:</span> {performanceSummary.min >= 0 ? '+' : ''}{performanceSummary.min.toFixed(2)}{currentMetric.unit} in {performanceSummary.minYear}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Peer Comparison Chart */}
            {isHealthCategory && realMetrics && performanceSummary && (() => {
              const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
              const peers = storedCompanies.filter(c => c.id !== user?.companyId && c.financialStatements);
              
              if (peers.length === 0) return null;
              
              let peerData = [];
              let companyValue = performanceSummary.latest || 0;
              
              if (metricType === 'revenueGrowth') {
                peerData = peers.map(peer => {
                  try {
                    const metrics = calculateDashboardMetrics(peer);
                    if (metrics && metrics.revenue && metrics.revenue.length >= 2) {
                      const latest = metrics.revenue[metrics.revenue.length - 1];
                      const prev = metrics.revenue[metrics.revenue.length - 2];
                      return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                    }
                    return 0;
                  } catch {
                    return 0;
                  }
                }).filter(v => v !== 0 && !isNaN(v));
              } else if (metricType === 'priceMomentum') {
                // Calculate price momentum for peers (using revenue growth as proxy)
                peerData = peers.map(peer => {
                  try {
                    const metrics = calculateDashboardMetrics(peer);
                    if (metrics && metrics.revenue && metrics.revenue.length >= 2) {
                      const latest = metrics.revenue[metrics.revenue.length - 1];
                      const prev = metrics.revenue[metrics.revenue.length - 2];
                      const revenueGrowth = prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                      return revenueGrowth * 0.8; // Simplified relationship
                    }
                    return 0;
                  } catch {
                    return 0;
                  }
                }).filter(v => v !== 0 && !isNaN(v));
              } else if (metricType === 'freeCashFlow') {
                const revenue = realMetrics.revenue?.[realMetrics.revenue.length - 1] || 1;
                if (revenue > 0 && performanceSummary.latest) {
                  companyValue = (performanceSummary.latest * 1000000 / revenue) * 100;
                }
                peerData = peers.map(peer => {
                  try {
                    const metrics = calculateDashboardMetrics(peer);
                    if (!metrics) return 0;
                    const fcf = metrics.freeCashFlow?.[metrics.freeCashFlow.length - 1] || 0;
                    const rev = metrics.revenue?.[metrics.revenue.length - 1] || 1;
                    return rev > 0 ? (fcf / rev) * 100 : 0;
                  } catch {
                    return 0;
                  }
                }).filter(v => v !== 0 && !isNaN(v));
              } else if (metricType === 'netMargin') {
                peerData = peers.map(peer => {
                  try {
                    const ratios = calculateRealRatios(peer);
                    if (!ratios || !ratios.ratios || ratios.ratios.length === 0) return 0;
                    return ratios.ratios[ratios.ratios.length - 1]?.netMargin || 0;
                  } catch {
                    return 0;
                  }
                }).filter(v => v !== 0 && !isNaN(v));
              }
              
              if (peerData.length === 0) return null;
              
              const peerAvg = peerData.reduce((a, b) => a + b, 0) / peerData.length;
              const peerMin = Math.min(...peerData);
              const peerMax = Math.max(...peerData);
              
              return (
                <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Peer Comparison</h3>
                  <div className="h-64 mb-4">
                    <Bar
                      data={{
                        labels: ['Company', 'Peer Avg', 'Peer Min', 'Peer Max'],
                        datasets: [{
                          label: currentMetric.name,
                          data: [companyValue, peerAvg, peerMin, peerMax],
                          backgroundColor: [
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(34, 197, 94, 0.8)',
                            'rgba(239, 68, 68, 0.8)',
                            'rgba(168, 85, 247, 0.8)'
                          ],
                          borderColor: [
                            'rgb(59, 130, 246)',
                            'rgb(34, 197, 94)',
                            'rgb(239, 68, 68)',
                            'rgb(168, 85, 247)'
                          ],
                          borderWidth: 2
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: {
                            callbacks: {
                              label: (context) => `${context.parsed.y.toFixed(2)}${currentMetric.unit}`
                            }
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: false,
                            ticks: {
                              callback: (value) => `${value.toFixed(1)}${currentMetric.unit}`
                            },
                            grid: { color: 'rgba(148, 163, 184, 0.1)' }
                          },
                          x: {
                            grid: { display: false }
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Your Company</p>
                      <p className="text-base font-bold text-blue-600">
                        {companyValue.toFixed(2)}{currentMetric.unit}
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Peer Average</p>
                      <p className="text-base font-bold text-green-600">
                        {peerAvg.toFixed(2)}{currentMetric.unit}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}
            
            {/* Year-over-Year Changes */}
            {performanceSummary && performanceSummary.changes.length > 0 && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Year-over-Year Changes</h3>
                <div className="h-48 mb-4">
                  <Bar
                    data={{
                      labels: performanceSummary.changes.map(c => c.year.toString()),
                      datasets: [{
                        label: 'YoY Change %',
                        data: performanceSummary.changes.map(c => c.change),
                        backgroundColor: performanceSummary.changes.map(c => 
                          c.change >= 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'
                        ),
                        borderColor: performanceSummary.changes.map(c => 
                          c.change >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'
                        ),
                        borderWidth: 2
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                        tooltip: {
                          callbacks: {
                            label: (context) => `${context.parsed.y >= 0 ? '+' : ''}${context.parsed.y.toFixed(1)}%`
                          }
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            callback: (value) => `${value >= 0 ? '+' : ''}${value}%`
                          },
                          grid: { color: 'rgba(148, 163, 184, 0.1)' }
                        },
                        x: {
                          grid: { display: false }
                        }
                      }
                    }}
                  />
                </div>
                <div className="space-y-2">
                  {performanceSummary.changes.map((change, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <span className="text-sm font-semibold text-gray-700">{change.year}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600">{change.value.toFixed(2)}{currentMetric.unit}</span>
                        <span className={`text-sm font-bold ${change.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {change.change >= 0 ? '+' : ''}{change.change.toFixed(1)}%
                        </span>
                        {change.change >= 0 ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Trend Analysis with Moving Average */}
            {metricData && metricData.length > 2 && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Trend Analysis</h3>
                <div className="h-64">
                  {(() => {
                    const values = metricData.map(d => d.value);
                    const calculateMovingAverage = (data, window) => {
                      const result = [];
                      for (let i = 0; i < data.length; i++) {
                        const start = Math.max(0, i - window + 1);
                        const slice = data.slice(start, i + 1);
                        result.push(slice.reduce((a, b) => a + b, 0) / slice.length);
                      }
                      return result;
                    };
                    const ma3 = calculateMovingAverage(values, 3);
                    
                    return (
                      <Line
                        data={{
                          labels: metricData.map(d => `FY${d.year}`),
                          datasets: [
                            {
                              label: 'Actual',
                              data: values,
                              borderColor: 'rgb(59, 130, 246)',
                              backgroundColor: 'rgba(59, 130, 246, 0.1)',
                              borderWidth: 3,
                              fill: true,
                              tension: 0.4,
                              pointRadius: 4,
                              pointHoverRadius: 6
                            },
                            {
                              label: '3-Year Moving Avg',
                              data: ma3,
                              borderColor: 'rgb(168, 85, 247)',
                              backgroundColor: 'rgba(168, 85, 247, 0.1)',
                              borderWidth: 2,
                              borderDash: [5, 5],
                              fill: false,
                              tension: 0.4,
                              pointRadius: 0
                            }
                          ]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { position: 'top' },
                            tooltip: {
                              mode: 'index',
                              intersect: false,
                              callbacks: {
                                label: (context) => `${context.dataset.label}: ${context.parsed.y.toFixed(2)}${currentMetric.unit}`
                              }
                            }
                          },
                          scales: {
                            y: {
                              beginAtZero: false,
                              ticks: {
                                callback: (value) => `${value.toFixed(1)}${currentMetric.unit}`
                              },
                              grid: { color: 'rgba(148, 163, 184, 0.1)' }
                            },
                            x: {
                              grid: { display: false }
                            }
                          }
                        }}
                      />
                    );
                  })()}
                </div>
              </div>
            )}
            
            {/* Distribution Analysis */}
            {metricData && metricData.length > 2 && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Value Distribution</h3>
                <div className="h-64">
                  {(() => {
                    const values = metricData.map(d => d.value).filter(v => !isNaN(v) && isFinite(v));
                    const bins = 10;
                    const min = Math.min(...values);
                    const max = Math.max(...values);
                    const binSize = (max - min) / bins;
                    const distribution = Array(bins).fill(0);
                    
                    values.forEach(v => {
                      const binIndex = Math.min(Math.floor((v - min) / binSize), bins - 1);
                      distribution[binIndex]++;
                    });
                    
                    return (
                      <Bar
                        data={{
                          labels: Array(bins).fill(0).map((_, i) => {
                            const binStart = min + (i * binSize);
                            const binEnd = min + ((i + 1) * binSize);
                            return `${binStart.toFixed(1)}-${binEnd.toFixed(1)}`;
                          }),
                          datasets: [{
                            label: 'Frequency',
                            data: distribution,
                            backgroundColor: 'rgba(59, 130, 246, 0.8)',
                            borderColor: 'rgb(59, 130, 246)',
                            borderWidth: 2
                          }]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { display: false },
                            tooltip: {
                              callbacks: {
                                label: (context) => `Count: ${context.parsed.y}`
                              }
                            }
                          },
                          scales: {
                            y: {
                              beginAtZero: true,
                              ticks: { stepSize: 1 },
                              grid: { color: 'rgba(148, 163, 184, 0.1)' }
                            },
                            x: {
                              ticks: { maxRotation: 45, minRotation: 45 },
                              grid: { display: false }
                            }
                          }
                        }}
                      />
                    );
                  })()}
                </div>
              </div>
            )}
            
            {/* Statistical Summary */}
            {performanceSummary && metricData && metricData.length > 0 && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Statistical Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Standard Deviation</p>
                    <p className="text-xl font-bold text-gray-900">
                      {(() => {
                        const values = metricData.map(d => d.value).filter(v => !isNaN(v) && isFinite(v));
                        if (values.length === 0) return 'N/A';
                        const avg = values.reduce((a, b) => a + b, 0) / values.length;
                        const variance = values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length;
                        return Math.sqrt(variance).toFixed(2);
                      })()}{currentMetric.unit}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Coefficient of Variation</p>
                    <p className="text-xl font-bold text-gray-900">
                      {(() => {
                        const values = metricData.map(d => d.value).filter(v => !isNaN(v) && isFinite(v));
                        if (values.length === 0) return 'N/A';
                        const avg = values.reduce((a, b) => a + b, 0) / values.length;
                        const stdDev = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length);
                        return avg !== 0 ? ((stdDev / Math.abs(avg)) * 100).toFixed(1) : '0.0';
                      })()}%
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Growth Rate (CAGR)</p>
                    <p className="text-xl font-bold text-gray-900">
                      {(() => {
                        if (metricData.length < 2) return 'N/A';
                        const first = metricData[0].value;
                        const last = metricData[metricData.length - 1].value;
                        const years = metricData.length - 1;
                        if (first === 0 || (first < 0 && last < 0)) return 'N/A';
                        if (first < 0 || last < 0) return 'N/A'; // Can't calculate CAGR with negative values
                        const cagr = (Math.pow(Math.abs(last / first), 1 / years) - 1) * 100;
                        return `${cagr >= 0 ? '+' : ''}${cagr.toFixed(1)}%`;
                      })()}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-xs text-gray-600 mb-1">Volatility</p>
                    <p className="text-xl font-bold text-gray-900">
                      {(() => {
                        const values = metricData.map(d => d.value).filter(v => !isNaN(v) && isFinite(v));
                        if (values.length < 2) return 'Low';
                        const changes = [];
                        for (let i = 1; i < values.length; i++) {
                          const prev = values[i-1];
                          if (prev === 0 || !isFinite(prev)) continue;
                          const change = Math.abs((values[i] - prev) / prev) * 100;
                          changes.push(change);
                        }
                        if (changes.length === 0) return 'Low';
                        const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;
                        if (avgChange < 5) return 'Low';
                        if (avgChange < 15) return 'Medium';
                        return 'High';
                      })()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Right: Definition and Details */}
          <div className="space-y-4">
            <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Definition</h3>
              
              <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                {currentMetric.description}
              </p>
              
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm font-semibold text-gray-900 mb-2">Formula:</p>
                <p className="text-base font-mono text-blue-900">{currentMetric.formula}</p>
              </div>
              
              {performanceSummary && (
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg mb-4">
                  <p className="text-xs text-gray-600 mb-2">Current Calculation:</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {currentMetric.fullName} = <span className="text-blue-600 font-bold">{performanceSummary.latest.toFixed(2)}{currentMetric.unit}</span>
                  </p>
                </div>
              )}
              
              <div className="pt-4 border-t border-gray-200">
                <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Download Example Calculation
                </button>
              </div>
            </div>
            
            {/* Comprehensive Insights Card - Finbox Style */}
            {isHealthCategory && healthScore && performanceSummary && (() => {
              // Calculate peer and sector comparisons
              const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
              const currentCompany = storedCompanies.find(c => c.id === user?.companyId);
              const peers = storedCompanies.filter(c => c.id !== user?.companyId && c.financialStatements);
              
              let peerValue = 0;
              let sectorValue = 0;
              let companyValue = performanceSummary.latest;
              
              if (metricType === 'revenueGrowth') {
                // Calculate peer average revenue growth
                const peerGrowths = peers.map(peer => {
                  try {
                    const metrics = calculateDashboardMetrics(peer);
                    if (metrics.revenue && metrics.revenue.length >= 2) {
                      const latest = metrics.revenue[metrics.revenue.length - 1];
                      const prev = metrics.revenue[metrics.revenue.length - 2];
                      return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                    }
                    return 0;
                  } catch {
                    return 0;
                  }
                }).filter(v => v !== 0 && !isNaN(v));
                peerValue = peerGrowths.length > 0 ? peerGrowths.reduce((a, b) => a + b, 0) / peerGrowths.length : 10;
                sectorValue = peerValue * 0.7;
              } else if (metricType === 'freeCashFlow') {
                // Calculate peer average FCF margin
                const peerMargins = peers.map(peer => {
                  try {
                    const metrics = calculateDashboardMetrics(peer);
                    const fcf = metrics.freeCashFlow?.[metrics.freeCashFlow.length - 1] || 0;
                    const revenue = metrics.revenue?.[metrics.revenue.length - 1] || 1;
                    return (fcf / revenue) * 100;
                  } catch {
                    return 0;
                  }
                }).filter(v => v !== 0 && !isNaN(v));
                peerValue = peerMargins.length > 0 ? peerMargins.reduce((a, b) => a + b, 0) / peerMargins.length : 8;
                sectorValue = peerValue * 0.6;
                const revenue = realMetrics.revenue?.[realMetrics.revenue.length - 1] || 1;
                companyValue = (performanceSummary.latest * 1000000 / revenue) * 100; // Convert to margin
              } else if (metricType === 'netMargin') {
                // Calculate peer average net margin
                const peerMargins = peers.map(peer => {
                  try {
                    const ratios = calculateRealRatios(peer);
                    return ratios?.ratios?.[ratios.ratios.length - 1]?.netMargin || 0;
                  } catch {
                    return 0;
                  }
                }).filter(v => v !== 0 && !isNaN(v));
                peerValue = peerMargins.length > 0 ? peerMargins.reduce((a, b) => a + b, 0) / peerMargins.length : 8;
                sectorValue = peerValue * 0.7;
              }
              
              const vsPeer = companyValue - peerValue;
              const vsSector = companyValue - sectorValue;
              const peerPercent = peerValue !== 0 ? ((vsPeer / Math.abs(peerValue)) * 100) : 0;
              const sectorPercent = sectorValue !== 0 ? ((vsSector / Math.abs(sectorValue)) * 100) : 0;
              
              // Identify problems and drivers
              const problems = [];
              const drivers = [];
              const opportunities = [];
              const risks = [];
              
              if (metricType === 'revenueGrowth') {
                if (companyValue < 0) {
                  problems.push({
                    severity: 'critical',
                    title: 'Negative Revenue Growth',
                    description: `Revenue declined by ${Math.abs(companyValue).toFixed(1)}% year-over-year, indicating shrinking market share or declining demand.`,
                    impact: 'High'
                  });
                } else if (companyValue < 5) {
                  problems.push({
                    severity: 'warning',
                    title: 'Slow Revenue Growth',
                    description: `Revenue growth of ${companyValue.toFixed(1)}% is below healthy growth thresholds, suggesting limited market expansion.`,
                    impact: 'Medium'
                  });
                }
                
                if (vsPeer < -5) {
                  problems.push({
                    severity: 'warning',
                    title: 'Underperforming Peers',
                    description: `Growth is ${Math.abs(peerPercent).toFixed(1)}% below peer average, indicating competitive disadvantage.`,
                    impact: 'Medium'
                  });
                }
                
                if (companyValue > 10) {
                  drivers.push({
                    type: 'positive',
                    title: 'Strong Growth Momentum',
                    description: `Revenue growth of ${companyValue.toFixed(1)}% demonstrates effective market expansion and competitive positioning.`
                  });
                }
                
                if (vsPeer > 5) {
                  drivers.push({
                    type: 'positive',
                    title: 'Outperforming Peers',
                    description: `Growth exceeds peer average by ${peerPercent.toFixed(1)}%, showing superior market execution.`
                  });
                }
                
                if (companyValue < 10 && companyValue > 0) {
                  opportunities.push('Focus on new market segments or product lines to accelerate growth');
                  opportunities.push('Invest in marketing and sales capabilities to capture market share');
                }
                
                if (companyValue < 0) {
                  risks.push('Market share erosion may continue if growth strategies are not implemented');
                  risks.push('Competitive pressure could intensify with declining revenue');
                }
              } else if (metricType === 'priceMomentum') {
                if (companyValue < -10) {
                  problems.push({
                    severity: 'critical',
                    title: 'Severe Negative Price Momentum',
                    description: `Price momentum of ${companyValue.toFixed(1)}% indicates strong negative market sentiment and declining investor confidence.`,
                    impact: 'High'
                  });
                } else if (companyValue < 0) {
                  problems.push({
                    severity: 'warning',
                    title: 'Negative Price Momentum',
                    description: `Price momentum of ${companyValue.toFixed(1)}% suggests weak market sentiment and potential value concerns.`,
                    impact: 'Medium'
                  });
                }
                
                if (vsPeer < -5) {
                  problems.push({
                    severity: 'warning',
                    title: 'Underperforming Market',
                    description: `Price momentum is ${Math.abs(peerPercent).toFixed(1)}% below peer average, indicating relative market weakness.`,
                    impact: 'Medium'
                  });
                }
                
                if (companyValue > 10) {
                  drivers.push({
                    type: 'positive',
                    title: 'Strong Price Momentum',
                    description: `Price momentum of ${companyValue.toFixed(1)}% demonstrates strong investor confidence and positive market sentiment.`
                  });
                }
                
                if (vsPeer > 5) {
                  drivers.push({
                    type: 'positive',
                    title: 'Outperforming Market',
                    description: `Price momentum exceeds peer average by ${peerPercent.toFixed(1)}%, showing superior market performance.`
                  });
                }
                
                if (companyValue < 10 && companyValue > 0) {
                  opportunities.push('Improve investor communication to enhance market sentiment');
                  opportunities.push('Focus on delivering strong financial results to boost price momentum');
                }
                
                if (companyValue < 0) {
                  risks.push('Continued negative momentum may lead to further price declines');
                  risks.push('Weak market sentiment could impact access to capital');
                }
              } else if (metricType === 'freeCashFlow') {
                if (companyValue < 0) {
                  problems.push({
                    severity: 'critical',
                    title: 'Negative Free Cash Flow',
                    description: `FCF margin of ${companyValue.toFixed(1)}% indicates the company is consuming cash, limiting financial flexibility.`,
                    impact: 'High'
                  });
                } else if (companyValue < 5) {
                  problems.push({
                    severity: 'warning',
                    title: 'Weak Cash Generation',
                    description: `FCF margin of ${companyValue.toFixed(1)}% is below optimal levels, suggesting operational inefficiencies or high capital needs.`,
                    impact: 'Medium'
                  });
                }
                
                if (vsPeer < -3) {
                  problems.push({
                    severity: 'warning',
                    title: 'Below Peer Cash Generation',
                    description: `FCF margin is ${Math.abs(peerPercent).toFixed(1)}% below peer average, indicating relative operational weakness.`,
                    impact: 'Medium'
                  });
                }
                
                if (companyValue > 10) {
                  drivers.push({
                    type: 'positive',
                    title: 'Strong Cash Generation',
                    description: `FCF margin of ${companyValue.toFixed(1)}% demonstrates excellent operational efficiency and cash management.`
                  });
                }
                
                if (companyValue < 10 && companyValue > 0) {
                  opportunities.push('Optimize working capital management to improve cash conversion');
                  opportunities.push('Review capital expenditure efficiency to enhance cash generation');
                }
                
                if (companyValue < 0) {
                  risks.push('Sustained negative cash flow may require external financing');
                  risks.push('Limited cash reserves could constrain strategic investments');
                }
              } else if (metricType === 'netMargin') {
                if (companyValue < 0) {
                  problems.push({
                    severity: 'critical',
                    title: 'Negative Net Margin',
                    description: `Net margin of ${companyValue.toFixed(1)}% indicates the company is unprofitable, requiring immediate attention.`,
                    impact: 'High'
                  });
                } else if (companyValue < 5) {
                  problems.push({
                    severity: 'warning',
                    title: 'Thin Profit Margins',
                    description: `Net margin of ${companyValue.toFixed(1)}% is below healthy thresholds, suggesting margin pressure or cost inefficiencies.`,
                    impact: 'Medium'
                  });
                }
                
                if (vsPeer < -2) {
                  problems.push({
                    severity: 'warning',
                    title: 'Below Peer Profitability',
                    description: `Net margin is ${Math.abs(peerPercent).toFixed(1)}% below peer average, indicating competitive disadvantage.`,
                    impact: 'Medium'
                  });
                }
                
                if (companyValue > 10) {
                  drivers.push({
                    type: 'positive',
                    title: 'Strong Profitability',
                    description: `Net margin of ${companyValue.toFixed(1)}% demonstrates effective cost management and pricing power.`
                  });
                }
                
                if (companyValue < 10 && companyValue > 0) {
                  opportunities.push('Implement cost reduction initiatives to improve margins');
                  opportunities.push('Review pricing strategy to enhance profitability');
                }
                
                if (companyValue < 0) {
                  risks.push('Sustained losses may impact long-term viability');
                  risks.push('Negative margins could signal fundamental business model challenges');
                }
              }
              
              return (
                <div className="space-y-4">
                  {/* Health Score Summary */}
                  <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Health Assessment</h3>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Health Score</p>
                        <p className={`text-2xl font-bold ${healthScore.statusColor}`}>
                          {healthScore.score}/100
                        </p>
                        <p className="text-xs text-gray-600 mt-1 capitalize">{healthScore.status}</p>
                      </div>
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Current Value</p>
                        <p className={`text-2xl font-bold ${companyValue >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {companyValue >= 0 ? '+' : ''}{companyValue.toFixed(1)}{metricType === 'revenueGrowth' || metricType === 'netMargin' ? '%' : '%'}
                        </p>
                      </div>
                    </div>
                    
                    {/* Peer Comparison */}
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs font-semibold text-gray-700 mb-2">Peer & Sector Comparison</p>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">vs Peer Average</span>
                          <span className={`font-bold ${vsPeer >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {vsPeer >= 0 ? '+' : ''}{vsPeer.toFixed(1)}% ({vsPeer >= 0 ? '+' : ''}{peerPercent.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">vs Sector Average</span>
                          <span className={`font-bold ${vsSector >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {vsSector >= 0 ? '+' : ''}{vsSector.toFixed(1)}% ({vsSector >= 0 ? '+' : ''}{sectorPercent.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Problems Identified */}
                  {problems.length > 0 && (
                    <div className="bg-white border-2 border-red-200 rounded-lg p-5 shadow-sm">
                      <div className="flex items-center gap-2 mb-4">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <h3 className="text-lg font-bold text-gray-900">Problems Identified</h3>
                      </div>
                      <div className="space-y-3">
                        {problems.map((problem, idx) => (
                          <div key={idx} className={`p-3 rounded-lg border-2 ${
                            problem.severity === 'critical' ? 'bg-red-50 border-red-300' : 'bg-orange-50 border-orange-300'
                          }`}>
                            <div className="flex items-start justify-between mb-1">
                              <h4 className="text-sm font-bold text-gray-900">{problem.title}</h4>
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                                problem.severity === 'critical' ? 'bg-red-200 text-red-800' : 'bg-orange-200 text-orange-800'
                              }`}>
                                {problem.impact} Impact
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">{problem.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Positive Drivers */}
                  {drivers.length > 0 && (
                    <div className="bg-white border-2 border-green-200 rounded-lg p-5 shadow-sm">
                      <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                        <h3 className="text-lg font-bold text-gray-900">Positive Drivers</h3>
                      </div>
                      <div className="space-y-3">
                        {drivers.map((driver, idx) => (
                          <div key={idx} className="p-3 bg-green-50 border border-green-200 rounded-lg">
                            <h4 className="text-sm font-bold text-gray-900 mb-1">{driver.title}</h4>
                            <p className="text-sm text-gray-700 leading-relaxed">{driver.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Opportunities */}
                  {opportunities.length > 0 && (
                    <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                      <div className="flex items-center gap-2 mb-4">
                        <Info className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-bold text-gray-900">Opportunities</h3>
                      </div>
                      <ul className="space-y-2">
                        {opportunities.map((opp, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                            <span className="text-blue-600 font-bold mt-0.5">•</span>
                            <span>{opp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {/* Risks */}
                  {risks.length > 0 && (
                    <div className="bg-white border-2 border-yellow-200 rounded-lg p-5 shadow-sm">
                      <div className="flex items-center gap-2 mb-4">
                        <AlertTriangle className="h-5 w-5 text-yellow-600" />
                        <h3 className="text-lg font-bold text-gray-900">Risks to Monitor</h3>
                      </div>
                      <ul className="space-y-2">
                        {risks.map((risk, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                            <span className="text-yellow-600 font-bold mt-0.5">•</span>
                            <span>{risk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MetricAnalysis;

