import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { calculateDashboardMetrics, calculateRealDCF } from '../utils/realDataCalculations';
import { DollarSign, Download, Eye, Calculator, TrendingUp, Info, Percent, BarChart3, Settings, Layers, X } from 'lucide-react';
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

const ValuationDetails = () => {
  const { user } = useAuth();
  const [companyData, setCompanyData] = useState(null);
  const [realDCFData, setRealDCFData] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedScenario, setSelectedScenario] = useState('base');
  const [showAssumptions, setShowAssumptions] = useState(false);
  
  const loadCompanyData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyData(company);
    
    console.log('📊 Valuation Details - Loading company data:', company?.name);
    
    // Calculate real DCF and metrics from financial statements
    if (company && company.financialStatements) {
      const dcf = calculateRealDCF(company);
      const metrics = calculateDashboardMetrics(company);
      setRealDCFData(dcf);
      setRealMetrics(metrics);
      console.log('✅ Valuation Details using REAL DATA:');
      console.log('  DCF Projections:', dcf?.projections);
      console.log('  Projections Length:', dcf?.projections?.length);
      console.log('  First Projection:', dcf?.projections?.[0]);
      console.log('  Metrics Years:', metrics?.years);
    } else {
      console.log('⚠️ No financial statements available, will show demo data');
      setRealDCFData(null);
      setRealMetrics(null);
    }
  }, [user]);
  
  useEffect(() => {
    loadCompanyData();
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading valuation details');
      loadCompanyData();
    };
    
    // Listen for financial data updates
    const handleFinancialUpdate = () => {
      console.log('📢 Financial data updated - reloading valuation data');
      loadCompanyData();
    };
    
    window.addEventListener('companySwitched', handleCompanySwitch);
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    return () => {
      window.removeEventListener('companySwitched', handleCompanySwitch);
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
    };
  }, [user, loadCompanyData]);
  
  // Interactive Sensitivity Analysis State
  const [sensitivityInputs, setSensitivityInputs] = useState({
    waccMin: 9.0,
    waccMax: 11.0,
    waccStep: 0.5,
    growthMin: 3.0,
    growthMax: 7.0,
    growthStep: 1.0,
    baseWacc: 10.0,
    baseGrowth: 5.0
  });

  // Interactive Scenario State
  const [scenarioInputs, setScenarioInputs] = useState({
    bull: { revenueGrowth: 7.0, ebitMargin: 27.0, wacc: 9.5 },
    base: { revenueGrowth: 5.0, ebitMargin: 25.7, wacc: 10.0 },
    bear: { revenueGrowth: 3.0, ebitMargin: 24.0, wacc: 10.5 }
  });

  // Static DCF data with enhanced details
  const staticDcfData = {
    assumptions: {
      revenueGrowthRate: 5.0,
      ebitMargin: 25.7,
      wacc: 10.0,
      terminalGrowthRate: 3.0,
      taxRate: 30.0,
      beta: 1.15,
      riskFreeRate: 4.5,
      marketRiskPremium: 6.0,
      // WACC Derivation
      costOfEquity: 11.4, // CAPM: Rf + β × (Rm - Rf) = 4.5 + 1.15 × 6.0
      costOfDebt: 5.5,
      afterTaxCostOfDebt: 3.85, // 5.5 × (1 - 0.30)
      equityWeight: 0.714, // 71.4%
      debtWeight: 0.286, // 28.6%
      // Working Capital Assumptions
      dso: 45, // Days Sales Outstanding
      dio: 60, // Days Inventory Outstanding
      dpo: 30, // Days Payable Outstanding
      // CapEx Detail
      maintenanceCapex: 0.10, // 10% of revenue
      growthCapex: 0.05 // 5% of revenue
    },
    projections: [
      { 
        year: 2024, 
        revenue: 1102500000,
        ebit: 280000000,
        nopat: 196000000, // EBIT × (1 - Tax Rate)
        depreciation: 40000000,
        deltaNWC: -15000000, // Change in Net Working Capital
        maintenanceCapex: 110250000,
        growthCapex: 55125000,
        totalCapex: 165375000,
        fcf: 95000000,
        discountFactor: 0.9091,
        pv: 86364500
      },
      { 
        year: 2025, 
        revenue: 1157625000,
        ebit: 294000000,
        nopat: 205800000,
        depreciation: 42000000,
        deltaNWC: -15750000,
        maintenanceCapex: 115762500,
        growthCapex: 57881250,
        totalCapex: 173643750,
        fcf: 99750000,
        discountFactor: 0.8264,
        pv: 82409400
      },
      { 
        year: 2026, 
        revenue: 1215506250,
        ebit: 308700000,
        nopat: 216090000,
        depreciation: 44100000,
        deltaNWC: -16537500,
        maintenanceCapex: 121550625,
        growthCapex: 60775313,
        totalCapex: 182325938,
        fcf: 104737500,
        discountFactor: 0.7513,
        pv: 78688819
      },
      { 
        year: 2027, 
        revenue: 1276281563,
        ebit: 324135000,
        nopat: 226894500,
        depreciation: 46305000,
        deltaNWC: -17364375,
        maintenanceCapex: 127628156,
        growthCapex: 63814078,
        totalCapex: 191442234,
        fcf: 109974375,
        discountFactor: 0.6830,
        pv: 75080500
      },
      { 
        year: 2028, 
        revenue: 1340095641,
        ebit: 340341750,
        nopat: 238239225,
        depreciation: 48620250,
        deltaNWC: -18232594,
        maintenanceCapex: 134009564,
        growthCapex: 67004782,
        totalCapex: 201014346,
        fcf: 115473094,
        discountFactor: 0.6209,
        pv: 71677000
      }
    ],
    terminalValue: {
      perpetuityGrowth: 1695000000,
      exitMultiple: 1650000000, // Using EV/EBITDA multiple of 5.5x
      selected: 'perpetuityGrowth'
    },
    pvTerminalValue: 1053000000,
    sumPVFCF: 394220219,
    enterpriseValue: 1447220219,
    equityValue: 1447220219,
    fairValuePerShare: 9.85,
    currentPrice: 8.50,
    sharesOutstanding: 1550000000,
    // Granular Revenue Model
    revenueSegments: [
      { segment: 'Construction Services', revenue: 735000000, percentage: 70.0 },
      { segment: 'Infrastructure Projects', revenue: 210000000, percentage: 20.0 },
      { segment: 'Maintenance & Services', revenue: 105000000, percentage: 10.0 }
    ],
    // Operating Expense Detail
    operatingExpenses: {
      cogsToRevenue: 62.5, // COGS as % of Revenue
      sgaToRevenue: 8.5, // SG&A as % of Revenue
      rdToRevenue: 2.3, // R&D as % of Revenue
      totalOpExToRevenue: 73.3, // Total Operating Expenses as % of Revenue
      // Historical breakdown
      historical: [
        { year: 2024, revenue: 1102500000, cogs: 689062500, sga: 93612500, rd: 25357500 },
        { year: 2025, revenue: 1157625000, cogs: 723515625, sga: 98348125, rd: 26625375 },
        { year: 2026, revenue: 1215506250, cogs: 759691406, sga: 103318031, rd: 27956644 }
      ]
    },
    // Scenarios
    scenarios: {
      bull: {
        name: 'Bull Case',
        revenueGrowth: 7.0,
        ebitMargin: 27.0,
        wacc: 9.5,
        fairValuePerShare: 11.20,
        enterpriseValue: 17360000000
      },
      base: {
        name: 'Base Case',
        revenueGrowth: 5.0,
        ebitMargin: 25.7,
        wacc: 10.0,
        fairValuePerShare: 9.85,
        enterpriseValue: 15250000000
      },
      bear: {
        name: 'Bear Case',
        revenueGrowth: 3.0,
        ebitMargin: 24.0,
        wacc: 10.5,
        fairValuePerShare: 8.50,
        enterpriseValue: 13175000000
      }
    },
    // Sensitivity Analysis Matrix
    sensitivityMatrix: {
      waccRange: [9.0, 9.5, 10.0, 10.5, 11.0],
      growthRange: [3.0, 4.0, 5.0, 6.0, 7.0],
      values: [
        [16500, 17000, 17500, 18000, 18500], // WACC 9.0%
        [15800, 16250, 16700, 17150, 17600], // WACC 9.5%
        [15250, 15650, 16050, 16450, 16850], // WACC 10.0% (Base)
        [14700, 15100, 15500, 15900, 16300], // WACC 10.5%
        [14200, 14600, 15000, 15400, 15800]  // WACC 11.0%
      ]
    }
  };

  const formatNumber = (value) => {
    if (value === null || value === undefined || isNaN(value)) return '-';
    const num = parseFloat(value);
    if (num === 0) return '$0.00';
    if (Math.abs(num) >= 1000000000) return `$${(num / 1000000000).toFixed(2)}B`;
    if (Math.abs(num) >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
    if (Math.abs(num) >= 1000) return `$${(num / 1000).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  const handleDownloadReport = () => {
    alert('Valuation report download will be implemented with PDF generation library');
  };

  // FCF Projection Chart - Uses Real Data when available
  const fcfChartData = useMemo(() => {
    if (realDCFData?.projections && realDCFData.projections.length > 0) {
      return {
        labels: realDCFData.projections.map(p => `FY${p.year}`),
        datasets: [{
          label: 'Free Cash Flow (Millions)',
          data: realDCFData.projections.map(p => p.fcf / 1000000),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 2
        }]
      };
    }
    // Fallback to static data
    return {
      labels: staticDcfData.projections.map(p => `FY${p.year}`),
      datasets: [{
        label: 'Free Cash Flow (Millions)',
        data: staticDcfData.projections.map(p => p.fcf / 1000000),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2
      }]
    };
  }, [realDCFData]);

  // PV Contribution Chart - Uses Real Data when available
  const pvChartData = useMemo(() => {
    if (realDCFData?.projections && realDCFData.projections.length > 0) {
      return {
        labels: [
          ...realDCFData.projections.map(p => `FY${p.year}`),
          'Terminal Value'
        ],
        datasets: [{
          label: 'Present Value Contribution (Millions)',
          data: [
            ...realDCFData.projections.map(p => p.pv / 1000000),
            realDCFData.pvTerminalValue / 1000000
          ],
          backgroundColor: [
            ...realDCFData.projections.map(() => 'rgba(34, 197, 94, 0.8)'),
            'rgba(139, 92, 246, 0.8)'
          ],
          borderColor: [
            ...realDCFData.projections.map(() => 'rgb(34, 197, 94)'),
            'rgb(139, 92, 246)'
          ],
          borderWidth: 2
        }]
      };
    }
    // Fallback to static data
    return {
      labels: [
        ...staticDcfData.projections.map(p => `FY${p.year}`),
        'Terminal Value'
      ],
      datasets: [{
        label: 'Present Value Contribution (Millions)',
        data: [
          ...staticDcfData.projections.map(p => p.pv / 1000000),
          staticDcfData.pvTerminalValue / 1000000
        ],
        backgroundColor: [
          ...staticDcfData.projections.map(() => 'rgba(16, 185, 129, 0.8)'),
          'rgba(139, 92, 246, 0.8)'
        ],
        borderColor: [
          ...staticDcfData.projections.map(() => 'rgb(16, 185, 129)'),
          'rgb(139, 92, 246)'
        ],
        borderWidth: 2
      }]
    };
  }, [realDCFData]);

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

  // Valuation Premium - Uses Real Data when available
  const valuationPremium = useMemo(() => {
    const fairValue = realDCFData?.fairValuePerShare || staticDcfData.fairValuePerShare;
    const currentPrice = companyData?.marketData?.sharePrice 
      ? parseFloat(companyData.marketData.sharePrice)
      : staticDcfData.currentPrice;
    
    if (currentPrice === 0) return 0;
    return ((fairValue - currentPrice) / currentPrice) * 100;
  }, [realDCFData, companyData]);

  // Calculate Enterprise Value based on WACC and Growth Rate - Uses Real Data when available
  const calculateEnterpriseValue = useCallback((wacc, growthRate) => {
    // Use real data if available
    const baseRevenue = realMetrics?.revenue?.[realMetrics.revenue.length - 1] || 1050000000;
    const baseEBIT = realMetrics?.ebit?.[realMetrics.ebit.length - 1] || 0;
    const baseEBITMargin = baseRevenue > 0 ? baseEBIT / baseRevenue : 0.257;
    const taxRate = (realDCFData?.assumptions?.taxRate || staticDcfData.assumptions.taxRate) / 100;
    const terminalGrowth = 0.03;
    
    // Calculate 5-year projections
    let sumPVFCF = 0;
    let currentRevenue = baseRevenue;
    
    for (let year = 1; year <= 5; year++) {
      currentRevenue *= (1 + growthRate / 100);
      const ebit = currentRevenue * baseEBITMargin;
      const nopat = ebit * (1 - taxRate);
      const fcf = nopat * 0.7; // Simplified FCF calculation
      const discountFactor = 1 / Math.pow(1 + wacc / 100, year);
      sumPVFCF += fcf * discountFactor;
    }
    
    // Terminal Value
    const terminalFCF = currentRevenue * baseEBITMargin * (1 - taxRate) * 0.7;
    const terminalValue = terminalFCF / ((wacc / 100) - terminalGrowth);
    const pvTerminalValue = terminalValue / Math.pow(1 + wacc / 100, 5);
    
    return (sumPVFCF + pvTerminalValue) / 1000000; // Return in millions
  }, [realMetrics, realDCFData]);

  // Generate Sensitivity Matrix dynamically
  const generateSensitivityMatrix = useMemo(() => {
    const waccRange = [];
    const growthRange = [];
    
    for (let w = sensitivityInputs.waccMin; w <= sensitivityInputs.waccMax; w += sensitivityInputs.waccStep) {
      waccRange.push(parseFloat(w.toFixed(1)));
    }
    
    for (let g = sensitivityInputs.growthMin; g <= sensitivityInputs.growthMax; g += sensitivityInputs.growthStep) {
      growthRange.push(parseFloat(g.toFixed(1)));
    }
    
    const values = waccRange.map(wacc => 
      growthRange.map(growth => 
        Math.round(calculateEnterpriseValue(wacc, growth))
      )
    );
    
    return { waccRange, growthRange, values };
  }, [sensitivityInputs, calculateEnterpriseValue]);

  // Calculate scenario valuations - Uses Real Data when available
  const calculateScenarioValuation = useCallback((scenario) => {
    const ev = calculateEnterpriseValue(scenario.wacc, scenario.revenueGrowth);
    const sharesOutstanding = realDCFData?.sharesOutstanding || 1550000000;
    const fairValuePerShare = (ev * 1000000) / sharesOutstanding;
    return { enterpriseValue: ev * 1000000, fairValuePerShare };
  }, [calculateEnterpriseValue, realDCFData]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Info },
    { id: 'dcf', label: 'DCF Model', icon: Calculator },
    { id: 'sensitivity', label: 'Sensitivity Analysis', icon: BarChart3 },
    { id: 'scenarios', label: 'Scenario Analysis', icon: Layers }
  ];

  return (
    <div className="w-full px-6 py-4 space-y-4">
      {/* Assumptions Modal */}
      {showAssumptions && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={() => setShowAssumptions(false)}>
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-t-lg flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Settings className="h-6 w-6" />
                <div>
                  <h2 className="text-lg font-bold">DCF Model Assumptions</h2>
                  <p className="text-sm text-blue-100">Comprehensive view of all valuation parameters</p>
                </div>
              </div>
              <button
                onClick={() => setShowAssumptions(false)}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Key Assumptions */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Core DCF Assumptions
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Revenue Growth Rate {realDCFData && <span className="text-green-600">●</span>}</p>
                    <p className="text-xl font-bold text-blue-700">
                      {(realDCFData?.assumptions?.revenueGrowth || staticDcfData.assumptions.revenueGrowthRate).toFixed(1)}%
                    </p>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">EBIT Margin {realMetrics && <span className="text-green-600">●</span>}</p>
                    <p className="text-xl font-bold text-green-700">
                      {(realMetrics?.latestRatios?.ebitMargin || staticDcfData.assumptions.ebitMargin).toFixed(1)}%
                    </p>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">WACC {realDCFData && <span className="text-green-600">●</span>}</p>
                    <p className="text-xl font-bold text-purple-700">
                      {(realDCFData?.assumptions?.wacc || staticDcfData.assumptions.wacc).toFixed(1)}%
                    </p>
                  </div>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Terminal Growth Rate</p>
                    <p className="text-xl font-bold text-orange-700">
                      {(realDCFData?.assumptions?.terminalGrowth || staticDcfData.assumptions.terminalGrowthRate).toFixed(1)}%
                    </p>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Tax Rate {realDCFData && <span className="text-green-600">●</span>}</p>
                    <p className="text-xl font-bold text-red-700">
                      {(realDCFData?.assumptions?.taxRate || staticDcfData.assumptions.taxRate).toFixed(1)}%
                    </p>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Beta (β)</p>
                    <p className="text-xl font-bold text-indigo-700">{staticDcfData.assumptions.beta.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Cost of Capital Breakdown */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Percent className="h-5 w-5 text-green-600" />
                  Cost of Capital Components
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Cost of Equity */}
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                    <h4 className="text-sm font-bold text-blue-900 mb-3">Cost of Equity (CAPM)</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Risk-Free Rate (Rf):</span>
                        <span className="font-semibold">{staticDcfData.assumptions.riskFreeRate.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Beta (β):</span>
                        <span className="font-semibold">{staticDcfData.assumptions.beta.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Market Risk Premium:</span>
                        <span className="font-semibold">{staticDcfData.assumptions.marketRiskPremium.toFixed(1)}%</span>
                      </div>
                      <div className="pt-2 border-t-2 border-blue-300">
                        <div className="text-xs text-gray-600 mb-1">Formula: Rf + β × (Rm - Rf)</div>
                        <div className="text-xs text-gray-700 mb-2">
                          = {staticDcfData.assumptions.riskFreeRate.toFixed(1)}% + {staticDcfData.assumptions.beta.toFixed(2)} × {staticDcfData.assumptions.marketRiskPremium.toFixed(1)}%
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-gray-900">Cost of Equity:</span>
                          <span className="text-lg font-bold text-blue-700">{staticDcfData.assumptions.costOfEquity.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WACC Calculation */}
                  <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                    <h4 className="text-sm font-bold text-green-900 mb-3">WACC Calculation</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Cost of Equity:</span>
                        <span className="font-semibold">{staticDcfData.assumptions.costOfEquity.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">After-tax Cost of Debt:</span>
                        <span className="font-semibold">{staticDcfData.assumptions.afterTaxCostOfDebt.toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Equity Weight:</span>
                        <span className="font-semibold">{(staticDcfData.assumptions.equityWeight * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Debt Weight:</span>
                        <span className="font-semibold">{(staticDcfData.assumptions.debtWeight * 100).toFixed(1)}%</span>
                      </div>
                      <div className="pt-2 border-t-2 border-green-300">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-gray-900">WACC:</span>
                          <span className="text-lg font-bold text-green-700">{staticDcfData.assumptions.wacc.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Working Capital Assumptions */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-purple-600" />
                  Working Capital Assumptions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Days Sales Outstanding (DSO)</p>
                    <p className="text-xl font-bold text-purple-700">{staticDcfData.assumptions.dso} days</p>
                  </div>
                  <div className="bg-pink-50 border border-pink-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Days Inventory Outstanding (DIO)</p>
                    <p className="text-xl font-bold text-pink-700">{staticDcfData.assumptions.dio} days</p>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3">
                    <p className="text-xs text-gray-600 mb-1">Days Payable Outstanding (DPO)</p>
                    <p className="text-xl font-bold text-indigo-700">{staticDcfData.assumptions.dpo} days</p>
                  </div>
                </div>
                <div className="mt-3 bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-gray-900">Cash Conversion Cycle:</span>
                    <span className="text-xl font-bold text-purple-700">
                      {staticDcfData.assumptions.dso + staticDcfData.assumptions.dio - staticDcfData.assumptions.dpo} days
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">DSO + DIO - DPO</p>
                </div>
              </div>

              {/* Close Button */}
              <div className="flex justify-end pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowAssumptions(false)}
                  className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Valuation Details (DCF Overview)</h1>
        <p className="text-base text-gray-600">View how your company's valuation was derived</p>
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

      {/* Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Data Source Indicator */}
      {realDCFData ? (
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
          <span className="text-xs text-blue-600">Upload financial statements to see real valuation</span>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <>
          {/* Key Valuation Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-blue-500 rounded-lg">
              <DollarSign className="h-4 w-4 text-white" />
            </div>
            <p className="text-sm font-semibold text-gray-700">Enterprise Value{realDCFData && <span className="ml-1 text-green-600">●</span>}</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {formatNumber(realDCFData?.enterpriseValue || staticDcfData.enterpriseValue)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-green-500 rounded-lg">
              <Calculator className="h-4 w-4 text-white" />
            </div>
            <p className="text-sm font-semibold text-gray-700">Fair Value/Share{realDCFData && <span className="ml-1 text-green-600">●</span>}</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            ${(realDCFData?.fairValuePerShare || staticDcfData.fairValuePerShare).toFixed(2)}
          </p>
          {valuationPremium > 0 && (
            <p className="text-sm text-green-600 mt-2 font-semibold flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              {valuationPremium.toFixed(1)}% premium
            </p>
          )}
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-purple-500 rounded-lg">
              <Info className="h-4 w-4 text-white" />
            </div>
            <p className="text-sm font-semibold text-gray-700">Current Price</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            ${companyData?.marketData?.sharePrice 
              ? parseFloat(companyData.marketData.sharePrice).toFixed(2)
              : staticDcfData.currentPrice.toFixed(2)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-orange-500 rounded-lg">
              <Calculator className="h-4 w-4 text-white" />
            </div>
            <p className="text-sm font-semibold text-gray-700">Terminal Value{realDCFData && <span className="ml-1 text-green-600">●</span>}</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {formatNumber(realDCFData?.terminalValue || staticDcfData.terminalValue)}
          </p>
        </div>
      </div>

      {/* Download Options */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex gap-3">
        <button
          onClick={handleDownloadReport}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors rounded-lg shadow-sm"
        >
          <Download className="h-4 w-4" />
          Download Full Report (PDF)
        </button>
        <button 
          onClick={() => setShowAssumptions(true)}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors rounded-lg border border-gray-300"
        >
          <Eye className="h-4 w-4" />
          View Assumptions
        </button>
      </div>

      {/* Valuation Inputs */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Valuation Inputs{realDCFData && <span className="ml-2 text-green-600 text-sm">● Live Data</span>}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Revenue Growth</p>
            <p className="text-lg font-bold text-gray-900">
              {(realDCFData?.assumptions?.revenueGrowth || staticDcfData.assumptions.revenueGrowthRate).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">EBIT Margin</p>
            <p className="text-lg font-bold text-gray-900">
              {(realMetrics?.latestRatios?.ebitMargin || staticDcfData.assumptions.ebitMargin).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">WACC</p>
            <p className="text-lg font-bold text-gray-900">
              {(realDCFData?.assumptions?.wacc || staticDcfData.assumptions.wacc).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Terminal Growth</p>
            <p className="text-lg font-bold text-gray-900">
              {(realDCFData?.assumptions?.terminalGrowth || staticDcfData.assumptions.terminalGrowthRate).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Tax Rate</p>
            <p className="text-lg font-bold text-gray-900">
              {(realDCFData?.assumptions?.taxRate || staticDcfData.assumptions.taxRate).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Beta</p>
            <p className="text-lg font-bold text-gray-900">
              {(staticDcfData.assumptions.beta).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Risk-Free Rate</p>
            <p className="text-lg font-bold text-gray-900">
              {(staticDcfData.assumptions.riskFreeRate).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* WACC Derivation Module - Real Calculations */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          WACC Derivation
          {realDCFData?.waccComponents && <span className="ml-2 text-green-600 text-sm">● Real Data</span>}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Cost of Equity (CAPM) */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border-2 border-blue-300">
            <h3 className="text-base font-bold text-blue-900 mb-3">Cost of Equity (CAPM)</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Risk-Free Rate (Rf):</span>
                <span className="font-semibold">
                  {(realDCFData?.waccComponents?.riskFreeRate || staticDcfData.assumptions.riskFreeRate).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Beta (β):</span>
                <span className="font-semibold">
                  {(realDCFData?.waccComponents?.beta || staticDcfData.assumptions.beta).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Market Risk Premium:</span>
                <span className="font-semibold">
                  {(realDCFData?.waccComponents?.marketRiskPremium || staticDcfData.assumptions.marketRiskPremium).toFixed(1)}%
                </span>
              </div>
              <div className="pt-2 border-t border-blue-200">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-medium">Formula: Rf + β × (Rm - Rf)</span>
                </div>
                <div className="mt-1 text-[10px] text-gray-600">
                  = {(realDCFData?.waccComponents?.riskFreeRate || staticDcfData.assumptions.riskFreeRate).toFixed(1)}% + 
                  {(realDCFData?.waccComponents?.beta || staticDcfData.assumptions.beta).toFixed(2)} × 
                  {(realDCFData?.waccComponents?.marketRiskPremium || staticDcfData.assumptions.marketRiskPremium).toFixed(1)}%
                </div>
                <div className="mt-1 text-sm font-bold text-blue-600">
                  = {(realDCFData?.waccComponents?.costOfEquity || staticDcfData.assumptions.costOfEquity).toFixed(2)}%
                </div>
              </div>
            </div>
          </div>

          {/* Cost of Debt & WACC Calculation */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border-2 border-green-300">
            <h3 className="text-base font-bold text-green-900 mb-3">Cost of Debt & WACC</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Pre-tax Cost of Debt:</span>
                <span className="font-semibold">
                  {(realDCFData?.waccComponents?.costOfDebt || staticDcfData.assumptions.costOfDebt).toFixed(2)}%
                  {realDCFData?.waccComponents && <span className="text-green-600 ml-1">●</span>}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax Rate:</span>
                <span className="font-semibold">
                  {(realDCFData?.assumptions?.taxRate || staticDcfData.assumptions.taxRate).toFixed(1)}%
                  {realDCFData && <span className="text-green-600 ml-1">●</span>}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">After-tax Cost of Debt:</span>
                <span className="font-semibold">
                  {(realDCFData?.waccComponents?.afterTaxCostOfDebt || staticDcfData.assumptions.afterTaxCostOfDebt).toFixed(2)}%
                  {realDCFData?.waccComponents && <span className="text-green-600 ml-1">●</span>}
                </span>
              </div>
              <div className="pt-2 border-t border-green-200 space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">Equity Weight:</span>
                  <span className="font-semibold">
                    {((realDCFData?.waccComponents?.equityWeight || staticDcfData.assumptions.equityWeight) * 100).toFixed(1)}%
                    {realDCFData?.waccComponents && <span className="text-green-600 ml-1">●</span>}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Debt Weight:</span>
                  <span className="font-semibold">
                    {((realDCFData?.waccComponents?.debtWeight || staticDcfData.assumptions.debtWeight) * 100).toFixed(1)}%
                    {realDCFData?.waccComponents && <span className="text-green-600 ml-1">●</span>}
                  </span>
                </div>
                <div className="pt-1 border-t border-green-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">WACC:</span>
                    <span className="text-sm font-bold text-green-600">
                      {(realDCFData?.waccComponents?.calculatedWACC || realDCFData?.assumptions?.wacc || staticDcfData.assumptions.wacc).toFixed(2)}%
                      {realDCFData?.waccComponents && <span className="ml-1">●</span>}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Computation Table */}
      <div className="bg-white border border-gray-200 rounded-lg p-3">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">
          Enhanced Computation Table (EBIT → NOPAT → FCF)
          {realDCFData?.projections && <span className="ml-2 text-green-600 text-xs">● Real Data</span>}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[10px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-2 py-2 text-left font-medium text-gray-700">Year</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">Revenue</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">EBIT</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">NOPAT</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">+ D&A</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">- ΔNWC</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">- CapEx</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">FCF</th>
                <th className="px-2 py-2 text-right font-medium text-gray-700">PV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {(realDCFData?.projections || staticDcfData.projections).map((proj, idx) => {
                console.log(`Row ${idx} - Year ${proj.year}:`, proj);
                return (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-2 py-2 font-medium text-gray-900">FY{proj.year}</td>
                    <td className="px-2 py-2 text-right text-gray-700">{formatNumber(proj.revenue)}</td>
                    <td className="px-2 py-2 text-right text-gray-700">{formatNumber(proj.ebit)}</td>
                    <td className="px-2 py-2 text-right text-gray-700">{formatNumber(proj.nopat)}</td>
                    <td className="px-2 py-2 text-right text-green-600">{formatNumber(proj.depreciation)}</td>
                    <td className="px-2 py-2 text-right text-red-600">{formatNumber(proj.deltaNWC)}</td>
                    <td className="px-2 py-2 text-right text-red-600">{formatNumber(proj.totalCapex || proj.capex)}</td>
                    <td className="px-2 py-2 text-right font-medium text-blue-600">{formatNumber(proj.fcf)}</td>
                    <td className="px-2 py-2 text-right font-medium text-purple-600">{formatNumber(proj.pv)}</td>
                  </tr>
                );
              })}
              <tr className="bg-gray-50 font-semibold">
                <td colSpan="7" className="px-2 py-2 text-right text-gray-700">Sum of PV of FCF</td>
                <td className="px-2 py-2 text-right text-blue-600">{formatNumber(realDCFData?.sumPVFCF || staticDcfData.sumPVFCF)}</td>
              </tr>
              <tr className="bg-gray-50 font-semibold">
                <td colSpan="7" className="px-2 py-2 text-right text-gray-700">PV of Terminal Value</td>
                <td className="px-2 py-2 text-right text-purple-600">{formatNumber(realDCFData?.pvTerminalValue || staticDcfData.pvTerminalValue)}</td>
              </tr>
              <tr className="bg-blue-50 font-bold border-t-2 border-blue-200">
                <td colSpan="7" className="px-2 py-2 text-right text-gray-900">Enterprise Value</td>
                <td className="px-2 py-2 text-right text-blue-600">{formatNumber(realDCFData?.enterpriseValue || staticDcfData.enterpriseValue)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Operating Expense Detail - Using Real Historical Data */}
      {realMetrics && realMetrics.years && realMetrics.years.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">
            Operating Expense Detail (Historical)
            <span className="ml-2 text-green-600 text-xs">● Real Data</span>
          </h2>
          
          {/* Average Ratios */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            {(() => {
              const years = realMetrics.years || [];
              const revenue = realMetrics.revenue || [];
              const grossProfit = realMetrics.grossProfit || [];
              
              // Calculate COGS from Revenue - Gross Profit
              const cogs = revenue.map((rev, idx) => rev - (grossProfit[idx] || 0));
              const avgCogsRatio = revenue.length > 0 
                ? cogs.reduce((sum, c, idx) => sum + (revenue[idx] > 0 ? (c / revenue[idx]) * 100 : 0), 0) / revenue.length
                : 0;
              
              // For SG&A and R&D, we would need to add them to realDataCalculations if available
              // For now, show only what we have
              
              return (
                <>
                  <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <p className="text-[10px] text-gray-600 mb-1">Avg COGS / Revenue</p>
                    <p className="text-xl font-bold text-red-600">{avgCogsRatio.toFixed(1)}%</p>
                    <p className="text-[10px] text-gray-500 mt-1">Cost of Goods Sold</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-[10px] text-gray-600 mb-1">Avg Gross Margin</p>
                    <p className="text-xl font-bold text-green-600">
                      {revenue.length > 0 
                        ? (grossProfit.reduce((sum, gp, idx) => sum + (revenue[idx] > 0 ? (gp / revenue[idx]) * 100 : 0), 0) / revenue.length).toFixed(1)
                        : '0.0'}%
                    </p>
                    <p className="text-[10px] text-gray-500 mt-1">Gross Profit Margin</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-[10px] text-gray-600 mb-1">Years</p>
                    <p className="text-xl font-bold text-blue-600">{years.length}</p>
                    <p className="text-[10px] text-gray-500 mt-1">Historical Periods</p>
                  </div>
                </>
              );
            })()}
          </div>
          
          {/* Historical Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-2 py-2 text-left font-medium text-gray-700">Year</th>
                  <th className="px-2 py-2 text-right font-medium text-gray-700">Revenue</th>
                  <th className="px-2 py-2 text-right font-medium text-gray-700">COGS</th>
                  <th className="px-2 py-2 text-right font-medium text-gray-700">Gross Profit</th>
                  <th className="px-2 py-2 text-right font-medium text-gray-700">COGS %</th>
                  <th className="px-2 py-2 text-right font-medium text-gray-700">Gross Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {realMetrics.years.map((year, idx) => {
                  const rev = realMetrics.revenue[idx] || 0;
                  const gp = realMetrics.grossProfit[idx] || 0;
                  const cogs = rev - gp;
                  const cogsPercent = rev > 0 ? (cogs / rev) * 100 : 0;
                  const gpPercent = rev > 0 ? (gp / rev) * 100 : 0;
                  
                  return (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-2 py-2 font-medium text-gray-900">FY{year}</td>
                      <td className="px-2 py-2 text-right text-gray-700">{formatNumber(rev)}</td>
                      <td className="px-2 py-2 text-right text-gray-700">{formatNumber(Math.abs(cogs))}</td>
                      <td className="px-2 py-2 text-right text-green-600">{formatNumber(gp)}</td>
                      <td className="px-2 py-2 text-right text-red-600">{cogsPercent.toFixed(1)}%</td>
                      <td className="px-2 py-2 text-right text-green-600">{gpPercent.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-2">* COGS calculated as Revenue - Gross Profit from your Income Statement</p>
        </div>
      )}

      {/* Historical Revenue Trend - Real Data */}
      {realMetrics && realMetrics.years && realMetrics.years.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">
            Historical Revenue Trend
            <span className="ml-2 text-green-600 text-xs">● Real Data</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {realMetrics.years.map((year, idx) => {
              const rev = realMetrics.revenue[idx] || 0;
              const prevRev = idx > 0 ? (realMetrics.revenue[idx - 1] || 0) : rev;
              const growth = prevRev > 0 ? ((rev - prevRev) / prevRev) * 100 : 0;
              
              return (
                <div key={idx} className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                  <div className="text-xs font-medium text-gray-900 mb-2">FY{year}</div>
                  <div className="text-lg font-bold text-blue-700">{formatNumber(rev)}</div>
                  {idx > 0 && (
                    <div className={`text-xs font-semibold mt-1 ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {growth >= 0 ? '↑' : '↓'} {Math.abs(growth).toFixed(1)}% YoY
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CapEx Breakdown & Terminal Value - Real Projections */}
      {realDCFData && realDCFData.projections && realDCFData.projections.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* CapEx Detail - Real Projections */}
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              CapEx Breakdown (Projected)
              <span className="ml-2 text-green-600 text-xs">● Real Data</span>
            </h3>
            <div className="space-y-2">
              {realDCFData.projections.slice(0, 3).map((proj, idx) => (
                <div key={idx} className="p-2 bg-gray-50 rounded-lg">
                  <div className="text-xs font-medium text-gray-900 mb-1">FY{proj.year}</div>
                  <div className="space-y-1 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Maintenance CapEx:</span>
                      <span className="font-semibold text-gray-900">{formatNumber(proj.maintenanceCapex)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Growth CapEx:</span>
                      <span className="font-semibold text-gray-900">{formatNumber(proj.growthCapex)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-gray-200">
                      <span className="font-medium text-gray-700">Total CapEx:</span>
                      <span className="font-bold text-blue-600">{formatNumber(proj.totalCapex || proj.capex)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Terminal Value - Real Calculation */}
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Terminal Value
              <span className="ml-2 text-green-600 text-xs">● Real Data</span>
            </h3>
            <div className="space-y-3">
              <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border-2 border-purple-300">
                <div className="text-xs font-medium text-gray-700 mb-2">Terminal Value (Perpetuity Growth)</div>
                <div className="text-2xl font-bold text-purple-700">{formatNumber(realDCFData.terminalValue)}</div>
                <div className="text-xs text-gray-600 mt-2">
                  Growth Rate: {realDCFData.assumptions?.terminalGrowth?.toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                <div className="text-xs font-medium text-gray-700 mb-2">Present Value of Terminal Value</div>
                <div className="text-xl font-bold text-blue-700">{formatNumber(realDCFData.pvTerminalValue)}</div>
                <div className="text-xs text-gray-600 mt-1">
                  Discounted at WACC: {realDCFData.assumptions?.wacc?.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">Valuation Data Loading</h3>
              <p className="text-xs text-gray-700">
                Enter your financial data in the <strong>Financial Statements</strong> page to see projected CapEx and Terminal Value calculations.
              </p>
            </div>
          </div>
        </div>
      )}

        </>
      )}

      {/* DCF Model Tab */}
      {activeTab === 'dcf' && (
        <>
          {/* WACC Derivation Module */}
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">WACC Derivation</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Cost of Equity (CAPM) */}
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <h3 className="text-xs font-semibold text-gray-900 mb-2">Cost of Equity (CAPM)</h3>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Risk-Free Rate (Rf):</span>
                    <span className="font-semibold">{staticDcfData.assumptions.riskFreeRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Beta (β):</span>
                    <span className="font-semibold">{staticDcfData.assumptions.beta.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Market Risk Premium:</span>
                    <span className="font-semibold">{staticDcfData.assumptions.marketRiskPremium.toFixed(1)}%</span>
                  </div>
                  <div className="pt-2 border-t border-blue-200">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-medium">Formula: Rf + β × (Rm - Rf)</span>
                    </div>
                    <div className="mt-1 text-[10px] text-gray-600">
                      = {staticDcfData.assumptions.riskFreeRate.toFixed(1)}% + {staticDcfData.assumptions.beta.toFixed(2)} × {staticDcfData.assumptions.marketRiskPremium.toFixed(1)}%
                    </div>
                    <div className="mt-1 text-sm font-bold text-blue-600">
                      = {staticDcfData.assumptions.costOfEquity.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Cost of Debt & WACC Calculation */}
              <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                <h3 className="text-xs font-semibold text-gray-900 mb-2">Cost of Debt & WACC {realDCFData && <span className="text-green-600">●</span>}</h3>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pre-tax Cost of Debt:</span>
                    <span className="font-semibold">{staticDcfData.assumptions.costOfDebt.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax Rate:</span>
                    <span className="font-semibold">
                      {(realDCFData?.assumptions?.taxRate || staticDcfData.assumptions.taxRate).toFixed(1)}%
                      {realDCFData && <span className="text-green-600 ml-1">●</span>}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">After-tax Cost of Debt:</span>
                    <span className="font-semibold">{staticDcfData.assumptions.afterTaxCostOfDebt.toFixed(2)}%</span>
                  </div>
                  <div className="pt-2 border-t border-green-200 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Equity Weight:</span>
                      <span className="font-semibold">{(staticDcfData.assumptions.equityWeight * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Debt Weight:</span>
                      <span className="font-semibold">{(staticDcfData.assumptions.debtWeight * 100).toFixed(1)}%</span>
                    </div>
                    <div className="pt-1 border-t border-green-200">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700 font-medium">WACC:</span>
                        <span className="text-sm font-bold text-green-600">
                          {staticDcfData.assumptions.wacc.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Computation Table */}
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">
              Enhanced Computation Table (EBIT → NOPAT → FCF)
              {realDCFData?.projections && <span className="ml-2 text-green-600 text-xs">● Real Data</span>}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-[10px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-2 py-2 text-left font-medium text-gray-700">Year</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">Revenue</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">EBIT</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">NOPAT</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">+ D&A</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">- ΔNWC</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">- CapEx</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">FCF</th>
                    <th className="px-2 py-2 text-right font-medium text-gray-700">PV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {(realDCFData?.projections || staticDcfData.projections).map((proj, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-2 py-2 font-medium text-gray-900">FY{proj.year}</td>
                      <td className="px-2 py-2 text-right text-gray-700">{formatNumber(proj.revenue)}</td>
                      <td className="px-2 py-2 text-right text-gray-700">{formatNumber(proj.ebit)}</td>
                      <td className="px-2 py-2 text-right text-gray-700">{formatNumber(proj.nopat)}</td>
                      <td className="px-2 py-2 text-right text-green-600">{formatNumber(proj.depreciation)}</td>
                      <td className="px-2 py-2 text-right text-red-600">{formatNumber(proj.deltaNWC)}</td>
                      <td className="px-2 py-2 text-right text-red-600">{formatNumber(proj.totalCapex || proj.capex)}</td>
                      <td className="px-2 py-2 text-right font-medium text-blue-600">{formatNumber(proj.fcf)}</td>
                      <td className="px-2 py-2 text-right font-medium text-purple-600">{formatNumber(proj.pv)}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50 font-semibold">
                    <td colSpan="7" className="px-2 py-2 text-right text-gray-700">Sum of PV of FCF</td>
                    <td className="px-2 py-2 text-right text-blue-600">{formatNumber(realDCFData?.sumPVFCF || staticDcfData.sumPVFCF)}</td>
                  </tr>
                  <tr className="bg-gray-50 font-semibold">
                    <td colSpan="7" className="px-2 py-2 text-right text-gray-700">PV of Terminal Value</td>
                    <td className="px-2 py-2 text-right text-purple-600">{formatNumber(realDCFData?.pvTerminalValue || staticDcfData.pvTerminalValue)}</td>
                  </tr>
                  <tr className="bg-blue-50 font-bold border-t-2 border-blue-200">
                    <td colSpan="7" className="px-2 py-2 text-right text-gray-900">Enterprise Value</td>
                    <td className="px-2 py-2 text-right text-blue-600">{formatNumber(realDCFData?.enterpriseValue || staticDcfData.enterpriseValue)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Visualizations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* FCF Projection Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">FCF Projection</h3>
              <div className="h-56">
                <Line 
                  data={fcfChartData} 
                  options={chartOptions}
                  key="fcf-chart"
                  id="fcf-chart"
                />
              </div>
            </div>

            {/* PV Contribution Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">PV Contribution</h3>
              <div className="h-56">
                <Bar 
                  data={pvChartData} 
                  options={chartOptions}
                  key="pv-chart"
                  id="pv-chart"
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Interactive Sensitivity Analysis Tab */}
      {activeTab === 'sensitivity' && (
        <>
          {/* Sensitivity Analysis Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Two-Way Sensitivity Analysis</h2>
                <p className="text-sm text-gray-600">Analyze how changes in WACC and Growth Rate impact Enterprise Value</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Sensitivity Analysis Controls */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-gray-900">Analysis Parameters</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* WACC Range */}
              <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Percent className="h-4 w-4 text-blue-600" />
                  WACC Range
                </h4>
                <div className="space-y-2">
              <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Minimum (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={sensitivityInputs.waccMin}
                  onChange={(e) => setSensitivityInputs({...sensitivityInputs, waccMin: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Maximum (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={sensitivityInputs.waccMax}
                  onChange={(e) => setSensitivityInputs({...sensitivityInputs, waccMax: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Step Size (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={sensitivityInputs.waccStep}
                      onChange={(e) => setSensitivityInputs({...sensitivityInputs, waccStep: parseFloat(e.target.value) || 0.5})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Growth Rate Range */}
              <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  Growth Rate Range
                </h4>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Minimum (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={sensitivityInputs.growthMin}
                  onChange={(e) => setSensitivityInputs({...sensitivityInputs, growthMin: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Maximum (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={sensitivityInputs.growthMax}
                  onChange={(e) => setSensitivityInputs({...sensitivityInputs, growthMax: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Step Size (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={sensitivityInputs.growthStep}
                      onChange={(e) => setSensitivityInputs({...sensitivityInputs, growthStep: parseFloat(e.target.value) || 1.0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
            </div>
                </div>
              </div>

              {/* Base Case Values */}
              <div className="space-y-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-purple-600" />
                  Base Case
                </h4>
                <div className="space-y-2">
              <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Base WACC (%)</label>
                <input
                  type="number"
                  step="0.1"
                      value={sensitivityInputs.baseWacc}
                      onChange={(e) => setSensitivityInputs({...sensitivityInputs, baseWacc: parseFloat(e.target.value) || 10.0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Base Growth (%)</label>
                <input
                  type="number"
                  step="0.5"
                      value={sensitivityInputs.baseGrowth}
                      onChange={(e) => setSensitivityInputs({...sensitivityInputs, baseGrowth: parseFloat(e.target.value) || 5.0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-gray-600">Base EV:</p>
                    <p className="text-lg font-bold text-purple-700">
                      ${Math.round(calculateEnterpriseValue(sensitivityInputs.baseWacc, sensitivityInputs.baseGrowth)).toLocaleString()}M
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sensitivity Analysis Matrix - Heatmap Style */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Enterprise Value Sensitivity Matrix</h3>
                <p className="text-xs text-gray-600 mt-1">Values in millions ($M) • Base case highlighted with border</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-100 border border-red-300"></div>
                  <span className="text-gray-600">Lower Value</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-100 border border-yellow-300"></div>
                  <span className="text-gray-600">Mid Value</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 border border-green-300"></div>
                  <span className="text-gray-600">Higher Value</span>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 bg-gray-900 text-white px-4 py-3 text-left text-sm font-bold border border-gray-700">
                      WACC ↓ / Growth →
                    </th>
                    {generateSensitivityMatrix.growthRange.map(g => (
                      <th key={g} className="bg-gray-900 text-white px-4 py-3 text-center text-sm font-bold border border-gray-700 min-w-[100px]">
                        {g.toFixed(1)}%
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {generateSensitivityMatrix.waccRange.map((wacc, wIdx) => {
                    const rowValues = generateSensitivityMatrix.values[wIdx];
                    const minVal = Math.min(...generateSensitivityMatrix.values.flat());
                    const maxVal = Math.max(...generateSensitivityMatrix.values.flat());
                    
                    return (
                      <tr key={wacc}>
                        <td className="sticky left-0 z-10 bg-gray-100 px-4 py-3 font-bold text-sm text-gray-900 border border-gray-300">
                          {wacc.toFixed(1)}%
                        </td>
                        {rowValues.map((val, gIdx) => {
                          const isBaseCase = wacc === sensitivityInputs.baseWacc && 
                                           generateSensitivityMatrix.growthRange[gIdx] === sensitivityInputs.baseGrowth;
                          const percentile = (val - minVal) / (maxVal - minVal);
                          let bgColor = 'bg-red-50';
                          let borderColor = 'border-red-200';
                          let textColor = 'text-gray-900';
                          
                          if (percentile > 0.66) {
                            bgColor = 'bg-green-100';
                            borderColor = 'border-green-300';
                          } else if (percentile > 0.33) {
                            bgColor = 'bg-yellow-50';
                            borderColor = 'border-yellow-200';
                          }
                          
                          return (
                        <td 
                          key={gIdx} 
                              className={`px-4 py-3 text-center text-sm font-semibold border border-gray-300 ${bgColor} ${
                                isBaseCase ? 'ring-4 ring-blue-500 ring-inset' : ''
                              }`}
                            >
                              <span className={isBaseCase ? 'text-blue-700 font-bold text-base' : textColor}>
                          ${val.toLocaleString()}
                              </span>
                              {isBaseCase && (
                                <div className="text-[10px] text-blue-600 font-bold mt-0.5">BASE</div>
                              )}
                        </td>
                          );
                        })}
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Key Insights */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Info className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-gray-900">Key Insights</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(() => {
                const allValues = generateSensitivityMatrix.values.flat();
                const minVal = Math.min(...allValues);
                const maxVal = Math.max(...allValues);
                const baseVal = Math.round(calculateEnterpriseValue(sensitivityInputs.baseWacc, sensitivityInputs.baseGrowth));
                const range = maxVal - minVal;
                const rangePercent = ((range / baseVal) * 100).toFixed(1);
                
                return (
                  <>
                    <div className="bg-white p-3 rounded-lg border border-blue-200">
                      <p className="text-xs text-gray-600 mb-1">Valuation Range</p>
                      <p className="text-lg font-bold text-blue-700">${minVal.toLocaleString()}M - ${maxVal.toLocaleString()}M</p>
                      <p className="text-xs text-gray-500 mt-1">Spread: ${range.toLocaleString()}M ({rangePercent}%)</p>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-blue-200">
                      <p className="text-xs text-gray-600 mb-1">Base Case Value</p>
                      <p className="text-lg font-bold text-purple-700">${baseVal.toLocaleString()}M</p>
                      <p className="text-xs text-gray-500 mt-1">@ {sensitivityInputs.baseWacc}% WACC, {sensitivityInputs.baseGrowth}% Growth</p>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-blue-200">
                      <p className="text-xs text-gray-600 mb-1">Sensitivity Index</p>
                      <p className="text-lg font-bold text-green-700">
                        {((maxVal - minVal) / baseVal).toFixed(2)}x
                      </p>
                      <p className="text-xs text-gray-500 mt-1">High sensitivity to assumptions</p>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </>
      )}

      {/* Interactive Scenario Analysis Tab */}
      {activeTab === 'scenarios' && (
        <>
          {/* Scenario Analysis Header */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Scenario Analysis</h2>
                <p className="text-sm text-gray-600">Compare Bull, Base, and Bear case valuations with customizable assumptions</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Scenario Selector with Enhanced Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(scenarioInputs).map(([key, scenario]) => {
              const valuation = calculateScenarioValuation(scenario);
              const colors = {
                bull: { bg: 'from-green-50 to-emerald-50', border: 'border-green-300', text: 'text-green-700', button: 'bg-green-600 hover:bg-green-700', icon: '📈' },
                base: { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-300', text: 'text-blue-700', button: 'bg-blue-600 hover:bg-blue-700', icon: '📊' },
                bear: { bg: 'from-red-50 to-orange-50', border: 'border-red-300', text: 'text-red-700', button: 'bg-red-600 hover:bg-red-700', icon: '📉' }
              };
              const isSelected = selectedScenario === key;
              
              return (
                <div 
                  key={key}
                  className={`bg-gradient-to-br ${colors[key].bg} border-2 ${colors[key].border} rounded-lg p-4 transition-all cursor-pointer ${
                    isSelected ? 'ring-4 ring-offset-2 ' + colors[key].border : 'hover:shadow-lg'
                  }`}
                  onClick={() => setSelectedScenario(key)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <span className="text-2xl">{colors[key].icon}</span>
                  {key.charAt(0).toUpperCase() + key.slice(1)} Case
                    </h3>
                    {isSelected && (
                      <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
                    )}
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Revenue Growth:</span>
                      <span className={`font-bold ${colors[key].text}`}>{scenario.revenueGrowth.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">EBIT Margin:</span>
                      <span className={`font-bold ${colors[key].text}`}>{scenario.ebitMargin.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">WACC:</span>
                      <span className={`font-bold ${colors[key].text}`}>{scenario.wacc.toFixed(1)}%</span>
                    </div>
                  </div>
                  
                  <div className="pt-3 border-t-2 border-gray-200">
                    <p className="text-xs text-gray-600 mb-1">Enterprise Value</p>
                    <p className={`text-xl font-bold ${colors[key].text}`}>
                      {formatNumber(valuation.enterpriseValue)}
                    </p>
                    <p className="text-xs text-gray-600 mt-2">Fair Value per Share</p>
                    <p className={`text-lg font-bold ${colors[key].text}`}>
                      ${valuation.fairValuePerShare.toFixed(2)}
                    </p>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedScenario(key);
                    }}
                    className={`w-full mt-3 px-4 py-2 text-white text-sm font-semibold rounded-lg ${colors[key].button} transition-colors`}
                  >
                    {isSelected ? 'Currently Selected' : 'Select & Edit'}
                </button>
                </div>
              );
            })}
            </div>
            
          {/* Selected Scenario Editor */}
            {selectedScenario && scenarioInputs[selectedScenario] && (
            <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Layers className="h-5 w-5 text-purple-600" />
                <h3 className="text-base font-semibold text-gray-900">
                  Edit {selectedScenario.charAt(0).toUpperCase() + selectedScenario.slice(1)} Case Assumptions
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">
                    <TrendingUp className="h-4 w-4 inline mr-2" />
                    Revenue Growth Rate (%)
                  </label>
                    <input
                      type="number"
                      step="0.1"
                      value={scenarioInputs[selectedScenario].revenueGrowth}
                      onChange={(e) => {
                        setScenarioInputs({
                          ...scenarioInputs,
                          [selectedScenario]: {
                            ...scenarioInputs[selectedScenario],
                            revenueGrowth: parseFloat(e.target.value) || 0
                          }
                        });
                      }}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-base font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  <p className="text-xs text-gray-500">Annual revenue growth projection</p>
                  </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">
                    <BarChart3 className="h-4 w-4 inline mr-2" />
                    EBIT Margin (%)
                  </label>
                    <input
                      type="number"
                      step="0.1"
                      value={scenarioInputs[selectedScenario].ebitMargin}
                      onChange={(e) => {
                        setScenarioInputs({
                          ...scenarioInputs,
                          [selectedScenario]: {
                            ...scenarioInputs[selectedScenario],
                            ebitMargin: parseFloat(e.target.value) || 0
                          }
                        });
                      }}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-base font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  <p className="text-xs text-gray-500">Operating profitability metric</p>
                  </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-700">
                    <Percent className="h-4 w-4 inline mr-2" />
                    WACC (%)
                  </label>
                    <input
                      type="number"
                      step="0.1"
                      value={scenarioInputs[selectedScenario].wacc}
                      onChange={(e) => {
                        setScenarioInputs({
                          ...scenarioInputs,
                          [selectedScenario]: {
                            ...scenarioInputs[selectedScenario],
                            wacc: parseFloat(e.target.value) || 0
                          }
                        });
                      }}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-base font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  <p className="text-xs text-gray-500">Weighted average cost of capital</p>
                  </div>
                </div>
                
                {(() => {
                  const valuation = calculateScenarioValuation(scenarioInputs[selectedScenario]);
                  return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border-2 border-purple-200">
                      <div>
                      <p className="text-xs text-gray-600 mb-1 flex items-center gap-2">
                        <DollarSign className="h-3 w-3" />
                        Calculated Enterprise Value
                      </p>
                      <p className="text-2xl font-bold text-purple-700">{formatNumber(valuation.enterpriseValue)}</p>
                      </div>
                      <div>
                      <p className="text-xs text-gray-600 mb-1 flex items-center gap-2">
                        <DollarSign className="h-3 w-3" />
                        Fair Value per Share
                      </p>
                      <p className="text-2xl font-bold text-green-700">${valuation.fairValuePerShare.toFixed(2)}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

          {/* Scenario Comparison Table */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              <h3 className="text-base font-semibold text-gray-900">Comprehensive Scenario Comparison</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-900 text-white">
                    <th className="px-4 py-3 text-left text-sm font-bold border border-gray-700">Scenario</th>
                    <th className="px-4 py-3 text-center text-sm font-bold border border-gray-700">Revenue Growth</th>
                    <th className="px-4 py-3 text-center text-sm font-bold border border-gray-700">EBIT Margin</th>
                    <th className="px-4 py-3 text-center text-sm font-bold border border-gray-700">WACC</th>
                    <th className="px-4 py-3 text-center text-sm font-bold border border-gray-700">Enterprise Value</th>
                    <th className="px-4 py-3 text-center text-sm font-bold border border-gray-700">Fair Value/Share</th>
                    <th className="px-4 py-3 text-center text-sm font-bold border border-gray-700">Variance from Base</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(scenarioInputs).map(([key, scenario]) => {
                    const valuation = calculateScenarioValuation(scenario);
                    const baseValuation = calculateScenarioValuation(scenarioInputs.base);
                    const variance = ((valuation.fairValuePerShare - baseValuation.fairValuePerShare) / baseValuation.fairValuePerShare * 100).toFixed(1);
                    const colors = {
                      bull: { bg: 'bg-green-50', text: 'text-green-700', icon: '📈' },
                      base: { bg: 'bg-blue-50', text: 'text-blue-700', icon: '📊' },
                      bear: { bg: 'bg-red-50', text: 'text-red-700', icon: '📉' }
                    };
                    
                    return (
                      <tr key={key} className={`${colors[key].bg} hover:bg-opacity-80 transition-colors border-b border-gray-200`}>
                        <td className="px-4 py-3 font-bold text-gray-900 border border-gray-200">
                          <span className="text-xl mr-2">{colors[key].icon}</span>
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </td>
                        <td className={`px-4 py-3 text-center font-semibold ${colors[key].text} border border-gray-200`}>
                          {scenario.revenueGrowth.toFixed(1)}%
                        </td>
                        <td className={`px-4 py-3 text-center font-semibold ${colors[key].text} border border-gray-200`}>
                          {scenario.ebitMargin.toFixed(1)}%
                        </td>
                        <td className={`px-4 py-3 text-center font-semibold ${colors[key].text} border border-gray-200`}>
                          {scenario.wacc.toFixed(1)}%
                        </td>
                        <td className={`px-4 py-3 text-center font-bold text-purple-700 border border-gray-200`}>
                          {formatNumber(valuation.enterpriseValue)}
                        </td>
                        <td className={`px-4 py-3 text-center font-bold text-green-700 border border-gray-200`}>
                          ${valuation.fairValuePerShare.toFixed(2)}
                        </td>
                        <td className={`px-4 py-3 text-center font-semibold border border-gray-200 ${
                          parseFloat(variance) > 0 ? 'text-green-600' : parseFloat(variance) < 0 ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          {parseFloat(variance) > 0 ? '+' : ''}{variance}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Scenario Analysis Insights */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Info className="h-5 w-5 text-purple-600" />
              <h3 className="text-base font-semibold text-gray-900">Scenario Analysis Insights</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(() => {
                const bullVal = calculateScenarioValuation(scenarioInputs.bull);
                const baseVal = calculateScenarioValuation(scenarioInputs.base);
                const bearVal = calculateScenarioValuation(scenarioInputs.bear);
                const upside = ((bullVal.fairValuePerShare - baseVal.fairValuePerShare) / baseVal.fairValuePerShare * 100).toFixed(1);
                const downside = ((bearVal.fairValuePerShare - baseVal.fairValuePerShare) / baseVal.fairValuePerShare * 100).toFixed(1);
                
                return (
                  <>
                    <div className="bg-white p-4 rounded-lg border border-purple-200">
                      <p className="text-xs text-gray-600 mb-1">Upside Potential (Bull)</p>
                      <p className="text-2xl font-bold text-green-600">+{upside}%</p>
                      <p className="text-xs text-gray-500 mt-1">From base case of ${baseVal.fairValuePerShare.toFixed(2)}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-purple-200">
                      <p className="text-xs text-gray-600 mb-1">Downside Risk (Bear)</p>
                      <p className="text-2xl font-bold text-red-600">{downside}%</p>
                      <p className="text-xs text-gray-500 mt-1">From base case of ${baseVal.fairValuePerShare.toFixed(2)}</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-purple-200">
                      <p className="text-xs text-gray-600 mb-1">Risk/Reward Ratio</p>
                      <p className="text-2xl font-bold text-purple-700">
                        {(Math.abs(parseFloat(upside)) / Math.abs(parseFloat(downside))).toFixed(2)}x
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Upside to downside ratio</p>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ValuationDetails;
