import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { DollarSign, TrendingUp, BarChart3, Calculator, Target, Layers, PieChart, Award, Info } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { calculateDashboardMetrics, calculateRealDCF } from '../../utils/realDataCalculations';

const MultipleValuationMethods = () => {
  const { user } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState('all');
  const [companyData, setCompanyData] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);
  const [realDCFData, setRealDCFData] = useState(null);
  
  const loadCompanyData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyData(company);
    
    console.log('📊 Multiple Valuation Methods - Loading company data:', company?.name);
    
    // Calculate real metrics from financial statements
    if (company && company.financialStatements) {
      const metrics = calculateDashboardMetrics(company);
      const dcf = calculateRealDCF(company);
      setRealMetrics(metrics);
      setRealDCFData(dcf);
      console.log('✅ Using REAL DATA for valuation methods:', { metrics, dcf });
    } else {
      console.log('⚠️ No financial statements available');
      setRealMetrics(null);
      setRealDCFData(null);
    }
  }, [user]);
  
  useEffect(() => {
    loadCompanyData();
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading valuation methods');
      loadCompanyData();
    };
    
    // Listen for financial data updates
    const handleFinancialUpdate = () => {
      console.log('📢 Financial data updated - reloading valuation methods');
      loadCompanyData();
    };
    
    window.addEventListener('companySwitched', handleCompanySwitch);
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    return () => {
      window.removeEventListener('companySwitched', handleCompanySwitch);
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
    };
  }, [user, loadCompanyData]);
  
  // Peer multiples data (industry benchmarks)
  const peerMultiples = {
    pe: { min: 8.5, avg: 12.3, max: 18.2, median: 11.8 },
    pb: { min: 1.8, avg: 2.5, max: 3.8, median: 2.4 },
    evEbitda: { min: 6.5, avg: 8.2, max: 11.5, median: 8.0 },
    priceToSales: { min: 0.8, avg: 1.2, max: 1.8, median: 1.1 }
  };

  // Company metrics - USE REAL DATA when available
  const companyMetrics = useMemo(() => {
    if (realMetrics && realMetrics.years && realMetrics.years.length > 0) {
      const latestIdx = realMetrics.years.length - 1;
      const earnings = realMetrics.netProfit[latestIdx] || 0;
      const bookValue = realMetrics.totalEquity[latestIdx] || 420000000;
      const ebitda = realMetrics.ebitda[latestIdx] || 0;
      const revenue = realMetrics.revenue[latestIdx] || 0;
      const sharesOutstanding = realDCFData?.sharesOutstanding || realMetrics?.valuation?.sharesOutstanding || 1550000000;
      const sharePrices = realMetrics?.sharePrices || [];
      const latestSharePrice = sharePrices[sharePrices.length - 1];
      const currentPrice = companyData?.marketData?.sharePrice 
        ? parseFloat(companyData.marketData.sharePrice)
        : (latestSharePrice || 8.50);
      const debt = realMetrics.totalDebt[latestIdx] || 0;
      const cash = realMetrics.cash[latestIdx] || 0;
      const netDebt = debt - cash;
      
      console.log('📊 Company Metrics (Real Data):', {
        earnings, bookValue, ebitda, revenue, sharesOutstanding, currentPrice, netDebt
      });
      
      return {
        earnings,
        bookValue,
        ebitda,
        revenue,
        sharesOutstanding,
        currentPrice,
        netDebt,
        isRealData: true
      };
    }
    
    // Fallback to demo data
    return {
      earnings: 240000000,
      bookValue: 420000000,
      ebitda: 310000000,
      revenue: 1050000000,
      sharesOutstanding: 1550000000,
      currentPrice: 8.50,
      netDebt: 83000000,
      isRealData: false
    };
  }, [realMetrics, realDCFData, companyData]);

  // Calculate valuations using different methods - USING REAL DATA
  const valuations = useMemo(() => {
    console.log('📊 Calculating valuations with real metrics:', companyMetrics);
    
    const methods = {
      dcf: {
        name: 'Discounted Cash Flow (DCF)',
        enterpriseValue: realDCFData?.enterpriseValue || 15250000000,
        equityValue: realDCFData?.equityValue || (15250000000 - companyMetrics.netDebt),
        fairValuePerShare: realDCFData?.fairValuePerShare || ((15250000000 - companyMetrics.netDebt) / companyMetrics.sharesOutstanding),
        weight: 40,
        description: 'Intrinsic value based on projected cash flows',
        color: 'blue',
        icon: Calculator,
        isRealData: !!realDCFData
      },
      peMultiple: {
        name: 'P/E Multiple',
        multiple: peerMultiples.pe.avg,
        equityValue: Math.abs(companyMetrics.earnings) * peerMultiples.pe.avg,
        fairValuePerShare: (Math.abs(companyMetrics.earnings) * peerMultiples.pe.avg) / companyMetrics.sharesOutstanding,
        weight: 20,
        description: 'Based on peer average P/E ratio',
        color: 'green',
        icon: TrendingUp,
        isRealData: companyMetrics.isRealData
      },
      evEbitdaMultiple: {
        name: 'EV/EBITDA Multiple',
        multiple: peerMultiples.evEbitda.avg,
        enterpriseValue: Math.abs(companyMetrics.ebitda) * peerMultiples.evEbitda.avg,
        equityValue: (Math.abs(companyMetrics.ebitda) * peerMultiples.evEbitda.avg) - companyMetrics.netDebt,
        fairValuePerShare: ((Math.abs(companyMetrics.ebitda) * peerMultiples.evEbitda.avg) - companyMetrics.netDebt) / companyMetrics.sharesOutstanding,
        weight: 25,
        description: 'Enterprise value based on EBITDA multiple',
        color: 'purple',
        icon: BarChart3,
        isRealData: companyMetrics.isRealData
      },
      pbMultiple: {
        name: 'P/B Multiple',
        multiple: peerMultiples.pb.avg,
        equityValue: companyMetrics.bookValue * peerMultiples.pb.avg,
        fairValuePerShare: (companyMetrics.bookValue * peerMultiples.pb.avg) / companyMetrics.sharesOutstanding,
        weight: 15,
        description: 'Based on book value multiple',
        color: 'orange',
        icon: Target,
        isRealData: companyMetrics.isRealData
      }
    };

    // Calculate weighted average
    const totalWeight = Object.values(methods).reduce((sum, m) => sum + m.weight, 0);
    const weightedValue = Object.values(methods).reduce((sum, m) => 
      sum + (m.fairValuePerShare * m.weight), 0
    ) / totalWeight;

    methods.weighted = {
      name: 'Weighted Average',
      fairValuePerShare: weightedValue,
      equityValue: weightedValue * companyMetrics.sharesOutstanding,
      weight: 100,
      description: 'Probability-weighted fair value',
      color: 'indigo',
      icon: Award,
      isRealData: companyMetrics.isRealData
    };
    
    console.log('✅ Valuations calculated:', {
      dcf: methods.dcf.fairValuePerShare,
      peMultiple: methods.peMultiple.fairValuePerShare,
      evEbitda: methods.evEbitdaMultiple.fairValuePerShare,
      pb: methods.pbMultiple.fairValuePerShare,
      weighted: methods.weighted.fairValuePerShare
    });

    return methods;
  }, [companyMetrics, realDCFData]);

  // Pie chart data for method weights
  const weightChartData = {
    labels: ['DCF', 'P/E Multiple', 'EV/EBITDA', 'P/B Multiple'],
    datasets: [{
      data: [
        valuations.dcf.weight,
        valuations.peMultiple.weight,
        valuations.evEbitdaMultiple.weight,
        valuations.pbMultiple.weight
      ],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(251, 146, 60, 0.8)'
      ],
      borderColor: [
        'rgb(59, 130, 246)',
        'rgb(16, 185, 129)',
        'rgb(139, 92, 246)',
        'rgb(251, 146, 60)'
      ],
      borderWidth: 2
    }]
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: 'bg-blue-600' },
      green: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: 'bg-green-600' },
      purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: 'bg-purple-600' },
      orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', icon: 'bg-orange-600' },
      indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700', icon: 'bg-indigo-600' }
    };
    return colors[color] || colors.blue;
  };

  const recommendation = useMemo(() => {
    const fairValue = valuations?.weighted?.fairValuePerShare || 0;
    const price = companyMetrics?.currentPrice;
    const priceAvailable = Number.isFinite(price) && price > 0;
    const deltaPct = priceAvailable ? ((fairValue - price) / price) * 100 : null;

    let label = 'Insufficient Data';
    let color = 'bg-gray-300 text-gray-700';
    let description = 'Provide market data to generate a recommendation.';

    if (deltaPct !== null) {
      if (deltaPct >= 20) {
        label = 'Strong Buy';
        color = 'bg-green-700 text-white';
        description = 'Substantial upside versus current price.';
      } else if (deltaPct >= 5) {
        label = 'Buy';
        color = 'bg-green-500 text-white';
        description = 'Moderate upside expected.';
      } else if (deltaPct <= -20) {
        label = 'Strong Sell';
        color = 'bg-red-700 text-white';
        description = 'Material downside risk.';
      } else if (deltaPct <= -5) {
        label = 'Sell';
        color = 'bg-red-500 text-white';
        description = 'Some downside risk.';
      } else {
        label = 'Hold';
        color = 'bg-yellow-400 text-gray-900';
        description = 'Fairly valued relative to current price.';
      }
    }

    const realMethodCount = ['dcf', 'peMultiple', 'evEbitdaMultiple', 'pbMultiple']
      .filter(key => valuations[key]?.isRealData).length;
    const totalMethods = 4;
    const confidenceScore = (realMethodCount / totalMethods) * 0.6 + (deltaPct !== null ? Math.min(Math.abs(deltaPct), 30) / 30 * 0.4 : 0);
    let confidenceLabel = 'Low';
    if (confidenceScore >= 0.7) confidenceLabel = 'High';
    else if (confidenceScore >= 0.4) confidenceLabel = 'Medium';

    return {
      label,
      color,
      description,
      deltaPct,
      price,
      priceAvailable,
      confidenceLabel,
      methodSummary: `${realMethodCount}/${totalMethods} methods using real data`
    };
  }, [valuations, companyMetrics]);

  return (
    <div className="w-full px-6 py-6 space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Multiple Valuation Methods</h1>
            <p className="text-base text-gray-600">Compare different valuation approaches for comprehensive analysis</p>
          </div>
          {companyData && (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-semibold text-green-700">
                Live Sync ({companyData.years?.length || 0} years)
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Data Source Indicator */}
      {companyMetrics.isRealData ? (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-green-700">Using Real Financial Data</span>
          </div>
          <span className="text-xs text-green-600">Synced with Financial Statements</span>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-700">Using Demo Data</span>
          </div>
          <span className="text-xs text-blue-600">Upload financial statements to see real valuations</span>
        </div>
      )}

      {/* Company Metrics Summary - Real Data */}
      {companyMetrics.isRealData && (
        <div className="bg-white border-2 border-green-200 rounded-lg p-4 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Info className="h-5 w-5 text-green-600" />
            Your Company Metrics (Latest Year)
            <span className="text-green-600 text-xs">● Real Data</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
              <p className="text-xs text-gray-600">Revenue</p>
              <p className="text-sm font-bold text-blue-700">
                ${(companyMetrics.revenue / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-2">
              <p className="text-xs text-gray-600">EBITDA</p>
              <p className="text-sm font-bold text-green-700">
                ${(Math.abs(companyMetrics.ebitda) / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-2">
              <p className="text-xs text-gray-600">Net Profit</p>
              <p className="text-sm font-bold text-purple-700">
                ${(Math.abs(companyMetrics.earnings) / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-2">
              <p className="text-xs text-gray-600">Book Value</p>
              <p className="text-sm font-bold text-orange-700">
                ${(companyMetrics.bookValue / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-2">
              <p className="text-xs text-gray-600">Shares Outstanding</p>
              <p className="text-sm font-bold text-indigo-700">
                {(companyMetrics.sharesOutstanding / 1000000).toFixed(0)}M
              </p>
            </div>
            <div className="bg-pink-50 border border-pink-200 rounded-lg p-2">
              <p className="text-xs text-gray-600">Net Debt</p>
              <p className="text-sm font-bold text-pink-700">
                ${(companyMetrics.netDebt / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
              <p className="text-xs text-gray-600">Current Price</p>
              <p className="text-sm font-bold text-yellow-700">
                ${companyMetrics.currentPrice.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {Object.entries(valuations).map(([key, method]) => {
          const colors = getColorClasses(method.color);
          const Icon = method.icon;
          
          return (
            <div 
              key={key}
              className={`${colors.bg} border-2 ${colors.border} rounded-xl p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer`}
              onClick={() => setSelectedMethod(key)}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={`p-2 ${colors.icon} rounded-lg`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-gray-600 uppercase">
                    {method.name}
                    {method.isRealData && <span className="ml-1 text-green-600">●</span>}
                  </p>
                  {method.weight && method.weight < 100 && (
                    <p className="text-xs text-gray-500">Weight: {method.weight}%</p>
                  )}
                </div>
              </div>
              <p className={`text-2xl font-bold ${colors.text}`}>
                ${method.fairValuePerShare.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Fair Value per Share
                {method.isRealData && <span className="text-green-600 ml-1 text-xs">✓</span>}
              </p>
              {companyMetrics.currentPrice && (
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <p className="text-xs text-gray-600">
                    vs Current: ${ companyMetrics.currentPrice}
                  </p>
                  <p className={`text-xs font-bold ${
                    method.fairValuePerShare > companyMetrics.currentPrice ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {((method.fairValuePerShare - companyMetrics.currentPrice) / companyMetrics.currentPrice * 100).toFixed(1)}% 
                    {method.fairValuePerShare > companyMetrics.currentPrice ? ' Upside' : ' Downside'}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Method Weight Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-4">Valuation Method Weights</h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={weightChartData} />
          </div>
        </div>

        <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-4">Weighted Average Calculation</h3>
          <div className="space-y-3">
            {Object.entries(valuations).filter(([key]) => key !== 'weighted').map(([key, method]) => {
              const colors = getColorClasses(method.color);
              return (
                <div key={key} className={`${colors.bg} border ${colors.border} rounded-lg p-3`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-gray-900">{method.name}</span>
                    <span className="text-xs text-gray-600">{method.weight}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`text-lg font-bold ${colors.text}`}>
                      ${method.fairValuePerShare.toFixed(2)}
                    </span>
                    <span className="text-xs text-gray-600">
                      × {method.weight}% = ${(method.fairValuePerShare * method.weight / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
            <div className="bg-gradient-to-r from-indigo-100 to-purple-100 border-2 border-indigo-300 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-gray-900">Weighted Average Fair Value:</span>
                <span className="text-2xl font-bold text-indigo-700">
                  ${valuations.weighted.fairValuePerShare.toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                Current Price: ${companyMetrics.currentPrice} | 
                Implied Return: {((valuations.weighted.fairValuePerShare - companyMetrics.currentPrice) / companyMetrics.currentPrice * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Comparison Table */}
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm">
        <div className="px-4 py-3 bg-gray-900 text-white flex items-center justify-between">
          <h3 className="text-base font-bold">Comprehensive Valuation Comparison</h3>
          {companyMetrics.isRealData && (
            <span className="text-xs text-green-400 font-semibold">● Real Data</span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-3 text-left font-bold">Method</th>
                <th className="border border-gray-300 px-4 py-3 text-center font-bold">Multiple/Approach</th>
                <th className="border border-gray-300 px-4 py-3 text-center font-bold">Enterprise Value</th>
                <th className="border border-gray-300 px-4 py-3 text-center font-bold">Equity Value</th>
                <th className="border border-gray-300 px-4 py-3 text-center font-bold">Per Share</th>
                <th className="border border-gray-300 px-4 py-3 text-center font-bold">Weight</th>
                <th className="border border-gray-300 px-4 py-3 text-center font-bold">vs Current</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(valuations).filter(([key]) => key !== 'weighted').map(([key, method]) => {
                const colors = getColorClasses(method.color);
                const upside = ((method.fairValuePerShare - companyMetrics.currentPrice) / companyMetrics.currentPrice * 100);
                
                return (
                  <tr key={key} className={`${colors.bg} hover:bg-opacity-80 transition-colors`}>
                    <td className="border border-gray-300 px-4 py-3 font-bold text-gray-900">
                      {method.name}
                      {method.isRealData && <span className="ml-2 text-green-600">●</span>}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center text-gray-700">
                      {method.multiple ? `${method.multiple.toFixed(2)}x` : 'DCF Model'}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900">
                      {method.enterpriseValue ? 
                        `$${(method.enterpriseValue / 1000000).toFixed(0)}M` : '-'}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center font-semibold text-purple-700">
                      ${(method.equityValue / 1000000).toFixed(0)}M
                    </td>
                    <td className={`border border-gray-300 px-4 py-3 text-center font-bold ${colors.text} text-base`}>
                      ${method.fairValuePerShare.toFixed(2)}
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-700">
                      {method.weight}%
                    </td>
                    <td className={`border border-gray-300 px-4 py-3 text-center font-bold ${
                      upside > 0 ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {upside > 0 ? '+' : ''}{upside.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-indigo-100 border-t-4 border-indigo-500">
                <td className="border border-gray-300 px-4 py-4 font-bold text-indigo-900 text-base" colSpan="4">
                  WEIGHTED AVERAGE FAIR VALUE
                </td>
                <td className="border border-gray-300 px-4 py-4 text-center font-bold text-indigo-700 text-xl">
                  ${valuations.weighted.fairValuePerShare.toFixed(2)}
                </td>
                <td className="border border-gray-300 px-4 py-4 text-center font-bold text-gray-900">
                  100%
                </td>
                <td className={`border border-gray-300 px-4 py-4 text-center font-bold text-xl ${
                  valuations.weighted.fairValuePerShare > companyMetrics.currentPrice ? 'text-green-700' : 'text-red-700'
                }`}>
                  {((valuations.weighted.fairValuePerShare - companyMetrics.currentPrice) / companyMetrics.currentPrice * 100).toFixed(1)}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Valuation Range Analysis */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-4">Valuation Range & Distribution</h3>
        <div className="space-y-4">
          {/* Visual Range Bar */}
          <div className="relative">
            <div className="h-12 bg-gradient-to-r from-red-200 via-yellow-200 to-green-200 rounded-lg relative overflow-hidden">
              {/* Current Price Marker */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-black z-10"
                style={{ 
                  left: `${((companyMetrics.currentPrice - 6) / (14 - 6)) * 100}%` 
                }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
                  Current: ${companyMetrics.currentPrice}
                </div>
              </div>
              
              {/* Weighted Average Marker */}
              <div 
                className="absolute top-0 bottom-0 w-2 bg-indigo-700 z-20"
                style={{ 
                  left: `${((valuations.weighted.fairValuePerShare - 6) / (14 - 6)) * 100}%` 
                }}
              >
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-indigo-700 text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
                  Fair: ${valuations.weighted.fairValuePerShare.toFixed(2)}
                </div>
              </div>
            </div>
            <div className="flex justify-between mt-12 text-xs text-gray-600">
              <span>$6.00 (Bear)</span>
              <span>$10.00 (Base)</span>
              <span>$14.00 (Bull)</span>
            </div>
          </div>

          {/* Statistical Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">Minimum</p>
              <p className="text-lg font-bold text-blue-700">
                ${Math.min(...Object.values(valuations).filter(v => v.fairValuePerShare).map(v => v.fairValuePerShare)).toFixed(2)}
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">Maximum</p>
              <p className="text-lg font-bold text-green-700">
                ${Math.max(...Object.values(valuations).filter(v => v.fairValuePerShare).map(v => v.fairValuePerShare)).toFixed(2)}
              </p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">Average</p>
              <p className="text-lg font-bold text-purple-700">
                ${(Object.values(valuations).filter(v => v.fairValuePerShare && v.weight < 100)
                  .reduce((sum, v) => sum + v.fairValuePerShare, 0) / 4).toFixed(2)}
              </p>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3">
              <p className="text-xs text-gray-600 mb-1">Range</p>
              <p className="text-lg font-bold text-indigo-700">
                ${(Math.max(...Object.values(valuations).filter(v => v.fairValuePerShare).map(v => v.fairValuePerShare)) -
                  Math.min(...Object.values(valuations).filter(v => v.fairValuePerShare).map(v => v.fairValuePerShare))).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Peer Multiples Reference */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-4">Industry Peer Multiples Reference</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(peerMultiples).map(([key, data]) => (
            <div key={key} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
              <p className="text-sm font-bold text-gray-900 mb-3">{key.toUpperCase().replace(/([A-Z])/g, '/$1')}</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">Minimum:</span>
                  <span className="font-semibold">{data.min.toFixed(2)}x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Average:</span>
                  <span className="font-bold text-blue-700">{data.avg.toFixed(2)}x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Median:</span>
                  <span className="font-semibold">{data.median.toFixed(2)}x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Maximum:</span>
                  <span className="font-semibold">{data.max.toFixed(2)}x</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendation */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Award className="h-6 w-6 text-indigo-600 mt-0.5" />
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-2">Investment Recommendation</h3>
            <p className="text-sm text-gray-700 mb-3">
              Based on the weighted average of multiple valuation methods, the fair value is estimated at <strong className="text-indigo-700">${valuations.weighted.fairValuePerShare.toFixed(2)}</strong> per share.
              {recommendation.priceAvailable ? (
                <>
                  {' '}This implies a <strong className={recommendation.deltaPct >= 0 ? 'text-green-700' : 'text-red-700'}>
                    {recommendation.deltaPct.toFixed(1)}%
                  </strong> {recommendation.deltaPct >= 0 ? 'upside' : 'downside'} against the current market price of ${companyMetrics.currentPrice.toFixed(2)}.
                </>
              ) : (
                ' Update the current market price to compare upside/downside.'
              )}
            </p>
            <div className="flex gap-2">
              <span className={`px-3 py-1 rounded-lg font-bold text-sm ${recommendation.color}`}>
                {recommendation.label.toUpperCase()}
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg font-semibold text-sm">
                Confidence: {recommendation.confidenceLabel} ({recommendation.methodSummary})
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">{recommendation.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultipleValuationMethods;

