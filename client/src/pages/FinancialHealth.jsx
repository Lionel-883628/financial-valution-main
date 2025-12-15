import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, TrendingUp, TrendingDown, DollarSign, Percent, Activity, Lock, CheckCircle2, XCircle, AlertTriangle, BarChart3, ChevronDown, Info } from 'lucide-react';
import { calculateDashboardMetrics, calculateRealRatios, formatLargeNumber, calculateRealDCF } from '../utils/realDataCalculations';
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

const FinancialHealth = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [companyData, setCompanyData] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);
  const [realRatios, setRealRatios] = useState(null);
  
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
  
  // Calculate overall health score
  const overallScore = useMemo(() => {
    if (!realMetrics?.latestRatios) return 0;
    
    const roe = realMetrics.latestRatios.roe || 0;
    const roic = realMetrics.latestRatios.roic || 0;
    const ebitMargin = realMetrics.latestRatios.ebitMargin || 0;
    const score = Math.min(100, Math.max(0, (roe * 0.3 + roic * 0.3 + ebitMargin * 0.4) * 2));
    return Math.round(score);
  }, [realMetrics]);
  
  // Calculate health category scores using professional methodology
  const healthCategories = useMemo(() => {
    if (!realMetrics || !realRatios) return [];
    
    // Calculate DCF for valuation components
    let dcfData = null;
    try {
      dcfData = calculateRealDCF(companyData, companyData);
    } catch (e) {
      console.warn('DCF calculation failed:', e);
    }
    
    // Professional Growth Health Score
    const growthHealth = calculateGrowthHealth(companyData, realMetrics, realRatios);
    const growthScore = growthHealth.score;
    let growthStatus = 'neutral';
    if (growthScore >= 80) growthStatus = 'excellent';
    else if (growthScore >= 65) growthStatus = 'good';
    else if (growthScore >= 50) growthStatus = 'fair';
    else if (growthScore >= 35) growthStatus = 'poor';
    else growthStatus = 'critical';
    
    // Professional Cash Flow Health Score
    const cashFlowHealth = calculateCashFlowHealth(companyData, realMetrics, realRatios);
    const cashFlowScore = cashFlowHealth.score;
    let cashFlowStatus = 'neutral';
    if (cashFlowScore >= 80) cashFlowStatus = 'excellent';
    else if (cashFlowScore >= 65) cashFlowStatus = 'good';
    else if (cashFlowScore >= 50) cashFlowStatus = 'fair';
    else if (cashFlowScore >= 35) cashFlowStatus = 'poor';
    else cashFlowStatus = 'critical';
    
    // Professional Profit Health Score
    const profitHealth = calculateProfitHealth(companyData, realMetrics, realRatios);
    const profitScore = profitHealth.score;
    let profitStatus = 'neutral';
    if (profitScore >= 80) profitStatus = 'excellent';
    else if (profitScore >= 65) profitStatus = 'good';
    else if (profitScore >= 50) profitStatus = 'fair';
    else if (profitScore >= 35) profitStatus = 'poor';
    else profitStatus = 'critical';
    
    // Professional Price Momentum Score
    const priceMomentum = calculatePriceMomentum(companyData, realMetrics, dcfData);
    const momentumScore = priceMomentum.score;
    let momentumStatus = 'neutral';
    if (momentumScore >= 80) momentumStatus = 'excellent';
    else if (momentumScore >= 65) momentumStatus = 'good';
    else if (momentumScore >= 50) momentumStatus = 'fair';
    else if (momentumScore >= 35) momentumStatus = 'poor';
    else momentumStatus = 'critical';
    
    // Professional Relative Value Score
    const relativeValue = calculateRelativeValue(companyData, realMetrics, realRatios, dcfData);
    const valueScore = relativeValue.score;
    let valueStatus = 'neutral';
    if (valueScore >= 80) valueStatus = 'excellent';
    else if (valueScore >= 65) valueStatus = 'good';
    else if (valueScore >= 50) valueStatus = 'fair';
    else if (valueScore >= 35) valueStatus = 'poor';
    else valueStatus = 'critical';
    
    return [
      {
        name: 'Growth Health',
        score: growthScore,
        status: growthStatus,
        icon: TrendingUp,
        color: growthStatus === 'excellent' || growthStatus === 'good' ? 'text-green-600' : 
               growthStatus === 'fair' ? 'text-yellow-600' : 'text-red-600',
        bgColor: growthStatus === 'excellent' || growthStatus === 'good' ? 'bg-green-50 border-green-200' : 
                 growthStatus === 'fair' ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
      },
      {
        name: 'Cash Flow Health',
        score: cashFlowScore,
        status: cashFlowStatus,
        icon: DollarSign,
        color: cashFlowStatus === 'excellent' || cashFlowStatus === 'good' ? 'text-green-600' : 
               cashFlowStatus === 'fair' ? 'text-yellow-600' : 'text-red-600',
        bgColor: cashFlowStatus === 'excellent' || cashFlowStatus === 'good' ? 'bg-green-50 border-green-200' : 
                 cashFlowStatus === 'fair' ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
      },
      {
        name: 'Price Momentum',
        score: momentumScore,
        status: momentumStatus,
        icon: Activity,
        color: momentumStatus === 'excellent' || momentumStatus === 'good' ? 'text-green-600' : 
               momentumStatus === 'fair' ? 'text-yellow-600' : 'text-red-600',
        bgColor: momentumStatus === 'excellent' || momentumStatus === 'good' ? 'bg-green-50 border-green-200' : 
                 momentumStatus === 'fair' ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
      },
      {
        name: 'Profit Health',
        score: profitScore,
        status: profitStatus,
        icon: BarChart3,
        color: profitStatus === 'excellent' || profitStatus === 'good' ? 'text-green-600' : 
               profitStatus === 'fair' ? 'text-yellow-600' : 'text-red-600',
        bgColor: profitStatus === 'excellent' || profitStatus === 'good' ? 'bg-green-50 border-green-200' : 
                 profitStatus === 'fair' ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
      },
      {
        name: 'Relative Value',
        score: valueScore,
        status: valueStatus,
        icon: Percent,
        color: valueStatus === 'excellent' || valueStatus === 'good' ? 'text-green-600' : 
               valueStatus === 'fair' ? 'text-yellow-600' : 'text-red-600',
        bgColor: valueStatus === 'excellent' || valueStatus === 'good' ? 'bg-green-50 border-green-200' : 
                 valueStatus === 'fair' ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
      }
    ];
  }, [realMetrics, realRatios, companyData]);
  
  const companyName = companyData?.companyInfo?.name || companyData?.name || 'Company';
  const sector = companyData?.companyInfo?.sector || companyData?.companyInfo?.industry || 'sector';
  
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
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">
                Financial Health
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
        </div>
        
        {/* Overall Score Card */}
        <div className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Overall Financial Health Score</h2>
            <span className={`text-4xl font-bold ${
              overallScore >= 75 ? 'text-green-600' :
              overallScore >= 50 ? 'text-yellow-600' :
              'text-red-600'
            }`}>
              {overallScore}/100
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 mb-3">
            <div 
              className={`h-4 rounded-full transition-all duration-300 ${
                overallScore >= 75 ? 'bg-green-600' :
                overallScore >= 50 ? 'bg-yellow-500' :
                'bg-red-600'
              }`}
              style={{ width: `${overallScore}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            Financial Health for {companyName} is determined by ranking the company on over 100 factors against companies in the <span className="font-semibold">{sector}</span> sector and operating in <span className="font-semibold">Developing</span> economic markets.
          </p>
        </div>
        
        {/* Health Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {healthCategories.map((category, idx) => {
            const Icon = category.icon;
            const getStatusBadge = (status) => {
              if (status === 'excellent') return { text: 'Excellent', color: 'bg-green-100 text-green-800 border-green-300' };
              if (status === 'good') return { text: 'Good', color: 'bg-green-50 text-green-700 border-green-200' };
              if (status === 'fair') return { text: 'Fair', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' };
              if (status === 'poor') return { text: 'Poor', color: 'bg-orange-50 text-orange-700 border-orange-200' };
              if (status === 'critical') return { text: 'Critical', color: 'bg-red-50 text-red-700 border-red-200' };
              return { text: 'Neutral', color: 'bg-gray-50 text-gray-700 border-gray-200' };
            };
            const statusBadge = getStatusBadge(category.status);
            
            return (
              <button
                key={idx}
                onClick={() => {
                  // Navigate to relevant analysis page based on category
                  if (category.name === 'Growth Health') {
                    navigate('/dashboard/metric-analysis', { state: { metricType: 'revenueGrowth' } });
                  } else if (category.name === 'Cash Flow Health') {
                    navigate('/dashboard/metric-analysis', { state: { metricType: 'freeCashFlow' } });
                  } else if (category.name === 'Profit Health') {
                    navigate('/dashboard/metric-analysis', { state: { metricType: 'netMargin' } });
                  } else if (category.name === 'Price Momentum') {
                    navigate('/dashboard/metric-analysis', { state: { metricType: 'priceMomentum' } });
                  } else if (category.name === 'Relative Value') {
                    navigate('/dashboard/valuation-details');
                  } else {
                    navigate('/dashboard/financial-performance');
                  }
                }}
                className={`${category.bgColor} border-2 rounded-lg p-5 shadow-sm hover:shadow-lg transition-all cursor-pointer text-left group`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-lg ${category.score >= 75 ? 'bg-green-100' : category.score >= 50 ? 'bg-yellow-100' : 'bg-red-100'}`}>
                      <Icon className={`h-7 w-7 ${category.color}`} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">{category.name}</h3>
                  </div>
                  <span className={`text-3xl font-bold ${category.color}`}>
                    {category.score}
                  </span>
                </div>
                <div className="w-full bg-white/70 rounded-full h-3 mb-3">
                  <div 
                    className={`h-3 rounded-full transition-all ${
                      category.score >= 75 ? 'bg-green-600' :
                      category.score >= 50 ? 'bg-yellow-500' :
                      'bg-red-600'
                    }`}
                    style={{ width: `${category.score}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold px-2.5 py-1.5 rounded border ${statusBadge.color}`}>
                    {statusBadge.text}
                  </span>
                  <span className="text-sm text-gray-600 font-semibold group-hover:text-blue-600 transition-colors">
                    View Details →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        
        {/* Health Trends Over Time */}
        {realMetrics && realMetrics.years && realMetrics.years.length > 1 && (
          <div className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Health Score Trend</h2>
            <div className="h-80">
              {(() => {
                const years = realMetrics.years || [];
                const healthScores = years.map((year, idx) => {
                  if (!realRatios?.ratios || !realRatios.ratios[idx]) return 50;
                  const ratio = realRatios.ratios[idx];
                  const roe = ratio.roe || 0;
                  const roic = ratio.roic || 0;
                  const ebitMargin = ratio.ebitMargin || 0;
                  return Math.min(100, Math.max(0, (roe * 0.3 + roic * 0.3 + ebitMargin * 0.4) * 2));
                });
                
                return (
                  <Line
                    data={{
                      labels: years.map(y => `FY${y}`),
                      datasets: [{
                        label: 'Health Score',
                        data: healthScores,
                        borderColor: 'rgb(59, 130, 246)',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 5,
                        pointHoverRadius: 7,
                        pointBackgroundColor: 'rgb(59, 130, 246)',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                        tooltip: {
                          backgroundColor: 'rgba(0, 0, 0, 0.8)',
                          padding: 12,
                          callbacks: {
                            label: (context) => `Health Score: ${Math.round(context.parsed.y)}/100`
                          }
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          max: 100,
                          ticks: {
                            callback: (value) => `${value}/100`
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
        
        {/* Key Ratios Trend Analysis */}
        {realRatios && realRatios.ratios && realRatios.ratios.length > 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Profitability Trends */}
            <div className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Profitability Trends</h3>
              <div className="h-64">
                <Line
                  data={{
                    labels: (realMetrics.years || []).map(y => `FY${y}`),
                    datasets: [
                      {
                        label: 'ROE',
                        data: realRatios.ratios.map(r => r.roe || 0),
                        borderColor: 'rgb(34, 197, 94)',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
                      },
                      {
                        label: 'ROIC',
                        data: realRatios.ratios.map(r => r.roic || 0),
                        borderColor: 'rgb(59, 130, 246)',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
                      },
                      {
                        label: 'EBIT Margin',
                        data: realRatios.ratios.map(r => r.ebitMargin || 0),
                        borderColor: 'rgb(168, 85, 247)',
                        backgroundColor: 'rgba(168, 85, 247, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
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
                          label: (context) => `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`
                        }
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: false,
                        ticks: {
                          callback: (value) => `${value}%`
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
            </div>
            
            {/* Liquidity & Leverage Trends */}
            <div className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Liquidity & Leverage Trends</h3>
              <div className="h-64">
                <Line
                  data={{
                    labels: (realMetrics.years || []).map(y => `FY${y}`),
                    datasets: [
                      {
                        label: 'Current Ratio',
                        data: realRatios.ratios.map(r => r.currentRatio || 0),
                        borderColor: 'rgb(34, 197, 94)',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                        yAxisID: 'y'
                      },
                      {
                        label: 'Debt to Equity',
                        data: realRatios.ratios.map(r => r.debtToEquity || 0),
                        borderColor: 'rgb(239, 68, 68)',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                        yAxisID: 'y1'
                      }
                    ]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                      mode: 'index',
                      intersect: false
                    },
                    plugins: {
                      legend: { position: 'top' },
                      tooltip: {
                        mode: 'index',
                        intersect: false
                      }
                    },
                    scales: {
                      y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: { display: true, text: 'Current Ratio' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                      },
                      y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: { display: true, text: 'Debt to Equity' },
                        grid: { drawOnChartArea: false }
                      },
                      x: {
                        grid: { display: false }
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}
        
        {/* Detailed Health Metrics */}
        {realMetrics && realMetrics.latestRatios && (
          <div className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Detailed Health Metrics</h2>
              <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                <Info className="h-4 w-4" />
                Learn More
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'ROE', value: realMetrics.latestRatios.roe || 0, unit: '%', isPercent: true },
                { label: 'ROIC', value: realMetrics.latestRatios.roic || 0, unit: '%', isPercent: true },
                { label: 'EBIT Margin', value: realMetrics.latestRatios.ebitMargin || 0, unit: '%', isPercent: true },
                { label: 'Current Ratio', value: realMetrics.latestRatios.currentRatio || 0, unit: 'x', isPercent: false },
                { label: 'Debt to Equity', value: realMetrics.latestRatios.debtToEquity || 0, unit: 'x', isPercent: false },
                { label: 'Asset Turnover', value: realMetrics.latestRatios.assetTurnover || 0, unit: 'x', isPercent: false }
              ].map((metric, idx) => {
                const isPositive = metric.isPercent ? metric.value > 0 : true;
                const valueColor = metric.isPercent 
                  ? (metric.value > 0 ? 'text-green-600' : 'text-red-600')
                  : 'text-gray-900';
                
                return (
                  <div key={idx} className="p-5 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group">
                    <p className="text-sm text-gray-600 mb-2 font-semibold">{metric.label}</p>
                    <p className={`text-3xl font-bold ${valueColor} group-hover:scale-105 transition-transform`}>
                      {metric.isPercent 
                        ? `${metric.value >= 0 ? '+' : ''}${metric.value.toFixed(1)}${metric.unit}`
                        : `${metric.value.toFixed(2)}${metric.unit}`
                      }
                    </p>
                    {metric.isPercent && (
                      <div className="mt-2 flex items-center gap-1.5">
                        {metric.value > 0 ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : metric.value < 0 ? (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        ) : null}
                        <span className={`text-xs font-semibold ${valueColor}`}>
                          {metric.value > 0 ? 'Positive' : metric.value < 0 ? 'Negative' : 'Neutral'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Revenue & Profitability Analysis */}
        {realMetrics && realMetrics.revenue && realMetrics.revenue.length > 1 && (
          <div className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Revenue & Profitability Analysis</h2>
            <div className="h-80">
              <Bar
                data={{
                  labels: (realMetrics.years || []).map(y => `FY${y}`),
                  datasets: [
                    {
                      label: 'Revenue',
                      data: realMetrics.revenue.map(v => v / 1000000), // Convert to millions
                      backgroundColor: 'rgba(59, 130, 246, 0.8)',
                      borderColor: 'rgb(59, 130, 246)',
                      borderWidth: 2,
                      yAxisID: 'y'
                    },
                    {
                      label: 'Net Profit',
                      data: (realMetrics.netProfit || []).map(v => v / 1000000),
                      backgroundColor: 'rgba(34, 197, 94, 0.8)',
                      borderColor: 'rgb(34, 197, 94)',
                      borderWidth: 2,
                      yAxisID: 'y'
                    },
                    {
                      label: 'Net Margin %',
                      data: (realMetrics.netProfit || []).map((profit, idx) => {
                        const revenue = realMetrics.revenue[idx] || 1;
                        return (profit / revenue) * 100;
                      }),
                      type: 'line',
                      borderColor: 'rgb(168, 85, 247)',
                      backgroundColor: 'rgba(168, 85, 247, 0.1)',
                      borderWidth: 3,
                      fill: false,
                      tension: 0.4,
                      yAxisID: 'y1'
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: {
                    mode: 'index',
                    intersect: false
                  },
                  plugins: {
                    legend: { position: 'top' },
                    tooltip: {
                      mode: 'index',
                      intersect: false,
                      callbacks: {
                        label: (context) => {
                          if (context.datasetIndex === 2) {
                            return `Net Margin: ${context.parsed.y.toFixed(1)}%`;
                          }
                          return `${context.dataset.label}: $${formatNumber(context.parsed.y * 1000000)}`;
                        }
                      }
                    }
                  },
                  scales: {
                    y: {
                      type: 'linear',
                      display: true,
                      position: 'left',
                      title: { display: true, text: 'Amount (Millions USD)' },
                      ticks: {
                        callback: (value) => `$${value}M`
                      },
                      grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    y1: {
                      type: 'linear',
                      display: true,
                      position: 'right',
                      title: { display: true, text: 'Margin %' },
                      ticks: {
                        callback: (value) => `${value}%`
                      },
                      grid: { drawOnChartArea: false }
                    },
                    x: {
                      grid: { display: false }
                    }
                  }
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinancialHealth;

