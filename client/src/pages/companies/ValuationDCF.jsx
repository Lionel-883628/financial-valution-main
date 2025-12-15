import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DollarSign, TrendingUp, BarChart3, Settings, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { 
  generateDCFProjections, 
  extractFinancialData, 
  calculateHistoricalMetrics,
  calculateAverageGrowth 
} from '../../utils/dcfCalculations';

const ValuationDCF = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dcfData, setDcfData] = useState(null);
  const [historicalMetrics, setHistoricalMetrics] = useState(null);
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [assumptions, setAssumptions] = useState({
    revenueGrowthRate: 8,
    ebitMargin: 15,
    salesCapitalRatio: 5.0,
    costOfCapital: 12,
    terminalGrowthRate: 3,
    taxRate: 25,
    projectionYears: 10
  });

  useEffect(() => {
    loadCompanyData();
  }, [id]);

  const loadCompanyData = () => {
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const foundCompany = storedCompanies.find(c => c.id === id);
    setCompany(foundCompany);
    
    if (foundCompany) {
      analyzeHistoricalData(foundCompany);
      calculateDCF(foundCompany);
    }
    
    setIsLoading(false);
  };

  const analyzeHistoricalData = (companyData) => {
    const years = companyData.years || [];
    if (years.length === 0) return;

    const historical = calculateHistoricalMetrics(companyData, years);
    setHistoricalMetrics(historical);

    // Auto-populate assumptions based on historical data
    const latestYear = years[years.length - 1];
    const data = extractFinancialData(companyData, latestYear);
    
    // Calculate sales/capital ratio
    let salesCapitalRatio = 5.0;
    if (data.investedCapital && data.investedCapital !== 0) {
      salesCapitalRatio = data.revenue / data.investedCapital;
    }

    setAssumptions(prev => ({
      ...prev,
      revenueGrowthRate: historical.avgRevenueGrowth > 0 && historical.avgRevenueGrowth < 50 
        ? Math.round(historical.avgRevenueGrowth) 
        : 8,
      ebitMargin: historical.avgEBITMargin > 0 && historical.avgEBITMargin < 100 
        ? Math.round(historical.avgEBITMargin) 
        : 15,
      salesCapitalRatio: salesCapitalRatio > 0 ? parseFloat(salesCapitalRatio.toFixed(1)) : 5.0,
      taxRate: data.taxRate > 0 && data.taxRate < 100 ? Math.round(data.taxRate) : 25
    }));
  };

  const calculateDCF = (companyData, customAssumptions = null) => {
    const years = companyData.years || [];
    const latestYear = years[years.length - 1];
    
    if (!latestYear) {
      setDcfData(null);
      return;
    }

    // Extract financial data
    const data = extractFinancialData(companyData, latestYear);
    
    if (!data.revenue || !data.ebit) {
      setDcfData(null);
      return;
    }

    // Get current assumptions
    const currentAssumptions = customAssumptions || assumptions;

    try {
      // Generate DCF projections
      const dcf = generateDCFProjections({
        baseRevenue: data.revenue,
        baseEBIT: data.ebit,
        baseInvestedCapital: data.investedCapital || data.revenue / currentAssumptions.salesCapitalRatio,
        revenueGrowthRate: currentAssumptions.revenueGrowthRate,
        ebitMargin: currentAssumptions.ebitMargin,
        salesCapitalRatio: currentAssumptions.salesCapitalRatio,
        costOfCapital: currentAssumptions.costOfCapital,
        terminalGrowthRate: currentAssumptions.terminalGrowthRate,
        taxRate: currentAssumptions.taxRate,
        projectionYears: currentAssumptions.projectionYears,
        cash: data.cash,
        debt: data.debt,
        investments: data.investments,
        minorityInterest: data.minorityInterest,
        sharesOutstanding: data.sharesOutstanding || 100000000,
        currentPrice: parseFloat(companyData.marketData?.sharePrice) || 0
      });

      setDcfData(dcf);
    } catch (error) {
      console.error('DCF Calculation Error:', error);
      setDcfData(null);
    }
  };

  const handleAssumptionChange = (key, value) => {
    const newAssumptions = {
      ...assumptions,
      [key]: parseFloat(value) || 0
    };
    setAssumptions(newAssumptions);
    
    // Recalculate DCF with new assumptions
    if (company) {
      calculateDCF(company, newAssumptions);
    }
  };

  const formatNumber = (value, decimals = 2, prefix = '$') => {
    if (value === null || value === undefined || isNaN(value)) return '-';
    const num = parseFloat(value);
    
    if (Math.abs(num) >= 1000000000) {
      return `${prefix}${(num / 1000000000).toFixed(decimals)}B`;
    }
    if (Math.abs(num) >= 1000000) {
      return `${prefix}${(num / 1000000).toFixed(decimals)}M`;
    }
    if (Math.abs(num) >= 1000) {
      return `${prefix}${(num / 1000).toFixed(decimals)}K`;
    }
    return `${prefix}${num.toFixed(decimals)}`;
  };

  const formatPercentage = (value, decimals = 1) => {
    if (value === null || value === undefined || isNaN(value)) return '-';
    return `${parseFloat(value).toFixed(decimals)}%`;
  };

  const getMarginOfSafetyColor = (margin) => {
    if (!margin || isNaN(margin)) return 'text-gray-600';
    if (margin > 30) return 'text-green-600';
    if (margin > 0) return 'text-blue-600';
    if (margin > -20) return 'text-orange-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="w-full px-6 py-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="w-full px-6 py-6">
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Company Not Found</h3>
          <Link to="/dashboard/companies" className="text-blue-600 hover:underline">
            Back to Companies List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-full mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link to={`/dashboard/companies/${id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700 mb-3 inline-block">
          ← Back to Company Profile
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Valuation (DCF)</h1>
            <p className="text-base text-gray-600">
          {company.companyInfo?.name || 'Unnamed Company'} • Discounted Cash Flow Analysis
        </p>
          </div>
          <button
            onClick={() => setShowAssumptions(!showAssumptions)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Settings className="h-4 w-4" />
            <span>Edit Assumptions</span>
            {showAssumptions ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Assumptions Panel */}
      {showAssumptions && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-5">DCF Assumptions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Revenue Growth Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={assumptions.revenueGrowthRate}
                onChange={(e) => handleAssumptionChange('revenueGrowthRate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {historicalMetrics && (
                <p className="text-xs text-gray-500 mt-1.5 font-medium">
                  Historical avg: {formatPercentage(historicalMetrics.avgRevenueGrowth)}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">EBIT Margin (%)</label>
              <input
                type="number"
                step="0.1"
                value={assumptions.ebitMargin}
                onChange={(e) => handleAssumptionChange('ebitMargin', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {historicalMetrics && (
                <p className="text-xs text-gray-500 mt-1.5 font-medium">
                  Historical avg: {formatPercentage(historicalMetrics.avgEBITMargin)}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sales/Capital Ratio</label>
              <input
                type="number"
                step="0.1"
                value={assumptions.salesCapitalRatio}
                onChange={(e) => handleAssumptionChange('salesCapitalRatio', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cost of Capital (%)</label>
              <input
                type="number"
                step="0.1"
                value={assumptions.costOfCapital}
                onChange={(e) => handleAssumptionChange('costOfCapital', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Terminal Growth Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={assumptions.terminalGrowthRate}
                onChange={(e) => handleAssumptionChange('terminalGrowthRate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tax Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={assumptions.taxRate}
                onChange={(e) => handleAssumptionChange('taxRate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Projection Years</label>
              <input
                type="number"
                min="5"
                max="20"
                value={assumptions.projectionYears}
                onChange={(e) => handleAssumptionChange('projectionYears', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Key Results */}
      {dcfData ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-blue-900">Enterprise Value</span>
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-blue-900">
                {formatNumber(dcfData.enterpriseValue)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-purple-900">Equity Value</span>
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-purple-900">
                {formatNumber(dcfData.equityValue)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-green-900">Fair Value per Share</span>
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-green-900">
                ${dcfData.fairValuePerShare.toFixed(2)}
              </p>
              {dcfData.capitalStructure.currentPrice > 0 && (
                <p className={`text-sm mt-2 font-semibold ${
                  dcfData.fairValuePerShare > dcfData.capitalStructure.currentPrice
                    ? 'text-green-700'
                    : 'text-red-700'
                }`}>
                  Current: ${dcfData.capitalStructure.currentPrice.toFixed(2)}
                </p>
              )}
            </div>

            <div className={`bg-gradient-to-br rounded-xl p-5 shadow-sm border ${
              dcfData.marginOfSafety > 30 ? 'from-green-50 to-green-100 border-green-200' :
              dcfData.marginOfSafety > 0 ? 'from-blue-50 to-blue-100 border-blue-200' :
              dcfData.marginOfSafety > -20 ? 'from-orange-50 to-orange-100 border-orange-200' :
              'from-red-50 to-red-100 border-red-200'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-sm font-semibold ${
                  dcfData.marginOfSafety > 30 ? 'text-green-900' :
                  dcfData.marginOfSafety > 0 ? 'text-blue-900' :
                  dcfData.marginOfSafety > -20 ? 'text-orange-900' :
                  'text-red-900'
                }`}>Margin of Safety</span>
                <AlertCircle className={`h-6 w-6 ${
                  dcfData.marginOfSafety > 30 ? 'text-green-600' :
                  dcfData.marginOfSafety > 0 ? 'text-blue-600' :
                  dcfData.marginOfSafety > -20 ? 'text-orange-600' :
                  'text-red-600'
                }`} />
              </div>
              <p className={`text-3xl font-bold ${
                dcfData.marginOfSafety > 30 ? 'text-green-900' :
                dcfData.marginOfSafety > 0 ? 'text-blue-900' :
                dcfData.marginOfSafety > -20 ? 'text-orange-900' :
                'text-red-900'
              }`}>
                {formatPercentage(dcfData.marginOfSafety, 1)}
              </p>
              <p className={`text-sm mt-2 font-semibold ${
                dcfData.marginOfSafety > 30 ? 'text-green-700' :
                dcfData.marginOfSafety > 0 ? 'text-blue-700' :
                dcfData.marginOfSafety > -20 ? 'text-orange-700' :
                'text-red-700'
              }`}>
                {dcfData.marginOfSafety > 30 ? 'Strong Buy' : 
                 dcfData.marginOfSafety > 0 ? 'Undervalued' : 
                 dcfData.marginOfSafety > -20 ? 'Slightly Overvalued' : 'Overvalued'}
              </p>
            </div>
          </div>

          {/* Detailed Projections Table */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-5">Annual Projections & Free Cash Flow</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-800">Year</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">Revenue</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">EBIT</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">EBIT Margin</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">EBIT(1-t)</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">Reinvestment</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">FCF</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">Discount Rate</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">PV of FCF</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-gray-800">ROIC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {dcfData.projections.map((proj, idx) => (
                    <tr key={idx} className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">Year {proj.year}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-800">{formatNumber(proj.revenue, 1)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-800">{formatNumber(proj.ebit, 1)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{formatPercentage(proj.ebitMargin)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-800">{formatNumber(proj.nopat, 1)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{formatNumber(proj.reinvestment, 1)}</td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-blue-700">{formatNumber(proj.fcf, 1)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{proj.discountFactor.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-blue-600">{formatNumber(proj.pv, 1)}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{formatPercentage(proj.roic)}</td>
                    </tr>
                  ))}
                  <tr className="bg-gradient-to-r from-blue-50 to-blue-100 border-t-2 border-blue-300">
                    <td colSpan="8" className="px-4 py-3.5 text-right text-sm font-bold text-gray-900">Sum of PV of FCF</td>
                    <td className="px-4 py-3.5 text-right text-base font-bold text-blue-700">{formatNumber(dcfData.sumPVFCF)}</td>
                    <td></td>
                  </tr>
                  <tr className="bg-gradient-to-r from-purple-50 to-purple-100">
                    <td colSpan="8" className="px-4 py-3.5 text-right text-sm font-bold text-gray-900">Terminal Value (PV)</td>
                    <td className="px-4 py-3.5 text-right text-base font-bold text-purple-700">{formatNumber(dcfData.pvTerminalValue)}</td>
                    <td></td>
                  </tr>
                  <tr className="bg-gradient-to-r from-green-50 to-green-100 border-t-2 border-green-400">
                    <td colSpan="8" className="px-4 py-4 text-right text-base font-bold text-gray-900">Enterprise Value</td>
                    <td className="px-4 py-4 text-right text-lg font-bold text-green-700">{formatNumber(dcfData.enterpriseValue)}</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Valuation Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Value Bridge */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-5">Valuation Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2.5 border-b border-gray-200">
                  <span className="text-sm font-medium text-gray-700">Present Value of FCF</span>
                  <span className="text-base font-bold text-gray-900">{formatNumber(dcfData.sumPVFCF)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-gray-200">
                  <span className="text-sm font-medium text-gray-700">PV of Terminal Value</span>
                  <span className="text-base font-bold text-gray-900">{formatNumber(dcfData.pvTerminalValue)}</span>
                </div>
                <div className="flex justify-between items-center py-3 border-2 border-blue-300 bg-gradient-to-r from-blue-50 to-blue-100 px-3 rounded-lg">
                  <span className="text-base font-bold text-blue-900">Enterprise Value</span>
                  <span className="text-lg font-bold text-blue-700">{formatNumber(dcfData.enterpriseValue)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-sm font-medium text-gray-700">+ Cash</span>
                  <span className="text-sm font-semibold text-gray-900">{formatNumber(dcfData.capitalStructure.cash)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-sm font-medium text-gray-700">+ Investments</span>
                  <span className="text-sm font-semibold text-gray-900">{formatNumber(dcfData.capitalStructure.investments)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-sm font-medium text-gray-700">- Debt</span>
                  <span className="text-sm font-semibold text-red-600">({formatNumber(dcfData.capitalStructure.debt)})</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-gray-200">
                  <span className="text-sm font-medium text-gray-700">- Minority Interest</span>
                  <span className="text-sm font-semibold text-red-600">({formatNumber(dcfData.capitalStructure.minorityInterest)})</span>
                </div>
                <div className="flex justify-between items-center py-3 border-2 border-purple-300 bg-gradient-to-r from-purple-50 to-purple-100 px-3 rounded-lg">
                  <span className="text-base font-bold text-purple-900">Equity Value</span>
                  <span className="text-lg font-bold text-purple-700">{formatNumber(dcfData.equityValue)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-gray-200">
                  <span className="text-sm font-medium text-gray-700">÷ Shares Outstanding</span>
                  <span className="text-sm font-semibold text-gray-900">{formatNumber(dcfData.capitalStructure.sharesOutstanding, 0, '')}</span>
                </div>
                <div className="flex justify-between items-center py-4 bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-300 px-3 rounded-lg">
                  <span className="text-lg font-bold text-green-900">Fair Value per Share</span>
                  <span className="text-2xl font-bold text-green-700">${dcfData.fairValuePerShare.toFixed(2)}</span>
                </div>
                {dcfData.capitalStructure.currentPrice > 0 && (
                  <>
                    <div className="flex justify-between items-center py-2.5">
                      <span className="text-sm font-medium text-gray-700">Current Price</span>
                      <span className="text-base font-bold text-gray-900">${dcfData.capitalStructure.currentPrice.toFixed(2)}</span>
                    </div>
                    <div className={`flex justify-between items-center py-3 px-3 rounded-lg border-2 ${
                      dcfData.marginOfSafety > 30 ? 'bg-gradient-to-r from-green-50 to-green-100 border-green-300' :
                      dcfData.marginOfSafety > 0 ? 'bg-gradient-to-r from-blue-50 to-blue-100 border-blue-300' :
                      dcfData.marginOfSafety > -20 ? 'bg-gradient-to-r from-orange-50 to-orange-100 border-orange-300' :
                      'bg-gradient-to-r from-red-50 to-red-100 border-red-300'
                    }`}>
                      <span className={`text-base font-bold ${
                        dcfData.marginOfSafety > 30 ? 'text-green-900' :
                        dcfData.marginOfSafety > 0 ? 'text-blue-900' :
                        dcfData.marginOfSafety > -20 ? 'text-orange-900' :
                        'text-red-900'
                      }`}>Margin of Safety</span>
                      <span className={`text-lg font-bold ${
                        dcfData.marginOfSafety > 30 ? 'text-green-700' :
                        dcfData.marginOfSafety > 0 ? 'text-blue-700' :
                        dcfData.marginOfSafety > -20 ? 'text-orange-700' :
                        'text-red-700'
                      }`}>
                        {formatPercentage(dcfData.marginOfSafety, 1)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right: Key Assumptions Display */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-5">Key Assumptions</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
                    <span className="text-sm font-semibold text-blue-900 block mb-1">Revenue Growth</span>
                    <p className="text-2xl font-bold text-blue-800">
                      {formatPercentage(dcfData.assumptions.revenueGrowthRate)}
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg">
                    <span className="text-sm font-semibold text-green-900 block mb-1">EBIT Margin</span>
                    <p className="text-2xl font-bold text-green-800">
                      {formatPercentage(dcfData.assumptions.ebitMargin)}
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg">
                    <span className="text-sm font-semibold text-purple-900 block mb-1">Cost of Capital</span>
                    <p className="text-2xl font-bold text-purple-800">
                      {formatPercentage(dcfData.assumptions.costOfCapital)}
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg">
                    <span className="text-sm font-semibold text-orange-900 block mb-1">Terminal Growth</span>
                    <p className="text-2xl font-bold text-orange-800">
                      {formatPercentage(dcfData.assumptions.terminalGrowthRate)}
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200 rounded-lg">
                    <span className="text-sm font-semibold text-pink-900 block mb-1">Tax Rate</span>
                    <p className="text-2xl font-bold text-pink-800">
                      {formatPercentage(dcfData.assumptions.taxRate)}
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-lg">
                    <span className="text-sm font-semibold text-indigo-900 block mb-1">Sales/Capital Ratio</span>
                    <p className="text-2xl font-bold text-indigo-800">
                      {dcfData.assumptions.salesCapitalRatio.toFixed(1)}x
                    </p>
                  </div>
                </div>

                {historicalMetrics && (
                  <div className="mt-6 p-5 bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 rounded-lg">
                    <h3 className="text-base font-bold text-blue-900 mb-4">Historical Averages</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-blue-800 font-semibold block mb-1">Revenue Growth</span>
                        <span className="text-lg font-bold text-blue-900">{formatPercentage(historicalMetrics.avgRevenueGrowth)}</span>
                      </div>
                      <div>
                        <span className="text-blue-800 font-semibold block mb-1">EBIT Margin</span>
                        <span className="text-lg font-bold text-blue-900">{formatPercentage(historicalMetrics.avgEBITMargin)}</span>
                      </div>
                      <div>
                        <span className="text-blue-800 font-semibold block mb-1">ROIC</span>
                        <span className="text-lg font-bold text-blue-900">{formatPercentage(historicalMetrics.avgROIC)}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-4 p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-700 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-yellow-900">
                      <p className="font-bold mb-1.5">Assumptions Impact Valuation</p>
                      <p className="font-medium">Small changes in growth rates and discount rates can significantly affect the fair value calculation. Use the "Edit Assumptions" button to explore different scenarios.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Insufficient Data</h3>
          <p className="text-sm text-gray-600 mb-4">
            Unable to calculate DCF valuation. Please ensure the following data is available:
          </p>
          <ul className="text-sm text-gray-600 text-left max-w-md mx-auto mb-4">
            <li>• Revenue (historical)</li>
            <li>• EBIT (historical)</li>
            <li>• Invested Capital</li>
            <li>• Shares Outstanding</li>
          </ul>
          <Link to={`/dashboard/companies/${id}`} className="text-blue-600 hover:underline">
            Back to Company Profile
          </Link>
        </div>
      )}
    </div>
  );
};

export default ValuationDCF;

