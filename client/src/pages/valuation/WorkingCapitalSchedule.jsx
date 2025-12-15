import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Calculator, TrendingUp, Calendar, Save, Download, Info, DollarSign } from 'lucide-react';
import * as XLSX from 'xlsx';

const WorkingCapitalSchedule = () => {
  const { user } = useAuth();
  const [years, setYears] = useState([]);
  const [assumptions, setAssumptions] = useState({
    dso: 45, // Days Sales Outstanding
    dio: 60, // Days Inventory Outstanding
    dpo: 30  // Days Payable Outstanding
  });
  
  const [financialData, setFinancialData] = useState({
    revenue: {},
    cogs: {},
    accountsReceivable: {},
    inventory: {},
    accountsPayable: {},
    nwc: {},
    deltaNWC: {}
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
      
      console.log('💰 Working Capital - Loading data for years:', companyYears);
      
      // Load from financial statements
      const statements = company.financialStatements || {};
      const incomeStatement = statements.incomestatement || [];
      const balanceSheet = statements.balancesheet || [];
      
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
      const cogs = getRowData(incomeStatement, 'Cost of sales');
      const ar = getRowData(balanceSheet, 'Trade and other receivables');
      const inventory = getRowData(balanceSheet, 'Inventories');
      const ap = getRowData(balanceSheet, 'Trade and other payables');
      
      console.log('📊 Loaded financial data:');
      console.log('  Revenue:', revenue);
      console.log('  COGS:', cogs);
      console.log('  Accounts Receivable:', ar);
      console.log('  Inventory:', inventory);
      console.log('  Accounts Payable:', ap);
      
      const newFinancialData = {
        revenue,
        cogs,
        accountsReceivable: {},
        inventory: {},
        accountsPayable: {},
        nwc: {},
        deltaNWC: {}
      };
      
      // Check if we have historical data from Balance Sheet
      const hasHistoricalAR = Object.keys(ar).length > 0 && Object.values(ar).some(v => v !== 0);
      const hasHistoricalInv = Object.keys(inventory).length > 0 && Object.values(inventory).some(v => v !== 0);
      const hasHistoricalAP = Object.keys(ap).length > 0 && Object.values(ap).some(v => v !== 0);
      
      if (hasHistoricalAR && hasHistoricalInv && hasHistoricalAP) {
        console.log('✅ Using historical WC data from Balance Sheet');
        
        // Use actual historical data
        companyYears.forEach(year => {
          newFinancialData.accountsReceivable[year] = parseFloat(ar[year]) || 0;
          newFinancialData.inventory[year] = parseFloat(inventory[year]) || 0;
          newFinancialData.accountsPayable[year] = parseFloat(ap[year]) || 0;
          newFinancialData.nwc[year] = 
            newFinancialData.accountsReceivable[year] + 
            newFinancialData.inventory[year] - 
            newFinancialData.accountsPayable[year];
        });
        
        // Calculate assumptions from latest year actuals
        const latestYear = companyYears[companyYears.length - 1];
        const latestRev = parseFloat(revenue[latestYear]) || 0;
        const latestCOGS = parseFloat(cogs[latestYear]) || 0;
        const latestAR = parseFloat(ar[latestYear]) || 0;
        const latestInv = parseFloat(inventory[latestYear]) || 0;
        const latestAP = parseFloat(ap[latestYear]) || 0;
        
        if (latestRev > 0 && latestCOGS > 0) {
          const calculatedDSO = Math.round((latestAR / latestRev) * 365);
          const calculatedDIO = Math.round((latestInv / latestCOGS) * 365);
          const calculatedDPO = Math.round((latestAP / latestCOGS) * 365);
          
          console.log('📊 Calculated assumptions from historical data:');
          console.log('  DSO:', calculatedDSO, 'days');
          console.log('  DIO:', calculatedDIO, 'days');
          console.log('  DPO:', calculatedDPO, 'days');
          
          // Only update if not already saved
          if (!company.wcAssumptions) {
            setAssumptions({
              dso: calculatedDSO || 45,
              dio: calculatedDIO || 60,
              dpo: calculatedDPO || 30
            });
          }
        }
      } else {
        console.log('⚠️ No historical WC data - calculating from assumptions');
        
        // Calculate from assumptions (projections)
        companyYears.forEach(year => {
          const rev = parseFloat(newFinancialData.revenue[year]) || 0;
          const cogsVal = parseFloat(newFinancialData.cogs[year]) || 0;
          
          newFinancialData.accountsReceivable[year] = (rev / 365) * assumptions.dso;
          newFinancialData.inventory[year] = (cogsVal / 365) * assumptions.dio;
          newFinancialData.accountsPayable[year] = (cogsVal / 365) * assumptions.dpo;
          newFinancialData.nwc[year] = 
            newFinancialData.accountsReceivable[year] + 
            newFinancialData.inventory[year] - 
            newFinancialData.accountsPayable[year];
        });
      }
      
      // Calculate delta NWC
      companyYears.forEach((year, idx) => {
        if (idx === 0) {
          newFinancialData.deltaNWC[year] = 0;
        } else {
          const prevYear = companyYears[idx - 1];
          newFinancialData.deltaNWC[year] = 
            newFinancialData.nwc[year] - newFinancialData.nwc[prevYear];
        }
      });
      
      setFinancialData(newFinancialData);
      
      // Load saved assumptions
      if (company.wcAssumptions) {
        setAssumptions(company.wcAssumptions);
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
      storedCompanies[companyIndex].wcAssumptions = assumptions;
      storedCompanies[companyIndex].workingCapital = financialData;
      localStorage.setItem('companies', JSON.stringify(storedCompanies));
      setIsEditing(false);
      alert('✅ Working Capital schedule saved successfully!');
    }
  };

  const recalculate = () => {
    const newData = { ...financialData };
    
    years.forEach((year, idx) => {
      const rev = parseFloat(newData.revenue[year]) || 0;
      const cogs = parseFloat(newData.cogs[year]) || 0;
      
      newData.accountsReceivable[year] = (rev / 365) * assumptions.dso;
      newData.inventory[year] = (cogs / 365) * assumptions.dio;
      newData.accountsPayable[year] = (cogs / 365) * assumptions.dpo;
      newData.nwc[year] = 
        newData.accountsReceivable[year] + 
        newData.inventory[year] - 
        newData.accountsPayable[year];
      
      if (idx === 0) {
        newData.deltaNWC[year] = 0;
      } else {
        const prevYear = years[idx - 1];
        newData.deltaNWC[year] = newData.nwc[year] - newData.nwc[prevYear];
      }
    });
    
    setFinancialData(newData);
    setIsEditing(true);
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    const data = [
      ['Working Capital Schedule'],
      [''],
      ['Assumptions:'],
      ['Days Sales Outstanding (DSO)', assumptions.dso],
      ['Days Inventory Outstanding (DIO)', assumptions.dio],
      ['Days Payable Outstanding (DPO)', assumptions.dpo],
      ['Cash Conversion Cycle (CCC)', assumptions.dso + assumptions.dio - assumptions.dpo],
      [''],
      ['Metric', ...years.map(y => `FY${y}`)],
      ['Revenue', ...years.map(y => financialData.revenue[y] || 0)],
      ['COGS', ...years.map(y => financialData.cogs[y] || 0)],
      [''],
      ['Accounts Receivable', ...years.map(y => Math.round(financialData.accountsReceivable[y] || 0))],
      ['Inventory', ...years.map(y => Math.round(financialData.inventory[y] || 0))],
      ['Accounts Payable', ...years.map(y => Math.round(financialData.accountsPayable[y] || 0))],
      [''],
      ['Net Working Capital', ...years.map(y => Math.round(financialData.nwc[y] || 0))],
      ['Δ NWC (Change)', ...years.map(y => Math.round(financialData.deltaNWC[y] || 0))],
    ];
    
    const ws = XLSX.utils.aoa_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Working Capital');
    XLSX.writeFile(wb, 'Working_Capital_Schedule.xlsx');
  };

  const formatCurrency = (value) => {
    if (!value || isNaN(value)) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const ccc = assumptions.dso + assumptions.dio - assumptions.dpo;

  return (
    <div className="p-6 max-w-full mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Working Capital Schedule</h1>
            <p className="text-base text-gray-600">Detailed net working capital projections and cash conversion cycle analysis</p>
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
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <Info className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-bold text-gray-900">Working Capital Assumptions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-blue-200">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Days Sales Outstanding (DSO)
            </label>
            <input
              type="number"
              value={assumptions.dso}
              onChange={(e) => {
                setAssumptions({ ...assumptions, dso: parseFloat(e.target.value) || 0 });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-base font-bold focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Average collection period</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-green-200">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Days Inventory Outstanding (DIO)
            </label>
            <input
              type="number"
              value={assumptions.dio}
              onChange={(e) => {
                setAssumptions({ ...assumptions, dio: parseFloat(e.target.value) || 0 });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-base font-bold focus:ring-2 focus:ring-green-500"
            />
            <p className="text-xs text-gray-500 mt-1">Inventory holding period</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-purple-200">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Days Payable Outstanding (DPO)
            </label>
            <input
              type="number"
              value={assumptions.dpo}
              onChange={(e) => {
                setAssumptions({ ...assumptions, dpo: parseFloat(e.target.value) || 0 });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-base font-bold focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">Average payment period</p>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-lg border-2 border-orange-300">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Cash Conversion Cycle (CCC)
            </label>
            <div className="text-3xl font-bold text-orange-700">
              {ccc} days
            </div>
            <p className="text-xs text-gray-500 mt-1">DSO + DIO - DPO</p>
          </div>
        </div>
      </div>

      {/* Working Capital Schedule Table */}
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
              {/* Input Metrics */}
              <tr className="bg-blue-100">
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold text-blue-900">
                  INPUT METRICS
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
                  Cost of Goods Sold
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right">
                    {formatCurrency(financialData.cogs[year])}
                  </td>
                ))}
              </tr>
              
              {/* Calculated Metrics */}
              <tr className="bg-green-100">
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold text-green-900">
                  WORKING CAPITAL COMPONENTS
                </td>
              </tr>
              <tr className="hover:bg-blue-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  Accounts Receivable (DSO = {assumptions.dso})
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-semibold text-blue-700">
                    {formatCurrency(financialData.accountsReceivable[year])}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-green-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  Inventory (DIO = {assumptions.dio})
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-semibold text-green-700">
                    {formatCurrency(financialData.inventory[year])}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-purple-50">
                <td className="border border-gray-300 px-4 py-2 font-semibold bg-gray-50 sticky left-0 z-10">
                  Accounts Payable (DPO = {assumptions.dpo})
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-semibold text-purple-700">
                    ({formatCurrency(financialData.accountsPayable[year])})
                  </td>
                ))}
              </tr>
              
              {/* Totals */}
              <tr className="bg-orange-100">
                <td colSpan={years.length + 1} className="border border-gray-300 px-4 py-2 font-bold text-orange-900">
                  NET WORKING CAPITAL
                </td>
              </tr>
              <tr className="bg-orange-50">
                <td className="border border-gray-300 px-4 py-2 font-bold bg-gray-50 sticky left-0 z-10">
                  Net Working Capital (NWC)
                </td>
                {years.map(year => (
                  <td key={year} className="border border-gray-300 px-4 py-2 text-right font-bold text-orange-700 text-base">
                    {formatCurrency(financialData.nwc[year])}
                  </td>
                ))}
              </tr>
              <tr className="bg-red-50">
                <td className="border border-gray-300 px-4 py-2 font-bold bg-gray-50 sticky left-0 z-10">
                  Δ NWC (Change in NWC)
                </td>
                {years.map(year => {
                  const delta = financialData.deltaNWC[year] || 0;
                  return (
                    <td key={year} className={`border border-gray-300 px-4 py-2 text-right font-bold text-base ${
                      delta < 0 ? 'text-green-700' : delta > 0 ? 'text-red-700' : 'text-gray-700'
                    }`}>
                      {delta < 0 ? '' : ''}
                      {formatCurrency(Math.abs(delta))}
                      {delta < 0 ? ' ✓' : delta > 0 ? ' ⚠️' : ''}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">Cash Conversion Cycle</h3>
          </div>
          <p className="text-3xl font-bold text-blue-700">{ccc} days</p>
          <p className="text-xs text-gray-600 mt-2">
            {ccc < 60 ? 'Excellent - Quick cash conversion' : 
             ccc < 90 ? 'Good - Healthy working capital' :
             'Fair - Room for improvement'}
          </p>
        </div>
        
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="h-5 w-5 text-green-600" />
            <h3 className="text-sm font-bold text-gray-900">Latest NWC</h3>
          </div>
          <p className="text-3xl font-bold text-green-700">
            {formatCurrency(financialData.nwc[years[years.length - 1]])}
          </p>
          <p className="text-xs text-gray-600 mt-2">Current working capital position</p>
        </div>
        
        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-5 w-5 text-purple-600" />
            <h3 className="text-sm font-bold text-gray-900">NWC % of Revenue</h3>
          </div>
          <p className="text-3xl font-bold text-purple-700">
            {((financialData.nwc[years[years.length - 1]] / financialData.revenue[years[years.length - 1]]) * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-gray-600 mt-2">Working capital intensity</p>
        </div>
      </div>

      {/* Information Box */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2">About Working Capital</h3>
            <p className="text-sm text-gray-700 mb-3">
              Working capital represents the operating liquidity available to a business. Lower Δ NWC means less cash tied up in operations, which increases Free Cash Flow.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-white p-2 rounded border border-blue-200">
                <span className="font-semibold text-blue-700">Positive Δ NWC:</span> More cash invested in working capital (reduces FCF)
              </div>
              <div className="bg-white p-2 rounded border border-green-200">
                <span className="font-semibold text-green-700">Negative Δ NWC:</span> Cash released from working capital (increases FCF)
              </div>
              <div className="bg-white p-2 rounded border border-purple-200">
                <span className="font-semibold text-purple-700">Zero Δ NWC:</span> No change in working capital (neutral impact)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkingCapitalSchedule;

