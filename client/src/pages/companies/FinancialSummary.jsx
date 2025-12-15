import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';

const FinancialSummary = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCompanyData();
  }, [id]);

  const loadCompanyData = () => {
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const foundCompany = storedCompanies.find(c => c.id === id);
    setCompany(foundCompany);
    setIsLoading(false);
  };

  // Format number with commas (matching the image format)
  const formatNumber = (value) => {
    if (value === '' || value === null || value === undefined || value === '-') return '-';
    const num = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(num)) return '-';
    
    // FIXED: Properly preserve negative sign
    const formatted = Math.abs(num).toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    return num < 0 ? `-${formatted}` : formatted;
  };

  // Get value from financial data
  const getValue = (metricName, year) => {
    if (!company?.financialData) return '';
    const metric = company.financialData.find(m => 
      m.name?.toLowerCase().includes(metricName.toLowerCase())
    );
    const value = metric?.values?.[year];
    return value === '' || value === null || value === undefined ? '' : value;
  };

  const calculateGrowth = (current, previous) => {
    if (!current || !previous || isNaN(current) || isNaN(previous)) return null;
    const curr = parseFloat(current);
    const prev = parseFloat(previous);
    if (prev === 0) return null;
    return ((curr - prev) / prev) * 100;
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-full mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="p-6 max-w-full mx-auto">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12 text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Company Not Found</h3>
          <Link to="/dashboard/companies" className="text-blue-600 hover:underline font-medium">
            Back to Companies List
          </Link>
        </div>
      </div>
    );
  }

  // Default years (FY2016 to FY2023)
  const defaultYears = ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'];
  const years = company.years && company.years.length > 0 ? company.years : defaultYears;

  // Income Statement metrics
  const incomeStatementMetrics = [
    { key: 'revenue', label: 'Revenue' },
    { key: 'gross profit', label: 'Gross Profit' },
    { key: 'ebit', label: 'EBIT' },
    { key: 'net profit', label: 'Net Profit' }
  ];

  // Cashflow Statement metrics
  const cashflowMetrics = [
    { key: 'net operating cashflow', label: 'Net cashflow from operations' },
    { key: 'cash and cash equivalents', label: 'Cash and cash equivalents' },
    { key: 'free cash flow', label: 'Free cashflow' },
    { key: 'capex', label: 'Capex' }
  ];

  // Balance Sheet metrics
  const balanceSheetMetrics = [
    { key: 'non current assets', label: 'Non Current Assets' },
    { key: 'current assets', label: 'Current Assets' },
    { key: 'intangible assets', label: 'Intangible Assets' },
    { key: 'short term debt', label: 'Short-term debt' },
    { key: 'long term debt', label: 'Long-term debt' },
    { key: 'non current liabilities', label: 'Non Current Liabilities' },
    { key: 'current liabilities', label: 'Current liabilities' },
    { key: 'equity', label: 'Equity' }
  ];

  return (
    <div className="p-6 max-w-full mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link to={`/dashboard/companies/${id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700 mb-3 inline-block">
          ← Back to Company Profile
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Summary</h1>
        <p className="text-base text-gray-600">
          {company.companyInfo?.name || 'Unnamed Company'}
        </p>
      </div>

      {/* Financial Summary Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            {/* Header Row */}
            <thead>
              <tr>
                <th className="border-b-2 border-r-2 border-gray-300 px-5 py-4 text-left text-sm font-bold bg-gradient-to-r from-blue-900 to-blue-800 text-white min-w-[250px] sticky left-0 z-10">
                  {company.companyInfo?.name?.toUpperCase() || 'COMPANY NAME'}
                </th>
                {years.map(year => (
                  <th key={year} className="border-b-2 border-r-2 border-gray-300 px-4 py-4 text-center text-sm font-bold bg-gradient-to-r from-blue-900 to-blue-800 text-white min-w-[120px] last:border-r-0">
                    FY{year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* INCOME STATEMENT Section */}
              <tr>
                <td colSpan={years.length + 1} className="border-b border-gray-200 px-5 py-3 text-base font-bold bg-gradient-to-r from-blue-700 to-blue-600 text-white">
                  INCOME STATEMENT
                </td>
              </tr>
              {incomeStatementMetrics.map((metric, idx) => (
                <tr key={idx} className="hover:bg-blue-50 transition-colors">
                  <td className="border-b border-r-2 border-gray-200 px-5 py-3 bg-gray-50 text-sm font-semibold text-left sticky left-0 z-10">
                    {metric.label}
                  </td>
                  {years.map(year => {
                    const value = getValue(metric.key, year);
                    const numValue = typeof value === 'number' ? value : parseFloat(value);
                    const isNegative = numValue < 0;
                    return (
                      <td key={year} className={`border-b border-r border-gray-200 px-4 py-3 text-right text-sm font-medium last:border-r-0 ${isNegative ? 'text-red-600' : 'text-gray-900'}`}>
                        {formatNumber(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* CASHFLOW STATEMENT Section */}
              <tr>
                <td colSpan={years.length + 1} className="border-b border-gray-200 px-5 py-3 text-base font-bold bg-gradient-to-r from-green-700 to-green-600 text-white">
                  CASHFLOW STATEMENT
                </td>
              </tr>
              {cashflowMetrics.map((metric, idx) => (
                <tr key={idx} className="hover:bg-green-50 transition-colors">
                  <td className="border-b border-r-2 border-gray-200 px-5 py-3 bg-gray-50 text-sm font-semibold text-left sticky left-0 z-10">
                    {metric.label}
                  </td>
                  {years.map(year => {
                    const value = getValue(metric.key, year);
                    const numValue = typeof value === 'number' ? value : parseFloat(value);
                    const isNegative = numValue < 0;
                    return (
                      <td key={year} className={`border-b border-r border-gray-200 px-4 py-3 text-right text-sm font-medium last:border-r-0 ${isNegative ? 'text-red-600' : 'text-gray-900'}`}>
                        {formatNumber(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* BALANCE SHEET Section */}
              <tr>
                <td colSpan={years.length + 1} className="border-b border-gray-200 px-5 py-3 text-base font-bold bg-gradient-to-r from-purple-700 to-purple-600 text-white">
                  BALANCE SHEET
                </td>
              </tr>
              {balanceSheetMetrics.map((metric, idx) => (
                <tr key={idx} className="hover:bg-purple-50 transition-colors">
                  <td className="border-b border-r-2 border-gray-200 px-5 py-3 bg-gray-50 text-sm font-semibold text-left sticky left-0 z-10">
                    {metric.label}
                  </td>
                  {years.map(year => {
                    const value = getValue(metric.key, year);
                    const numValue = typeof value === 'number' ? value : parseFloat(value);
                    const isNegative = numValue < 0;
                    return (
                      <td key={year} className={`border-b border-r border-gray-200 px-4 py-3 text-right text-sm font-medium last:border-r-0 ${isNegative ? 'text-red-600' : 'text-gray-900'}`}>
                        {formatNumber(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinancialSummary;

