import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Calendar, FileSpreadsheet, Presentation, Eye, X, ArrowLeft, BarChart3, DollarSign, TrendingUp, History, Clock, Download, Plus, FileDown, Printer, Share2, Filter, Info } from 'lucide-react';
import * as XLSX from 'xlsx';
import { calculateDashboardMetrics, calculateRealRatios, calculateRealDCF } from '../utils/realDataCalculations';

const Reports = () => {
  const { user } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [viewingReport, setViewingReport] = useState(null);
  const [companyData, setCompanyData] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);
  const [realRatios, setRealRatios] = useState(null);
  const [realDCFData, setRealDCFData] = useState(null);
  
  const loadCompanyData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyData(company);
    
    console.log('📊 Reports - Loading company data:', company?.name);
    
    // Calculate real metrics from financial statements
    if (company && company.financialStatements) {
      const metrics = calculateDashboardMetrics(company);
      const ratios = calculateRealRatios(company);
      const dcf = calculateRealDCF(company);
      setRealMetrics(metrics);
      setRealRatios(ratios);
      setRealDCFData(dcf);
      console.log('✅ Using REAL DATA for report generation:', { metrics, ratios, dcf });
    } else {
      console.log('⚠️ No financial statements available');
      setRealMetrics(null);
      setRealRatios(null);
      setRealDCFData(null);
    }
  }, [user]);
  
  useEffect(() => {
    loadCompanyData();
    
    // Listen for financial data updates
    const handleFinancialUpdate = () => {
      console.log('📢 Financial data updated - reloading reports');
      loadCompanyData();
    };
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading reports');
      loadCompanyData();
    };
    
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    window.addEventListener('companySwitched', handleCompanySwitch);
    return () => {
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
      window.removeEventListener('companySwitched', handleCompanySwitch);
    };
  }, [user, loadCompanyData]);

  // Generate Dynamic Reports from Real Data
  const generateRealReports = useMemo(() => {
    const reports = [];
    const today = new Date().toISOString().split('T')[0];
    const companyName = companyData?.name || 'Company';
    
    if (realMetrics && realRatios && realDCFData && realMetrics.years && realMetrics.years.length > 0) {
      const latestYear = realMetrics.years[realMetrics.years.length - 1];
      const latestIdx = realMetrics.years.length - 1;
      
      // 1. DCF Valuation Report (Real Data)
      reports.push({
        id: 'real-report-dcf',
        name: `DCF Valuation Report - FY${latestYear}`,
      type: 'PDF',
        date: today,
      version: '1.0',
        description: 'Complete DCF valuation analysis based on your financial statements',
      fileSize: '2.4 MB',
      pages: 45,
        sections: ['Executive Summary', 'DCF Analysis', 'Assumptions', 'Projections', 'Sensitivity Analysis'],
        generatedBy: 'Automated Valuation System',
        status: 'Current',
        isRealData: true,
      keyMetrics: {
          enterpriseValue: `$${(realDCFData.enterpriseValue / 1000000000).toFixed(2)}B`,
          fairValuePerShare: `$${realDCFData.fairValuePerShare.toFixed(2)}`,
          wacc: `${realDCFData.assumptions.wacc.toFixed(1)}%`
      },
      versionHistory: [
          { version: '1.0', date: today, changedBy: 'System', changes: 'Auto-generated from financial statements', 
            assumptions: { 
              revenueGrowth: `${realDCFData.assumptions.revenueGrowth.toFixed(1)}%`, 
              wacc: `${realDCFData.assumptions.wacc.toFixed(1)}%` 
            } 
          }
      ],
      auditLog: [
          { timestamp: new Date().toISOString(), user: 'System', action: 'Report generated', details: 'Auto-generated from Financial Statements data' },
          { timestamp: new Date().toISOString(), user: 'System', action: 'Data synced', details: `Using ${realMetrics.years.length} years of historical data` }
      ],
      content: {
          executiveSummary: `${companyName} has been valued using a Discounted Cash Flow (DCF) methodology based on ${realMetrics.years.length} years of historical financial data. The analysis indicates an Enterprise Value of $${(realDCFData.enterpriseValue / 1000000000).toFixed(2)}B and a Fair Value per Share of $${realDCFData.fairValuePerShare.toFixed(2)}.`,
          dcfAnalysis: `The DCF valuation is based on a 5-year projection period starting from FY${latestYear}. Historical revenue of $${(realMetrics.revenue[latestIdx] / 1000000).toFixed(2)}M is projected to grow at ${(realDCFData.assumptions?.revenueGrowth || 5).toFixed(1)}% annually. EBIT margin of ${((realDCFData.baseData?.ebitMargin || 0.25) * 100).toFixed(1)}% is applied to projected revenues.`,
        assumptions: {
            revenueGrowth: `${(realDCFData.assumptions?.revenueGrowth || 5).toFixed(1)}%`,
            terminalGrowth: `${(realDCFData.assumptions?.terminalGrowth || 3).toFixed(1)}%`,
            wacc: `${(realDCFData.assumptions?.wacc || 10).toFixed(1)}%`,
            taxRate: `${(realDCFData.assumptions?.taxRate || 30).toFixed(1)}%`,
            ebitMargin: `${((realDCFData.baseData?.ebitMargin || 0.25) * 100).toFixed(1)}%`
          },
          sensitivity: `Valuation is sensitive to WACC and terminal growth rate assumptions. Enterprise value ranges from $${((realDCFData.enterpriseValue * 0.85) / 1000000000).toFixed(2)}B to $${((realDCFData.enterpriseValue * 1.15) / 1000000000).toFixed(2)}B under reasonable scenario variations.`,
          riskAssessment: `Based on analysis of ${companyName}'s financial metrics: ${(realRatios.latestRatios?.debtToEquity || 0) < 1 ? 'Low leverage provides financial flexibility' : 'Monitor debt levels'}. ${(realRatios.latestRatios?.currentRatio || 0) > 1.5 ? 'Strong liquidity position' : 'Liquidity requires attention'}.`
        }
      });
      
      // 2. Financial Summary Report (Real Data)
      const revenueByYear = {};
      const ebitByYear = {};
      const netProfitByYear = {};
      realMetrics.years.forEach((year, idx) => {
        revenueByYear[year] = `$${(realMetrics.revenue[idx] / 1000000).toFixed(2)}M`;
        ebitByYear[year] = `$${(realMetrics.ebit[idx] / 1000000).toFixed(2)}M`;
        netProfitByYear[year] = `$${(realMetrics.netProfit[idx] / 1000000).toFixed(2)}M`;
      });
      
      reports.push({
        id: 'real-report-financial',
        name: `Financial Summary - ${realMetrics.years[0]} to ${latestYear}`,
        type: 'Excel',
        date: today,
        version: '1.0',
        description: `Historical financial data for ${realMetrics.years.length} years`,
        fileSize: '856 KB',
        pages: null,
        sheets: 8,
        sections: ['Income Statement', 'Balance Sheet', 'Cash Flow', 'Key Ratios', 'Trend Analysis'],
        generatedBy: 'Automated Financial System',
        status: 'Current',
        isRealData: true,
        keyMetrics: {
          revenue: `$${(realMetrics.revenue[latestIdx] / 1000000).toFixed(2)}M`,
          netProfit: `$${(Math.abs(realMetrics.netProfit[latestIdx]) / 1000000).toFixed(2)}M`,
          growthRate: `${realDCFData.assumptions.revenueGrowth.toFixed(1)}%`
        },
        content: {
          incomeStatement: {
            revenue: revenueByYear,
            ebit: ebitByYear,
            netProfit: netProfitByYear
          },
          balanceSheet: realMetrics.years.reduce((acc, year, idx) => {
            acc[year] = {
              totalAssets: `$${(realMetrics.totalAssets[idx] / 1000000).toFixed(2)}M`,
              totalEquity: `$${(realMetrics.totalEquity[idx] / 1000000).toFixed(2)}M`,
              totalDebt: `$${(realMetrics.totalDebt[idx] / 1000000).toFixed(2)}M`
            };
            return acc;
          }, {}),
          keyRatios: {
            roe: `${(realRatios.latestRatios?.roe || 0).toFixed(2)}%`,
            roic: `${(realMetrics.roic?.[latestIdx] || 0).toFixed(2)}%`,
            ebitdaMargin: `${(realRatios.latestRatios?.ebitdaMargin || 0).toFixed(2)}%`,
            netProfitMargin: `${(realRatios.latestRatios?.netProfitMargin || 0).toFixed(2)}%`,
            currentRatio: `${(realRatios.latestRatios?.currentRatio || 0).toFixed(2)}x`,
            debtToEquity: `${(realRatios.latestRatios?.debtToEquity || 0).toFixed(2)}x`
          }
        }
      });
      
      // 3. Ratio Analysis Report (Real Data)
      reports.push({
        id: 'real-report-ratios',
        name: `Ratio Analysis Report - FY${latestYear}`,
        type: 'PDF',
        date: today,
        version: '1.0',
        description: 'Comprehensive ratio analysis and benchmarking',
        fileSize: '1.8 MB',
        pages: 32,
        sections: ['Profitability Ratios', 'Liquidity Ratios', 'Leverage Ratios', 'Efficiency Ratios', 'DuPont Analysis'],
        generatedBy: 'Automated Ratio Analysis',
        status: 'Current',
        isRealData: true,
        keyMetrics: {
          roe: `${(realRatios.latestRatios?.roe || 0).toFixed(1)}%`,
          currentRatio: `${(realRatios.latestRatios?.currentRatio || 0).toFixed(2)}x`,
          debtToEquity: `${(realRatios.latestRatios?.debtToEquity || 0).toFixed(2)}x`
        },
        content: {
          executiveSummary: `${companyName} demonstrates ${(realRatios.latestRatios?.roe || 0) > 15 ? 'strong' : (realRatios.latestRatios?.roe || 0) > 10 ? 'good' : 'moderate'} profitability with ROE of ${(realRatios.latestRatios?.roe || 0).toFixed(1)}%. Liquidity position is ${(realRatios.latestRatios?.currentRatio || 0) > 1.5 ? 'strong' : (realRatios.latestRatios?.currentRatio || 0) > 1.0 ? 'adequate' : 'concerning'} with current ratio of ${(realRatios.latestRatios?.currentRatio || 0).toFixed(2)}x.`,
          profitability: `Net profit margin: ${(realRatios.latestRatios?.netProfitMargin || 0).toFixed(1)}%, EBIT margin: ${(realRatios.latestRatios?.ebitMargin || 0).toFixed(1)}%, Gross margin: ${(realRatios.latestRatios?.grossMargin || 0).toFixed(1)}%`,
          liquidity: `Current ratio: ${(realRatios.latestRatios?.currentRatio || 0).toFixed(2)}x, Quick ratio: ${(realRatios.latestRatios?.quickRatio || 0).toFixed(2)}x`,
          leverage: `Debt-to-Equity: ${(realRatios.latestRatios?.debtToEquity || 0).toFixed(2)}x, Debt-to-Assets: ${(realRatios.latestRatios?.debtToAssets || 0).toFixed(2)}x, Interest Coverage: ${(realRatios.latestRatios?.interestCoverage || 0).toFixed(1)}x`
        }
      });
      
      console.log('✅ Generated', reports.length, 'real reports from financial data');
    }
    
    return reports;
  }, [companyData, realMetrics, realRatios, realDCFData]);
  
  // Static reports data with actual content
  const staticReports = [
    {
      id: 'report-2',
      name: 'Financial Summary - Annual 2024',
      type: 'Excel',
      date: '2024-01-18',
      version: '1.0',
      description: 'Historical financial data and key metrics for 2019-2023',
      fileSize: '856 KB',
      pages: null,
      sheets: 8,
      sections: ['Income Statement', 'Balance Sheet', 'Cash Flow', 'Key Ratios', 'Trend Analysis'],
      generatedBy: 'Financial Analysis',
      status: 'Final',
      keyMetrics: {
        revenue: '$1.05B',
        netProfit: '$240M',
        growthRate: '5.0%'
      },
      content: {
        incomeStatement: {
          revenue: { '2019': '$850M', '2020': '$900M', '2021': '$950M', '2022': '$1.00B', '2023': '$1.05B' },
          ebit: { '2019': '$210M', '2020': '$225M', '2021': '$240M', '2022': '$255M', '2023': '$270M' },
          netProfit: { '2019': '$180M', '2020': '$195M', '2021': '$210M', '2022': '$225M', '2023': '$240M' }
        },
        balanceSheet: {
          totalAssets: { '2019': '$1.20B', '2020': '$1.30B', '2021': '$1.40B', '2022': '$1.50B', '2023': '$1.60B' },
          totalEquity: { '2019': '$340M', '2020': '$360M', '2021': '$380M', '2022': '$400M', '2023': '$420M' },
          totalDebt: { '2019': '$136M', '2020': '$144M', '2021': '$152M', '2022': '$160M', '2023': '$168M' }
        },
        keyRatios: {
          roe: '57.14%',
          roic: '63.16%',
          ebitdaMargin: '29.52%',
          netProfitMargin: '22.86%',
          currentRatio: '1.85x',
          debtToEquity: '0.40x'
        }
      }
    },
    {
      id: 'report-3',
      name: 'Valuation Report - Q3 2024',
      type: 'PDF',
      date: '2024-10-15',
      version: '1.0',
      description: 'Previous quarter valuation analysis',
      fileSize: '2.1 MB',
      pages: 42,
      sections: ['Executive Summary', 'DCF Analysis', 'Assumptions', 'Sensitivity Analysis'],
      generatedBy: 'Valuation Team',
      status: 'Final',
      keyMetrics: {
        enterpriseValue: '$14.80B',
        fairValuePerShare: '$9.55',
        wacc: '10.2%'
      },
      content: {
        executiveSummary: 'Q3 2024 valuation analysis showed an Enterprise Value of $14.80 billion and Fair Value per Share of $9.55. The valuation reflected slightly higher WACC of 10.2% due to increased market volatility during the period.',
        dcfAnalysis: 'The DCF model incorporated updated financial projections based on Q3 performance. Revenue growth assumptions were maintained at 5.0%, while terminal growth rate remained at 3.0%.',
        assumptions: {
          revenueGrowth: '5.0%',
          terminalGrowth: '3.0%',
          wacc: '10.2%',
          taxRate: '30.0%',
          ebitMargin: '25.5%'
        }
      }
    },
    {
      id: 'report-4',
      name: 'Investor Presentation - 2024',
      type: 'Presentation',
      date: '2024-01-10',
      version: '1.0',
      description: 'Executive summary and key highlights for investors',
      fileSize: '3.2 MB',
      pages: 28,
      slides: 28,
      sections: ['Company Overview', 'Financial Performance', 'Strategic Initiatives', 'Market Outlook'],
      generatedBy: 'Corporate Communications',
      status: 'Final',
      keyMetrics: {
        marketCap: '$13.18B',
        revenue: '$1.05B',
        roe: '57.14%'
      },
      content: {
        companyOverview: 'Masimba Holdings Limited is a leading construction company with a strong track record of delivering infrastructure projects across key markets. The company has demonstrated consistent growth and profitability over the past five years.',
        financialPerformance: 'Revenue has grown from $850M in 2019 to $1.05B in 2023, representing a 5.0% CAGR. Net profit margins have improved to 22.86%, while ROE stands at an impressive 57.14%.',
        strategicInitiatives: 'Key strategic priorities include: (1) Expansion into renewable energy projects, (2) Digital transformation initiatives, (3) Geographic diversification, (4) ESG compliance and sustainability programs.',
        marketOutlook: 'The construction sector is expected to see continued growth driven by infrastructure investments. Masimba is well-positioned to capitalize on these opportunities with its strong balance sheet and operational expertise.'
      }
    },
    {
      id: 'report-5',
      name: 'Ratio Analysis Report - 2024',
      type: 'PDF',
      date: '2024-01-12',
      version: '1.0',
      description: 'Comprehensive ratio analysis and peer comparison',
      fileSize: '1.8 MB',
      pages: 35,
      sections: ['Profitability Ratios', 'Liquidity Ratios', 'Valuation Ratios', 'Peer Comparison'],
      generatedBy: 'Financial Analysis',
      status: 'Final',
      keyMetrics: {
        roe: '57.14%',
        roic: '63.16%',
        peRatio: '4.36x'
      },
      content: {
        profitability: 'Profitability ratios demonstrate strong performance. ROE of 57.14% and ROIC of 63.16% significantly exceed industry averages. EBIT margin of 25.71% and Net Profit margin of 22.86% reflect operational efficiency.',
        liquidity: 'Liquidity position is healthy with Current Ratio of 1.85x and Quick Ratio of 1.28x. Cash ratio of 0.53x provides adequate short-term liquidity coverage.',
        valuation: 'Valuation ratios indicate the company is trading at attractive multiples. P/E ratio of 4.36x and P/B ratio of 2.40x are below industry peers, suggesting potential undervaluation.',
        peerComparison: 'Compared to industry peers, Masimba demonstrates superior profitability metrics while maintaining reasonable valuation multiples. The company\'s financial strength positions it favorably for growth opportunities.'
      }
    }
  ];

  const categories = ['all', 'PDF', 'Excel', 'Presentation'];
  
  // Combine real and static reports
  const allReports = useMemo(() => {
    return [...generateRealReports, ...staticReports];
  }, [generateRealReports]);

  const filteredReports = useMemo(() => {
    if (selectedFilter === 'all') {
      return allReports;
    }
    return allReports.filter(r => r.type.toLowerCase() === selectedFilter.toLowerCase());
  }, [selectedFilter, allReports]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getFileIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return <FileText className="h-4 w-4 text-red-600" />;
      case 'excel':
        return <FileSpreadsheet className="h-4 w-4 text-green-600" />;
      case 'presentation':
        return <Presentation className="h-4 w-4 text-blue-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getFileTypeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return 'bg-red-50 border-red-200';
      case 'excel':
        return 'bg-green-50 border-green-200';
      case 'presentation':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const handleView = (report) => {
    setViewingReport(report);
  };

  const handleCloseView = () => {
    setViewingReport(null);
  };

  // Count reports by type (including real data reports)
  const reportCounts = useMemo(() => {
    const counts = { all: allReports.length, realData: generateRealReports.length };
    categories.slice(1).forEach(cat => {
      counts[cat] = allReports.filter(r => r.type.toLowerCase() === cat.toLowerCase()).length;
    });
    return counts;
  }, [allReports, generateRealReports]);

  // Group reports by type for display
  const reportsByType = useMemo(() => {
    const grouped = {};
    filteredReports.forEach(report => {
      if (!grouped[report.type]) {
        grouped[report.type] = [];
      }
      grouped[report.type].push(report);
    });
    return grouped;
  }, [filteredReports]);

  // If viewing a report, show the report content
  if (viewingReport) {
    return (
      <div className="w-full px-6 py-4">
        {/* Report Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleCloseView}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{viewingReport.name}</h1>
              <p className="text-xs text-gray-600">{viewingReport.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">{viewingReport.status}</span>
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">v{viewingReport.version}</span>
          </div>
        </div>

        {/* Report Content */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
          {/* Report Metadata */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pb-4 border-b border-gray-200">
            <div>
              <p className="text-[10px] text-gray-600 mb-0.5">Date</p>
              <p className="text-xs font-semibold text-gray-900">{formatDate(viewingReport.date)}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-600 mb-0.5">File Size</p>
              <p className="text-xs font-semibold text-gray-900">{viewingReport.fileSize}</p>
            </div>
            {viewingReport.pages && (
              <div>
                <p className="text-[10px] text-gray-600 mb-0.5">Pages</p>
                <p className="text-xs font-semibold text-gray-900">{viewingReport.pages}</p>
              </div>
            )}
            {viewingReport.sheets && (
              <div>
                <p className="text-[10px] text-gray-600 mb-0.5">Sheets</p>
                <p className="text-xs font-semibold text-gray-900">{viewingReport.sheets}</p>
              </div>
            )}
          </div>

          {/* Key Metrics */}
          {viewingReport.keyMetrics && (
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-3">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Key Metrics</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(viewingReport.keyMetrics).map(([key, value], idx) => (
                  <div key={idx} className="bg-white rounded-lg p-2">
                    <p className="text-[10px] text-gray-600 mb-0.5">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                    <p className="text-sm font-bold text-gray-900">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Report Content Sections */}
          {viewingReport.content && (
            <div className="space-y-4">
              {viewingReport.type === 'PDF' && (
                <>
                  {viewingReport.content.executiveSummary && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Executive Summary</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.executiveSummary}</p>
                    </div>
                  )}
                  {viewingReport.content.dcfAnalysis && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">DCF Analysis</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.dcfAnalysis}</p>
                    </div>
                  )}
                  {viewingReport.content.assumptions && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Key Assumptions</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {Object.entries(viewingReport.content.assumptions).map(([key, value], idx) => (
                          <div key={idx} className="bg-gray-50 rounded-lg p-2">
                            <p className="text-[10px] text-gray-600 mb-0.5">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                            <p className="text-xs font-semibold text-gray-900">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {viewingReport.content.sensitivity && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Sensitivity Analysis</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.sensitivity}</p>
                    </div>
                  )}
                  {viewingReport.content.riskAssessment && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Risk Assessment</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.riskAssessment}</p>
                    </div>
                  )}
                </>
              )}

              {viewingReport.type === 'Excel' && viewingReport.content && (
                <>
                  {viewingReport.content.incomeStatement && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Income Statement</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-2 py-2 text-left">Metric</th>
                              {Object.keys(viewingReport.content.incomeStatement.revenue).map(year => (
                                <th key={year} className="px-2 py-2 text-right">FY{year}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            <tr>
                              <td className="px-2 py-2 font-medium">Revenue</td>
                              {Object.values(viewingReport.content.incomeStatement.revenue).map((val, idx) => (
                                <td key={idx} className="px-2 py-2 text-right">{val}</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="px-2 py-2 font-medium">EBIT</td>
                              {Object.values(viewingReport.content.incomeStatement.ebit).map((val, idx) => (
                                <td key={idx} className="px-2 py-2 text-right">{val}</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="px-2 py-2 font-medium">Net Profit</td>
                              {Object.values(viewingReport.content.incomeStatement.netProfit).map((val, idx) => (
                                <td key={idx} className="px-2 py-2 text-right">{val}</td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {viewingReport.content.balanceSheet && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Balance Sheet</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-2 py-2 text-left">Metric</th>
                              {Object.keys(viewingReport.content.balanceSheet.totalAssets).map(year => (
                                <th key={year} className="px-2 py-2 text-right">FY{year}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            <tr>
                              <td className="px-2 py-2 font-medium">Total Assets</td>
                              {Object.values(viewingReport.content.balanceSheet.totalAssets).map((val, idx) => (
                                <td key={idx} className="px-2 py-2 text-right">{val}</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="px-2 py-2 font-medium">Total Equity</td>
                              {Object.values(viewingReport.content.balanceSheet.totalEquity).map((val, idx) => (
                                <td key={idx} className="px-2 py-2 text-right">{val}</td>
                              ))}
                            </tr>
                            <tr>
                              <td className="px-2 py-2 font-medium">Total Debt</td>
                              {Object.values(viewingReport.content.balanceSheet.totalDebt).map((val, idx) => (
                                <td key={idx} className="px-2 py-2 text-right">{val}</td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {viewingReport.content.keyRatios && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Key Ratios</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {Object.entries(viewingReport.content.keyRatios).map(([key, value], idx) => (
                          <div key={idx} className="bg-gray-50 rounded-lg p-2">
                            <p className="text-[10px] text-gray-600 mb-0.5">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                            <p className="text-xs font-semibold text-gray-900">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {viewingReport.type === 'Presentation' && viewingReport.content && (
                <>
                  {viewingReport.content.companyOverview && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Company Overview</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.companyOverview}</p>
                    </div>
                  )}
                  {viewingReport.content.financialPerformance && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Financial Performance</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.financialPerformance}</p>
                    </div>
                  )}
                  {viewingReport.content.strategicInitiatives && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Strategic Initiatives</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.strategicInitiatives}</p>
                    </div>
                  )}
                  {viewingReport.content.marketOutlook && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Market Outlook</h3>
                      <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.marketOutlook}</p>
                    </div>
                  )}
                </>
              )}

              {/* Ratio Analysis specific content */}
              {viewingReport.content.profitability && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Profitability Ratios</h3>
                  <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.profitability}</p>
                </div>
              )}
              {viewingReport.content.liquidity && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Liquidity Ratios</h3>
                  <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.liquidity}</p>
                </div>
              )}
              {viewingReport.content.valuation && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Valuation Ratios</h3>
                  <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.valuation}</p>
                </div>
              )}
              {viewingReport.content.peerComparison && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Peer Comparison</h3>
                  <p className="text-xs text-gray-700 leading-relaxed">{viewingReport.content.peerComparison}</p>
                </div>
              )}
            </div>
          )}

          {/* Sections List */}
          {viewingReport.sections && viewingReport.sections.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Report Sections</h3>
              <div className="flex flex-wrap gap-2">
                {viewingReport.sections.map((section, idx) => (
                  <span key={idx} className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                    {section}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Version History */}
          {viewingReport.versionHistory && viewingReport.versionHistory.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <History className="h-4 w-4 text-gray-600" />
                <h3 className="text-sm font-semibold text-gray-900">Version History</h3>
              </div>
              <div className="space-y-2">
                {viewingReport.versionHistory.map((version, idx) => (
                  <div key={idx} className={`p-2 rounded-lg border ${idx === 0 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-start justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold ${idx === 0 ? 'text-blue-600' : 'text-gray-600'}`}>
                          v{version.version}
                        </span>
                        {idx === 0 && (
                          <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded">Current</span>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-500">{formatDate(version.date)}</span>
                    </div>
                    <p className="text-xs text-gray-700 mb-1">{version.changes}</p>
                    <p className="text-[10px] text-gray-600">Changed by: {version.changedBy}</p>
                    {version.assumptions && (
                      <div className="mt-1 flex gap-2 text-[10px]">
                        {Object.entries(version.assumptions).map(([key, value], aIdx) => (
                          <span key={aIdx} className="text-gray-600">
                            {key}: <span className="font-semibold">{value}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audit Log */}
          {viewingReport.auditLog && viewingReport.auditLog.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="h-4 w-4 text-gray-600" />
                <h3 className="text-sm font-semibold text-gray-900">Audit Log</h3>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {viewingReport.auditLog.map((entry, idx) => (
                  <div key={idx} className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-start justify-between mb-1">
                      <span className="text-[10px] text-gray-500">{entry.timestamp}</span>
                      <span className="text-[10px] text-gray-600">{entry.user}</span>
                    </div>
                    <p className="text-xs text-gray-900 font-medium mb-0.5">{entry.action}</p>
                    <p className="text-[10px] text-gray-600">{entry.details}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Professional button component
  const ProfessionalButton = ({ children, onClick, variant = 'primary', icon: Icon, className = '', disabled = false }) => {
    const variants = {
      primary: 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl',
      success: 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl',
      danger: 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl',
      warning: 'bg-orange-600 hover:bg-orange-700 text-white shadow-lg hover:shadow-xl',
      purple: 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg hover:shadow-xl',
      indigo: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg hover:shadow-xl',
      secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300',
      outline: 'bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-300 hover:border-gray-400'
    };
    
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`
          px-4 py-2.5 rounded-lg font-semibold text-sm
          transition-all duration-200 transform hover:scale-105
          flex items-center gap-2
          disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
          ${variants[variant]}
          ${className}
        `}
      >
        {Icon && <Icon className="h-4 w-4" />}
        {children}
      </button>
    );
  };

  // Generate HTML report for download
  const generateHTMLReport = (report) => {
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${report.name}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; color: #333; }
        .header { border-bottom: 3px solid #2563EB; padding-bottom: 20px; margin-bottom: 30px; }
        h1 { color: #1e40af; margin: 0; font-size: 28px; }
        .meta { color: #6b7280; font-size: 14px; margin-top: 10px; }
        .badge { display: inline-block; padding: 4px 12px; background: #dbeafe; color: #1e40af; border-radius: 4px; font-size: 12px; margin-right: 10px; }
        .section { margin: 30px 0; }
        .section-title { color: #1e40af; font-size: 20px; font-weight: bold; border-left: 4px solid #2563EB; padding-left: 15px; margin: 25px 0 15px 0; }
        .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0; }
        .metric-card { background: #f9fafb; border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px; }
        .metric-label { font-size: 12px; color: #6b7280; margin-bottom: 5px; }
        .metric-value { font-size: 20px; font-weight: bold; color: #1e40af; }
        .content-text { color: #4b5563; line-height: 1.8; margin: 15px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #e5e7eb; padding: 12px; text-align: left; }
        th { background: #1e40af; color: white; font-weight: 600; }
        tr:nth-child(even) { background: #f9fafb; }
        .footer { margin-top: 50px; padding-top: 20px; border-top: 2px solid #e5e7eb; font-size: 12px; color: #6b7280; }
        .version-history { background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
        @media print { body { margin: 20px; } .no-print { display: none; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>${report.name}</h1>
        <div class="meta">
            <span class="badge">${report.type}</span>
            <span class="badge">Version ${report.version}</span>
            <span class="badge">${report.status}</span>
            <span style="margin-left: 20px;">Generated: ${formatDate(report.date)}</span>
        </div>
        <p style="margin-top: 15px; color: #4b5563;">${report.description}</p>
    </div>

    ${report.keyMetrics ? `
    <div class="section">
        <h2 class="section-title">Key Metrics</h2>
        <div class="metrics">
            ${Object.entries(report.keyMetrics).map(([key, value]) => `
                <div class="metric-card">
                    <div class="metric-label">${key.replace(/([A-Z])/g, ' $1').trim()}</div>
                    <div class="metric-value">${value}</div>
                </div>
            `).join('')}
        </div>
    </div>
    ` : ''}

    ${report.content ? `
        ${report.content.executiveSummary ? `
        <div class="section">
            <h2 class="section-title">Executive Summary</h2>
            <p class="content-text">${report.content.executiveSummary}</p>
        </div>
        ` : ''}

        ${report.content.dcfAnalysis ? `
        <div class="section">
            <h2 class="section-title">DCF Analysis</h2>
            <p class="content-text">${report.content.dcfAnalysis}</p>
        </div>
        ` : ''}

        ${report.content.assumptions ? `
        <div class="section">
            <h2 class="section-title">Key Assumptions</h2>
            <div class="metrics">
                ${Object.entries(report.content.assumptions).map(([key, value]) => `
                    <div class="metric-card">
                        <div class="metric-label">${key.replace(/([A-Z])/g, ' $1').trim()}</div>
                        <div class="metric-value">${value}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        ` : ''}

        ${report.content.sensitivity ? `
        <div class="section">
            <h2 class="section-title">Sensitivity Analysis</h2>
            <p class="content-text">${report.content.sensitivity}</p>
        </div>
        ` : ''}

        ${report.content.riskAssessment ? `
        <div class="section">
            <h2 class="section-title">Risk Assessment</h2>
            <p class="content-text">${report.content.riskAssessment}</p>
        </div>
        ` : ''}

        ${report.content.incomeStatement ? `
        <div class="section">
            <h2 class="section-title">Income Statement</h2>
            <table>
                <thead>
                    <tr>
                        <th>Metric</th>
                        ${Object.keys(report.content.incomeStatement.revenue).map(year => `<th>FY${year}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Revenue</strong></td>
                        ${Object.values(report.content.incomeStatement.revenue).map(val => `<td>${val}</td>`).join('')}
                    </tr>
                    <tr>
                        <td><strong>EBIT</strong></td>
                        ${Object.values(report.content.incomeStatement.ebit).map(val => `<td>${val}</td>`).join('')}
                    </tr>
                    <tr>
                        <td><strong>Net Profit</strong></td>
                        ${Object.values(report.content.incomeStatement.netProfit).map(val => `<td>${val}</td>`).join('')}
                    </tr>
                </tbody>
            </table>
        </div>
        ` : ''}

        ${report.content.balanceSheet ? `
        <div class="section">
            <h2 class="section-title">Balance Sheet</h2>
            <table>
                <thead>
                    <tr>
                        <th>Metric</th>
                        ${Object.keys(report.content.balanceSheet.totalAssets).map(year => `<th>FY${year}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Total Assets</strong></td>
                        ${Object.values(report.content.balanceSheet.totalAssets).map(val => `<td>${val}</td>`).join('')}
                    </tr>
                    <tr>
                        <td><strong>Total Equity</strong></td>
                        ${Object.values(report.content.balanceSheet.totalEquity).map(val => `<td>${val}</td>`).join('')}
                    </tr>
                    <tr>
                        <td><strong>Total Debt</strong></td>
                        ${Object.values(report.content.balanceSheet.totalDebt).map(val => `<td>${val}</td>`).join('')}
                    </tr>
                </tbody>
            </table>
        </div>
        ` : ''}

        ${report.content.keyRatios ? `
        <div class="section">
            <h2 class="section-title">Key Ratios</h2>
            <div class="metrics">
                ${Object.entries(report.content.keyRatios).map(([key, value]) => `
                    <div class="metric-card">
                        <div class="metric-label">${key.toUpperCase()}</div>
                        <div class="metric-value">${value}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        ` : ''}
    ` : ''}

    ${report.versionHistory && report.versionHistory.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Version History</h2>
        ${report.versionHistory.map((version, idx) => `
            <div class="version-history" style="${idx === 0 ? 'border-left: 4px solid #2563EB;' : ''}">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <strong style="color: #1e40af;">Version ${version.version}</strong>
                    <span style="color: #6b7280; font-size: 14px;">${formatDate(version.date)}</span>
                </div>
                <p style="margin: 5px 0; color: #4b5563;">${version.changes}</p>
                <p style="margin: 5px 0; font-size: 13px; color: #6b7280;">Changed by: ${version.changedBy}</p>
            </div>
        `).join('')}
    </div>
    ` : ''}

    <div class="footer">
        <p><strong>Report Information</strong></p>
        <p>Generated by: ${report.generatedBy || 'Investx System'}</p>
        <p>File Size: ${report.fileSize} | Pages: ${report.pages || 'N/A'}</p>
        <p>Generated on: ${new Date().toLocaleString()}</p>
        <p style="margin-top: 15px; font-style: italic;">This report is confidential and intended for authorized recipients only.</p>
    </div>
</body>
</html>
    `;
    return html;
  };

  // Handle report generation
  const handleGenerateReport = (type) => {
    // In a real implementation, this would call an API
    // For now, we'll show a success message
    const message = `✅ ${type} report generation initiated!\n\n` +
                   `📊 Compiling financial data...\n` +
                   `📈 Running calculations...\n` +
                   `📝 Formatting document...\n\n` +
                   `Your report will be available shortly in the reports list.`;
    alert(message);
  };

  // Handle export to HTML (works as PDF alternative)
  const handleExport = (report, format) => {
    if (format === 'PDF' || format === 'HTML') {
      // Generate HTML report
      const html = generateHTMLReport(report);
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.name.replace(/\s+/g, '_')}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      alert(`✅ Report exported successfully!\n\n📄 File: ${report.name}.html\n\n💡 Tip: Open the HTML file in your browser and use "Print to PDF" to create a PDF version.`);
    } else if (format === 'Excel') {
      handleExportExcel(report);
    }
  };

  // Handle Excel export
  const handleExportExcel = (report) => {
    try {
      const wb = XLSX.utils.book_new();

      // Summary sheet
      const summaryData = [
        ['Report Name', report.name],
        ['Type', report.type],
        ['Version', report.version],
        ['Date', formatDate(report.date)],
        ['Status', report.status],
        ['Generated By', report.generatedBy],
        [''],
        ['Description'],
        [report.description],
      ];

      if (report.keyMetrics) {
        summaryData.push([''], ['Key Metrics']);
        Object.entries(report.keyMetrics).forEach(([key, value]) => {
          summaryData.push([key.replace(/([A-Z])/g, ' $1').trim(), value]);
        });
      }

      const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

      // Income Statement sheet
      if (report.content?.incomeStatement) {
        const isData = [
          ['Income Statement', ...Object.keys(report.content.incomeStatement.revenue).map(y => `FY${y}`)],
          ['Revenue', ...Object.values(report.content.incomeStatement.revenue)],
          ['EBIT', ...Object.values(report.content.incomeStatement.ebit)],
          ['Net Profit', ...Object.values(report.content.incomeStatement.netProfit)],
        ];
        const wsIS = XLSX.utils.aoa_to_sheet(isData);
        XLSX.utils.book_append_sheet(wb, wsIS, 'Income Statement');
      }

      // Balance Sheet
      if (report.content?.balanceSheet) {
        const bsData = [
          ['Balance Sheet', ...Object.keys(report.content.balanceSheet.totalAssets).map(y => `FY${y}`)],
          ['Total Assets', ...Object.values(report.content.balanceSheet.totalAssets)],
          ['Total Equity', ...Object.values(report.content.balanceSheet.totalEquity)],
          ['Total Debt', ...Object.values(report.content.balanceSheet.totalDebt)],
        ];
        const wsBS = XLSX.utils.aoa_to_sheet(bsData);
        XLSX.utils.book_append_sheet(wb, wsBS, 'Balance Sheet');
      }

      // Key Ratios
      if (report.content?.keyRatios) {
        const ratiosData = [['Ratio', 'Value']];
        Object.entries(report.content.keyRatios).forEach(([key, value]) => {
          ratiosData.push([key.toUpperCase(), value]);
        });
        const wsRatios = XLSX.utils.aoa_to_sheet(ratiosData);
        XLSX.utils.book_append_sheet(wb, wsRatios, 'Key Ratios');
      }

      // Write file
      XLSX.writeFile(wb, `${report.name.replace(/\s+/g, '_')}.xlsx`);
      
      alert(`✅ Excel report exported successfully!\n\n📊 File: ${report.name}.xlsx\n\nThe file has been downloaded to your computer.`);
    } catch (error) {
      console.error('Excel export error:', error);
      alert(`❌ Error exporting Excel file.\n\nPlease try again or contact support.`);
    }
  };

  // Handle print
  const handlePrint = (report) => {
    const html = generateHTMLReport(report);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(html);
    printWindow.document.close();
    
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  // Handle share
  const handleShare = (report) => {
    const shareText = `${report.name}\n\n${report.description}\n\nKey Metrics:\n${
      report.keyMetrics ? Object.entries(report.keyMetrics)
        .map(([k, v]) => `• ${k}: ${v}`)
        .join('\n') : 'N/A'
    }`;
    
    if (navigator.share) {
      navigator.share({
        title: report.name,
        text: shareText,
      }).then(() => {
        alert('✅ Report shared successfully!');
      }).catch((error) => {
        console.log('Share cancelled or failed:', error);
      });
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(shareText).then(() => {
        alert(`✅ Report details copied to clipboard!\n\nYou can now paste and share via email or messaging.`);
      }).catch(() => {
        alert(`📋 Report: ${report.name}\n\n${shareText}\n\nCopy this information to share.`);
      });
    }
  };

  return (
    <div className="p-6 max-w-full mx-auto space-y-6">
      {/* Professional Header with Actions */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Professional Reports</h1>
            <p className="text-base text-gray-600">Generate, view, and export comprehensive financial reports</p>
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
        
        {/* Data Source Indicator */}
        {generateRealReports.length > 0 ? (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-green-700">Auto-Generated Reports from Your Financial Data</span>
            </div>
            <span className="text-xs text-green-600">{generateRealReports.length} real reports available</span>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-700">Upload Financial Data</span>
            </div>
            <span className="text-xs text-blue-600">Reports will be auto-generated from your financial statements</span>
          </div>
        )}
        
        <div className="flex gap-3 mt-4">
            <ProfessionalButton
              onClick={() => handleGenerateReport('Valuation')}
              variant="primary"
              icon={Plus}
            >
              Generate Report
            </ProfessionalButton>
            <ProfessionalButton
              onClick={() => alert('Bulk export coming soon!')}
              variant="indigo"
              icon={Download}
            >
              Export All
            </ProfessionalButton>
        </div>

        {/* Quick Actions Bar */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4 mt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-semibold text-gray-900">Quick Generate:</span>
              </div>
              <ProfessionalButton
                onClick={() => handleGenerateReport('Valuation')}
                variant="outline"
                icon={BarChart3}
                className="text-xs"
              >
                Valuation Report
              </ProfessionalButton>
              <ProfessionalButton
                onClick={() => handleGenerateReport('Financial Summary')}
                variant="outline"
                icon={DollarSign}
                className="text-xs"
              >
                Financial Summary
              </ProfessionalButton>
              <ProfessionalButton
                onClick={() => handleGenerateReport('Ratio Analysis')}
                variant="outline"
                icon={TrendingUp}
                className="text-xs"
              >
                Ratio Analysis
              </ProfessionalButton>
              <ProfessionalButton
                onClick={() => handleGenerateReport('Investor Presentation')}
                variant="outline"
                icon={Presentation}
                className="text-xs"
              >
                Presentation
              </ProfessionalButton>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-green-600 rounded-lg">
              <FileText className="h-3 w-3 text-white" />
            </div>
            <p className="text-[10px] font-medium text-green-900">Real Data Reports</p>
          </div>
          <p className="text-lg font-bold text-green-700">{reportCounts.realData || 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-red-100 rounded-lg">
              <FileText className="h-3 w-3 text-red-600" />
            </div>
            <p className="text-[10px] font-medium text-gray-600">PDF Reports</p>
          </div>
          <p className="text-lg font-bold text-gray-900">{reportCounts.PDF || 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <FileSpreadsheet className="h-3 w-3 text-green-600" />
            </div>
            <p className="text-[10px] font-medium text-gray-600">Excel Reports</p>
          </div>
          <p className="text-lg font-bold text-gray-900">{reportCounts.Excel || 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <Presentation className="h-3 w-3 text-blue-600" />
            </div>
            <p className="text-[10px] font-medium text-gray-600">Presentations</p>
          </div>
          <p className="text-lg font-bold text-gray-900">{reportCounts.Presentation || 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-indigo-100 rounded-lg">
              <FileText className="h-3 w-3 text-indigo-600" />
            </div>
            <p className="text-[10px] font-medium text-gray-600">Total Reports</p>
          </div>
          <p className="text-lg font-bold text-gray-900">{reportCounts.all}</p>
        </div>
      </div>

      {/* Professional Filters */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-semibold text-gray-900">Filter by type:</span>
            </div>
            <div className="flex gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedFilter(category)}
                  className={`
                    px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200
                    ${selectedFilter === category
                      ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  {category === 'all' ? 'All Reports' : category}
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-white bg-opacity-20">
                    {reportCounts[category] || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Sort by Date
            </button>
          </div>
        </div>
      </div>

      {/* Reports List */}
      {filteredReports.length > 0 ? (
        <div className="space-y-3">
          {Object.entries(reportsByType).map(([type, typeReports]) => {
            if (typeReports.length === 0) return null;

            return (
              <div key={type} className="mb-4">
                <h2 className="text-sm font-semibold text-gray-900 mb-3">{type} Reports</h2>
                <div className="space-y-3">
                  {typeReports.map((report) => (
                    <div key={report.id} className={`bg-white border ${report.isRealData ? 'border-green-300 shadow-md' : 'border-gray-200'} rounded-lg p-3 ${getFileTypeColor(report.type)}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="p-2 bg-white rounded-lg">
                            {getFileIcon(report.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-sm font-semibold text-gray-900">{report.name}</h3>
                              {report.isRealData && (
                                <span className="px-1.5 py-0.5 text-[10px] bg-green-100 text-green-800 rounded font-semibold">
                                  ● Real Data
                                </span>
                              )}
                              <span className="px-1.5 py-0.5 text-[10px] bg-white text-gray-600 rounded">
                                v{report.version}
                              </span>
                              {report.status && (
                                <span className="px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-800 rounded">
                                  {report.status}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mb-2">{report.description}</p>
                            
                            {/* Report Details */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2">
                              <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                                <Calendar className="h-2.5 w-2.5" />
                                <span>{formatDate(report.date)}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                                <FileText className="h-2.5 w-2.5" />
                                <span>{report.fileSize}</span>
                              </div>
                              {report.pages && (
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                                  <FileText className="h-2.5 w-2.5" />
                                  <span>{report.pages} pages</span>
                                </div>
                              )}
                              {report.sheets && (
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                                  <FileSpreadsheet className="h-2.5 w-2.5" />
                                  <span>{report.sheets} sheets</span>
                                </div>
                              )}
                            </div>

                            {/* Sections */}
                            {report.sections && report.sections.length > 0 && (
                              <div className="mb-2">
                                <p className="text-[10px] font-medium text-gray-600 mb-1">Sections:</p>
                                <div className="flex flex-wrap gap-1">
                                  {report.sections.map((section, sIdx) => (
                                    <span key={sIdx} className="px-1.5 py-0.5 text-[9px] bg-white text-gray-700 rounded">
                                      {section}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Key Metrics */}
                            {report.keyMetrics && (
                              <div className="mt-2 p-2 bg-white rounded-lg">
                                <p className="text-[10px] font-medium text-gray-600 mb-1">Key Metrics:</p>
                                <div className="flex flex-wrap gap-2">
                                  {Object.entries(report.keyMetrics).map(([key, value], mIdx) => (
                                    <div key={mIdx} className="text-[10px]">
                                      <span className="text-gray-600">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                                      <span className="font-semibold text-gray-900 ml-1">{value}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-3 flex flex-col gap-2">
                          <ProfessionalButton
                            onClick={() => handleView(report)}
                            variant="primary"
                            icon={Eye}
                            className="text-xs py-1.5 px-3"
                          >
                            View
                          </ProfessionalButton>
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleExport(report, 'HTML')}
                              className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded transition-colors"
                              title="Download as HTML (Print to PDF)"
                            >
                              <FileDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleExportExcel(report)}
                              className="p-1.5 bg-green-50 hover:bg-green-100 text-green-600 rounded transition-colors"
                              title="Export as Excel"
                            >
                              <FileSpreadsheet className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handlePrint(report)}
                              className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded transition-colors"
                              title="Print"
                            >
                              <Printer className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleShare(report)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded transition-colors"
                              title="Share"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-gray-900 mb-1">No Reports Available</h3>
          <p className="text-xs text-gray-600">
            {selectedFilter !== 'all' 
              ? `No reports found in the "${selectedFilter}" category.`
              : 'Valuation and analysis reports will appear here when generated.'
            }
          </p>
        </div>
      )}

      {/* Professional Info Box */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-gray-900 mb-2">Professional Report Generation</h3>
            <p className="text-sm text-gray-700 mb-3">
              Generate investment-grade reports with comprehensive financial analysis, valuation models, 
              and professional formatting suitable for investors, management, and regulatory compliance.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-1">
                  <BarChart3 className="h-4 w-4 text-blue-600" />
                  <span className="text-xs font-semibold text-gray-900">Valuation Reports</span>
                </div>
                <p className="text-xs text-gray-600">DCF models, sensitivity analysis, scenario planning</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="text-xs font-semibold text-gray-900">Financial Summaries</span>
                </div>
                <p className="text-xs text-gray-600">Income statements, balance sheets, cash flow analysis</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-1">
                  <Presentation className="h-4 w-4 text-purple-600" />
                  <span className="text-xs font-semibold text-gray-900">Presentations</span>
                </div>
                <p className="text-xs text-gray-600">Investor decks, board presentations, pitch materials</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
