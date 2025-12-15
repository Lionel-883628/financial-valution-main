import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  TrendingUp, 
  Calculator, 
  Save, 
  Download, 
  RefreshCw, 
  BarChart3, 
  LineChart, 
  DollarSign,
  Percent,
  Target,
  Settings,
  Info,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Calendar,
  Layers,
  Zap
} from 'lucide-react';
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
import * as XLSX from 'xlsx';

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

const FinancialForecasting = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('revenue');
  const [forecastYears, setForecastYears] = useState(5);
  const [historicalYears, setHistoricalYears] = useState([]);
  const [baseYear, setBaseYear] = useState(null);
  
  // Forecast Assumptions
  const [assumptions, setAssumptions] = useState({
    // Revenue Drivers
    revenueGrowthMethod: 'cagr', // 'cagr', 'custom', 'segment'
    revenueCAGR: 5.0,
    customGrowthRates: [],
    segmentData: [],
    
    // Operating Margins
    grossMargin: 40.0,
    grossMarginTrend: 0.0, // Annual change in bps
    sgaAsPercentRevenue: 15.0,
    sgaTrend: -0.1, // Annual improvement
    rdAsPercentRevenue: 5.0,
    rdTrend: 0.0,
    otherOpexPercent: 2.0,
    
    // Depreciation & Amortization
    daMethod: 'percentPPE', // 'percentPPE', 'percentCapex', 'percentRevenue'
    daPercentPPE: 10.0,
    daPercentCapex: 100.0,
    daPercentRevenue: 3.0,
    
    // Working Capital
    dso: 45, // Days Sales Outstanding
    dio: 60, // Days Inventory Outstanding
    dpo: 30, // Days Payable Outstanding
    
    // CAPEX
    capexMethod: 'percentRevenue', // 'percentRevenue', 'growthMaintenance', 'custom'
    capexPercentRevenue: 8.0,
    maintenanceCapex: 3.0,
    growthCapex: 5.0,
    
    // Taxes
    taxMethod: 'effectiveRate', // 'effectiveRate', 'statutory'
    effectiveTaxRate: 30.0,
    statutoryRate: 35.0
  });
  
  const [historicalData, setHistoricalData] = useState(null);
  const [projections, setProjections] = useState([]);
  const [showSettings, setShowSettings] = useState(false);

  // Load historical data and initialize
  const loadHistoricalData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    
    if (!company || !company.financialStatements) return;
    
    const years = company.years || [];
    const statements = company.financialStatements;
    
    if (years.length === 0) return;
    
    // Extract historical data
    const incomeStatement = statements.incomestatement || [];
    const balanceSheet = statements.balancesheet || [];
    
    const getData = (arr, metricName, years) => {
      // Try exact match first, then includes match
      let row = arr.find(r => r.name?.toLowerCase() === metricName.toLowerCase());
      if (!row) {
        row = arr.find(r => r.name?.toLowerCase().includes(metricName.toLowerCase()));
      }
      
      if (!row || !row.values) {
        console.log(`⚠️ Row not found for: "${metricName}"`);
        return years.map(() => 0);
      }
      
      console.log(`✅ Found row for "${metricName}": ${row.name}`);
      
      // Handle both array and object formats
      if (Array.isArray(row.values)) {
        return years.map((year, idx) => parseFloat(row.values[idx]) || 0);
      } else {
        // Object format with year keys
        return years.map(year => parseFloat(row.values[year]) || 0);
      }
    };
    
    const historical = {
      years,
      revenue: getData(incomeStatement, 'Revenue', years),
      cogs: getData(incomeStatement, 'Cost of sales', years),
      sga: getData(incomeStatement, 'Administration expenses', years), // Changed from 'selling'
      rd: getData(incomeStatement, 'Research', years),
      otherOpex: getData(incomeStatement, 'Other operating', years),
      ebit: getData(incomeStatement, 'Earnings before interest and tax (EBIT)', years),
      depreciation: getData(incomeStatement, 'Depreciation', years),
      tax: getData(incomeStatement, 'Tax', years), // Changed from 'taxation'
      netIncome: getData(incomeStatement, 'Profit for the year', years),
      ppe: getData(balanceSheet, 'PPE', years),
      inventory: getData(balanceSheet, 'Inventories', years),
      receivables: getData(balanceSheet, 'Trade and other receivables', years), // More specific
      payables: getData(balanceSheet, 'Trade and other payables', years), // More specific
      totalAssets: getData(balanceSheet, 'Total Assets', years),
      totalEquity: getData(balanceSheet, 'Total Equity', years)
    };
    
    console.log('📊 Financial Forecasting - Loaded Historical Data:');
    console.log('  Years:', years);
    console.log('  Revenue:', historical.revenue);
    console.log('  EBIT:', historical.ebit);
    console.log('  Net Income:', historical.netIncome);
    console.log('  Total Assets:', historical.totalAssets);
    
    setHistoricalData(historical);
    setHistoricalYears(years);
    
    // Set base year (latest historical year)
    const latestYear = parseInt(years[years.length - 1]);
    setBaseYear(latestYear);
    
    // Calculate historical margins and set as defaults
    const latestRevenue = historical.revenue[historical.revenue.length - 1];
    const latestCOGS = historical.cogs[historical.cogs.length - 1];
    const latestSGA = historical.sga[historical.sga.length - 1];
    const latestRD = historical.rd[historical.rd.length - 1];
    const latestTax = Math.abs(historical.tax[historical.tax.length - 1]); // Tax is negative
    const latestEBIT = historical.ebit[historical.ebit.length - 1];
    const latestDepreciation = historical.depreciation[historical.depreciation.length - 1];
    const latestPPE = historical.ppe[historical.ppe.length - 1];
    
    if (latestRevenue > 0) {
      const calculatedTaxRate = latestEBIT > 0 ? (latestTax / latestEBIT) * 100 : 30.0;
      const calculatedDARate = latestPPE > 0 ? (latestDepreciation / latestPPE) * 100 : 10.0;
      
      console.log('📊 Calculated Assumptions from Historical Data:');
      console.log('  Gross Margin:', ((latestRevenue - latestCOGS) / latestRevenue) * 100);
      console.log('  SG&A % Revenue:', (latestSGA / latestRevenue) * 100);
      console.log('  R&D % Revenue:', (latestRD / latestRevenue) * 100);
      console.log('  Effective Tax Rate:', calculatedTaxRate);
      console.log('  D&A % of PPE:', calculatedDARate);
      
      setAssumptions(prev => ({
        ...prev,
        grossMargin: ((latestRevenue - latestCOGS) / latestRevenue) * 100,
        sgaAsPercentRevenue: (latestSGA / latestRevenue) * 100,
        rdAsPercentRevenue: (latestRD / latestRevenue) * 100,
        effectiveTaxRate: calculatedTaxRate,
        daPercentPPE: calculatedDARate
      }));
    }
  }, [user]);

  useEffect(() => {
    loadHistoricalData();
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading financial forecasting');
      loadHistoricalData();
    };
    
    // Listen for financial data updates
    const handleDataUpdate = () => {
      loadHistoricalData();
    };
    
    window.addEventListener('companySwitched', handleCompanySwitch);
    window.addEventListener('financialDataUpdated', handleDataUpdate);
    return () => {
      window.removeEventListener('companySwitched', handleCompanySwitch);
      window.removeEventListener('financialDataUpdated', handleDataUpdate);
    };
  }, [loadHistoricalData]);

  // Calculate projections
  const calculateProjections = useCallback(() => {
    if (!historicalData || !baseYear) return;
    
    const projectionYears = [];
    for (let i = 1; i <= forecastYears; i++) {
      projectionYears.push(baseYear + i);
    }
    
    const latestRevenue = historicalData.revenue[historicalData.revenue.length - 1];
    const latestPPE = historicalData.ppe[historicalData.ppe.length - 1];
    
    const forecasts = [];
    let previousRevenue = latestRevenue;
    let previousNWC = 0;
    
    projectionYears.forEach((year, idx) => {
      // 1. REVENUE PROJECTION
      let revenue;
      if (assumptions.revenueGrowthMethod === 'cagr') {
        revenue = previousRevenue * (1 + assumptions.revenueCAGR / 100);
      } else if (assumptions.revenueGrowthMethod === 'custom' && assumptions.customGrowthRates[idx]) {
        revenue = previousRevenue * (1 + assumptions.customGrowthRates[idx] / 100);
      } else {
        revenue = previousRevenue * 1.05; // Default 5%
      }
      
      // 2. COST OF GOODS SOLD
      const grossMarginForYear = assumptions.grossMargin + (assumptions.grossMarginTrend * (idx + 1));
      const grossProfit = revenue * (grossMarginForYear / 100);
      const cogs = revenue - grossProfit;
      
      // 3. OPERATING EXPENSES
      const sgaPercent = assumptions.sgaAsPercentRevenue + (assumptions.sgaTrend * (idx + 1));
      const sga = revenue * (sgaPercent / 100);
      
      const rdPercent = assumptions.rdAsPercentRevenue + (assumptions.rdTrend * (idx + 1));
      const rd = revenue * (rdPercent / 100);
      
      const otherOpex = revenue * (assumptions.otherOpexPercent / 100);
      
      const totalOpex = sga + rd + otherOpex;
      
      // 4. EBITDA & EBIT
      const ebitda = grossProfit - totalOpex;
      
      // 5. DEPRECIATION & AMORTIZATION
      let depreciation;
      if (assumptions.daMethod === 'percentPPE') {
        depreciation = latestPPE * (assumptions.daPercentPPE / 100);
      } else if (assumptions.daMethod === 'percentRevenue') {
        depreciation = revenue * (assumptions.daPercentRevenue / 100);
      } else {
        depreciation = revenue * 0.03; // Default 3%
      }
      
      const ebit = ebitda - depreciation;
      
      // 6. TAXES
      const taxableIncome = ebit;
      const tax = taxableIncome * (assumptions.effectiveTaxRate / 100);
      
      // 7. NET OPERATING PROFIT AFTER TAX (NOPAT)
      const nopat = ebit - tax;
      
      // 8. CAPEX
      let capex;
      if (assumptions.capexMethod === 'percentRevenue') {
        capex = revenue * (assumptions.capexPercentRevenue / 100);
      } else if (assumptions.capexMethod === 'growthMaintenance') {
        const maintenance = revenue * (assumptions.maintenanceCapex / 100);
        const growth = revenue * (assumptions.growthCapex / 100);
        capex = maintenance + growth;
      } else {
        capex = revenue * 0.08; // Default 8%
      }
      
      // 9. WORKING CAPITAL CHANGES
      const accountsReceivable = (revenue / 365) * assumptions.dso;
      const inventory = (cogs / 365) * assumptions.dio;
      const accountsPayable = (cogs / 365) * assumptions.dpo;
      const nwc = accountsReceivable + inventory - accountsPayable;
      const deltaNWC = idx === 0 ? nwc * 0.1 : nwc - previousNWC; // First year estimate
      
      // 10. FREE CASH FLOW
      const fcf = nopat + depreciation - capex - deltaNWC;
      
      forecasts.push({
        year,
        // Revenue & Growth
        revenue,
        revenueGrowth: ((revenue - previousRevenue) / previousRevenue) * 100,
        
        // Profitability
        cogs,
        grossProfit,
        grossMargin: grossMarginForYear,
        
        // Operating Expenses
        sga,
        sgaPercent: sgaPercent,
        rd,
        rdPercent: rdPercent,
        otherOpex,
        totalOpex,
        
        // EBITDA & EBIT
        ebitda,
        ebitdaMargin: (ebitda / revenue) * 100,
        depreciation,
        ebit,
        ebitMargin: (ebit / revenue) * 100,
        
        // Tax & NOPAT
        tax,
        effectiveTaxRate: (tax / ebit) * 100,
        nopat,
        
        // Working Capital
        accountsReceivable,
        inventory,
        accountsPayable,
        nwc,
        deltaNWC,
        
        // CAPEX
        capex,
        capexPercent: (capex / revenue) * 100,
        netCapex: capex - depreciation,
        
        // Free Cash Flow
        fcf,
        fcfMargin: (fcf / revenue) * 100
      });
      
      previousRevenue = revenue;
      previousNWC = nwc;
    });
    
    setProjections(forecasts);
  }, [historicalData, baseYear, forecastYears, assumptions]);

  useEffect(() => {
    calculateProjections();
  }, [calculateProjections]);

  // Save forecasts
  const saveForecasts = () => {
    if (!user?.companyId) {
      alert('⚠️ Please login to save forecasts');
      return;
    }
    
    if (projections.length === 0) {
      alert('⚠️ No forecasts to save. Click "Recalculate" first.');
      return;
    }
    
    try {
      const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
      const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
      
      if (companyIndex === -1) {
        alert('⚠️ Company not found');
        return;
      }
      
      storedCompanies[companyIndex].financialForecasts = {
        assumptions,
        projections,
        forecastYears,
        baseYear,
        lastUpdated: new Date().toISOString()
      };
      
      localStorage.setItem('companies', JSON.stringify(storedCompanies));
      
      // Dispatch update event
      window.dispatchEvent(new CustomEvent('financialDataUpdated'));
      
      alert('✅ Forecasts saved successfully!\n\n' + 
            `Saved ${projections.length} years of projections (${baseYear + 1} - ${baseYear + forecastYears})`);
    } catch (error) {
      console.error('Error saving forecasts:', error);
      alert('❌ Error saving forecasts. Please try again.');
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    if (projections.length === 0) {
      alert('⚠️ No forecasts to export. Click "Recalculate" first to generate projections.');
      return;
    }
    
    try {
      const wb = XLSX.utils.book_new();
      
      // Summary Sheet
      const summaryData = projections.map(p => ({
      'Year': p.year,
      'Revenue': p.revenue,
      'Revenue Growth %': p.revenueGrowth.toFixed(2),
      'EBITDA': p.ebitda,
      'EBITDA Margin %': p.ebitdaMargin.toFixed(2),
      'EBIT': p.ebit,
      'EBIT Margin %': p.ebitMargin.toFixed(2),
      'NOPAT': p.nopat,
        'Free Cash Flow': p.fcf,
        'FCF Margin %': p.fcfMargin.toFixed(2)
      }));
      
      const ws1 = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, ws1, 'Forecast Summary');
      
      // Detailed P&L
      const plData = projections.map(p => ({
      'Year': p.year,
      'Revenue': p.revenue,
      'COGS': p.cogs,
      'Gross Profit': p.grossProfit,
      'Gross Margin %': p.grossMargin.toFixed(2),
      'SG&A': p.sga,
      'R&D': p.rd,
      'Other OpEx': p.otherOpex,
      'Total OpEx': p.totalOpex,
      'EBITDA': p.ebitda,
      'Depreciation': p.depreciation,
        'EBIT': p.ebit,
        'Tax': p.tax,
        'NOPAT': p.nopat
      }));
      
      const ws2 = XLSX.utils.json_to_sheet(plData);
      XLSX.utils.book_append_sheet(wb, ws2, 'Income Statement');
      
      // Cash Flow
      const cfData = projections.map(p => ({
      'Year': p.year,
      'NOPAT': p.nopat,
      '+ Depreciation': p.depreciation,
        '- CAPEX': -p.capex,
        '- Δ NWC': -p.deltaNWC,
        'Free Cash Flow': p.fcf
      }));
      
      const ws3 = XLSX.utils.json_to_sheet(cfData);
      XLSX.utils.book_append_sheet(wb, ws3, 'Free Cash Flow');
      
      // Assumptions
      const assumptionsData = [
      { 'Assumption': 'Revenue CAGR %', 'Value': assumptions.revenueCAGR },
      { 'Assumption': 'Gross Margin %', 'Value': assumptions.grossMargin },
      { 'Assumption': 'SG&A % Revenue', 'Value': assumptions.sgaAsPercentRevenue },
      { 'Assumption': 'R&D % Revenue', 'Value': assumptions.rdAsPercentRevenue },
      { 'Assumption': 'D&A % PPE', 'Value': assumptions.daPercentPPE },
      { 'Assumption': 'CAPEX % Revenue', 'Value': assumptions.capexPercentRevenue },
      { 'Assumption': 'DSO (days)', 'Value': assumptions.dso },
      { 'Assumption': 'DIO (days)', 'Value': assumptions.dio },
        { 'Assumption': 'DPO (days)', 'Value': assumptions.dpo },
        { 'Assumption': 'Effective Tax Rate %', 'Value': assumptions.effectiveTaxRate }
      ];
      
      const ws4 = XLSX.utils.json_to_sheet(assumptionsData);
      XLSX.utils.book_append_sheet(wb, ws4, 'Assumptions');
    
      const filename = `Financial_Forecasts_${baseYear + 1}_to_${baseYear + forecastYears}.xlsx`;
      XLSX.writeFile(wb, filename);
      
      // Success feedback
      setTimeout(() => {
        alert(`✅ Forecast exported successfully!\n\nFile: ${filename}\n\nContains:\n• Forecast Summary\n• Income Statement\n• Free Cash Flow\n• Assumptions`);
      }, 500);
      
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('❌ Error exporting to Excel. Please try again.');
    }
  };

  // Format currency
  const formatCurrency = (value) => {
    if (!value || isNaN(value)) return '-';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Chart data
  const revenueChartData = useMemo(() => {
    if (!historicalData || projections.length === 0) return null;
    
    const allYears = [...historicalData.years, ...projections.map(p => p.year)];
    const historicalRevenue = [...historicalData.revenue, ...Array(projections.length).fill(null)];
    const forecastRevenue = [...Array(historicalData.years.length).fill(null), ...projections.map(p => p.revenue)];
    
    return {
      labels: allYears,
      datasets: [
        {
          label: 'Historical Revenue',
          data: historicalRevenue,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 3
        },
        {
          label: 'Forecast Revenue',
          data: forecastRevenue,
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          borderDash: [5, 5]
        }
      ]
    };
  }, [historicalData, projections]);

  const fcfChartData = useMemo(() => {
    if (projections.length === 0) return null;
   
    return {
      labels: projections.map(p => p.year),
      datasets: [
        {
          label: 'Free Cash Flow',
          data: projections.map(p => p.fcf),
          backgroundColor: 'rgba(16, 185, 129, 0.8)',
          borderColor: 'rgb(16, 185, 129)',
          borderWidth: 2
        }
      ]
    };
  }, [projections]);

  const tabs = [
    { id: 'revenue', name: 'Revenue', icon: TrendingUp },
    { id: 'margins', name: 'Margins & OpEx', icon: Percent },
    { id: 'capex', name: 'CAPEX & D&A', icon: DollarSign },
    { id: 'workingcapital', name: 'Working Capital', icon: BarChart3 },
    { id: 'fcf', name: 'Free Cash Flow', icon: Target },
    { id: 'summary', name: 'Summary', icon: Layers }
  ];

  if (!historicalData) {
    return (
      <div className="w-full px-6 py-6">
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl shadow-sm p-8 text-center">
          <AlertCircle className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-3">No Historical Data Available</h3>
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-sm">
                <LineChart className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Financial Forecasting</h1>
                <p className="text-base text-gray-600 mt-1">
                  Project future performance • Base Year: {baseYear}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-3 bg-blue-50 border-2 border-blue-200 rounded-xl">
              <div className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Forecast Period</div>
              <div className="text-3xl font-bold text-blue-900">{baseYear + 1} - {baseYear + forecastYears}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-semibold text-gray-700">Forecast Horizon:</span>
            <select
              value={forecastYears}
              onChange={(e) => setForecastYears(parseInt(e.target.value))}
              className="border-2 border-blue-300 bg-blue-50 rounded-lg px-4 py-2 text-sm font-semibold text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:bg-blue-100 transition-colors"
            >
              {[3, 5, 7, 10].map(n => (
                <option key={n} value={n}>{n} Years</option>
              ))}
            </select>
          </label>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors shadow-sm"
            title={showSettings ? "Hide assumptions panel" : "Show assumptions panel"}
          >
            <Settings className="h-4 w-4" />
            <span className="text-sm font-semibold">{showSettings ? 'Hide' : 'Show'} Assumptions</span>
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              calculateProjections();
              setTimeout(() => {
                if (projections.length > 0) {
                  alert(`✅ Projections calculated successfully!\n\n${projections.length} years projected (${baseYear + 1} - ${baseYear + forecastYears})`);
                }
              }, 100);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors shadow-sm hover:shadow-md"
            title="Click to recalculate all projections based on current assumptions"
          >
            <RefreshCw className="h-4 w-4" />
            <span className="text-sm font-semibold">Recalculate</span>
          </button>
          
          <button
            onClick={saveForecasts}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-sm hover:shadow-md"
            title="Save forecasts to your company profile"
          >
            <Save className="h-4 w-4" />
            <span className="text-sm font-semibold">Save</span>
          </button>
          
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm hover:shadow-md"
            title="Export forecasts to Excel (4 sheets)"
          >
            <Download className="h-4 w-4" />
            <span className="text-sm font-semibold">Export Excel</span>
          </button>
        </div>
      </div>

      {/* Assumptions Panel */}
      {showSettings && (
        <div className="bg-white rounded-xl shadow-lg border-2 border-blue-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Settings className="h-5 w-5 text-blue-600" />
              Forecast Assumptions
            </h3>
            <button
              onClick={() => setShowSettings(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="h-5 w-5 text-gray-500" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Revenue Growth */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                Revenue Growth
              </h4>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">CAGR (%)</label>
                <input
                  type="number"
                  value={assumptions.revenueCAGR}
                  onChange={(e) => setAssumptions({...assumptions, revenueCAGR: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
            </div>

            {/* Gross Margin */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700 flex items-center gap-2">
                <Percent className="h-4 w-4 text-green-600" />
                Gross Margin
              </h4>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Gross Margin (%)</label>
                <input
                  type="number"
                  value={assumptions.grossMargin}
                  onChange={(e) => setAssumptions({...assumptions, grossMargin: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Annual Change (bps)</label>
                <input
                  type="number"
                  value={assumptions.grossMarginTrend}
                  onChange={(e) => setAssumptions({...assumptions, grossMarginTrend: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
            </div>

            {/* SG&A */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700">SG&A Expense</h4>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">% of Revenue</label>
                <input
                  type="number"
                  value={assumptions.sgaAsPercentRevenue}
                  onChange={(e) => setAssumptions({...assumptions, sgaAsPercentRevenue: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
            </div>

            {/* R&D */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700">R&D Expense</h4>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">% of Revenue</label>
                <input
                  type="number"
                  value={assumptions.rdAsPercentRevenue}
                  onChange={(e) => setAssumptions({...assumptions, rdAsPercentRevenue: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
            </div>

            {/* D&A */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700 flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-orange-600" />
                Depreciation & Amortization
              </h4>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">% of PPE</label>
                <input
                  type="number"
                  value={assumptions.daPercentPPE}
                  onChange={(e) => setAssumptions({...assumptions, daPercentPPE: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
            </div>

            {/* CAPEX */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700">Capital Expenditure</h4>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">% of Revenue</label>
                <input
                  type="number"
                  value={assumptions.capexPercentRevenue}
                  onChange={(e) => setAssumptions({...assumptions, capexPercentRevenue: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
            </div>

            {/* Working Capital */}
            <div className="space-y-3 col-span-1 md:col-span-2 lg:col-span-3">
              <h4 className="font-semibold text-gray-700 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-600" />
                Working Capital Assumptions
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">DSO (days)</label>
                  <input
                    type="number"
                    value={assumptions.dso}
                    onChange={(e) => setAssumptions({...assumptions, dso: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">DIO (days)</label>
                  <input
                    type="number"
                    value={assumptions.dio}
                    onChange={(e) => setAssumptions({...assumptions, dio: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">DPO (days)</label>
                  <input
                    type="number"
                    value={assumptions.dpo}
                    onChange={(e) => setAssumptions({...assumptions, dpo: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Tax Rate */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700">Tax Rate</h4>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Effective Tax Rate (%)</label>
                <input
                  type="number"
                  value={assumptions.effectiveTaxRate}
                  onChange={(e) => setAssumptions({...assumptions, effectiveTaxRate: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  step="0.1"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      {projections.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Projection Chart */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Revenue Projection
            </h3>
            <div className="h-64">
              {revenueChartData && (
                <Line
                  data={revenueChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'top' },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        callbacks: {
                          label: (context) => {
                            return `${context.dataset.label}: $${formatCurrency(context.parsed.y)}`;
                          }
                        }
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: false,
                        ticks: {
                          callback: (value) => '$' + (value / 1000000).toFixed(1) + 'M'
                        }
                      }
                    }
                  }}
                />
              )}
            </div>
          </div>

          {/* FCF Chart */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-green-600" />
              Free Cash Flow Projection
            </h3>
            <div className="h-64">
              {fcfChartData && (
                <Bar
                  data={fcfChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        callbacks: {
                          label: (context) => {
                            return `FCF: $${formatCurrency(context.parsed.y)}`;
                          }
                        }
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          callback: (value) => '$' + (value / 1000000).toFixed(1) + 'M'
                        }
                      }
                    }
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Forecast Table */}
      {projections.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-blue-600" />
              Comprehensive Financial Forecast
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider sticky left-0 bg-gray-50">
                    Metric
                  </th>
                  {projections.map(p => (
                  <th key={p.year} className="px-4 py-3 text-right text-xs font-bold text-blue-700 uppercase tracking-wider">
                    {p.year}
                  </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {/* Revenue Section */}
                <tr className="bg-blue-50">
                  <td colSpan={forecastYears + 1} className="px-4 py-2 font-bold text-blue-900">
                    REVENUE & GROWTH
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 sticky left-0 bg-white">Revenue</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                      ${formatCurrency(p.revenue)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">YoY Growth %</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-green-600 font-semibold">
                      {p.revenueGrowth.toFixed(1)}%
                    </td>
                  ))}
                </tr>
                    
                {/* Profitability Section */}
                <tr className="bg-green-50">
                  <td colSpan={forecastYears + 1} className="px-4 py-2 font-bold text-green-900">
                    PROFITABILITY
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">COGS</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-gray-900">
                      ${formatCurrency(p.cogs)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 sticky left-0 bg-white">Gross Profit</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                      ${formatCurrency(p.grossProfit)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">Gross Margin %</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-green-600 font-semibold">
                      {p.grossMargin.toFixed(1)}%
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 sticky left-0 bg-white">EBITDA</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                      ${formatCurrency(p.ebitda)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">EBITDA Margin %</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-orange-600 font-semibold">
                      {p.ebitdaMargin.toFixed(1)}%
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900 sticky left-0 bg-white">EBIT</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                      ${formatCurrency(p.ebit)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">EBIT Margin %</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-blue-600 font-semibold">
                      {p.ebitMargin.toFixed(1)}%
                    </td>
                  ))}
                </tr>

                {/* Free Cash Flow Section */}
<tr className="bg-green-50">
                  <td colSpan={forecastYears + 1} className="px-4 py-2 font-bold text-green-900">
                    FREE CASH FLOW
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">NOPAT</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-gray-900">
                      ${formatCurrency(p.nopat)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">+ Depreciation</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-gray-900">
                      ${formatCurrency(p.depreciation)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">- CAPEX</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-red-600">
                      -${formatCurrency(p.capex)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">- Δ NWC</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-red-600">
                      -${formatCurrency(p.deltaNWC)}
                    </td>
                  ))}
                </tr>
                <tr className="bg-green-100 hover:bg-green-200">
                  <td className="px-4 py-3 text-sm font-bold text-green-900 sticky left-0 bg-green-100">
                    Free Cash Flow
                  </td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right font-bold text-green-900">
                      ${formatCurrency(p.fcf)}
                    </td>
                  ))}
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-700 sticky left-0 bg-white">FCF Margin %</td>
                  {projections.map(p => (
                    <td key={p.year} className="px-4 py-3 text-sm text-right text-green-600 font-semibold">
                      {p.fcfMargin.toFixed(1)}%
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h4 className="font-bold text-blue-900 mb-2">About Financial Forecasting</h4>
            <p className="text-sm text-blue-800 mb-2">
              This module projects your company's financial performance for the next {forecastYears} years based on key assumptions
              about revenue growth, operating margins, capital investments, and working capital needs.
            </p>
            <p className="text-sm text-blue-800">
              <strong>Key Components:</strong> Revenue projection, Operating margins (Gross/EBITDA/EBIT), D&A forecasts,
              Working capital changes, CAPEX requirements, Tax calculations, and Free Cash Flow generation.
            </p>
          </div>
        </div>
      </div>

      {/* Live Sync Indicator */}
      <div className="flex items-center justify-center">
        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-semibold text-green-700">
            Synced with Financial Statements • {historicalYears.length} Historical Years
          </span>
        </div>
      </div>
    </div>
  );
};

export default FinancialForecasting;

