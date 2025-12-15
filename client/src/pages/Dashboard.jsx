import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, FileText, Calendar, ArrowUpRight, ArrowDownRight, Activity, Users, Building2, Target, History, Percent, Gauge, PieChart, Zap, Award, Shield, TrendingUp as TrendUpIcon, Info, ChevronRight, Lock, CheckCircle2, ExternalLink, LineChart, MoreVertical, Square, XCircle, AlertTriangle } from 'lucide-react';
import { calculateDashboardMetrics, formatLargeNumber, calculateRealRatios, calculateRealDCF, getAllValues } from '../utils/realDataCalculations';
import {
  calculateGrowthHealth,
  calculateCashFlowHealth,
  calculateProfitHealth,
  calculatePriceMomentum,
  calculateRelativeValue
} from '../utils/professionalHealthScoring';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [companyFinancials, setCompanyFinancials] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);
  const [realRatios, setRealRatios] = useState(null);
  const [realDCFData, setRealDCFData] = useState(null);
  const [peerComparisonData, setPeerComparisonData] = useState([]);
  const [allCompaniesData, setAllCompaniesData] = useState([]);
  const [priceHistoryRange, setPriceHistoryRange] = useState('1 Month');
  const [peerBenchmarkTab, setPeerBenchmarkTab] = useState('Quote');
  
  const loadCompanyFinancials = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyFinancials(company);
    
    // Calculate real metrics if company data exists
    if (company && company.financialStatements) {
      const metrics = calculateDashboardMetrics(company);
      const ratios = calculateRealRatios(company);
      const dcf = calculateRealDCF(company);
      setRealMetrics(metrics);
      setRealRatios(ratios);
      setRealDCFData(dcf);
      console.log('📊 Dashboard using REAL DATA:', metrics);
    }

    // Build peer comparison data from other companies
    const peerEntries = storedCompanies
      .filter(c => c.id !== user?.companyId && c.financialStatements)
      .map(peer => {
        try {
          const peerMetrics = calculateDashboardMetrics(peer);
          if (!peerMetrics) return null;

          const latestRatios = peerMetrics.latestRatios || {};
          const netProfit = peerMetrics.netProfit?.[peerMetrics.netProfit.length - 1] || 0;
          const equityValue = peerMetrics.valuation?.equityValue || 0;
          const marketCap = parseFloat(peer.marketData?.marketCap) || equityValue || 0;
          const peRatio = netProfit > 0 && marketCap > 0 ? marketCap / netProfit : 0;

          return {
            name: peer.companyInfo?.name || peer.name || 'Peer Company',
            marketCap,
            roe: latestRatios.roe || 0,
            peRatio
          };
        } catch (error) {
          console.error('⚠️ Error building peer metrics:', error);
          return null;
        }
      })
      .filter(Boolean)
      .slice(0, 3);

    setPeerComparisonData(peerEntries);
  }, [user]);
  
  useEffect(() => {
    loadCompanyFinancials();
    
    // Listen for financial data updates
    const handleFinancialUpdate = () => {
      loadCompanyFinancials();
    };
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      loadCompanyFinancials();
    };
    
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    window.addEventListener('companySwitched', handleCompanySwitch);
    return () => {
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
      window.removeEventListener('companySwitched', handleCompanySwitch);
    };
  }, [user, loadCompanyFinancials]);

  // Get real data or use fallback defaults
  const hasRealData = realMetrics && realMetrics.years && realMetrics.years.length > 0;

  const getFiniteNumber = (value) => {
    if (value === null || value === undefined) return null;
    const num = typeof value === 'number' ? value : parseFloat(value);
    return Number.isFinite(num) ? num : null;
  };
  
  // Static data for professional dashboard (fallback only)
  const staticData = {
    companyName: 'Company',
    ticker: 'N/A',
    sector: 'N/A',
    valuation: {
      dcfValue: 0,
      marketCap: 0,
      change: 0,
      fairValuePerShare: 0,
      currentPrice: 0,
      sharesOutstanding: 0
    },
    keyRatios: {
      roe: 0,
      roic: 0,
      ebitdaMargin: 0,
      growthRate: 0,
      netProfitMargin: 0,
      currentRatio: 0,
      debtToEquity: 0
    },
    financials: {
      revenue: 0,
      ebit: 0,
      ebitda: 0,
      netProfit: 0,
      totalAssets: 0,
      totalEquity: 0,
      totalDebt: 0
    },
    revenueTrend: {
      labels: [],
      revenue: [],
      profit: []
    },
    dcfComparison: {
      marketValue: 13175, // in millions
      dcfValue: 15250 // in millions
    },
    latestUpdates: [
      {
        type: 'valuation',
        message: 'Valuation updated on January 20, 2024',
        date: '2024-01-20',
        icon: DollarSign
      },
      {
        type: 'article',
        message: 'New article: Q4 2024 Financial Performance Review',
        date: '2024-01-18',
        icon: FileText
      },
      {
        type: 'valuation',
        message: 'DCF model recalibrated with latest projections',
        date: '2024-01-15',
        icon: BarChart3
      }
    ],
    // Sensitivity Analysis Data
    sensitivityAnalysis: {
      min: 14200000000, // $14.2B
      median: 15250000000, // $15.25B
      max: 16300000000 // $16.3B
    },
    // DCF Contribution Split
    dcfContribution: {
      explicitPeriod: 27.2, // % of total value
      terminalValue: 72.8 // % of total value
    },
    // WACC Sensitivity Snapshot
    waccSensitivity: {
      lowWacc: { wacc: 9.0, value: 16200000000 },
      baseWacc: { wacc: 10.0, value: 15250000000 },
      highWacc: { wacc: 11.0, value: 14400000000 }
    },
    // Audit Trail
    auditTrail: [
      { date: '2024-01-20', user: 'Admin', change: 'Updated WACC from 10.2% to 10.0%', impact: 'Valuation increased by $250M' },
      { date: '2024-01-18', user: 'Analyst', change: 'Revised revenue growth from 4.5% to 5.0%', impact: 'Valuation increased by $180M' },
      { date: '2024-01-15', user: 'Admin', change: 'Updated terminal growth rate from 2.5% to 3.0%', impact: 'Valuation increased by $320M' }
    ],
    // Peer Comparison
    peerComparison: [
      { name: 'Masimba Holdings', marketCap: 13175, roe: 57.14, peRatio: 4.36 },
      { name: 'Peer A', marketCap: 18500, roe: 42.30, peRatio: 6.20 },
      { name: 'Peer B', marketCap: 12200, roe: 38.50, peRatio: 5.80 },
      { name: 'Peer C', marketCap: 15800, roe: 45.20, peRatio: 7.10 }
    ],
    // TSR (Total Shareholder Return)
    tsr: {
      oneYear: 12.5,
      threeYear: 35.8,
      fiveYear: 68.2
    }
  };

  const formatNumber = (value) => {
    return formatLargeNumber(value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const dcfValue = getFiniteNumber(realMetrics?.valuation?.dcfValue);
  const fairValuePerShare = getFiniteNumber(realMetrics?.valuation?.fairValuePerShare);
  const equityValue = getFiniteNumber(realMetrics?.valuation?.equityValue);
  const realMarketCap = getFiniteNumber(realMetrics?.marketData?.marketCap);
  const companyMarketCap = getFiniteNumber(companyFinancials?.marketData?.marketCap);

  const resolvedMarketCap = useMemo(() => {
    if (companyMarketCap && companyMarketCap > 0) return companyMarketCap;
    if (realMarketCap && realMarketCap > 0) return realMarketCap;
    if (equityValue && equityValue > 0) return equityValue;
    return null;
  }, [companyMarketCap, realMarketCap, equityValue]);

  const companySharePrice = getFiniteNumber(companyFinancials?.marketData?.sharePrice);
  const realSharePrice = getFiniteNumber(realMetrics?.marketData?.sharePrice);
  const resolvedSharePrice = companySharePrice || realSharePrice || null;

  const dcfDisplayValue = dcfValue !== null
    ? formatNumber(dcfValue)
    : hasRealData
      ? '-'
      : formatNumber(staticData.valuation.dcfValue);

  const fairValueDisplayText = fairValuePerShare !== null
    ? `$${fairValuePerShare.toFixed(2)}`
    : hasRealData
      ? '—'
      : `$${staticData.valuation.fairValuePerShare.toFixed(2)}`;

  const marketCapDisplay = resolvedMarketCap !== null
    ? formatNumber(resolvedMarketCap)
    : hasRealData
      ? '-'
      : formatNumber(staticData.valuation.marketCap);

  const currentPriceDisplay = resolvedSharePrice !== null
    ? `$${resolvedSharePrice.toFixed(2)}`
    : hasRealData
      ? '—'
      : `$${staticData.valuation.currentPrice.toFixed(2)}`;
  const dcfUpside = useMemo(() => {
    if (resolvedMarketCap && resolvedMarketCap > 0 && dcfValue && dcfValue > 0) {
      return ((dcfValue - resolvedMarketCap) / resolvedMarketCap) * 100;
    }
    return null;
  }, [resolvedMarketCap, dcfValue]);
  const valueBridgeChartData = useMemo(() => {
    if (dcfValue !== null && resolvedMarketCap) {
      const marketCapInMillions = resolvedMarketCap / 1_000_000;
      const dcfInMillions = dcfValue / 1_000_000;
      const premium = dcfInMillions - marketCapInMillions;
      return {
        labels: ['Market Cap', 'Premium/(Discount)', 'DCF Value'],
        datasets: [{
          label: 'Value (Millions)',
          data: [marketCapInMillions, premium, dcfInMillions],
          backgroundColor: [
            'rgba(16, 185, 129, 0.9)',
            premium >= 0 ? 'rgba(59, 130, 246, 0.9)' : 'rgba(239, 68, 68, 0.9)',
            'rgba(139, 92, 246, 0.9)'
          ],
          borderColor: [
            'rgb(16, 185, 129)',
            premium >= 0 ? 'rgb(59, 130, 246)' : 'rgb(239, 68, 68)',
            'rgb(139, 92, 246)'
          ],
          borderWidth: 2,
          borderRadius: 4
        }]
      };
    }
    return {
      labels: ['Market Cap', 'Premium/(Discount)', 'DCF Value'],
      datasets: [{
        label: 'Value (Millions)',
        data: [
          staticData.dcfComparison.marketValue,
          (staticData.dcfComparison.dcfValue - staticData.dcfComparison.marketValue),
          staticData.dcfComparison.dcfValue
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.9)',
          'rgba(59, 130, 246, 0.9)',
          'rgba(139, 92, 246, 0.9)'
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(59, 130, 246)',
          'rgb(139, 92, 246)'
        ],
        borderWidth: 2,
        borderRadius: 4
      }]
    };
  }, [dcfValue, resolvedMarketCap, staticData]);

  const waccSensitivityData = useMemo(() => {
    if (realMetrics?.valuation?.waccSensitivity) {
      return realMetrics.valuation.waccSensitivity;
    }
    return staticData.waccSensitivity;
  }, [realMetrics, staticData]);

  const peerComparisonCards = useMemo(() => {
    if (!hasRealData || !realMetrics) {
      return staticData.peerComparison;
    }

    const companyName = companyFinancials?.companyInfo?.name || companyFinancials?.name || 'Company';
    const latestNetProfit = realMetrics?.netProfit?.[realMetrics.netProfit.length - 1] || 0;
    const primaryMarketCap = resolvedMarketCap || realMetrics?.valuation?.equityValue || 0;
    const primaryPe = latestNetProfit > 0 && primaryMarketCap > 0 ? primaryMarketCap / latestNetProfit : 0;

    const baseEntry = {
      name: companyName,
      marketCap: primaryMarketCap,
      roe: realMetrics?.latestRatios?.roe || 0,
      peRatio: primaryPe,
      isPrimary: true
    };

    const peers = peerComparisonData?.length ? peerComparisonData : [];
    const normalizedPeers = peers.map(peer => ({ ...peer, isPrimary: false }));

    const combined = [baseEntry, ...normalizedPeers].filter(entry => entry.marketCap || entry.roe || entry.peRatio);

    return combined.length ? combined.slice(0, 4) : staticData.peerComparison;
  }, [hasRealData, realMetrics, companyFinancials, resolvedMarketCap, peerComparisonData]);

  const auditTrailEntries = useMemo(() => {
    if (!hasRealData || !realMetrics) {
      return staticData.auditTrail;
    }

    const entries = [];
    const yearsRange = realMetrics.years?.length
      ? `FY${realMetrics.years[0]} - FY${realMetrics.years[realMetrics.years.length - 1]}`
      : null;

    if (companyFinancials?.lastUpdated) {
      entries.push({
        date: companyFinancials.lastUpdated,
        user: companyFinancials?.companyInfo?.name ? `${companyFinancials.companyInfo.name}` : 'System',
        change: 'Financial statements synced',
        impact: yearsRange
          ? `${realMetrics.years.length} years ingested • ${yearsRange}`
          : `${realMetrics.years.length} years ingested`
      });
    }

    if (companyFinancials?.financialForecasts?.lastUpdated) {
      const forecast = companyFinancials.financialForecasts;
      entries.push({
        date: forecast.lastUpdated,
        user: 'Forecast Engine',
        change: 'Forecasts recalculated',
        impact: `${forecast.forecastYears || 0} year outlook • Base FY${forecast.baseYear || ''}`
      });
    }

    if (dcfValue !== null || fairValuePerShare !== null) {
      entries.push({
        date: companyFinancials?.lastUpdated || new Date().toISOString(),
        user: 'Investx',
        change: 'DCF valuation refreshed',
        impact: [
          dcfValue !== null ? `EV ${formatNumber(dcfValue)}` : null,
          fairValuePerShare !== null ? `Fair value $${fairValuePerShare.toFixed(2)}/share` : null
        ].filter(Boolean).join(' • ')
      });
    }

    if (resolvedMarketCap) {
      entries.push({
        date: companyFinancials?.marketData?.lastUpdated || companyFinancials?.lastUpdated || new Date().toISOString(),
        user: 'Market Data',
        change: 'Market snapshot updated',
        impact: `${formatNumber(resolvedMarketCap)} market cap • Price ${currentPriceDisplay}`
      });
    }

    return entries.length > 0 ? entries : staticData.auditTrail;
  }, [
    hasRealData,
    realMetrics,
    companyFinancials,
    dcfValue,
    fairValuePerShare,
    resolvedMarketCap,
    currentPriceDisplay
  ]);

  const tsrData = hasRealData && realMetrics?.tsr ? realMetrics.tsr : staticData.tsr;

  const formatTsrValue = (value) => {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    return `${value.toFixed(1)}%`;
  };

  // Revenue & Profit Trend Chart - Using REAL DATA from Financial Statements
  const revenueChartData = useMemo(() => {
    // Use real data if available, otherwise fallback to static
    const years = realMetrics?.years || companyFinancials?.years || staticData.revenueTrend.labels;
    const revenueData = realMetrics?.revenue.map(v => v / 1000000) || staticData.revenueTrend.revenue;
    const profitData = realMetrics?.netProfit.map(v => v / 1000000) || staticData.revenueTrend.profit;
    
    console.log('📊 Dashboard - Chart Data:');
    console.log('  Years:', years);
    console.log('  Using Real Data:', !!realMetrics);
    
    return {
      labels: years.map(y => `FY${y}`),
      datasets: [
        {
          label: 'Revenue (Millions)',
          data: revenueData,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2
        },
        {
          label: 'Net Profit (Millions)',
          data: profitData,
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2
        }
      ]
    };
  }, [realMetrics, companyFinancials]);

  const dcfComparisonData = useMemo(() => {
    if (resolvedMarketCap && dcfValue !== null && resolvedMarketCap > 0 && dcfValue > 0) {
      const marketCap = resolvedMarketCap / 1_000_000;
      const intrinsicValue = dcfValue / 1_000_000;
      const premium = intrinsicValue - marketCap;
    return {
        labels: ['Market Cap', premium >= 0 ? 'DCF Premium' : 'DCF Discount', 'DCF Value'],
      datasets: [{
          label: 'Value (Millions)',
          data: [marketCap, premium, intrinsicValue],
          backgroundColor: [
            'rgba(16, 185, 129, 0.9)',
            premium >= 0 ? 'rgba(59, 130, 246, 0.9)' : 'rgba(239, 68, 68, 0.9)',
            'rgba(139, 92, 246, 0.9)'
          ],
          borderColor: [
            'rgb(16, 185, 129)',
            premium >= 0 ? 'rgb(59, 130, 246)' : 'rgb(239, 68, 68)',
            'rgb(139, 92, 246)'
          ],
          borderWidth: 2,
          borderRadius: 6,
          barPercentage: 0.6
        }]
      };
    }
    return {
      labels: ['Market Cap', 'Premium/(Discount)', 'DCF Value'],
      datasets: [{
        label: 'Value (Millions)',
        data: [
          staticData.dcfComparison.marketValue,
          (staticData.dcfComparison.dcfValue - staticData.dcfComparison.marketValue),
          staticData.dcfComparison.dcfValue
        ],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(139, 92, 246, 0.8)'
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(59, 130, 246)',
          'rgb(139, 92, 246)'
        ],
        borderWidth: 2,
        borderRadius: 6
      }]
    };
  }, [resolvedMarketCap, dcfValue, staticData]);

  // Key Metrics Distribution (Doughnut Chart) - Using REAL DATA
  const metricsDistributionData = useMemo(() => {
    const roe = realMetrics?.latestRatios?.roe || staticData.keyRatios.roe;
    const roic = realMetrics?.latestRatios?.roic || staticData.keyRatios.roic;
    const ebitMargin = realMetrics?.latestRatios?.ebitMargin || staticData.keyRatios.ebitdaMargin;
    const growthRate = (realMetrics?.latestRatios?.growthRate || staticData.keyRatios.growthRate) * 10;
    
    return {
      labels: ['ROE', 'ROIC', 'EBIT Margin', 'Growth'],
      datasets: [{
        data: [roe, roic, ebitMargin, growthRate],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(139, 92, 246, 0.8)'
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(139, 92, 246)'
        ],
        borderWidth: 2
      }]
    };
  }, [realMetrics]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 11, weight: '600' },
          padding: 12,
          usePointStyle: true,
          boxWidth: 12,
          boxHeight: 12
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        padding: 12,
        titleFont: { size: 12, weight: '600' },
        bodyFont: { size: 11 },
        cornerRadius: 8,
        displayColors: true,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              }).format(context.parsed.y * 1000000);
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          font: { size: 10, weight: '500' },
          padding: 8,
          callback: function(value) {
            if (value >= 1000) {
              return '$' + (value / 1000).toFixed(1) + 'B';
            }
            if (value >= 1) {
              return '$' + value.toFixed(0) + 'M';
            }
            return '$' + (value * 1000).toFixed(0) + 'K';
          }
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.1)',
          drawBorder: false,
          lineWidth: 1
        }
      },
      x: {
        ticks: {
          font: { size: 10, weight: '500' },
          padding: 8
        },
        grid: {
          display: false
        }
      }
    }
  }), []);

  const doughnutOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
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
        cornerRadius: 6
      }
    }
  }), []);

  const valuationChange = useMemo(() => {
    if (dcfValue !== null && resolvedMarketCap && resolvedMarketCap !== 0) {
      return ((dcfValue - resolvedMarketCap) / resolvedMarketCap) * 100;
    }
    if (!hasRealData) {
      const fallbackCap = staticData.valuation.marketCap || 1;
      return ((staticData.valuation.dcfValue - fallbackCap) / fallbackCap) * 100;
    }
    return null;
  }, [dcfValue, resolvedMarketCap, hasRealData]);


  return (
    <div className="min-h-screen bg-gray-50">
              <div className="w-full px-6 py-4">
      {/* Header */}
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
              {companyFinancials?.companyInfo?.name || companyFinancials?.name || 'Company Dashboard'} 
          </h1>
          <p className="text-sm text-gray-600">
            {companyFinancials?.companyInfo?.ticker && `(${companyFinancials.companyInfo.ticker})`}
              {companyFinancials?.companyInfo?.industry && ` • ${companyFinancials.companyInfo.industry}`}
            </p>
          </div>

        {/* Top Row: Exchange Data and Fair Value */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
          {/* Exchange Data Card */}
          <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
            <h3 className="text-xs font-bold text-gray-700 mb-3 uppercase tracking-wider">Exchange Data</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 mb-2">Price</p>
                <div className="bg-gray-900 text-white px-4 py-3 rounded inline-block">
                  <p className="text-2xl font-bold">
                    {currentPriceDisplay !== '—' ? currentPriceDisplay : 'N/A'}
                  </p>
            </div>
        </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 mb-1.5">Day change</p>
                  <div className="flex items-baseline gap-1.5">
                    {valuationChange !== null ? (
                      valuationChange >= 0 ? (
                        <>
                          <TrendingUp className="h-4 w-4 text-green-600 flex-shrink-0" />
                          <span className="text-base font-bold text-green-600">
                            +{Math.abs(valuationChange).toFixed(2)}%
                          </span>
                        </>
                      ) : (
                        <>
                          <TrendingDown className="h-4 w-4 text-red-600 flex-shrink-0" />
                          <span className="text-base font-bold text-red-600">
                            {valuationChange.toFixed(2)}%
            </span>
                        </>
                      )
                    ) : (
                      <span className="text-base font-bold text-gray-500">—</span>
          )}
        </div>
      </div>
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 mb-1.5">52-week range</p>
                  <p className="text-base font-bold text-gray-900">
                    {resolvedSharePrice ? `$${(resolvedSharePrice * 0.8).toFixed(2)} - $${(resolvedSharePrice * 1.2).toFixed(2)}` : '—'}
          </p>
          </div>
        </div>
          </div>
        </div>

          {/* Finbox Fair Value Card */}
          <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
            <h3 className="text-xs font-bold text-gray-700 mb-3 uppercase tracking-wider"> Fair Value</h3>
            {dcfValue !== null && fairValuePerShare !== null ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Average</p>
                    <p className="text-base font-bold text-gray-900">{fairValueDisplayText}</p>
            </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Upside</p>
                    <p className={`text-base font-bold ${dcfUpside !== null && dcfUpside >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {dcfUpside !== null ? `${dcfUpside >= 0 ? '+' : ''}${dcfUpside.toFixed(1)}%` : '—'}
                    </p>
              </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Uncertainty</p>
                    <p className="text-base font-bold text-gray-900">±15%</p>
              </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Spread</p>
                    <p className="text-base font-bold text-gray-900">
                      {dcfUpside !== null ? `${Math.abs(dcfUpside).toFixed(1)}%` : '—'}
          </p>
        </div>
            </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6">
                <Lock className="h-10 w-10 text-blue-500 mb-3" />
                <p className="text-xs text-gray-600 text-center mb-3">
                  Unlock our Fair Value estimates for FREE
                </p>
                <button className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded hover:bg-blue-700 transition-colors">
                  CHECK OUR PLANS
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row: Company Profile and Financial Health */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          {/* Company Profile Card - 1/2 width */}
          <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Company Profile</h3>
              {companyFinancials?.companyInfo?.sector && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                  {companyFinancials.companyInfo.sector}
              </span>
              )}
            </div>
            <p className="text-sm text-gray-700 mb-3 leading-relaxed">
              {companyFinancials?.companyInfo?.description || 
               companyFinancials?.description || 
               `${companyFinancials?.companyInfo?.name || companyFinancials?.name || 'Company'} is a leading company in the ${companyFinancials?.companyInfo?.industry || 'financial'} sector.`}
            </p>
            <button className="text-xs font-semibold text-blue-600 hover:text-blue-700 mb-4 flex items-center gap-1">
              + VIEW MORE
              <ExternalLink className="h-3 w-3" />
            </button>
            
            {/* Latest Insights/Reports Section */}
            <div className="mt-4">
          <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  {realMetrics?.years?.length > 0 ? `FY${realMetrics.years[realMetrics.years.length - 1]}` : 'Latest Insights'}
                </p>
                <p className="text-[10px] text-gray-500">Based on your data</p>
                  </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {(() => {
                  const insights = [];
                  if (!realMetrics || !realMetrics.years || realMetrics.years.length === 0) {
                return (
                      <div className="text-xs text-gray-500 italic py-2">
                        No insights available. Upload financial data to generate insights.
                  </div>
                );
                  }
                  
                  const latestIdx = realMetrics.years.length - 1;
                  const latestYear = realMetrics.years[latestIdx];
                  const prevIdx = latestIdx - 1;
                  const latestRatios = realMetrics.latestRatios || {};
                  
                  // Revenue Growth
                  if (prevIdx >= 0) {
                    const latestRev = realMetrics.revenue[latestIdx];
                    const prevRev = realMetrics.revenue[prevIdx];
                    const revenueGrowth = ((latestRev - prevRev) / prevRev) * 100;
                    const isExceptional = Math.abs(revenueGrowth) > 50;
                    insights.push({
                      icon: isExceptional && revenueGrowth > 0 ? CheckCircle2 : revenueGrowth < 0 ? XCircle : AlertTriangle,
                      color: isExceptional && revenueGrowth > 0 ? 'text-green-600' : revenueGrowth < 0 ? 'text-red-600' : 'text-orange-500',
                      text: isExceptional && revenueGrowth > 0 
                        ? `Exceptional revenue growth of ${revenueGrowth.toFixed(1)}% in FY${latestYear} - significantly above industry average`
                        : revenueGrowth < 0
                        ? `Revenue decline of ${Math.abs(revenueGrowth).toFixed(1)}% in FY${latestYear}`
                        : `Revenue growth of ${revenueGrowth.toFixed(1)}% in FY${latestYear}`,
                      route: '/financial-performance'
                    });
                  }
                  
                  // Net Profit/Loss
                  if (realMetrics.netProfit && realMetrics.netProfit[latestIdx] !== undefined) {
                    const netProfit = realMetrics.netProfit[latestIdx];
                    const revenue = realMetrics.revenue[latestIdx];
                    const netMargin = revenue !== 0 ? (netProfit / revenue) * 100 : 0;
                    if (netProfit < 0) {
                      insights.push({
                        icon: XCircle,
                        color: 'text-red-600',
                        text: `Net loss of ${formatNumber(Math.abs(netProfit))} in FY${latestYear} (${netMargin.toFixed(1)}% margin)`,
                        route: '/financial-performance'
                      });
                      
                      // Check if loss is narrowing
                      if (prevIdx >= 0 && realMetrics.netProfit[prevIdx] < 0) {
                        const prevLoss = Math.abs(realMetrics.netProfit[prevIdx]);
                        const currentLoss = Math.abs(netProfit);
                        if (currentLoss < prevLoss) {
                          insights.push({
                            icon: CheckCircle2,
                            color: 'text-green-600',
                            text: 'Loss is narrowing - improved from previous year',
                            route: '/financial-performance'
                          });
                        }
                      }
                    } else {
                      insights.push({
                        icon: CheckCircle2,
                        color: 'text-green-600',
                        text: `Net profit of ${formatNumber(netProfit)} in FY${latestYear} (${netMargin.toFixed(1)}% margin)`,
                        route: '/financial-performance'
                      });
                    }
                  }
                  
                  // Current Ratio
                  if (latestRatios.currentRatio !== undefined) {
                    const currentRatio = latestRatios.currentRatio;
                    const isStrong = currentRatio >= 1.5;
                    const isAdequate = currentRatio >= 1.0;
                    insights.push({
                      icon: isStrong ? CheckCircle2 : isAdequate ? AlertTriangle : XCircle,
                      color: isStrong ? 'text-green-600' : isAdequate ? 'text-orange-500' : 'text-red-600',
                      text: isStrong 
                        ? `Strong liquidity with current ratio of ${currentRatio.toFixed(2)}x`
                        : isAdequate
                        ? `Adequate liquidity with current ratio of ${currentRatio.toFixed(2)}x`
                        : `Low liquidity with current ratio of ${currentRatio.toFixed(2)}x`,
                      route: '/ratio-analysis'
                    });
                  }
                  
                  // Quick Ratio
                  if (latestRatios.quickRatio !== undefined) {
                    const quickRatio = latestRatios.quickRatio;
                    if (quickRatio >= 1.0) {
                      insights.push({
                        icon: CheckCircle2,
                        color: 'text-green-600',
                        text: `Strong quick ratio of ${quickRatio.toFixed(2)}x - can cover short-term obligations without selling inventory`,
                        route: '/ratio-analysis'
                      });
                    }
                  }
                  
                  // ROE
                  if (latestRatios.roe !== undefined) {
                    const roe = latestRatios.roe;
                    insights.push({
                      icon: roe > 0 ? CheckCircle2 : XCircle,
                      color: roe > 0 ? 'text-green-600' : 'text-red-600',
                      text: roe > 0
                        ? `ROE of ${roe.toFixed(1)}% - generating positive returns on equity`
                        : `Negative ROE of ${roe.toFixed(1)}% - equity value declining`,
                      route: '/ratio-analysis'
                    });
                  }
                  
                  // ROIC
                  if (latestRatios.roic !== undefined) {
                    const roic = latestRatios.roic;
                    insights.push({
                      icon: roic > 0 ? CheckCircle2 : XCircle,
                      color: roic > 0 ? 'text-green-600' : 'text-red-600',
                      text: roic > 0
                        ? `ROIC of ${roic.toFixed(1)}% - creating value for investors`
                        : `Negative ROIC of ${roic.toFixed(1)}% - destroying capital value`,
                      route: '/ratio-analysis'
                    });
                  }
                  
                  // Debt to Equity
                  if (latestRatios.debtToEquity !== undefined) {
                    const dte = latestRatios.debtToEquity;
                    if (dte < 0.5) {
                      insights.push({
                        icon: CheckCircle2,
                        color: 'text-green-600',
                        text: `Very low leverage with D/E of ${dte.toFixed(2)}x - minimal financial risk`,
                        route: '/ratio-analysis'
                      });
                    } else if (dte > 2.0) {
                      insights.push({
                        icon: XCircle,
                        color: 'text-red-600',
                        text: `High leverage with D/E of ${dte.toFixed(2)}x - elevated financial risk`,
                        route: '/ratio-analysis'
                      });
                    }
                  }
                  
                  // Asset Turnover
                  if (latestRatios.assetTurnover !== undefined) {
                    const assetTurnover = latestRatios.assetTurnover;
                    const isLow = assetTurnover < 1.0;
                    insights.push({
                      icon: isLow ? AlertTriangle : CheckCircle2,
                      color: isLow ? 'text-orange-500' : 'text-green-600',
                      text: isLow
                        ? `Below-average asset turnover of ${assetTurnover.toFixed(2)}x - assets underutilized`
                        : `Asset turnover of ${assetTurnover.toFixed(2)}x - efficient asset utilization`,
                      route: '/ratio-analysis'
                    });
                  }
                  
                  // Gross Margin
                  if (latestRatios.grossMargin !== undefined) {
                    const grossMargin = latestRatios.grossMargin;
                    if (grossMargin >= 50) {
                      insights.push({
                        icon: CheckCircle2,
                        color: 'text-green-600',
                        text: `Strong gross margin of ${grossMargin.toFixed(1)}% - excellent pricing power`,
                        route: '/ratio-analysis'
                      });
                    }
                  }
                  
                  // EBIT Margin
                  if (latestRatios.ebitMargin !== undefined) {
                    const ebitMargin = latestRatios.ebitMargin;
                    insights.push({
                      icon: ebitMargin > 0 ? CheckCircle2 : XCircle,
                      color: ebitMargin > 0 ? 'text-green-600' : 'text-red-600',
                      text: ebitMargin > 0
                        ? `EBIT margin of ${ebitMargin.toFixed(1)}% - profitable operations`
                        : `Negative EBIT margin of ${ebitMargin.toFixed(1)}% - operational losses`,
                      route: '/financial-performance'
                    });
                  }
                  
                  // Net Margin Improvement
                  if (prevIdx >= 0 && realMetrics.netProfit && realMetrics.revenue) {
                    const latestNetMargin = realMetrics.revenue[latestIdx] !== 0 
                      ? (realMetrics.netProfit[latestIdx] / realMetrics.revenue[latestIdx]) * 100 
                      : 0;
                    const prevNetMargin = realMetrics.revenue[prevIdx] !== 0
                      ? (realMetrics.netProfit[prevIdx] / realMetrics.revenue[prevIdx]) * 100
                      : 0;
                    const marginChange = latestNetMargin - prevNetMargin;
                    if (Math.abs(marginChange) > 5) {
                      insights.push({
                        icon: marginChange > 0 ? CheckCircle2 : XCircle,
                        color: marginChange > 0 ? 'text-green-600' : 'text-red-600',
                        text: `Net margin ${marginChange > 0 ? 'improved' : 'declined'} by ${Math.abs(marginChange).toFixed(1)} percentage points - ${marginChange > 0 ? 'increasing' : 'decreasing'} profitability`,
                        route: '/financial-performance'
                      });
                    }
                  }
                  
                  // Free Cash Flow
                  if (realMetrics.freeCashFlow && realMetrics.freeCashFlow[latestIdx] !== undefined) {
                    const fcf = realMetrics.freeCashFlow[latestIdx];
                    insights.push({
                      icon: fcf > 0 ? CheckCircle2 : XCircle,
                      color: fcf > 0 ? 'text-green-600' : 'text-red-600',
                      text: fcf > 0
                        ? `Positive free cash flow of ${formatNumber(fcf)} - generating cash`
                        : `Negative free cash flow of ${formatNumber(Math.abs(fcf))} - cash outflow`,
                      route: '/valuation-details'
                    });
                  }
                  
                  // Net Cash Position - Calculate from balance sheet
                  if (realRatios && realRatios.ratios && realRatios.ratios[latestIdx]) {
                    // Try to get cash from balance sheet data if available
                    const balanceSheet = companyFinancials?.financialStatements?.balancesheet || [];
                    const cashRow = balanceSheet.find(r => 
                      r.name?.toLowerCase().includes('cash') && 
                      !r.name?.toLowerCase().includes('flow')
                    );
                    if (cashRow && cashRow.values) {
                      const latestCash = Array.isArray(cashRow.values) 
                        ? (parseFloat(cashRow.values[latestIdx]) || 0)
                        : (parseFloat(cashRow.values[realMetrics.years[latestIdx]]) || 0);
                      const latestDebt = realMetrics.totalDebt?.[latestIdx] || 0;
                      const netCash = latestCash - latestDebt;
                      if (Math.abs(netCash) > 1000) { // Only show if significant
                        if (netCash > 0) {
                          insights.push({
                            icon: CheckCircle2,
                            color: 'text-green-600',
                            text: `Net cash position of ${formatNumber(netCash)} - zero net debt`,
                            route: '/financial-performance'
                          });
                        } else {
                          insights.push({
                            icon: XCircle,
                            color: 'text-red-600',
                            text: `Net debt position of ${formatNumber(Math.abs(netCash))} - leveraged balance sheet`,
                            route: '/financial-performance'
                          });
                        }
                      }
                    }
                  }
                  
                  return insights.map((insight, idx) => {
                    const Icon = insight.icon;
                    // Determine metric type for navigation
                    let metricType = 'roe';
                    if (insight.text.includes('ROE')) metricType = 'roe';
                    else if (insight.text.includes('ROIC')) metricType = 'roic';
                    else if (insight.text.includes('revenue growth') || insight.text.includes('Revenue growth')) metricType = 'revenueGrowth';
                    else if (insight.text.includes('current ratio') || insight.text.includes('Current ratio')) metricType = 'currentRatio';
                    else if (insight.text.includes('quick ratio') || insight.text.includes('Quick ratio')) metricType = 'quickRatio';
                    else if (insight.text.includes('leverage') || insight.text.includes('D/E')) metricType = 'debtToEquity';
                    else if (insight.text.includes('EBIT margin') || insight.text.includes('EBIT Margin')) metricType = 'ebitMargin';
                    else if (insight.text.includes('Net margin') || insight.text.includes('net margin')) metricType = 'netMargin';
                    else if (insight.text.includes('free cash flow') || insight.text.includes('Free cash flow')) metricType = 'freeCashFlow';
                    else if (insight.text.includes('asset turnover') || insight.text.includes('Asset turnover')) metricType = 'assetTurnover';
                    else if (insight.text.includes('gross margin') || insight.text.includes('Gross margin')) metricType = 'grossMargin';
                    
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          if (insight.route) {
                            // Navigate to metric analysis page with metric type
                            navigate('/dashboard/metric-analysis', { 
                              state: { metricType } 
                            });
                          }
                        }}
                        className={`w-full text-left flex items-start gap-2 text-xs text-gray-700 hover:bg-blue-50 p-1.5 rounded transition-colors group ${insight.route ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        <Icon className={`h-3.5 w-3.5 ${insight.color} flex-shrink-0 mt-0.5`} />
                        <span className="leading-relaxed group-hover:text-blue-600">{insight.text}</span>
                        {insight.route && <ChevronRight className="h-3 w-3 text-gray-400 group-hover:text-blue-600 flex-shrink-0 mt-0.5 ml-auto" />}
                      </button>
                    );
                  });
                })()}
          </div>
        </div>
      </div>

          {/* Financial Health Card - 1/2 width */}
          <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Square className="h-4 w-4 text-gray-600" />
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Financial Health</h3>
            </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => navigate('/dashboard/financial-health')}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <LineChart className="h-4 w-4" />
                  Health Details
                </button>
                <MoreVertical className="h-4 w-4 text-gray-400 cursor-pointer" />
          </div>
        </div>
            
            {(() => {
              // Calculate health scores using professional methodology
              const calculateHealthScores = () => {
                if (!hasRealData || !realMetrics?.latestRatios) {
                  return {
                    overall: 0,
                    growth: 50,
                    cashFlow: 50,
                    profit: 50,
                    value: 50,
                    momentum: 50
                  };
                }
                
                // Calculate DCF for valuation components
                let dcfData = null;
                try {
                  dcfData = calculateRealDCF(companyFinancials, companyFinancials);
                } catch (e) {
                  console.warn('DCF calculation failed:', e);
                }
                
                // Calculate real ratios for comprehensive analysis
                let realRatios = null;
                try {
                  realRatios = calculateRealRatios(companyFinancials);
                } catch (e) {
                  console.warn('Ratios calculation failed:', e);
                }
                
                // Professional Growth Health Score
                const growthHealth = calculateGrowthHealth(companyFinancials, realMetrics, realRatios);
                
                // Professional Cash Flow Health Score
                const cashFlowHealth = calculateCashFlowHealth(companyFinancials, realMetrics, realRatios);
                
                // Professional Profit Health Score
                const profitHealth = calculateProfitHealth(companyFinancials, realMetrics, realRatios);
                
                // Professional Price Momentum Score
                const priceMomentum = calculatePriceMomentum(companyFinancials, realMetrics, dcfData);
                
                // Professional Relative Value Score
                const relativeValue = calculateRelativeValue(companyFinancials, realMetrics, realRatios, dcfData);
                
                // Calculate Overall Health Score (weighted average)
                // Overall score: weighted combination of all health components
                const overall = (
                  growthHealth.score * 0.25 +
                  cashFlowHealth.score * 0.20 +
                  profitHealth.score * 0.25 +
                  priceMomentum.score * 0.15 +
                  relativeValue.score * 0.15
                );
                
                return {
                  overall: Math.round(overall),
                  growth: growthHealth.score,
                  cashFlow: cashFlowHealth.score,
                  profit: profitHealth.score,
                  value: relativeValue.score,
                  momentum: priceMomentum.score
                };
              };
              
              const scores = calculateHealthScores();
              
              return (
                <div className="space-y-4">
                  {/* Overall Health Score with Progress Bar */}
                  <div className="space-y-2">
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          scores.overall >= 75 ? 'bg-green-600' :
                          scores.overall >= 50 ? 'bg-yellow-500' :
                          'bg-red-600'
                        }`}
                        style={{ width: `${scores.overall}%` }}
                      ></div>
            </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-700">Overall Score</span>
                      <span className={`text-base font-bold ${
                        scores.overall >= 75 ? 'text-green-600' :
                        scores.overall >= 50 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {scores.overall}/100
                      </span>
          </div>
        </div>
                  
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Financial Health for {companyFinancials?.companyInfo?.name || companyFinancials?.name || 'Company'} is determined by ranking the company on over 100 factors against companies in the <span className="font-semibold">{companyFinancials?.companyInfo?.sector || companyFinancials?.companyInfo?.industry || 'sector'}</span> sector and operating in <span className="font-semibold">Developing</span> economic markets.
                  </p>
                  
                  {/* Health Category Cards - Professional Design */}
                  <div className="grid grid-cols-5 gap-2 mt-4">
                    {[
                      {
                        name: 'Growth Health',
                        score: scores.growth,
                        icon: TrendingUp,
                        color: scores.growth >= 75 ? 'text-green-600' : scores.growth >= 50 ? 'text-yellow-600' : 'text-red-600',
                        bgColor: scores.growth >= 75 ? 'bg-green-50 border-green-300' : scores.growth >= 50 ? 'bg-yellow-50 border-yellow-300' : 'bg-red-50 border-red-300',
                        route: '/dashboard/metric-analysis',
                        metricType: 'revenueGrowth'
                      },
                      {
                        name: 'Cash Flow Health',
                        score: scores.cashFlow,
                        icon: DollarSign,
                        color: scores.cashFlow >= 75 ? 'text-green-600' : scores.cashFlow >= 50 ? 'text-yellow-600' : 'text-red-600',
                        bgColor: scores.cashFlow >= 75 ? 'bg-green-50 border-green-300' : scores.cashFlow >= 50 ? 'bg-yellow-50 border-yellow-300' : 'bg-red-50 border-red-300',
                        route: '/dashboard/metric-analysis',
                        metricType: 'freeCashFlow'
                      },
                      {
                        name: 'Price Momentum',
                        score: scores.momentum,
                        icon: Activity,
                        color: 'text-gray-600',
                        bgColor: 'bg-gray-50 border-gray-300',
                        route: '/dashboard/metric-analysis',
                        metricType: 'priceMomentum'
                      },
                      {
                        name: 'Profit Health',
                        score: scores.profit,
                        icon: BarChart3,
                        color: scores.profit >= 75 ? 'text-green-600' : scores.profit >= 50 ? 'text-yellow-600' : 'text-red-600',
                        bgColor: scores.profit >= 75 ? 'bg-green-50 border-green-300' : scores.profit >= 50 ? 'bg-yellow-50 border-yellow-300' : 'bg-red-50 border-red-300',
                        route: '/dashboard/metric-analysis',
                        metricType: 'netMargin'
                      },
                      {
                        name: 'Relative Value',
                        score: scores.value,
                        icon: Percent,
                        color: 'text-gray-600',
                        bgColor: 'bg-gray-50 border-gray-300',
                        route: '/dashboard/valuation-details',
                        metricType: null
                      }
                    ].map((category, idx) => {
                      const Icon = category.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (category.metricType) {
                              navigate(category.route, { state: { metricType: category.metricType } });
                            } else {
                              navigate(category.route);
                            }
                          }}
                          className={`${category.bgColor} border-2 rounded-lg p-3 hover:shadow-md transition-all cursor-pointer group`}
                        >
                          <div className="flex flex-col items-center">
                            <Icon className={`h-7 w-7 ${category.color} mb-2 group-hover:scale-110 transition-transform`} />
                            <p className="text-xs font-bold text-gray-900 text-center mb-1.5 leading-tight">
                              {category.name}
                            </p>
                            <div className="w-full bg-white/70 rounded-full h-2 mb-1.5">
                              <div 
                                className={`h-2 rounded-full transition-all ${
                                  category.score >= 75 ? 'bg-green-600' :
                                  category.score >= 50 ? 'bg-yellow-500' :
                                  'bg-red-600'
                                }`}
                                style={{ width: `${category.score}%` }}
                              ></div>
        </div>
                            <p className={`text-xs font-bold ${category.color}`}>
                              {category.score}/100
            </p>
          </div>
                        </button>
                      );
                    })}
        </div>
            </div>
              );
            })()}
        </div>
      </div>

        {/* Price History and Historical Financials Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          {/* Price History Card */}
          <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Price History</h3>
              <div className="flex items-center gap-2">
                <button className="text-xs text-gray-500 hover:text-gray-700">Chart Gallery</button>
                <MoreVertical className="h-4 w-4 text-gray-400 cursor-pointer" />
              </div>
              </div>
            
            {/* Time Range Selector */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {['1 Week', '1 Month', '3 Months', '1 Year', '5 Years', '10 Years'].map((range) => (
                <button
                  key={range}
                  onClick={() => setPriceHistoryRange(range)}
                  className={`text-xs font-semibold px-2 py-1 rounded transition-colors ${
                    priceHistoryRange === range
                      ? 'text-blue-600 border-b-2 border-blue-600 pb-1'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
            
            {/* Price Change Indicator */}
            {(() => {
              const currentPrice = parseFloat(companyFinancials?.marketData?.sharePrice) || 
                                 parseFloat(realMetrics?.marketData?.sharePrice) || 0;
              // Generate mock price history data
              const generatePriceHistory = (range, basePrice) => {
                if (!basePrice || basePrice <= 0) return { labels: [], prices: [], change: 0, changePercent: 0 };
                
                const now = new Date();
                let days = 7;
                if (range === '1 Week') days = 7;
                else if (range === '1 Month') days = 30;
                else if (range === '3 Months') days = 90;
                else if (range === '1 Year') days = 365;
                else if (range === '5 Years') days = 1825;
                else if (range === '10 Years') days = 3650;
                
                const labels = [];
                const prices = [];
                let startPrice = basePrice * (0.85 + Math.random() * 0.15); // Start 15% below to 0% below
                
                for (let i = days; i >= 0; i--) {
                  const date = new Date(now);
                  date.setDate(date.getDate() - i);
                  
                  if (range === '1 Week' || range === '1 Month') {
                    labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                  } else {
                    labels.push(date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
                  }
                  
                  // Random walk with slight upward trend
                  const volatility = 0.02;
                  const trend = 0.0001;
                  const change = (Math.random() - 0.5) * volatility + trend;
                  startPrice = startPrice * (1 + change);
                  prices.push(startPrice);
                }
                
                const change = prices[prices.length - 1] - prices[0];
                const changePercent = prices[0] > 0 ? (change / prices[0]) * 100 : 0;
                
                return { labels, prices, change, changePercent };
              };
              
              const priceData = generatePriceHistory(priceHistoryRange, currentPrice);
              
              return (
                <>
                  <div className="mb-4">
                    <div className={`flex items-center gap-2 ${priceData.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {priceData.change >= 0 ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      <span className="text-sm font-bold">
                        {priceData.change >= 0 ? '↑' : '↓'}
                        {Math.abs(priceData.change).toFixed(2)} ({Math.abs(priceData.changePercent).toFixed(2)}%)
                      </span>
          </div>
                  </div>
                  
                  {priceData.labels.length > 0 && (
          <div className="h-64">
            <Line 
                        data={{
                          labels: priceData.labels,
                          datasets: [{
                            label: 'Price',
                            data: priceData.prices,
                            borderColor: priceData.change >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
                            backgroundColor: priceData.change >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            borderWidth: 2,
                            fill: true,
                            tension: 0.4,
                            pointRadius: 0,
                            pointHoverRadius: 4
                          }]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { display: false },
                            tooltip: {
                              mode: 'index',
                              intersect: false,
                              callbacks: {
                                label: (context) => `$${context.parsed.y.toFixed(2)}`
                              }
                            }
                          },
                          scales: {
                            x: {
                              grid: { display: false },
                              ticks: { 
                                maxTicksLimit: 8,
                                font: { size: 10 }
                              }
                            },
                            y: {
                              grid: { color: 'rgba(0,0,0,0.05)' },
                              ticks: { 
                                font: { size: 10 },
                                callback: (value) => `$${value.toFixed(2)}`
                              }
                            }
                          }
                        }}
            />
          </div>
                  )}
                </>
              );
            })()}
        </div>

          {/* Historical Financials Card */}
          <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Historical Financials</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">(USD in millions)</span>
                <MoreVertical className="h-4 w-4 text-gray-400 cursor-pointer" />
          </div>
          </div>
            
            {(() => {
              if (!companyFinancials?.financialStatements || !realMetrics?.years) {
                return (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No financial data available
        </div>
                );
              }
              
              const statements = companyFinancials.financialStatements;
              const years = realMetrics.years || [];
              const incomeStatement = statements.incomestatement || [];
              const balanceSheet = statements.balancesheet || [];
              const cashFlow = statements.cashflow || [];
              
              // Show all available years (up to 5 most recent)
              const displayYears = years.slice(-5);
              
              // Extract key metrics - convert to millions for display
              const revenue = getAllValues(incomeStatement, 'revenue', years).map(v => v / 1000000);
              const operatingIncome = (getAllValues(incomeStatement, 'operating profit', years) ||
                                    getAllValues(incomeStatement, 'ebit', years) ||
                                    getAllValues(incomeStatement, 'operating income', years)).map(v => v / 1000000);
              const netProfit = (getAllValues(incomeStatement, 'profit for the year', years) ||
                              getAllValues(incomeStatement, 'net profit', years) ||
                              getAllValues(incomeStatement, 'net income', years)).map(v => v / 1000000);
              const ebitda = (getAllValues(incomeStatement, 'ebitda', years) ||
                            getAllValues(incomeStatement, 'EBITDA', years)).map(v => v / 1000000);
              
              // Try multiple variations for EPS
              let dilutedEPS = getAllValues(incomeStatement, 'diluted eps', years);
              if (dilutedEPS.every(v => !v || v === 0)) {
                dilutedEPS = getAllValues(incomeStatement, 'eps', years);
              }
              if (dilutedEPS.every(v => !v || v === 0)) {
                dilutedEPS = getAllValues(incomeStatement, 'earnings per share', years);
              }
              
              // Balance Sheet - convert to millions
              const totalAssets = getAllValues(balanceSheet, 'total assets', years).map(v => v / 1000000);
              const totalEquity = (getAllValues(balanceSheet, 'total equity', years) ||
                                 getAllValues(balanceSheet, 'equity', years)).map(v => v / 1000000);
              const totalDebt = (getAllValues(balanceSheet, 'total debt', years) ||
                               getAllValues(balanceSheet, 'debt', years) ||
                               getAllValues(balanceSheet, 'total liabilities', years)).map(v => v / 1000000);
              
              // Cash Flow - try multiple variations and use the first one with data
              let operatingCashFlow = getAllValues(cashFlow, 'net cashflow from operating activities', years);
              if (operatingCashFlow.every(v => !v || v === 0)) {
                operatingCashFlow = getAllValues(cashFlow, 'net cashflow from operating', years);
              }
              if (operatingCashFlow.every(v => !v || v === 0)) {
                operatingCashFlow = getAllValues(cashFlow, 'cash from operating activities', years);
              }
              if (operatingCashFlow.every(v => !v || v === 0)) {
                operatingCashFlow = getAllValues(cashFlow, 'operating cash flow', years);
              }
              if (operatingCashFlow.every(v => !v || v === 0)) {
                operatingCashFlow = getAllValues(cashFlow, 'cash from operations', years);
              }
              if (operatingCashFlow.every(v => !v || v === 0)) {
                operatingCashFlow = getAllValues(cashFlow, 'cash generated from operations', years);
              }
              if (operatingCashFlow.every(v => !v || v === 0)) {
                operatingCashFlow = getAllValues(cashFlow, 'operating activities', years);
              }
              operatingCashFlow = operatingCashFlow.map(v => v / 1000000);
              
              let investingCashFlow = getAllValues(cashFlow, 'net cashflow from investing activities', years);
              if (investingCashFlow.every(v => !v || v === 0)) {
                investingCashFlow = getAllValues(cashFlow, 'cash from investing activities', years);
              }
              if (investingCashFlow.every(v => !v || v === 0)) {
                investingCashFlow = getAllValues(cashFlow, 'investing cash flow', years);
              }
              if (investingCashFlow.every(v => !v || v === 0)) {
                investingCashFlow = getAllValues(cashFlow, 'cash from investing', years);
              }
              if (investingCashFlow.every(v => !v || v === 0)) {
                investingCashFlow = getAllValues(cashFlow, 'investing activities', years);
              }
              investingCashFlow = investingCashFlow.map(v => v / 1000000);
              
              let financingCashFlow = getAllValues(cashFlow, 'net cashflow from financing activities', years);
              if (financingCashFlow.every(v => !v || v === 0)) {
                financingCashFlow = getAllValues(cashFlow, 'cash from financing activities', years);
              }
              if (financingCashFlow.every(v => !v || v === 0)) {
                financingCashFlow = getAllValues(cashFlow, 'financing cash flow', years);
              }
              if (financingCashFlow.every(v => !v || v === 0)) {
                financingCashFlow = getAllValues(cashFlow, 'cash from financing', years);
              }
              if (financingCashFlow.every(v => !v || v === 0)) {
                financingCashFlow = getAllValues(cashFlow, 'financing activities', years);
              }
              financingCashFlow = financingCashFlow.map(v => v / 1000000);
              
              const formatValue = (value) => {
                if (value === null || value === undefined || isNaN(value) || value === 0) return '-';
                const absValue = Math.abs(value);
                if (absValue >= 1000) return (value / 1000).toFixed(1) + 'B';
                if (absValue >= 1) return value.toFixed(1);
                return value.toFixed(2);
              };
              
              const formatEPS = (value) => {
                if (value === null || value === undefined || isNaN(value) || value === 0) return '-';
                return '$' + value.toFixed(2);
              };
              
              const getValueForYear = (arr, year) => {
                if (!arr || arr.length === 0) return 0;
                const yearIndex = years.indexOf(year);
                return yearIndex >= 0 && yearIndex < arr.length ? arr[yearIndex] : 0;
              };
              
              return (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left py-2 px-3 font-semibold text-gray-700 sticky left-0 bg-gray-50 z-10">Metric</th>
                        {displayYears.map(year => (
                          <th key={year} className="text-center py-2 px-3 font-semibold text-gray-700 border-l border-gray-200 min-w-[100px]">
                            FY{year}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {/* Income Statement Section */}
                      <tr>
                        <td colSpan={1 + displayYears.length} className="py-2 px-3 font-bold text-gray-900 bg-gray-100 sticky left-0 z-10">
                          Income Statement
                        </td>
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Revenue</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(revenue, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Operating Income</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(operatingIncome, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Net Profit</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(netProfit, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Diluted EPS</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatEPS(getValueForYear(dilutedEPS, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">EBITDA</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(ebitda, year))}
                          </td>
                        ))}
                      </tr>
                      
                      {/* Balance Sheet Section */}
                      <tr>
                        <td colSpan={1 + displayYears.length} className="py-2 px-3 font-bold text-gray-900 bg-gray-100 sticky left-0 z-10">
                          Balance Sheet
                        </td>
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Total Assets</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(totalAssets, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Total Equity</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(totalEquity, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Total Debt</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(totalDebt, year))}
                          </td>
                        ))}
                      </tr>
                      
                      {/* Cash Flow Section */}
                      <tr>
                        <td colSpan={1 + displayYears.length} className="py-2 px-3 font-bold text-gray-900 bg-gray-100 sticky left-0 z-10">
                          Cash Flow
                        </td>
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Operating Cash Flow</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(operatingCashFlow, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Investing Cash Flow</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(investingCashFlow, year))}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-2 px-3 text-gray-700 font-medium sticky left-0 bg-white z-10">Financing Cash Flow</td>
                        {displayYears.map(year => (
                          <td key={year} className="text-center py-2 px-3 text-gray-900 border-l border-gray-200">
                            {formatValue(getValueForYear(financingCashFlow, year))}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
          </div>
              );
            })()}
            </div>
            </div>

        {/* Peer Benchmarks and Ratings Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4 items-start">
          {/* Left Column Container */}
          <div className="flex flex-col gap-3">
            {/* Peer Benchmarks - Left Side */}
            <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Square className="h-4 w-4 text-gray-600" />
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Peer Benchmarks</h3>
            </div>
              <MoreVertical className="h-4 w-4 text-gray-400 cursor-pointer" />
        </div>

          {/* Tabs */}
          <div className="flex items-center gap-4 mb-4 border-b border-gray-200">
            {['Quote', 'Value', 'Size', 'Growth', 'Profit'].map((tab) => (
              <button
                key={tab}
                onClick={() => setPeerBenchmarkTab(tab)}
                className={`text-xs font-semibold pb-2 transition-colors ${
                  peerBenchmarkTab === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
        </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mb-4 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              <span className="text-gray-600">{companyFinancials?.companyInfo?.name || companyFinancials?.name || 'Company'}</span>
          </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-orange-500"></div>
              <span className="text-gray-600">Peers</span>
                  </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <span className="text-gray-600">Sector</span>
                  </div>
                </div>
          
          {/* Benchmarks Table */}
          {(() => {
            // Calculate peer and sector averages
            const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
            const currentCompany = storedCompanies.find(c => c.id === user?.companyId);
            const peers = storedCompanies.filter(c => c.id !== user?.companyId && c.financialStatements);
            
            const calculatePeerAverage = (metricFn) => {
              if (peers.length === 0) return 0;
              const values = peers.map(peer => {
                try {
                  const metrics = calculateDashboardMetrics(peer);
                  return metricFn(peer, metrics) || 0;
                } catch {
                  return 0;
                }
              }).filter(v => v !== 0 && !isNaN(v));
              return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
            };
            
            const getCompanyValue = (metricFn) => {
              if (!currentCompany) return 0;
              try {
                const metrics = calculateDashboardMetrics(currentCompany);
                return metricFn(currentCompany, metrics) || 0;
              } catch {
                return 0;
              }
            };
            
            // Get current company metrics
            const companyMarketCap = getCompanyValue((c, m) => 
              parseFloat(c.marketData?.marketCap) || m.valuation?.equityValue || 0
            );
            const companyPrice = getCompanyValue((c, m) => 
              parseFloat(c.marketData?.sharePrice) || m.marketData?.sharePrice || 0
            );
            const companyDividendYield = getCompanyValue((c, m) => 
              parseFloat(c.marketData?.dividendYield) || 0
            );
            const companyShareholderYield = getCompanyValue((c, m) => {
              const divYield = parseFloat(c.marketData?.dividendYield) || 0;
              const buybackYield = parseFloat(c.marketData?.buybackYield) || 0;
              return divYield + buybackYield;
            });
            const companyTotalReturn = getCompanyValue((c, m) => 
              parseFloat(c.marketData?.oneYearReturn) || 0
            );
            const companyBeta = getCompanyValue((c, m) => 
              parseFloat(c.marketData?.beta) || 0
            );
            
            // Calculate peer averages
            const peerMarketCap = calculatePeerAverage((c, m) => 
              parseFloat(c.marketData?.marketCap) || m.valuation?.equityValue || 0
            );
            const peerPrice = calculatePeerAverage((c, m) => 
              parseFloat(c.marketData?.sharePrice) || m.marketData?.sharePrice || 0
            );
            const peerDividendYield = calculatePeerAverage((c, m) => 
              parseFloat(c.marketData?.dividendYield) || 0
            );
            const peerShareholderYield = calculatePeerAverage((c, m) => {
              const divYield = parseFloat(c.marketData?.dividendYield) || 0;
              const buybackYield = parseFloat(c.marketData?.buybackYield) || 0;
              return divYield + buybackYield;
            });
            const peerTotalReturn = calculatePeerAverage((c, m) => 
              parseFloat(c.marketData?.oneYearReturn) || 0
            );
            const peerBeta = calculatePeerAverage((c, m) => 
              parseFloat(c.marketData?.beta) || 0
            );
            
            // Sector averages (simplified - using peer average as proxy)
            const sectorMarketCap = peerMarketCap * 0.1; // Sector typically smaller
            const sectorPrice = peerPrice * 0.9;
            const sectorDividendYield = peerDividendYield * 0.5;
            const sectorShareholderYield = peerShareholderYield * 0.3;
            const sectorTotalReturn = peerTotalReturn * 0.5;
            const sectorBeta = peerBeta * 1.2;
            
            const formatBenchmarkValue = (value, isPercent = false, isPremium = false) => {
              if (isPremium) return 'Premium';
              if (value === 0 || !value || isNaN(value)) return '-';
              if (isPercent) return `${value.toFixed(1)}%`;
              if (Math.abs(value) >= 1000000000) return `${(value / 1000000000).toFixed(3)} B`;
              if (Math.abs(value) >= 1000000) return `${(value / 1000000).toFixed(1)} M`;
              return value.toFixed(2);
            };
            
            const getSliderPosition = (companyVal, peerVal, sectorVal) => {
              const allValues = [companyVal, peerVal, sectorVal].filter(v => v !== 0 && !isNaN(v) && v !== null);
              if (allValues.length === 0) return { company: 50, peer: 50, sector: 50 };
              
              const min = Math.min(...allValues);
              const max = Math.max(...allValues);
              const range = max - min || 1;
              
              return {
                company: min === max ? 50 : ((companyVal - min) / range) * 100,
                peer: min === max ? 50 : ((peerVal - min) / range) * 100,
                sector: min === max ? 50 : ((sectorVal - min) / range) * 100
              };
            };
            
            // Get additional metrics for other tabs
            const companyRevenue = getCompanyValue((c, m) => m.revenue?.[m.revenue.length - 1] || 0);
            const companyNetProfit = getCompanyValue((c, m) => m.netProfit?.[m.netProfit.length - 1] || 0);
            const companyEBIT = getCompanyValue((c, m) => m.ebit?.[m.ebit.length - 1] || 0);
            const companyEBITDA = getCompanyValue((c, m) => {
              const ebit = m.ebit?.[m.ebit.length - 1] || 0;
              const depreciation = getAllValues(c.financialStatements?.incomestatement || [], 'depreciation', c.years || []);
              const latestDep = depreciation[depreciation.length - 1] || 0;
              return ebit + latestDep;
            });
            const companyTotalAssets = getCompanyValue((c, m) => {
              const assets = getAllValues(c.financialStatements?.balancesheet || [], 'total assets', c.years || []);
              return assets[assets.length - 1] || 0;
            });
            const companyTotalEquity = getCompanyValue((c, m) => {
              const equity = getAllValues(c.financialStatements?.balancesheet || [], 'total equity', c.years || []);
              return equity[equity.length - 1] || 0;
            });
            const companySharesOutstanding = getCompanyValue((c, m) => {
              const shares = getAllValues(c.financialStatements?.shareunitdata || [], 'issued shares', c.years || []);
              return shares[shares.length - 1] || 0;
            });
            
            // Calculate ratios
            const companyPE = companyNetProfit > 0 && companyMarketCap > 0 ? companyMarketCap / companyNetProfit : 0;
            const companyPB = companyTotalEquity > 0 && companyMarketCap > 0 ? companyMarketCap / companyTotalEquity : 0;
            const companyEV = companyMarketCap + (getCompanyValue((c, m) => {
              const debt = getAllValues(c.financialStatements?.balancesheet || [], 'total debt', c.years || []);
              const cash = getAllValues(c.financialStatements?.balancesheet || [], 'cash', c.years || []);
              return (debt[debt.length - 1] || 0) - (cash[cash.length - 1] || 0);
            }));
            const companyEVEBITDA = companyEBITDA > 0 ? companyEV / companyEBITDA : 0;
            const companyPS = companyRevenue > 0 ? companyMarketCap / companyRevenue : 0;
            const companyRevenueGrowth = getCompanyValue((c, m) => {
              if (!m.revenue || m.revenue.length < 2) return 0;
              const latest = m.revenue[m.revenue.length - 1];
              const prev = m.revenue[m.revenue.length - 2];
              return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
            });
            const companyEPSGrowth = getCompanyValue((c, m) => {
              if (!m.netProfit || m.netProfit.length < 2) return 0;
              const latest = m.netProfit[m.netProfit.length - 1];
              const prev = m.netProfit[m.netProfit.length - 2];
              return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
            });
            const companyROE = getCompanyValue((c, m) => m.latestRatios?.roe || 0);
            const companyROIC = getCompanyValue((c, m) => m.latestRatios?.roic || 0);
            const companyNetMargin = getCompanyValue((c, m) => m.latestRatios?.netMargin || 0);
            const companyEBITMargin = getCompanyValue((c, m) => m.latestRatios?.ebitMargin || 0);
            const companyGrossMargin = getCompanyValue((c, m) => m.latestRatios?.grossMargin || 0);
            
            // Calculate peer averages for additional metrics
            const peerRevenue = calculatePeerAverage((c, m) => m.revenue?.[m.revenue.length - 1] || 0);
            const peerNetProfit = calculatePeerAverage((c, m) => m.netProfit?.[m.netProfit.length - 1] || 0);
            const peerEBIT = calculatePeerAverage((c, m) => m.ebit?.[m.ebit.length - 1] || 0);
            const peerEBITDA = calculatePeerAverage((c, m) => {
              const ebit = m.ebit?.[m.ebit.length - 1] || 0;
              const depreciation = getAllValues(c.financialStatements?.incomestatement || [], 'depreciation', c.years || []);
              const latestDep = depreciation[depreciation.length - 1] || 0;
              return ebit + latestDep;
            });
            const peerTotalAssets = calculatePeerAverage((c, m) => {
              const assets = getAllValues(c.financialStatements?.balancesheet || [], 'total assets', c.years || []);
              return assets[assets.length - 1] || 0;
            });
            const peerTotalEquity = calculatePeerAverage((c, m) => {
              const equity = getAllValues(c.financialStatements?.balancesheet || [], 'total equity', c.years || []);
              return equity[equity.length - 1] || 0;
            });
            const peerPE = peerNetProfit > 0 && peerMarketCap > 0 ? peerMarketCap / peerNetProfit : 0;
            const peerPB = peerTotalEquity > 0 && peerMarketCap > 0 ? peerMarketCap / peerTotalEquity : 0;
            const peerEV = peerMarketCap * 1.1; // Simplified
            const peerEVEBITDA = peerEBITDA > 0 ? peerEV / peerEBITDA : 0;
            const peerPS = peerRevenue > 0 ? peerMarketCap / peerRevenue : 0;
            const peerRevenueGrowth = calculatePeerAverage((c, m) => {
              if (!m.revenue || m.revenue.length < 2) return 0;
              const latest = m.revenue[m.revenue.length - 1];
              const prev = m.revenue[m.revenue.length - 2];
              return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
            });
            const peerEPSGrowth = calculatePeerAverage((c, m) => {
              if (!m.netProfit || m.netProfit.length < 2) return 0;
              const latest = m.netProfit[m.netProfit.length - 1];
              const prev = m.netProfit[m.netProfit.length - 2];
              return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
            });
            const peerROE = calculatePeerAverage((c, m) => m.latestRatios?.roe || 0);
            const peerROIC = calculatePeerAverage((c, m) => m.latestRatios?.roic || 0);
            const peerNetMargin = calculatePeerAverage((c, m) => m.latestRatios?.netMargin || 0);
            const peerEBITMargin = calculatePeerAverage((c, m) => m.latestRatios?.ebitMargin || 0);
            const peerGrossMargin = calculatePeerAverage((c, m) => m.latestRatios?.grossMargin || 0);
            
            // Sector averages (simplified)
            const sectorPE = peerPE * 1.1;
            const sectorPB = peerPB * 1.2;
            const sectorEVEBITDA = peerEVEBITDA * 1.15;
            const sectorPS = peerPS * 1.1;
            const sectorRevenueGrowth = peerRevenueGrowth * 0.7;
            const sectorEPSGrowth = peerEPSGrowth * 0.7;
            const sectorROE = peerROE * 0.8;
            const sectorROIC = peerROIC * 0.8;
            const sectorNetMargin = peerNetMargin * 0.7;
            const sectorEBITMargin = peerEBITMargin * 0.7;
            const sectorGrossMargin = peerGrossMargin * 0.8;
            
            // Define benchmarks by tab
            const quoteBenchmarks = [
              {
                name: 'Market Cap',
                company: companyMarketCap,
                peer: peerMarketCap,
                sector: sectorMarketCap,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'Price % of 52 Week High',
                company: companyPrice > 0 ? 105 : 0,
                peer: 84.4,
                sector: 74.9,
                format: (v, isCompany) => isCompany && v > 100 ? 'Premium' : formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Dividend Yield',
                company: companyDividendYield,
                peer: peerDividendYield || 3.7,
                sector: sectorDividendYield || 0.0,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Shareholder Yield',
                company: companyShareholderYield,
                peer: peerShareholderYield || 2.8,
                sector: sectorShareholderYield || -1.0,
                format: (v, isCompany) => isCompany && v > 5 ? 'Premium' : formatBenchmarkValue(v, true, false)
              },
              {
                name: '1 Year Price Total Return',
                company: companyTotalReturn,
                peer: peerTotalReturn || 20.0,
                sector: sectorTotalReturn || 10.7,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Beta (5 Year)',
                company: companyBeta || -0.13,
                peer: peerBeta || 0.15,
                sector: sectorBeta || 0.68,
                format: (v) => formatBenchmarkValue(v, false, false)
              }
            ];
            
            const valueBenchmarks = [
              {
                name: 'P/E Ratio',
                company: companyPE,
                peer: peerPE || 15.5,
                sector: sectorPE || 18.2,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'P/B Ratio',
                company: companyPB,
                peer: peerPB || 2.1,
                sector: sectorPB || 2.5,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'EV/EBITDA',
                company: companyEVEBITDA,
                peer: peerEVEBITDA || 8.5,
                sector: sectorEVEBITDA || 10.2,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'Price/Sales',
                company: companyPS,
                peer: peerPS || 1.8,
                sector: sectorPS || 2.1,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'PEG Ratio',
                company: companyPE > 0 && companyRevenueGrowth > 0 ? companyPE / companyRevenueGrowth : 0,
                peer: peerPE > 0 && peerRevenueGrowth > 0 ? peerPE / peerRevenueGrowth : 1.2,
                sector: sectorPE > 0 && sectorRevenueGrowth > 0 ? sectorPE / sectorRevenueGrowth : 1.5,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'EV/Revenue',
                company: companyRevenue > 0 ? companyEV / companyRevenue : 0,
                peer: peerRevenue > 0 ? peerEV / peerRevenue : 2.5,
                sector: peerRevenue > 0 ? peerEV * 1.1 / peerRevenue : 3.0,
                format: (v) => formatBenchmarkValue(v, false, false)
              }
            ];
            
            const sizeBenchmarks = [
              {
                name: 'Market Cap',
                company: companyMarketCap,
                peer: peerMarketCap,
                sector: sectorMarketCap,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'Enterprise Value',
                company: companyEV,
                peer: peerEV || peerMarketCap * 1.1,
                sector: sectorMarketCap * 1.2,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'Revenue',
                company: companyRevenue,
                peer: peerRevenue || 500,
                sector: peerRevenue * 0.8 || 400,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'Total Assets',
                company: companyTotalAssets,
                peer: peerTotalAssets || 800,
                sector: peerTotalAssets * 0.7 || 560,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'Total Equity',
                company: companyTotalEquity,
                peer: peerTotalEquity || 400,
                sector: peerTotalEquity * 0.6 || 240,
                format: (v) => formatBenchmarkValue(v, false, false)
              },
              {
                name: 'Shares Outstanding',
                company: companySharesOutstanding,
                peer: calculatePeerAverage((c, m) => {
                  const shares = getAllValues(c.financialStatements?.shareunitdata || [], 'issued shares', c.years || []);
                  return shares[shares.length - 1] || 0;
                }) || 50,
                sector: 30,
                format: (v) => formatBenchmarkValue(v, false, false)
              }
            ];
            
            const growthBenchmarks = [
              {
                name: 'Revenue Growth',
                company: companyRevenueGrowth,
                peer: peerRevenueGrowth || 12.5,
                sector: sectorRevenueGrowth || 8.7,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'EPS Growth',
                company: companyEPSGrowth,
                peer: peerEPSGrowth || 15.2,
                sector: sectorEPSGrowth || 10.5,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'EBITDA Growth',
                company: getCompanyValue((c, m) => {
                  if (!m.ebit || m.ebit.length < 2) return 0;
                  const latest = m.ebit[m.ebit.length - 1];
                  const prev = m.ebit[m.ebit.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }),
                peer: calculatePeerAverage((c, m) => {
                  if (!m.ebit || m.ebit.length < 2) return 0;
                  const latest = m.ebit[m.ebit.length - 1];
                  const prev = m.ebit[m.ebit.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }) || 14.8,
                sector: 10.2,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'FCF Growth',
                company: getCompanyValue((c, m) => {
                  if (!m.freeCashFlow || m.freeCashFlow.length < 2) return 0;
                  const latest = m.freeCashFlow[m.freeCashFlow.length - 1];
                  const prev = m.freeCashFlow[m.freeCashFlow.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }),
                peer: calculatePeerAverage((c, m) => {
                  if (!m.freeCashFlow || m.freeCashFlow.length < 2) return 0;
                  const latest = m.freeCashFlow[m.freeCashFlow.length - 1];
                  const prev = m.freeCashFlow[m.freeCashFlow.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }) || 16.5,
                sector: 11.3,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Asset Growth',
                company: getCompanyValue((c, m) => {
                  const assets = getAllValues(c.financialStatements?.balancesheet || [], 'total assets', c.years || []);
                  if (assets.length < 2) return 0;
                  const latest = assets[assets.length - 1];
                  const prev = assets[assets.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }),
                peer: calculatePeerAverage((c, m) => {
                  const assets = getAllValues(c.financialStatements?.balancesheet || [], 'total assets', c.years || []);
                  if (assets.length < 2) return 0;
                  const latest = assets[assets.length - 1];
                  const prev = assets[assets.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }) || 8.5,
                sector: 6.2,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Equity Growth',
                company: getCompanyValue((c, m) => {
                  const equity = getAllValues(c.financialStatements?.balancesheet || [], 'total equity', c.years || []);
                  if (equity.length < 2) return 0;
                  const latest = equity[equity.length - 1];
                  const prev = equity[equity.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }),
                peer: calculatePeerAverage((c, m) => {
                  const equity = getAllValues(c.financialStatements?.balancesheet || [], 'total equity', c.years || []);
                  if (equity.length < 2) return 0;
                  const latest = equity[equity.length - 1];
                  const prev = equity[equity.length - 2];
                  return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                }) || 9.8,
                sector: 7.1,
                format: (v) => formatBenchmarkValue(v, true, false)
              }
            ];
            
            const profitBenchmarks = [
              {
                name: 'ROE',
                company: companyROE,
                peer: peerROE || 15.2,
                sector: sectorROE || 12.1,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'ROIC',
                company: companyROIC,
                peer: peerROIC || 12.8,
                sector: sectorROIC || 10.2,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Net Margin',
                company: companyNetMargin,
                peer: peerNetMargin || 8.5,
                sector: sectorNetMargin || 6.0,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'EBIT Margin',
                company: companyEBITMargin,
                peer: peerEBITMargin || 12.3,
                sector: sectorEBITMargin || 9.5,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Gross Margin',
                company: companyGrossMargin,
                peer: peerGrossMargin || 35.2,
                sector: sectorGrossMargin || 28.1,
                format: (v) => formatBenchmarkValue(v, true, false)
              },
              {
                name: 'Operating Margin',
                company: companyEBITMargin, // Using EBIT margin as proxy
                peer: peerEBITMargin || 12.3,
                sector: sectorEBITMargin || 9.5,
                format: (v) => formatBenchmarkValue(v, true, false)
              }
            ];
            
            // Select benchmarks based on active tab
            let benchmarks = quoteBenchmarks;
            if (peerBenchmarkTab === 'Value') benchmarks = valueBenchmarks;
            else if (peerBenchmarkTab === 'Size') benchmarks = sizeBenchmarks;
            else if (peerBenchmarkTab === 'Growth') benchmarks = growthBenchmarks;
            else if (peerBenchmarkTab === 'Profit') benchmarks = profitBenchmarks;
            
              return (
                <div className="space-y-3">
                  {benchmarks.map((benchmark, idx) => {
                    const positions = getSliderPosition(benchmark.company, benchmark.peer, benchmark.sector);
                    
                    return (
                      <div key={idx} className="flex items-center gap-2 py-2 border-b border-gray-100 last:border-0">
                        <div className="w-28 text-xs font-semibold text-gray-700 flex-shrink-0">
                          {benchmark.name}
                  </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <div className="flex items-center gap-1 w-20">
                            <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0"></div>
                            <span className="text-xs text-gray-900 font-semibold truncate">
                              {benchmark.format(benchmark.company, true)}
                            </span>
                  </div>
                          <div className="flex items-center gap-1 w-20">
                            <div className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0"></div>
                            <span className="text-xs text-gray-900 font-semibold truncate">
                              {benchmark.format(benchmark.peer)}
                            </span>
                </div>
                          <div className="flex items-center gap-1 w-20">
                            <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0"></div>
                            <span className="text-xs text-gray-900 font-semibold truncate">
                              {benchmark.format(benchmark.sector)}
                            </span>
                  </div>
                  </div>
                        <div className="flex-1 relative h-1 bg-gray-200 rounded-full mx-2 min-w-[120px]">
                          <div 
                            className="absolute w-2 h-2 rounded-full bg-blue-600 transform -translate-x-1/2 -translate-y-0.5 z-10"
                            style={{ left: `${Math.max(0, Math.min(100, positions.company))}%` }}
                          ></div>
                          <div 
                            className="absolute w-2 h-2 rounded-full bg-orange-500 transform -translate-x-1/2 -translate-y-0.5 z-10"
                            style={{ left: `${Math.max(0, Math.min(100, positions.peer))}%` }}
                          ></div>
                          <div 
                            className="absolute w-2 h-2 rounded-full bg-red-500 transform -translate-x-1/2 -translate-y-0.5 z-10"
                            style={{ left: `${Math.max(0, Math.min(100, positions.sector))}%` }}
                          ></div>
                </div>
                    </div>
                    );
                  })}
                      </div>
              );
          })()}
                    </div>

            {/* Profitability Metrics - Left Column */}
            {hasRealData && realRatios && realRatios.latestRatios && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Percent className="h-5 w-5 text-gray-600" />
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Profitability</h3>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    {
                      name: 'Gross Margin',
                      value: realRatios.latestRatios.grossMargin,
                      unit: '%',
                      color: realRatios.latestRatios.grossMargin >= 30 ? 'text-green-600' : realRatios.latestRatios.grossMargin >= 20 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      name: 'EBIT Margin',
                      value: realRatios.latestRatios.ebitMargin,
                      unit: '%',
                      color: realRatios.latestRatios.ebitMargin >= 15 ? 'text-green-600' : realRatios.latestRatios.ebitMargin >= 10 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      name: 'Net Margin',
                      value: realRatios.latestRatios.netProfitMargin,
                      unit: '%',
                      color: realRatios.latestRatios.netProfitMargin >= 10 ? 'text-green-600' : realRatios.latestRatios.netProfitMargin >= 5 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      name: 'ROA',
                      value: realRatios.latestRatios.roa || 0,
                      unit: '%',
                      color: realRatios.latestRatios.roa >= 10 ? 'text-green-600' : realRatios.latestRatios.roa >= 5 ? 'text-yellow-600' : 'text-red-600'
                    }
                  ].map((ratio, idx) => (
                    <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-xs font-semibold text-gray-700 mb-2">{ratio.name}</p>
                      <p className={`text-lg font-bold ${ratio.color}`}>
                        {ratio.value !== undefined && ratio.value !== null && !isNaN(ratio.value)
                          ? `${ratio.value.toFixed(2)}${ratio.unit}`
                          : '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Liquidity & Leverage Metrics - Left Column */}
            {hasRealData && realRatios && realRatios.latestRatios && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-gray-600" />
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Liquidity & Leverage</h3>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    {
                      name: 'Current Ratio',
                      value: realRatios.latestRatios.currentRatio,
                      unit: 'x',
                      color: realRatios.latestRatios.currentRatio >= 2 ? 'text-green-600' : realRatios.latestRatios.currentRatio >= 1.5 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      name: 'Quick Ratio',
                      value: realRatios.latestRatios.quickRatio,
                      unit: 'x',
                      color: realRatios.latestRatios.quickRatio >= 1.5 ? 'text-green-600' : realRatios.latestRatios.quickRatio >= 1.0 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      name: 'Debt/Equity',
                      value: realRatios.latestRatios.debtToEquity,
                      unit: 'x',
                      color: realRatios.latestRatios.debtToEquity <= 0.5 ? 'text-green-600' : realRatios.latestRatios.debtToEquity <= 1.0 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      name: 'Debt/Assets',
                      value: realRatios.latestRatios.debtToAssets,
                      unit: 'x',
                      color: realRatios.latestRatios.debtToAssets <= 0.3 ? 'text-green-600' : realRatios.latestRatios.debtToAssets <= 0.5 ? 'text-yellow-600' : 'text-red-600'
                    }
                  ].map((ratio, idx) => (
                    <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-xs font-semibold text-gray-700 mb-2">{ratio.name}</p>
                      <p className={`text-lg font-bold ${ratio.color}`}>
                        {ratio.value !== undefined && ratio.value !== null && !isNaN(ratio.value)
                          ? `${ratio.value.toFixed(2)}${ratio.unit}`
                          : '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Efficiency Metrics - Left Column */}
            {hasRealData && realRatios && realRatios.latestRatios && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-gray-600" />
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Efficiency</h3>
                  </div>
                </div>
                <div className="space-y-4">
                  {[
                    {
                      label: 'Asset Turnover',
                      value: realRatios.latestRatios.assetTurnover,
                      unit: 'x',
                      color: realRatios.latestRatios.assetTurnover >= 1.0 ? 'text-green-600' : realRatios.latestRatios.assetTurnover >= 0.5 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      label: 'Inventory Turnover',
                      value: realRatios.latestRatios.inventoryTurnover || 0,
                      unit: 'x',
                      color: realRatios.latestRatios.inventoryTurnover >= 5 ? 'text-green-600' : realRatios.latestRatios.inventoryTurnover >= 3 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      label: 'Receivables Turnover',
                      value: realRatios.latestRatios.receivablesTurnover || 0,
                      unit: 'x',
                      color: realRatios.latestRatios.receivablesTurnover >= 10 ? 'text-green-600' : realRatios.latestRatios.receivablesTurnover >= 6 ? 'text-yellow-600' : 'text-red-600'
                    }
                  ].map((metric, idx) => (
                    <div key={idx} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <p className="text-sm text-gray-700 font-medium">{metric.label}</p>
                      <p className={`text-base font-bold ${metric.color}`}>
                        {metric.value !== undefined && metric.value !== null && !isNaN(metric.value)
                          ? `${metric.value.toFixed(2)}${metric.unit}`
                          : '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Stats - Left Column */}
            {hasRealData && realMetrics && realRatios && realRatios.latestRatios && (
              <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-gray-600" />
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Quick Stats</h3>
                  </div>
                </div>
                <div className="space-y-4">
                  {[
                    {
                      label: 'Gross Margin',
                      value: realRatios.latestRatios.grossMargin,
                      unit: '%',
                      color: realRatios.latestRatios.grossMargin >= 30 ? 'text-green-600' : realRatios.latestRatios.grossMargin >= 20 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      label: 'EBIT Margin',
                      value: realRatios.latestRatios.ebitMargin,
                      unit: '%',
                      color: realRatios.latestRatios.ebitMargin >= 15 ? 'text-green-600' : realRatios.latestRatios.ebitMargin >= 10 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      label: 'Current Ratio',
                      value: realRatios.latestRatios.currentRatio,
                      unit: 'x',
                      color: realRatios.latestRatios.currentRatio >= 2 ? 'text-green-600' : realRatios.latestRatios.currentRatio >= 1.5 ? 'text-yellow-600' : 'text-red-600'
                    },
                    {
                      label: 'Debt/Equity',
                      value: realRatios.latestRatios.debtToEquity,
                      unit: 'x',
                      color: realRatios.latestRatios.debtToEquity <= 0.5 ? 'text-green-600' : realRatios.latestRatios.debtToEquity <= 1.0 ? 'text-yellow-600' : 'text-red-600'
                    }
                  ].map((metric, idx) => (
                    <div key={idx} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <p className="text-sm text-gray-700 font-medium">{metric.label}</p>
                      <p className={`text-base font-bold ${metric.color}`}>
                        {metric.value !== undefined && metric.value !== null && !isNaN(metric.value)
                          ? `${metric.value.toFixed(2)}${metric.unit}`
                          : '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ratings Section - Right Side */}
          <div className="flex flex-col gap-3">
            {/* Rating Changes, Ratings & Valuations, Summary, and Latest Updates Sections */}
            {(() => {
            // Calculate ratings for all companies
            const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
            const companiesWithRatings = storedCompanies
              .filter(c => c.financialStatements)
              .map(company => {
                try {
                  const metrics = calculateDashboardMetrics(company);
                  if (!metrics) return null;

                  const fairValue = metrics.valuation?.fairValuePerShare || 0;
                  const currentPrice = parseFloat(company.marketData?.sharePrice) || 
                                     parseFloat(metrics.marketData?.sharePrice) || 0;
                  const deltaPct = currentPrice > 0 ? ((fairValue - currentPrice) / currentPrice) * 100 : null;

                  let rating = 'Hold';
                  let ratingColor = 'bg-yellow-400 text-gray-900';
                  if (deltaPct !== null) {
                    if (deltaPct >= 20) {
                      rating = 'Strong Buy';
                      ratingColor = 'bg-green-700 text-white';
                    } else if (deltaPct >= 5) {
                      rating = 'Buy';
                      ratingColor = 'bg-green-500 text-white';
                    } else if (deltaPct <= -20) {
                      rating = 'Strong Sell';
                      ratingColor = 'bg-red-700 text-white';
                    } else if (deltaPct <= -5) {
                      rating = 'Sell';
                      ratingColor = 'bg-red-500 text-white';
                    }
                  }

                  // Calculate P/E Ratio properly
                  const netProfit = metrics.netProfit?.[metrics.netProfit.length - 1] || 0;
                  const marketCap = parseFloat(company.marketData?.marketCap) || 
                                  metrics.valuation?.equityValue || 0;
                  
                  // Get shares outstanding for proper P/E calculation
                  const sharesOutstanding = getAllValues(
                    company.financialStatements?.shareunitdata || [],
                    'issued shares',
                    company.years || []
                  );
                  const latestShares = sharesOutstanding[sharesOutstanding.length - 1] || 0;
                  const eps = latestShares > 0 ? netProfit / latestShares : 0;
                  const peRatio = eps > 0 && currentPrice > 0 ? currentPrice / eps : 
                                 (netProfit > 0 && marketCap > 0 ? marketCap / netProfit : 0);
                  
                  // Calculate NAV (Net Asset Value) from balance sheet
                  const totalEquity = getAllValues(
                    company.financialStatements?.balancesheet || [],
                    'total equity',
                    company.years || []
                  );
                  const latestEquity = totalEquity[totalEquity.length - 1] || 0;
                  const nav = latestShares > 0 ? latestEquity / latestShares : 0;
                  const priceNav = currentPrice > 0 && nav > 0 ? currentPrice / nav : 0;
                  
                  // Calculate 1 Day Change (simulate or use stored data)
                  const previousPrice = company.marketData?.previousPrice || 
                                      company.marketData?.sharePrice * 0.98; // Simulate 2% change if no data
                  const oneDayChange = currentPrice > 0 && previousPrice > 0 
                    ? ((currentPrice - previousPrice) / previousPrice) * 100 
                    : 0;

                  // Get previous rating from stored data or default
                  const previousRating = company.previousRating || 'Hold';
                  const lastUpdated = company.lastUpdated || company.submittedAt || new Date().toISOString();
                  const daysAgo = Math.floor((Date.now() - new Date(lastUpdated).getTime()) / (1000 * 60 * 60 * 24));

                  // Store current rating as previous for next time
                  if (company.previousRating !== rating) {
                    company.previousRating = rating;
                    const allCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
                    const companyIndex = allCompanies.findIndex(c => c.id === company.id);
                    if (companyIndex !== -1) {
                      allCompanies[companyIndex].previousRating = rating;
                      allCompanies[companyIndex].ratingLastUpdated = new Date().toISOString();
                      localStorage.setItem('companies', JSON.stringify(allCompanies));
                    }
                  }

                  return {
                    id: company.id,
                    name: company.companyInfo?.name || company.name || 'Company',
                    ticker: company.companyInfo?.ticker || '',
                    currentPrice,
                    targetPrice: fairValue,
                    rating,
                    ratingColor,
                    previousRating,
                    peRatio,
                    marketCap,
                    priceNav,
                    deltaPct,
                    lastUpdated,
                    daysAgo,
                    oneDayChange,
                    eps,
                    nav
                  };
                } catch (error) {
                  console.error('⚠️ Error calculating rating for company:', company.companyInfo?.name, error);
                  return null;
                }
              })
              .filter(Boolean)
              .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));

            const ratingChanges = companiesWithRatings.filter(c => c.previousRating !== c.rating);
            const latestUpdates = companiesWithRatings.slice(0, 8);

            return (
              <>
                {/* Rating Changes */}
                {ratingChanges.length > 0 && (
                  <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
                    <h3 className="text-base font-bold text-gray-900 mb-3">RATING CHANGES</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b-2 border-gray-200">
                            <th className="text-left py-2 px-3 text-xs font-bold text-gray-700"></th>
                            <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">OLD RATING</th>
                            <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">NEW RATING</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ratingChanges.slice(0, 10).map((company, idx) => (
                            <tr key={company.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-3">
                                <span className="text-xs font-medium text-gray-700">{company.name}</span>
                              </td>
                              <td className="py-3 px-3">
                                <span className={`px-3 py-1 rounded text-xs font-semibold ${
                                  company.previousRating === 'Strong Buy' || company.previousRating === 'Buy' 
                                    ? 'bg-green-500 text-white' 
                                    : company.previousRating === 'Strong Sell' || company.previousRating === 'Sell'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-yellow-400 text-gray-900'
                                }`}>
                                  {company.previousRating.toUpperCase()}
                  </span>
                              </td>
                              <td className="py-3 px-3">
                                <span className={`px-3 py-1 rounded text-xs font-semibold ${company.ratingColor}`}>
                                  {company.rating.toUpperCase()}
                  </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                </div>
              </div>
            )}

                {/* Ratings & Valuations */}
                <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
                  <h3 className="text-base font-bold text-gray-900 mb-3">RATINGS & VALUATIONS</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-200">
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700"></th>
                          {companiesWithRatings.slice(0, 4).map(company => (
                            <th key={company.id} className="text-center py-2 px-3 text-xs font-bold text-gray-700">
                              {company.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 px-3 text-xs font-semibold text-gray-700">P/E Ratio</td>
                          {companiesWithRatings.slice(0, 4).map(company => (
                            <td key={company.id} className="py-3 px-3 text-center text-xs text-gray-900">
                              {company.peRatio > 0 ? company.peRatio.toFixed(2) : '—'}
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 px-3 text-xs font-semibold text-gray-700">Rating</td>
                          {companiesWithRatings.slice(0, 4).map(company => (
                            <td key={company.id} className="py-3 px-3 text-center">
                              <span className={`px-3 py-1 rounded text-xs font-semibold ${company.ratingColor}`}>
                                {company.rating === 'Strong Buy' ? 'B' : 
                                 company.rating === 'Buy' ? 'B' : 
                                 company.rating === 'Strong Sell' ? 'S' : 
                                 company.rating === 'Sell' ? 'S' : 
                                 'H'}
                              </span>
                            </td>
                          ))}
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-3 px-3 text-xs font-semibold text-gray-700">Market Cap</td>
                          {companiesWithRatings.slice(0, 4).map(company => (
                            <td key={company.id} className="py-3 px-3 text-center text-xs text-gray-900">
                              {company.marketCap > 0 ? formatNumber(company.marketCap) : '—'}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-3 px-3 text-xs font-semibold text-gray-700">Price/NAV</td>
                          {companiesWithRatings.slice(0, 4).map(company => (
                            <td key={company.id} className="py-3 px-3 text-center text-xs text-gray-900">
                              {company.priceNav > 0 ? company.priceNav.toFixed(2) : '—'}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
        </div>
      </div>

                {/* Summary Table */}
                <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
                  <h3 className="text-base font-bold text-gray-900 mb-3">SUMMARY</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-200">
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">PRICE</th>
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">TARGET PRICE</th>
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">RATING</th>
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">1DAY CHANGE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {companiesWithRatings.slice(0, 8).map(company => (
                          <tr key={company.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-3 text-xs text-gray-900">
                              {company.currentPrice > 0 ? `$${company.currentPrice.toFixed(2)}` : '—'}
                            </td>
                            <td className="py-3 px-3 text-xs text-gray-900">
                              {company.targetPrice > 0 ? `$${company.targetPrice.toFixed(2)}` : '—'}
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-3 py-1 rounded text-xs font-semibold ${company.ratingColor}`}>
                                {company.rating.toUpperCase()}
                              </span>
                            </td>
                            <td className={`py-3 px-3 text-xs font-semibold ${
                              company.oneDayChange > 0 ? 'text-green-600' : 
                              company.oneDayChange < 0 ? 'text-red-600' : 'text-gray-600'
                            }`}>
                              {company.oneDayChange !== 0 ? `${company.oneDayChange > 0 ? '+' : ''}${company.oneDayChange.toFixed(2)}%` : '0.00%'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
          </div>
        </div>

                {/* Latest Updates */}
                <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
                  <h3 className="text-base font-bold text-gray-900 mb-3">LATEST UPDATES</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-200">
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">Company Name</th>
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">Last Rating</th>
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">New Rating</th>
                          <th className="text-left py-2 px-3 text-xs font-bold text-gray-700">Updated On</th>
                        </tr>
                      </thead>
                      <tbody>
                        {latestUpdates.map(company => (
                          <tr key={company.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-3">
                              <span className="text-xs font-medium text-blue-600 hover:underline cursor-pointer">
                                {company.name}
                  </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-3 py-1 rounded text-xs font-semibold ${
                                company.previousRating === 'Strong Buy' || company.previousRating === 'Buy' 
                                  ? 'bg-green-500 text-white' 
                                  : company.previousRating === 'Strong Sell' || company.previousRating === 'Sell'
                                  ? 'bg-red-500 text-white'
                                  : 'bg-gray-400 text-white'
                              }`}>
                                {company.previousRating.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-3 py-1 rounded text-xs font-semibold ${company.ratingColor}`}>
                                {company.rating.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-xs text-gray-600">
                              {(() => {
                                if (company.daysAgo === 0) return 'Today';
                                if (company.daysAgo === 1) return '1 day ago';
                                if (company.daysAgo < 7) return `${company.daysAgo} days ago`;
                                const weeks = Math.floor(company.daysAgo / 7);
                                if (weeks === 1) return '1 week ago';
                                if (weeks <= 100) return `${weeks} weeks ago`;
                                return `${weeks} weeks ago`;
                              })()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
          </div>
        </div>
              </>
            );
          })()}

            {/* Key Metrics - Right Column */}
            {hasRealData && realMetrics && (
              <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <LineChart className="h-4 w-4 text-gray-600" />
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Key Metrics</h3>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    {
                      label: 'Revenue (Latest)',
                      value: realMetrics.revenue?.[realMetrics.revenue.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      change: (() => {
                        if (!realMetrics.revenue || realMetrics.revenue.length < 2) return null;
                        const latest = realMetrics.revenue[realMetrics.revenue.length - 1];
                        const prev = realMetrics.revenue[realMetrics.revenue.length - 2];
                        return prev > 0 ? ((latest - prev) / prev) * 100 : null;
                      })()
                    },
                    {
                      label: 'Net Profit (Latest)',
                      value: realMetrics.netProfit?.[realMetrics.netProfit.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      change: (() => {
                        if (!realMetrics.netProfit || realMetrics.netProfit.length < 2) return null;
                        const latest = realMetrics.netProfit[realMetrics.netProfit.length - 1];
                        const prev = realMetrics.netProfit[realMetrics.netProfit.length - 2];
                        return prev !== 0 ? ((latest - prev) / Math.abs(prev)) * 100 : null;
                      })()
                    },
                    {
                      label: 'Total Assets',
                      value: realMetrics.totalAssets?.[realMetrics.totalAssets.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      change: (() => {
                        if (!realMetrics.totalAssets || realMetrics.totalAssets.length < 2) return null;
                        const latest = realMetrics.totalAssets[realMetrics.totalAssets.length - 1];
                        const prev = realMetrics.totalAssets[realMetrics.totalAssets.length - 2];
                        return prev > 0 ? ((latest - prev) / prev) * 100 : null;
                      })()
                    },
                    {
                      label: 'Total Equity',
                      value: realMetrics.totalEquity?.[realMetrics.totalEquity.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      change: (() => {
                        if (!realMetrics.totalEquity || realMetrics.totalEquity.length < 2) return null;
                        const latest = realMetrics.totalEquity[realMetrics.totalEquity.length - 1];
                        const prev = realMetrics.totalEquity[realMetrics.totalEquity.length - 2];
                        return prev > 0 ? ((latest - prev) / prev) * 100 : null;
                      })()
                    }
                  ].map((metric, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <div className="flex-1">
                        <p className="text-xs text-gray-600 mb-1">{metric.label}</p>
                        <p className="text-sm font-bold text-gray-900">{metric.format(metric.value)}</p>
                      </div>
                      {metric.change !== null && (
                        <div className={`text-xs font-semibold flex items-center gap-1 ${metric.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {metric.change >= 0 ? (<TrendingUp className="h-3 w-3" />) : (<TrendingDown className="h-3 w-3" />)}
                          {metric.change >= 0 ? '+' : ''}{metric.change.toFixed(1)}%
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Summary - Right Column */}
            {hasRealData && realMetrics && realRatios && (
              <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-gray-600" />
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Financial Summary</h3>
                  </div>
                </div>
                <div className="space-y-4">
                  {[
                    {
                      label: 'EBIT',
                      value: realMetrics.ebit?.[realMetrics.ebit.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      icon: DollarSign,
                      color: 'text-blue-600'
                    },
                    {
                      label: 'EBITDA',
                      value: realMetrics.ebitda?.[realMetrics.ebitda.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      icon: TrendingUp,
                      color: 'text-green-600'
                    },
                    {
                      label: 'Free Cash Flow',
                      value: realMetrics.freeCashFlow?.[realMetrics.freeCashFlow.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      icon: DollarSign,
                      color: realMetrics.freeCashFlow?.[realMetrics.freeCashFlow.length - 1] >= 0 ? 'text-green-600' : 'text-red-600'
                    },
                    {
                      label: 'Total Debt',
                      value: realMetrics.totalDebt?.[realMetrics.totalDebt.length - 1] || 0,
                      format: (v) => formatNumber(v),
                      icon: BarChart3,
                      color: 'text-orange-600'
                    }
                  ].map((metric, idx) => {
                    const Icon = metric.icon;
                    return (
                      <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <div className="flex items-center gap-2 flex-1">
                          <Icon className={`h-4 w-4 ${metric.color}`} />
                          <p className="text-xs text-gray-700 font-medium">{metric.label}</p>
                        </div>
                        <p className={`text-sm font-bold ${metric.color}`}>
                          {metric.format(metric.value)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ratio Analysis Section - In Right Column Below Ratings */}
            <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-gray-600" />
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Ratio Analysis</h3>
                </div>
                <button
                  onClick={() => navigate('/dashboard/ratio-analysis')}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  View Details <ChevronRight className="h-3 w-3" />
                </button>
              </div>

              {(() => {
                if (!hasRealData || !realRatios || !realRatios.latestRatios) {
                  return (
                    <div className="text-center py-8 text-gray-500 text-sm">
                      No ratio data available. Upload financial statements to calculate ratios.
                    </div>
                  );
                }

                const latestRatios = realRatios.latestRatios || {};

                // Show only the most essential ratio - ROE
                const roeValue = latestRatios.roe;
                const roeColor = roeValue >= 15 ? 'text-green-600' : roeValue >= 8 ? 'text-yellow-600' : 'text-red-600';

                return (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1.5">
                      <TrendingUp className={`h-3.5 w-3.5 ${roeColor}`} />
                      <span className="text-xs font-semibold text-gray-700">ROE</span>
                    </div>
                    <p className={`text-base font-bold ${roeColor}`}>
                      {roeValue !== undefined && roeValue !== null && !isNaN(roeValue)
                        ? `${roeValue.toFixed(2)}%`
                        : '—'}
                    </p>
                  </div>
                );
              })()}
            </div>

          </div>
        </div>

        {/* Revenue & Profit Trends Section - Full Width Below */}
        {hasRealData && realMetrics && (
          <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <LineChart className="h-4 w-4 text-gray-600" />
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Revenue & Profit Trends</h3>
              </div>
              <button
                onClick={() => navigate('/dashboard/financial-performance')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                View Details <ChevronRight className="h-3 w-3" />
              </button>
            </div>
            <div className="h-64">
              <Line
                data={revenueChartData}
                options={chartOptions}
              />
            </div>
          </div>
        )}

        {/* Key Financial Metrics Summary */}
        {hasRealData && realMetrics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {[
              {
                name: 'Total Revenue',
                value: realMetrics.revenue?.[realMetrics.revenue.length - 1] || 0,
                format: (v) => formatNumber(v),
                icon: DollarSign,
                color: 'text-blue-600',
                bgColor: 'bg-blue-50'
              },
              {
                name: 'Net Profit',
                value: realMetrics.netProfit?.[realMetrics.netProfit.length - 1] || 0,
                format: (v) => formatNumber(v),
                icon: TrendingUp,
                color: realMetrics.netProfit?.[realMetrics.netProfit.length - 1] >= 0 ? 'text-green-600' : 'text-red-600',
                bgColor: realMetrics.netProfit?.[realMetrics.netProfit.length - 1] >= 0 ? 'bg-green-50' : 'bg-red-50'
              },
              {
                name: 'Total Assets',
                value: realMetrics.totalAssets?.[realMetrics.totalAssets.length - 1] || 0,
                format: (v) => formatNumber(v),
                icon: Building2,
                color: 'text-purple-600',
                bgColor: 'bg-purple-50'
              },
              {
                name: 'Total Equity',
                value: realMetrics.totalEquity?.[realMetrics.totalEquity.length - 1] || 0,
                format: (v) => formatNumber(v),
                icon: Target,
                color: 'text-indigo-600',
                bgColor: 'bg-indigo-50'
              }
            ].map((metric, idx) => {
              const Icon = metric.icon;
              return (
                <div key={idx} className={`${metric.bgColor} border border-gray-200 rounded-lg p-4 hover:shadow-md transition`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`h-4 w-4 ${metric.color}`} />
                    <span className="text-xs font-semibold text-gray-700">{metric.name}</span>
                  </div>
                  <p className={`text-xl font-bold ${metric.color}`}>
                    {metric.format(metric.value)}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Performance Indicators */}
        {hasRealData && realMetrics && realRatios && (
          <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-gray-600" />
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Performance Indicators</h3>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[
                {
                  name: 'Revenue Growth',
                  value: (() => {
                    if (!realMetrics.revenue || realMetrics.revenue.length < 2) return 0;
                    const latest = realMetrics.revenue[realMetrics.revenue.length - 1];
                    const prev = realMetrics.revenue[realMetrics.revenue.length - 2];
                    return prev > 0 ? ((latest - prev) / prev) * 100 : 0;
                  })(),
                  unit: '%',
                  icon: TrendingUp,
                  color: (v) => v >= 10 ? 'text-green-600' : v >= 0 ? 'text-yellow-600' : 'text-red-600'
                },
                {
                  name: 'Profit Margin',
                  value: realRatios.latestRatios?.netProfitMargin || 0,
                  unit: '%',
                  icon: Percent,
                  color: (v) => v >= 10 ? 'text-green-600' : v >= 5 ? 'text-yellow-600' : 'text-red-600'
                },
                {
                  name: 'Asset Efficiency',
                  value: realRatios.latestRatios?.assetTurnover || 0,
                  unit: 'x',
                  icon: BarChart3,
                  color: (v) => v >= 1.0 ? 'text-green-600' : v >= 0.5 ? 'text-yellow-600' : 'text-red-600'
                },
                {
                  name: 'Liquidity',
                  value: realRatios.latestRatios?.currentRatio || 0,
                  unit: 'x',
                  icon: Shield,
                  color: (v) => v >= 2 ? 'text-green-600' : v >= 1.5 ? 'text-yellow-600' : 'text-red-600'
                },
                {
                  name: 'Leverage',
                  value: realRatios.latestRatios?.debtToEquity || 0,
                  unit: 'x',
                  icon: BarChart3,
                  color: (v) => v <= 0.5 ? 'text-green-600' : v <= 1.0 ? 'text-yellow-600' : 'text-red-600'
                },
                {
                  name: 'Cash Position',
                  value: realRatios.latestRatios?.cashRatio || 0,
                  unit: 'x',
                  icon: DollarSign,
                  color: (v) => v >= 0.5 ? 'text-green-600' : v >= 0.3 ? 'text-yellow-600' : 'text-red-600'
                }
              ].map((indicator, idx) => {
                const Icon = indicator.icon;
                const colorClass = indicator.color(indicator.value);
                return (
                  <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-center">
                    <Icon className={`h-5 w-5 ${colorClass} mx-auto mb-2`} />
                    <p className="text-xs font-semibold text-gray-700 mb-1">{indicator.name}</p>
                    <p className={`text-lg font-bold ${colorClass}`}>
                      {indicator.value !== undefined && indicator.value !== null && !isNaN(indicator.value)
                        ? `${indicator.value.toFixed(2)}${indicator.unit}`
                        : '—'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Comprehensive Ratio Analysis Section - Full Width Below */}
        <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm mb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-gray-600" />
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Ratio Analysis</h3>
            </div>
            <button
              onClick={() => navigate('/dashboard/ratio-analysis')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View Details <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          {(() => {
            if (!hasRealData || !realRatios || !realRatios.latestRatios) {
              return (
                <div className="text-center py-8 text-gray-500 text-sm">
                  No ratio data available. Upload financial statements to calculate ratios.
                </div>
              );
            }

            const latestRatios = realRatios.latestRatios || {};
            const ratiosData = realRatios.ratios || [];
            const years = realRatios.years || [];

            // Key ratios to display
            const keyRatios = [
              {
                name: 'ROE',
                value: latestRatios.roe,
                unit: '%',
                color: latestRatios.roe >= 15 ? 'text-green-600' : latestRatios.roe >= 8 ? 'text-yellow-600' : 'text-red-600',
                icon: TrendingUp
              },
              {
                name: 'ROIC',
                value: latestRatios.roic,
                unit: '%',
                color: latestRatios.roic >= 12 ? 'text-green-600' : latestRatios.roic >= 8 ? 'text-yellow-600' : 'text-red-600',
                icon: Target
              },
              {
                name: 'Current Ratio',
                value: latestRatios.currentRatio,
                unit: 'x',
                color: latestRatios.currentRatio >= 2 ? 'text-green-600' : latestRatios.currentRatio >= 1.5 ? 'text-yellow-600' : 'text-red-600',
                icon: Shield
              },
              {
                name: 'Debt/Equity',
                value: latestRatios.debtToEquity,
                unit: 'x',
                color: latestRatios.debtToEquity <= 0.5 ? 'text-green-600' : latestRatios.debtToEquity <= 1.0 ? 'text-yellow-600' : 'text-red-600',
                icon: BarChart3
              },
              {
                name: 'Net Margin',
                value: latestRatios.netProfitMargin,
                unit: '%',
                color: latestRatios.netProfitMargin >= 10 ? 'text-green-600' : latestRatios.netProfitMargin >= 5 ? 'text-yellow-600' : 'text-red-600',
                icon: Percent
              },
              {
                name: 'EBIT Margin',
                value: latestRatios.ebitMargin,
                unit: '%',
                color: latestRatios.ebitMargin >= 15 ? 'text-green-600' : latestRatios.ebitMargin >= 10 ? 'text-yellow-600' : 'text-red-600',
                icon: BarChart3
              }
            ];

            // ROE Trend Chart Data
            const roeChartData = {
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
            };

            // Net Profit Margin Trend Chart Data
            const netMarginChartData = {
              labels: years.map(y => `FY${y}`),
              datasets: [{
                label: 'Net Profit Margin %',
                data: ratiosData.map(r => r.netProfitMargin || 0),
                borderColor: 'rgb(16, 185, 129)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 2
              }]
            };

            // Additional chart data
            const roicChartData = {
              labels: years.map(y => `FY${y}`),
              datasets: [{
                label: 'ROIC %',
                data: ratiosData.map(r => r.roic || 0),
                borderColor: 'rgb(139, 92, 246)',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 2
              }]
            };

            const ebitMarginChartData = {
              labels: years.map(y => `FY${y}`),
              datasets: [{
                label: 'EBIT Margin %',
                data: ratiosData.map(r => r.ebitMargin || 0),
                borderColor: 'rgb(245, 158, 11)',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 2
              }]
            };

            const chartOptions = {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                  padding: 10,
                  callbacks: {
                    label: (context) => `${context.parsed.y.toFixed(2)}%`
                  }
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: (value) => `${value}%`,
                    font: { size: 10 }
                  },
                  grid: { color: 'rgba(0, 0, 0, 0.05)' }
                },
                x: {
                  ticks: { font: { size: 10 } },
                  grid: { display: false }
                }
              }
            };

            return (
              <div className="space-y-6">
                {/* Key Ratios Grid - Expanded */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {keyRatios.map((ratio, idx) => {
                    const Icon = ratio.icon;
                    return (
                      <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex items-center gap-2 mb-2">
                          <Icon className={`h-4 w-4 ${ratio.color}`} />
                          <span className="text-xs font-semibold text-gray-700">{ratio.name}</span>
                        </div>
                        <p className={`text-xl font-bold ${ratio.color}`}>
                          {ratio.value !== undefined && ratio.value !== null && !isNaN(ratio.value)
                            ? `${ratio.value.toFixed(2)}${ratio.unit}`
                            : '—'}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Additional Key Metrics Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {[
                    {
                      name: 'Gross Margin',
                      value: latestRatios.grossMargin,
                      unit: '%',
                      color: latestRatios.grossMargin >= 30 ? 'text-green-600' : latestRatios.grossMargin >= 20 ? 'text-yellow-600' : 'text-red-600',
                      icon: BarChart3
                    },
                    {
                      name: 'Quick Ratio',
                      value: latestRatios.quickRatio,
                      unit: 'x',
                      color: latestRatios.quickRatio >= 1.5 ? 'text-green-600' : latestRatios.quickRatio >= 1.0 ? 'text-yellow-600' : 'text-red-600',
                      icon: Shield
                    },
                    {
                      name: 'Asset Turnover',
                      value: latestRatios.assetTurnover,
                      unit: 'x',
                      color: latestRatios.assetTurnover >= 1.0 ? 'text-green-600' : latestRatios.assetTurnover >= 0.5 ? 'text-yellow-600' : 'text-red-600',
                      icon: TrendingUp
                    },
                    {
                      name: 'Debt/Assets',
                      value: latestRatios.debtToAssets,
                      unit: 'x',
                      color: latestRatios.debtToAssets <= 0.3 ? 'text-green-600' : latestRatios.debtToAssets <= 0.5 ? 'text-yellow-600' : 'text-red-600',
                      icon: BarChart3
                    },
                    {
                      name: 'Interest Coverage',
                      value: latestRatios.interestCoverage,
                      unit: 'x',
                      color: latestRatios.interestCoverage >= 5 ? 'text-green-600' : latestRatios.interestCoverage >= 2 ? 'text-yellow-600' : 'text-red-600',
                      icon: Shield
                    },
                    {
                      name: 'Cash Ratio',
                      value: latestRatios.cashRatio,
                      unit: 'x',
                      color: latestRatios.cashRatio >= 0.5 ? 'text-green-600' : latestRatios.cashRatio >= 0.3 ? 'text-yellow-600' : 'text-red-600',
                      icon: DollarSign
                    }
                  ].map((ratio, idx) => {
                    const Icon = ratio.icon;
                    return (
                      <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-3 hover:shadow-md transition">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Icon className={`h-3.5 w-3.5 ${ratio.color}`} />
                          <span className="text-[10px] font-semibold text-gray-700">{ratio.name}</span>
                        </div>
                        <p className={`text-lg font-bold ${ratio.color}`}>
                          {ratio.value !== undefined && ratio.value !== null && !isNaN(ratio.value)
                            ? `${ratio.value.toFixed(2)}${ratio.unit}`
                            : '—'}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Ratio Trend Charts - 3 Column Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* ROE Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-bold text-gray-900 mb-3">ROE Trend</h4>
                    <div className="h-48">
                      <Line data={roeChartData} options={chartOptions} />
                    </div>
                  </div>

                  {/* ROIC Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-bold text-gray-900 mb-3">ROIC Trend</h4>
                    <div className="h-48">
                      <Line data={roicChartData} options={chartOptions} />
                    </div>
                  </div>

                  {/* Net Profit Margin Trend */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-bold text-gray-900 mb-3">Net Margin Trend</h4>
                    <div className="h-48">
                      <Line data={netMarginChartData} options={chartOptions} />
                    </div>
                  </div>
                </div>

                {/* EBIT Margin Chart - Full Width */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">EBIT Margin Trend</h4>
                  <div className="h-56">
                    <Line data={ebitMarginChartData} options={chartOptions} />
                  </div>
                </div>

                {/* Comprehensive Ratios Table - Two Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Profitability & Efficiency Ratios */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b-2 border-gray-200 bg-gray-50">
                          <th className="text-left py-2 px-3 font-bold text-gray-700">Profitability & Efficiency</th>
                          <th className="text-right py-2 px-3 font-bold text-gray-700">Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: 'Gross Margin', value: latestRatios.grossMargin, unit: '%' },
                          { name: 'EBIT Margin', value: latestRatios.ebitMargin, unit: '%' },
                          { name: 'Net Profit Margin', value: latestRatios.netProfitMargin, unit: '%' },
                          { name: 'Asset Turnover', value: latestRatios.assetTurnover, unit: 'x' },
                          { name: 'Inventory Turnover', value: latestRatios.inventoryTurnover, unit: 'x' },
                          { name: 'Receivables Turnover', value: latestRatios.receivablesTurnover, unit: 'x' }
                        ].map((ratio, idx) => (
                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-2 px-3 text-gray-700 font-medium">{ratio.name}</td>
                            <td className="py-2 px-3 text-right text-gray-900 font-semibold">
                              {ratio.value !== undefined && ratio.value !== null && !isNaN(ratio.value)
                                ? `${ratio.value.toFixed(2)}${ratio.unit}`
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Liquidity & Leverage Ratios */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b-2 border-gray-200 bg-gray-50">
                          <th className="text-left py-2 px-3 font-bold text-gray-700">Liquidity & Leverage</th>
                          <th className="text-right py-2 px-3 font-bold text-gray-700">Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { name: 'Current Ratio', value: latestRatios.currentRatio, unit: 'x' },
                          { name: 'Quick Ratio', value: latestRatios.quickRatio, unit: 'x' },
                          { name: 'Cash Ratio', value: latestRatios.cashRatio, unit: 'x' },
                          { name: 'Debt to Equity', value: latestRatios.debtToEquity, unit: 'x' },
                          { name: 'Debt to Assets', value: latestRatios.debtToAssets, unit: 'x' },
                          { name: 'Interest Coverage', value: latestRatios.interestCoverage, unit: 'x' }
                        ].map((ratio, idx) => (
                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-2 px-3 text-gray-700 font-medium">{ratio.name}</td>
                            <td className="py-2 px-3 text-right text-gray-900 font-semibold">
                              {ratio.value !== undefined && ratio.value !== null && !isNaN(ratio.value)
                                ? `${ratio.value.toFixed(2)}${ratio.unit}`
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
