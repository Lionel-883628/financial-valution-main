import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Building2, TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';
import { calculateDashboardMetrics, calculateRealRatios, calculateRealDCF } from '../../utils/realDataCalculations';
import MarketPageHeader from '../../components/MarketPageHeader';

const CompanyAnalysis = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [ratios, setRatios] = useState(null);
  const [dcf, setDcf] = useState(null);

  useEffect(() => {
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    setCompanies(storedCompanies);
    
    if (storedCompanies.length > 0 && !selectedCompany) {
      // If user is logged in, try to find their company, otherwise use first available
      const company = (user?.companyId && storedCompanies.find(c => c.id === user.companyId)) || storedCompanies[0];
      setSelectedCompany(company);
      loadCompanyData(company);
    }
  }, [user]);

  const loadCompanyData = (company) => {
    if (company && company.financialStatements) {
      const calculatedMetrics = calculateDashboardMetrics(company);
      const calculatedRatios = calculateRealRatios(company);
      const calculatedDCF = calculateRealDCF(company);
      setMetrics(calculatedMetrics);
      setRatios(calculatedRatios);
      setDcf(calculatedDCF);
    }
  };

  const handleCompanyChange = (companyId) => {
    const company = companies.find(c => c.id === companyId);
    setSelectedCompany(company);
    loadCompanyData(company);
  };

  if (!selectedCompany) {
    return (
      <MarketPageHeader 
        title="Company Analysis"
        subtitle="Comprehensive financial analysis for Zimbabwe Stock Exchange listed companies"
        fullWidth={true}
      >
        <div className="w-full">
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Companies Available</h3>
            <p className="text-gray-600">Please add company data to view analysis</p>
          </div>
        </div>
      </MarketPageHeader>
    );
  }

  return (
    <MarketPageHeader 
      title="Company Analysis"
      subtitle="Comprehensive financial analysis for Zimbabwe Stock Exchange listed companies"
    >
      <div className="w-full">

      {/* Company Selector */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Company</label>
        <select
          value={selectedCompany.id}
          onChange={(e) => handleCompanyChange(e.target.value)}
          className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {companies.map(company => (
            <option key={company.id} value={company.id}>
              {company.companyInfo?.name || company.name || 'Unknown Company'}
            </option>
          ))}
        </select>
      </div>

      {/* Company Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Company</div>
          <div className="text-lg font-bold text-gray-900">
            {selectedCompany.companyInfo?.name || selectedCompany.name}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            Ticker: {selectedCompany.companyInfo?.ticker || 'N/A'}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Market Cap</div>
          <div className="text-lg font-bold text-gray-900">
            {selectedCompany.marketData?.marketCap || 'N/A'}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            Exchange: {selectedCompany.companyInfo?.exchange || 'ZSE'}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">Current Price</div>
          <div className="text-lg font-bold text-gray-900">
            ZWL {selectedCompany.marketData?.sharePrice || '0.00'}
          </div>
          <div className={`text-sm mt-1 flex items-center gap-1 ${
            parseFloat(selectedCompany.marketData?.percentageChange || 0) >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {parseFloat(selectedCompany.marketData?.percentageChange || 0) >= 0 ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
            {selectedCompany.marketData?.percentageChange || '0.00'}%
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">52-Week Range</div>
          <div className="text-lg font-bold text-gray-900">
            {selectedCompany.marketData?.week52Range || 'N/A'}
          </div>
        </div>
      </div>

      {/* Financial Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Performance</h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-600">Latest Revenue</div>
                <div className="text-2xl font-bold text-gray-900">
                  ZWL {metrics.revenue?.[metrics.revenue.length - 1]?.toLocaleString() || '0'}M
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Revenue Growth</div>
                <div className="text-xl font-semibold text-green-600">
                  {metrics.revenueGrowth?.toFixed(2) || '0.00'}%
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Profitability</h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-600">Net Profit Margin</div>
                <div className="text-2xl font-bold text-gray-900">
                  {ratios?.netProfitMargin?.toFixed(2) || '0.00'}%
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">EBIT Margin</div>
                <div className="text-xl font-semibold text-blue-600">
                  {ratios?.ebitMargin?.toFixed(2) || '0.00'}%
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Valuation</h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-600">DCF Fair Value</div>
                <div className="text-2xl font-bold text-gray-900">
                  ZWL {dcf?.fairValuePerShare?.toFixed(2) || '0.00'}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Current Price</div>
                <div className="text-xl font-semibold text-gray-700">
                  ZWL {selectedCompany.marketData?.sharePrice || '0.00'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Key Ratios */}
      {ratios && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Financial Ratios</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-600">ROE</div>
              <div className="text-xl font-bold text-gray-900">{ratios.roe?.toFixed(2) || '0.00'}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">ROIC</div>
              <div className="text-xl font-bold text-gray-900">{ratios.roic?.toFixed(2) || '0.00'}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Debt/Equity</div>
              <div className="text-xl font-bold text-gray-900">{ratios.debtToEquity?.toFixed(2) || '0.00'}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Current Ratio</div>
              <div className="text-xl font-bold text-gray-900">{ratios.currentRatio?.toFixed(2) || '0.00'}</div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => navigate('/dashboard/valuation')}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          View Detailed Valuation
        </button>
        <button
          onClick={() => navigate('/dashboard/financial-performance')}
          className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
        >
          Financial Performance
        </button>
        <button
          onClick={() => navigate('/dashboard/ratio-analysis')}
          className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
        >
          Ratio Analysis
        </button>
      </div>
      </div>
    </MarketPageHeader>
  );
};

export default CompanyAnalysis;

