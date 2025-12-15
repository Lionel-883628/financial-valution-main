import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Calculator, TrendingUp, Save, Download, Info, Wrench, Zap } from 'lucide-react';
import * as XLSX from 'xlsx';

const CapExSchedule = () => {
  const { user } = useAuth();
  const [years, setYears] = useState([]);
  const [assumptions, setAssumptions] = useState({
    maintenanceCapexPercent: 3.0, // % of Revenue
    growthCapexPercent: 5.0,       // % of Revenue
    depreciationRate: 10.0         // % of PPE
  });
  
  const [financialData, setFinancialData] = useState({
    revenue: {},
    maintenanceCapex: {},
    growthCapex: {},
    totalCapex: {},
    ppe: {},
    depreciation: {},
    netCapex: {} // CapEx - Depreciation
  });
  
  const [isEditing, setIsEditing] = useState(false);

  const loadData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    
    if (company) {
      // Always use the latest years from company data
      const companyYears = company.years || ['2020', '2021', '2022', '2023', '2024'];
      setYears(companyYears);
      
      console.log('🏗️ CapEx Schedule - Loading data for years:', companyYears);
      
      const statements = company.financialStatements || {};
      const incomeStatement = statements.incomestatement || [];
      const balanceSheet = statements.balancesheet || [];
      const cashFlow = statements.cashflow || [];
      
      // Helper to get row data (handles both array and object formats)
      const getRowData = (arr, nameToFind) => {
        let row = arr.find(r => r.name?.toLowerCase() === nameToFind.toLowerCase());
        if (!row) {
          row = arr.find(r => r.name?.toLowerCase().includes(nameToFind.toLowerCase()));
        }
        
        if (!row || !row.values) {
          console.log(`⚠️ Row not found: "${nameToFind}"`);
          return {};
        }
        
        console.log(`✅ Found row: "${nameToFind}" -> ${row.name}`);
        
        // Handle both array and object formats
        if (Array.isArray(row.values)) {
          const result = {};
          companyYears.forEach((year, idx) => {
            result[year] = parseFloat(row.values[idx]) || 0;
          });
          return result;
        } else {
          return row.values;
        }
      };
      
      // Extract data from statements
      const revenue = getRowData(incomeStatement, 'Revenue');
      const ppe = getRowData(balanceSheet, 'PPE');
      const depreciation = getRowData(incomeStatement, 'Depreciation');
      const capexFromCF = getRowData(cashFlow, 'Capital expenditure');
      
      console.log('📊 Loaded financial data:');
      console.log('  Revenue:', revenue);
      console.log('  PPE:', ppe);
      console.log('  Depreciation:', depreciation);
      console.log('  CapEx (from CF):', capexFromCF);
      
      const newData = {
        revenue,
        maintenanceCapex: {},
        growthCapex: {},
        totalCapex: {},
        ppe,
        depreciation: {},
        netCapex: {}
      };
      
      // Check if we have historical CapEx and Depreciation data
      const hasHistoricalCapEx = Object.keys(capexFromCF).length > 0 && Object.values(capexFromCF).some(v => v !== 0);
      const hasHistoricalDepreciation = Object.keys(depreciation).length > 0 && Object.values(depreciation).some(v => v !== 0);
      
      if (hasHistoricalCapEx && hasHistoricalDepreciation) {
        console.log('✅ Using historical CapEx and Depreciation from statements');
        
        // Use actual historical data
        companyYears.forEach(year => {
          const capex = Math.abs(parseFloat(capexFromCF[year]) || 0); // CapEx is usually negative in CF
          const dep = Math.abs(parseFloat(depreciation[year]) || 0); // Ensure positive
          const rev = parseFloat(revenue[year]) || 0;
          
          newData.totalCapex[year] = capex;
          newData.depreciation[year] = dep;
          newData.netCapex[year] = capex - dep;
          
          // Split CapEx into maintenance and growth (assumption: maintenance = depreciation, rest is growth)
          newData.maintenanceCapex[year] = Math.min(dep, capex); // Maintenance = min(dep, capex)
          newData.growthCapex[year] = Math.max(0, capex - dep); // Growth = excess over depreciation
        });
        
        // Calculate assumptions from latest year actuals
        const latestYear = companyYears[companyYears.length - 1];
        const latestRev = parseFloat(revenue[latestYear]) || 0;
        const latestPPE = parseFloat(ppe[latestYear]) || 0;
        const latestCapEx = Math.abs(parseFloat(capexFromCF[latestYear]) || 0);
        const latestDep = Math.abs(parseFloat(depreciation[latestYear]) || 0);
        
        if (latestRev > 0 && latestPPE > 0) {
          const calculatedCapExPercent = (latestCapEx / latestRev) * 100;
          const calculatedDepRate = (latestDep / latestPPE) * 100;
          const calculatedMaintenancePercent = (newData.maintenanceCapex[latestYear] / latestRev) * 100;
          const calculatedGrowthPercent = (newData.growthCapex[latestYear] / latestRev) * 100;
          
          console.log('📊 Calculated assumptions from historical data:');
          console.log('  Total CapEx % of Revenue:', calculatedCapExPercent.toFixed(2) + '%');
          console.log('  Maintenance CapEx % of Revenue:', calculatedMaintenancePercent.toFixed(2) + '%');
          console.log('  Growth CapEx % of Revenue:', calculatedGrowthPercent.toFixed(2) + '%');
          console.log('  Depreciation % of PPE:', calculatedDepRate.toFixed(2) + '%');
          
          // Only update if not already saved
          if (!company.capexAssumptions) {
            setAssumptions({
              maintenanceCapexPercent: calculatedMaintenancePercent || 3.0,
              growthCapexPercent: calculatedGrowthPercent || 5.0,
              depreciationRate: calculatedDepRate || 10.0
            });
          }
        }
      } else {
        console.log('⚠️ No historical CapEx/Depreciation data - calculating from assumptions');
        
        // Calculate from assumptions (projections)
        companyYears.forEach((year) => {
          const rev = parseFloat(newData.revenue[year]) || 0;
          const ppeVal = parseFloat(newData.ppe[year]) || 0;
          
          newData.maintenanceCapex[year] = (rev * assumptions.maintenanceCapexPercent) / 100;
          newData.growthCapex[year] = (rev * assumptions.growthCapexPercent) / 100;
          newData.totalCapex[year] = newData.maintenanceCapex[year] + newData.growthCapex[year];
          newData.depreciation[year] = (ppeVal * assumptions.depreciationRate) / 100;
          newData.netCapex[year] = newData.totalCapex[year] - newData.depreciation[year];
        });
      }
      
      setFinancialData(newData);
      
      // Load saved assumptions
      if (company.capexAssumptions) {
        setAssumptions(company.capexAssumptions);
      }
    } else {
      // No company data, use defaults
      setYears(['2020', '2021', '2022', '2023', '2024']);
    }
  }, [user]);
  
  useEffect(() => {
    loadData();
    
    // Listen for financial data updates from other components
    const handleFinancialUpdate = () => {
      loadData();
    };
    
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    return () => window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
  }, [loadData]);

  const saveData = () => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
    
    if (companyIndex !== -1) {
      storedCompanies[companyIndex].capexAssumptions = assumptions;
      storedCompanies[companyIndex].capexSchedule = financialData;
      localStorage.setItem('companies', JSON.stringify(storedCompanies));
      setIsEditing(false);
      alert('✅ CapEx schedule saved successfully!');
    }
  };

  const recalculate = () => {
    const newData = { ...financialData };
    
    years.forEach((year) => {
      const rev = parseFloat(newData.revenue[year]) || 0;
      const ppe = parseFloat(newData.ppe[year]) || 0;
      
      newData.maintenanceCapex[year] = (rev * assumptions.maintenanceCapexPercent) / 100;
      newData.growthCapex[year] = (rev * assumptions.growthCapexPercent) / 100;
      newData.totalCapex[year] = newData.maintenanceCapex[year] + newData.growthCapex[year];
      newData.depreciation[year] = (ppe * assumptions.depreciationRate) / 100;
      newData.netCapex[year] = newData.totalCapex[year] - newData.depreciation[year];
    });
    
    setFinancialData(newData);
    setIsEditing(true);
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    const data = [
      ['CapEx & Depreciation Schedule'],
      [''],
      ['Assumptions:'],
      ['Maintenance CapEx (% of Revenue)', `${assumptions.maintenanceCapexPercent}%`],
      ['Growth CapEx (% of Revenue)', `${assumptions.growthCapexPercent}%`],
      ['Depreciation Rate (% of PPE)', `${assumptions.depreciationRate}%`],
      [''],
      ['Metric', ...years.map(y => `FY${y}`)],
      [''],
      ['Revenue', ...years.map(y => financialData.revenue[y] || 0)],
      ['PPE (Gross)', ...years.map(y => financialData.ppe[y] || 0)],
      [''],
      ['Maintenance CapEx', ...years.map(y => Math.round(financialData.maintenanceCapex[y] || 0))],
      ['Growth CapEx', ...years.map(y => Math.round(financialData.growthCapex[y] || 0))],
      ['Total CapEx', ...years.map(y => Math.round(financialData.totalCapex[y] || 0))],
      ['Depreciation', ...years.map(y => Math.round(financialData.depreciation[y] || 0))],
      [''],
      ['Net CapEx (CapEx - D&A)', ...years.map(y => Math.round(financialData.netCapex[y] || 0))],
    ];
    
    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'CapEx Schedule');
    XLSX.writeFile(wb, 'CapEx_Depreciation_Schedule.xlsx');
  };

  const formatCurrency = (value) => {
    if (!value || isNaN(value)) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="p-6 max-w-full mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">CapEx & Depreciation Schedule</h1>
            <p className="text-base text-gray-600">Capital expenditure planning and depreciation forecasting</p>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-green-50 border border-green-200 rounded-lg shadow-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-semibold text-green-700">
              Synced with Financial Statements ({years.length} years)
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {isEditing && (
            <button
              onClick={saveData}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-lg"
            >
              <Save className="h-4 w-4" />
              Save Schedule
            </button>
          )}
          <button
            onClick={recalculate}
            className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 flex items-center gap-2 shadow-lg"
          >
            <Calculator className="h-4 w-4" />
            Recalculate
          </button>
        </div>
        <button
          onClick={exportToExcel}
          className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 flex items-center gap-2 shadow-lg"
        >
          <Download className="h-4 w-4" />
          Export to Excel
        </button>
      </div>

      {/* Assumptions Panel */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <Info className="h-5 w-5 text-purple-600" />
          <h2 className="text-lg font-bold text-gray-900">CapEx & Depreciation Assumptions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <Wrench className="h-4 w-4 text-blue-600" />
              <label className="block text-sm font-semibold text-gray-700">
                Maintenance CapEx (% of Revenue)
              </label>
            </div>
            <input
              type="number"
              step="0.1"
              value={assumptions.maintenanceCapexPercent}
              onChange={(e) => {
                setAssumptions({ ...assumptions, maintenanceCapexPercent: parseFloat(e.target.value) || 0 });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-base font-bold focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">To maintain current operations</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-green-600" />
              <label className="block text-sm font-semibold text-gray-700">
                Growth CapEx (% of Revenue)
              </label>
            </div>
            <input
              type="number"
              step="0.1"
              value={assumptions.growthCapexPercent}
              onChange={(e) => {
                setAssumptions({ ...assumptions, growthCapexPercent: parseFloat(e.target.value) || 0 });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-base font-bold focus:ring-2 focus:ring-green-500"
            />
            <p className="text-xs text-gray-500 mt-1">For business expansion</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-orange-200">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Depreciation Rate (% of PPE)
            </label>
            <input
              type="number"
              step="0.1"
              value={assumptions.depreciationRate}
              onChange={(e) => {
                setAssumptions({ ...assumptions, depreciationRate: parseFloat(e.target.value) || 0 });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-base font-bold focus:ring-2 focus:ring-orange-500"
            />
            <p className="text-xs text-gray-500 mt-1">Annual depreciation charge</p>
          </div>
        </div>
      </div>

      {/* CapEx Schedule Table */}
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-900 text-white">
                <th className="border border-gray-700 px-4 py-3 text-left font-bold sticky left-0 z-10 bg-gray-900">
                  Metric
                </th>
                {years.map(year => (
                  <th key={year} className="border border-gray-700 px-4 py-3 text-center font-bold min-w-[140px]">
                    FY{year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Revenue */}
              <tr className="bg-blue-100">
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold text-blue-900">
                  BASE METRICS
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  Revenue
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right">
                    {formatCurrency(financialData.revenue[year])}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  PPE (Gross)
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right">
                    {formatCurrency(financialData.ppe[year])}
                  </td>
                ))}
              </tr>
              
              {/* CapEx Components */}
              <tr className="bg-purple-100">
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold text-purple-900">
                  CAPITAL EXPENDITURE
                </td>
              </tr>
              <tr className="hover:bg-blue-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  Maintenance CapEx ({assumptions.maintenanceCapexPercent}% of Revenue)
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-semibold text-blue-700">
                    {formatCurrency(financialData.maintenanceCapex[year])}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-green-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  Growth CapEx ({assumptions.growthCapexPercent}% of Revenue)
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-semibold text-green-700">
                    {formatCurrency(financialData.growthCapex[year])}
                  </td>
                ))}
              </tr>
              <tr className="bg-purple-50">
                <td className="border border-gray-300 px-4 py-2 font-bold bg-gray-50 sticky left-0 z-10">
                  Total CapEx
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-bold text-purple-700 text-base">
                    {formatCurrency(financialData.totalCapex[year])}
                  </td>
                ))}
              </tr>
              
              {/* Depreciation */}
              <tr className="bg-orange-100">
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold text-orange-900">
                  DEPRECIATION & AMORTIZATION
                </td>
              </tr>
              <tr className="hover:bg-orange-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  Depreciation ({assumptions.depreciationRate}% of PPE)
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-semibold text-orange-700">
                    {formatCurrency(financialData.depreciation[year])}
                  </td>
                ))}
              </tr>
              
              {/* Net CapEx */}
              <tr className="bg-red-100">
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold text-red-900">
                  NET CAPITAL INVESTMENT
                </td>
              </tr>
              <tr className="bg-red-50">
                <td className="border border-gray-300 px-4 py-2 font-bold bg-gray-50 sticky left-0 z-10">
                  Net CapEx (Total CapEx - Depreciation)
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-bold text-red-700 text-base">
                    {formatCurrency(financialData.netCapex[year])}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wrench className="h-5 w-5 text-purple-600" />
            <h3 className="text-sm font-bold text-gray-900">Total CapEx Rate</h3>
          </div>
          <p className="text-3xl font-bold text-purple-700">
            {(assumptions.maintenanceCapexPercent + assumptions.growthCapexPercent).toFixed(1)}%
          </p>
          <p className="text-xs text-gray-600 mt-2">Of revenue (Maintenance + Growth)</p>
        </div>
        
        <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-orange-600" />
            <h3 className="text-sm font-bold text-gray-900">Latest Total CapEx</h3>
          </div>
          <p className="text-3xl font-bold text-orange-700">
            {formatCurrency(financialData.totalCapex[years[years.length - 1]])}
          </p>
          <p className="text-xs text-gray-600 mt-2">Most recent year investment</p>
        </div>
        
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calculator className="h-5 w-5 text-green-600" />
            <h3 className="text-sm font-bold text-gray-900">Net Investment</h3>
          </div>
          <p className="text-3xl font-bold text-green-700">
            {formatCurrency(financialData.netCapex[years[years.length - 1]])}
          </p>
          <p className="text-xs text-gray-600 mt-2">CapEx minus depreciation</p>
        </div>
      </div>

      {/* Information Box */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-purple-600 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2">About CapEx & Depreciation</h3>
            <p className="text-sm text-gray-700 mb-3">
              Capital expenditure (CapEx) represents investments in long-term assets. For accurate FCF calculation, we separate maintenance CapEx (required to maintain current operations) from growth CapEx (to expand the business).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded border border-purple-200">
                <span className="font-semibold text-purple-700">Maintenance CapEx:</span>
                <p className="text-gray-600 mt-1">Required to sustain current revenue and operations. Typically 2-5% of revenue.</p>
              </div>
              <div className="bg-white p-3 rounded border border-green-200">
                <span className="font-semibold text-green-700">Growth CapEx:</span>
                <p className="text-gray-600 mt-1">Investments to expand capacity and grow the business. Typically 3-7% of revenue.</p>
              </div>
              <div className="bg-white p-3 rounded border border-orange-200">
                <span className="font-semibold text-orange-700">Depreciation:</span>
                <p className="text-gray-600 mt-1">Non-cash expense that reduces taxable income. Usually 5-15% of PPE gross value.</p>
              </div>
              <div className="bg-white p-3 rounded border border-red-200">
                <span className="font-semibold text-red-700">Net CapEx:</span>
                <p className="text-gray-600 mt-1">Actual cash invested (CapEx - D&A). Used in FCF calculation.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CapExSchedule;

