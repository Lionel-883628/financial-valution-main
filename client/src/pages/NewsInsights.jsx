import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Calendar, Filter, TrendingUp, Building2, BarChart3, Target, ExternalLink, CheckCircle2, AlertCircle, AlertTriangle, Trophy, Info } from 'lucide-react';
import { calculateDashboardMetrics, calculateRealRatios, calculateRealDCF } from '../utils/realDataCalculations';

const NewsInsights = () => {
  const { user } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [companyData, setCompanyData] = useState(null);
  const [realMetrics, setRealMetrics] = useState(null);
  const [realRatios, setRealRatios] = useState(null);
  const [realDCFData, setRealDCFData] = useState(null);
  
  const loadCompanyData = useCallback(() => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    setCompanyData(company);
    
    console.log('📊 News Insights - Loading company data:', company?.name);
    
    // Calculate real metrics from financial statements
    if (company && company.financialStatements) {
      const metrics = calculateDashboardMetrics(company);
      const ratios = calculateRealRatios(company);
      const dcf = calculateRealDCF(company);
      setRealMetrics(metrics);
      setRealRatios(ratios);
      setRealDCFData(dcf);
      console.log('✅ Using REAL DATA for insights generation:', { metrics, ratios, dcf });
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
      console.log('📢 Financial data updated - reloading insights');
      loadCompanyData();
    };
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading insights');
      loadCompanyData();
    };
    
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    window.addEventListener('companySwitched', handleCompanySwitch);
    return () => {
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
      window.removeEventListener('companySwitched', handleCompanySwitch);
    };
  }, [user, loadCompanyData]);

  // Generate dynamic articles from real data
  const generateDynamicArticles = useMemo(() => {
    const articles = [];
    
    if (realMetrics && realMetrics.years && realMetrics.years.length > 0) {
      const latestIdx = realMetrics.years.length - 1;
      const latestYear = realMetrics.years[latestIdx];
      const prevIdx = latestIdx - 1;
      const companyName = companyData?.name || 'Company';
      
      // Generate Financial Performance Article
      if (prevIdx >= 0) {
        const latestRev = realMetrics.revenue[latestIdx];
        const prevRev = realMetrics.revenue[prevIdx];
        const revenueGrowth = ((latestRev - prevRev) / prevRev) * 100;
        const ebitdaMargin = realRatios?.latestRatios?.ebitdaMargin || 0;
        
        articles.push({
          id: 'real-article-1',
          title: `FY${latestYear} Financial Performance Review`,
          category: 'Company Updates',
          summary: `${companyName} reports FY${latestYear} results with revenue ${revenueGrowth >= 0 ? 'growth' : 'decline'} of ${Math.abs(revenueGrowth).toFixed(1)}%.`,
          content: `${companyName} has announced its FY${latestYear} financial results. Revenue reached $${(latestRev / 1000000).toFixed(2)} million, representing a ${revenueGrowth >= 0 ? 'growth' : 'decline'} of ${Math.abs(revenueGrowth).toFixed(1)}% year-over-year. The company's EBITDA margin is ${ebitdaMargin.toFixed(2)}%.`,
          author: 'Automated Financial Analysis',
          publishedAt: new Date().toISOString().split('T')[0],
          keyTakeaways: [
            `Revenue: $${(latestRev / 1000000).toFixed(2)}M (${revenueGrowth >= 0 ? '+' : ''}${revenueGrowth.toFixed(1)}% YoY)`,
            `EBITDA Margin: ${ebitdaMargin.toFixed(1)}%`,
            `Based on your actual financial statements data`
          ],
          icon: BarChart3,
          isRealData: true
        });
      }
      
      // Generate Valuation Article
      if (realDCFData) {
        const fairValue = realDCFData.fairValuePerShare;
        const currentPrice = companyData?.marketData?.sharePrice 
          ? parseFloat(companyData.marketData.sharePrice)
          : 0;
        
        if (currentPrice > 0) {
          const premium = ((fairValue - currentPrice) / currentPrice) * 100;
          articles.push({
            id: 'real-article-2',
            title: 'Valuation Analysis: DCF Fair Value Assessment',
            category: 'Market Analysis',
            summary: `DCF analysis suggests fair value of $${fairValue.toFixed(2)} per share, ${premium >= 0 ? 'above' : 'below'} current market price.`,
            content: `Based on discounted cash flow analysis using ${companyName}'s actual financial data, the fair value is estimated at $${fairValue.toFixed(2)} per share. This represents a ${premium >= 0 ? 'discount' : 'premium'} of ${Math.abs(premium).toFixed(1)}% compared to the current market price of $${currentPrice.toFixed(2)}. The valuation is based on ${realMetrics.years.length} years of historical financial data and 5-year forward projections.`,
            author: 'Automated Valuation System',
            publishedAt: new Date().toISOString().split('T')[0],
            keyTakeaways: [
              `DCF Fair Value: $${fairValue.toFixed(2)}`,
              `Current Price: $${currentPrice.toFixed(2)}`,
              `${premium >= 0 ? 'Potential upside' : 'Trading at premium'}: ${Math.abs(premium).toFixed(1)}%`
            ],
            icon: TrendingUp,
            isRealData: true
          });
        }
      }
      
      // Generate Ratio Analysis Article
      if (realRatios?.latestRatios) {
        const roe = realRatios.latestRatios.roe || 0;
        const currentRatio = realRatios.latestRatios.currentRatio || 0;
        const debtToEquity = realRatios.latestRatios.debtToEquity || 0;
        
        articles.push({
          id: 'real-article-3',
          title: 'Financial Ratios & Performance Metrics',
          category: 'Research',
          summary: `Comprehensive analysis of ${companyName}'s key financial ratios and performance indicators.`,
          content: `Analysis of ${companyName}'s financial ratios reveals: Return on Equity (ROE) of ${roe.toFixed(1)}%, Current Ratio of ${currentRatio.toFixed(2)}x, and Debt-to-Equity ratio of ${debtToEquity.toFixed(2)}x. These metrics provide insights into the company's profitability, liquidity, and leverage position.`,
          author: 'Automated Ratio Analysis',
          publishedAt: new Date().toISOString().split('T')[0],
          keyTakeaways: [
            `ROE: ${roe.toFixed(1)}%`,
            `Current Ratio: ${currentRatio.toFixed(2)}x`,
            `Debt-to-Equity: ${debtToEquity.toFixed(2)}x`
          ],
          icon: BarChart3,
          isRealData: true
        });
      }
    }
    
    return articles;
  }, [realMetrics, realRatios, realDCFData, companyData]);
  
  // Combine real and static articles
  const staticArticles = [
    {
      id: 'article-2',
      title: 'Industry Sector Outlook: Market Trends',
      category: 'Industry News',
      summary: 'Industry analysts predict continued growth driven by infrastructure investments and market expansion trends.',
      content: 'The industry is expected to see robust growth, with investments remaining a key driver. Government spending on infrastructure, combined with private sector development, is creating significant opportunities. Companies with strong balance sheets and operational expertise are well-positioned to capitalize on these trends.',
      author: 'Industry Research',
      publishedAt: '2024-01-18',
      keyTakeaways: [
        'Infrastructure investments driving growth',
        'Market expansion opportunities',
        'Strong balance sheets provide competitive advantage'
      ],
      icon: Building2
    },
    {
      id: 'article-4',
      title: 'ESG Performance and Sustainability',
      category: 'Research',
      summary: 'Research highlights importance of ESG principles, environmental management and sustainability initiatives in modern business.',
      content: 'Environmental, Social, and Governance (ESG) factors are increasingly important in corporate evaluation. Companies implementing comprehensive environmental management systems, engaging with communities, and strengthening governance practices are seeing improved stakeholder confidence and long-term value creation.',
      author: 'ESG Research',
      publishedAt: '2024-01-12',
      keyTakeaways: [
        'ESG factors drive long-term value',
        'Environmental management is key',
        'Strong governance builds trust'
      ],
      icon: Target
    },
    {
      id: 'article-5',
      title: 'Digital Transformation in Business',
      category: 'Industry News',
      summary: 'Industry focus on digital capabilities and operational efficiency through technology partnerships.',
      content: 'Digital transformation initiatives are reshaping the business landscape. Companies investing in advanced management systems, IoT-enabled monitoring, and data analytics platforms are seeing improved operational efficiency and competitive advantage. The focus on innovation is critical for maintaining market position.',
      author: 'Industry Analysis',
      publishedAt: '2024-01-10',
      keyTakeaways: [
        'Digital transformation is essential',
        'Technology improves efficiency',
        'Innovation drives competitive advantage'
      ],
      icon: Building2
    }
  ];

  const categories = ['all', 'Company Updates', 'Industry News', 'Market Analysis', 'Research'];

  // Combine real and static articles
  const allArticles = useMemo(() => {
    return [...generateDynamicArticles, ...staticArticles];
  }, [generateDynamicArticles]);

  const filteredArticles = useMemo(() => {
    if (selectedFilter === 'all') {
      return allArticles;
    }
    return allArticles.filter(a => 
      a.category?.toLowerCase() === selectedFilter.toLowerCase()
    );
  }, [selectedFilter, allArticles]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Company Updates':
        return 'bg-blue-100 text-blue-800';
      case 'Industry News':
        return 'bg-green-100 text-green-800';
      case 'Market Analysis':
        return 'bg-purple-100 text-purple-800';
      case 'Research':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Company Updates':
        return Building2;
      case 'Industry News':
        return FileText;
      case 'Market Analysis':
        return TrendingUp;
      case 'Research':
        return Target;
      default:
        return FileText;
    }
  };

  // Count articles by category
  const articleCounts = useMemo(() => {
    const counts = { all: allArticles.length };
    categories.slice(1).forEach(cat => {
      counts[cat] = allArticles.filter(a => a.category === cat).length;
    });
    return counts;
  }, [allArticles]);

  // Generate Comprehensive Financial Insights from Real Data with AI-like Intelligence
  const financialInsights = useMemo(() => {
    const insights = [];
    
    if (realMetrics && realRatios && realMetrics.years && realMetrics.years.length > 0) {
      const latestIdx = realMetrics.years.length - 1;
      const latestYear = realMetrics.years[latestIdx];
      const prevIdx = latestIdx - 1;
      
      // ===== REVENUE ANALYSIS =====
      if (prevIdx >= 0) {
        const revenueGrowth = ((realMetrics.revenue[latestIdx] - realMetrics.revenue[prevIdx]) / realMetrics.revenue[prevIdx]) * 100;
        if (revenueGrowth > 10) {
          insights.push({ type: 'positive', text: `Exceptional revenue growth of ${revenueGrowth.toFixed(1)}% in FY${latestYear} - significantly above industry average`, icon: Trophy });
        } else if (revenueGrowth > 5) {
          insights.push({ type: 'positive', text: `Strong revenue growth of ${revenueGrowth.toFixed(1)}% in FY${latestYear}`, icon: Trophy });
        } else if (revenueGrowth > 0) {
          insights.push({ type: 'positive', text: `Positive revenue growth of ${revenueGrowth.toFixed(1)}% in FY${latestYear}`, icon: TrendingUp });
        } else if (revenueGrowth > -5) {
          insights.push({ type: 'caution', text: `Slight revenue decline of ${Math.abs(revenueGrowth).toFixed(1)}% in FY${latestYear}`, icon: AlertTriangle });
        } else {
          insights.push({ type: 'negative', text: `Significant revenue decline of ${Math.abs(revenueGrowth).toFixed(1)}% in FY${latestYear}`, icon: AlertCircle });
        }
        
        // Multi-year trend
        if (realMetrics.years.length >= 3) {
          const growth2Yr = ((realMetrics.revenue[latestIdx] - realMetrics.revenue[latestIdx - 2]) / realMetrics.revenue[latestIdx - 2]) * 100;
          const avgGrowth = growth2Yr / 2;
          if (avgGrowth > 5) {
            insights.push({ type: 'positive', text: `Consistent growth trend with ${avgGrowth.toFixed(1)}% average over last 2 years`, icon: TrendingUp });
          }
        }
      }
      
      // ===== PROFITABILITY ANALYSIS =====
      const latestProfit = realMetrics.netProfit[latestIdx];
      const latestRevenue = realMetrics.revenue[latestIdx];
      const netMargin = latestRevenue > 0 ? (latestProfit / latestRevenue) * 100 : 0;
      
      if (latestProfit > 0) {
        insights.push({ type: 'positive', text: `Profitable with net income of $${(latestProfit / 1000000).toFixed(2)}M (${netMargin.toFixed(1)}% margin)`, icon: CheckCircle2 });
        
        if (prevIdx >= 0 && realMetrics.netProfit[prevIdx] > 0) {
          const profitGrowth = ((latestProfit - realMetrics.netProfit[prevIdx]) / realMetrics.netProfit[prevIdx]) * 100;
          if (profitGrowth > 10) {
            insights.push({ type: 'positive', text: `Net profit surged ${profitGrowth.toFixed(1)}% year-over-year`, icon: Trophy });
          }
        }
      } else if (latestProfit < 0) {
        insights.push({ type: 'negative', text: `Net loss of $${(Math.abs(latestProfit) / 1000000).toFixed(2)}M in FY${latestYear} (${netMargin.toFixed(1)}% margin)`, icon: AlertCircle });
        
        // Check if improving
        if (prevIdx >= 0 && realMetrics.netProfit[prevIdx] < latestProfit) {
          insights.push({ type: 'positive', text: `Loss is narrowing - improved from previous year`, icon: TrendingUp });
        }
      }
      
      // ===== LIQUIDITY & SOLVENCY =====
      const currentRatio = realRatios.latestRatios?.currentRatio || 0;
      const quickRatio = realRatios.latestRatios?.quickRatio || 0;
      
      if (currentRatio >= 2.0) {
        insights.push({ type: 'positive', text: `Excellent liquidity with current ratio of ${currentRatio.toFixed(2)}x - strong short-term financial health`, icon: Trophy });
      } else if (currentRatio >= 1.5) {
        insights.push({ type: 'positive', text: `Strong liquidity position with current ratio of ${currentRatio.toFixed(2)}x`, icon: CheckCircle2 });
      } else if (currentRatio >= 1.0) {
        insights.push({ type: 'caution', text: `Adequate liquidity with current ratio of ${currentRatio.toFixed(2)}x`, icon: AlertTriangle });
      } else if (currentRatio > 0) {
        insights.push({ type: 'negative', text: `Weak liquidity - current ratio of ${currentRatio.toFixed(2)}x below 1.0`, icon: AlertCircle });
      }
      
      if (quickRatio >= 1.0) {
        insights.push({ type: 'positive', text: `Strong quick ratio of ${quickRatio.toFixed(2)}x - can cover short-term obligations without selling inventory`, icon: CheckCircle2 });
      }
      
      // ===== PROFITABILITY RATIOS =====
      const roe = realRatios.latestRatios?.roe || 0;
      const roa = realRatios.latestRatios?.roa || 0;
      const roic = realMetrics.roic?.[latestIdx] || 0;
      
      if (roe > 20) {
        insights.push({ type: 'positive', text: `Outstanding ROE of ${roe.toFixed(1)}% - exceptional shareholder value generation`, icon: Trophy });
      } else if (roe > 15) {
        insights.push({ type: 'positive', text: `Excellent ROE of ${roe.toFixed(1)}% - strong profitability`, icon: Trophy });
      } else if (roe > 10) {
        insights.push({ type: 'positive', text: `Good ROE of ${roe.toFixed(1)}% - solid profitability`, icon: CheckCircle2 });
      } else if (roe > 0) {
        insights.push({ type: 'caution', text: `Below-average ROE of ${roe.toFixed(1)}% - room for improvement`, icon: AlertTriangle });
      } else if (roe < 0) {
        insights.push({ type: 'negative', text: `Negative ROE of ${roe.toFixed(1)}% - equity value declining`, icon: AlertCircle });
      }
      
      if (roic > 15) {
        insights.push({ type: 'positive', text: `Superior ROIC of ${roic.toFixed(1)}% - generating strong returns on invested capital`, icon: Trophy });
      } else if (roic > 10) {
        insights.push({ type: 'positive', text: `Strong ROIC of ${roic.toFixed(1)}% - efficient capital allocation`, icon: CheckCircle2 });
      } else if (roic < 0) {
        insights.push({ type: 'negative', text: `Negative ROIC of ${roic.toFixed(1)}% - destroying capital value`, icon: AlertCircle });
      }
      
      // ROIC vs WACC comparison
      const wacc = realMetrics.wacc?.[latestIdx] || 10;
      if (roic > wacc) {
        const spread = roic - wacc;
        insights.push({ type: 'positive', text: `ROIC (${roic.toFixed(1)}%) exceeds WACC (${wacc.toFixed(1)}%) by ${spread.toFixed(1)}% - creating economic value`, icon: Trophy });
      } else if (roic > 0 && roic < wacc) {
        insights.push({ type: 'negative', text: `ROIC (${roic.toFixed(1)}%) below WACC (${wacc.toFixed(1)}%) - destroying shareholder value`, icon: AlertCircle });
      }
      
      // ===== LEVERAGE & DEBT ANALYSIS =====
      const debtToEquity = realRatios.latestRatios?.debtToEquity || 0;
      const debtToAssets = realRatios.latestRatios?.debtToAssets || 0;
      const interestCoverage = realRatios.latestRatios?.interestCoverage || 0;
      
      if (debtToEquity < 0.3) {
        insights.push({ type: 'positive', text: `Very low leverage with D/E of ${debtToEquity.toFixed(2)}x - minimal financial risk`, icon: CheckCircle2 });
      } else if (debtToEquity < 0.8) {
        insights.push({ type: 'positive', text: `Conservative leverage with D/E of ${debtToEquity.toFixed(2)}x - balanced capital structure`, icon: CheckCircle2 });
      } else if (debtToEquity < 1.5) {
        insights.push({ type: 'caution', text: `Moderate leverage with D/E of ${debtToEquity.toFixed(2)}x - monitor debt levels`, icon: AlertTriangle });
      } else {
        insights.push({ type: 'negative', text: `High leverage with D/E of ${debtToEquity.toFixed(2)}x - elevated financial risk`, icon: AlertCircle });
      }
      
      if (interestCoverage > 5) {
        insights.push({ type: 'positive', text: `Excellent interest coverage of ${interestCoverage.toFixed(1)}x - easily servicing debt obligations`, icon: CheckCircle2 });
      } else if (interestCoverage > 2.5) {
        insights.push({ type: 'positive', text: `Good interest coverage of ${interestCoverage.toFixed(1)}x - comfortable debt servicing`, icon: CheckCircle2 });
      } else if (interestCoverage > 1.5) {
        insights.push({ type: 'caution', text: `Adequate interest coverage of ${interestCoverage.toFixed(1)}x`, icon: AlertTriangle });
      } else if (interestCoverage > 0) {
        insights.push({ type: 'negative', text: `Low interest coverage of ${interestCoverage.toFixed(1)}x - debt servicing strain`, icon: AlertCircle });
      }
      
      // ===== OPERATIONAL EFFICIENCY =====
      const assetTurnover = realRatios.latestRatios?.assetTurnover || 0;
      const inventoryTurnover = realRatios.latestRatios?.inventoryTurnover || 0;
      
      if (assetTurnover > 1.5) {
        insights.push({ type: 'positive', text: `Excellent asset turnover of ${assetTurnover.toFixed(2)}x - highly efficient asset utilization`, icon: Trophy });
      } else if (assetTurnover > 1.0) {
        insights.push({ type: 'positive', text: `Good asset turnover of ${assetTurnover.toFixed(2)}x - efficient operations`, icon: CheckCircle2 });
      } else if (assetTurnover > 0.5) {
        insights.push({ type: 'caution', text: `Below-average asset turnover of ${assetTurnover.toFixed(2)}x - assets underutilized`, icon: AlertTriangle });
      }
      
      if (inventoryTurnover > 8) {
        insights.push({ type: 'positive', text: `High inventory turnover of ${inventoryTurnover.toFixed(1)}x - efficient inventory management`, icon: CheckCircle2 });
      } else if (inventoryTurnover < 3 && inventoryTurnover > 0) {
        insights.push({ type: 'caution', text: `Low inventory turnover of ${inventoryTurnover.toFixed(1)}x - potential excess inventory`, icon: AlertTriangle });
      }
      
      // ===== MARGIN ANALYSIS =====
      const grossMargin = realRatios.latestRatios?.grossMargin || 0;
      const ebitMargin = realRatios.latestRatios?.ebitMargin || 0;
      const netProfitMargin = realRatios.latestRatios?.netProfitMargin || 0;
      
      if (grossMargin > 40) {
        insights.push({ type: 'positive', text: `Strong gross margin of ${grossMargin.toFixed(1)}% - excellent pricing power`, icon: Trophy });
      } else if (grossMargin < 20 && grossMargin > 0) {
        insights.push({ type: 'caution', text: `Thin gross margin of ${grossMargin.toFixed(1)}% - limited pricing flexibility`, icon: AlertTriangle });
      }
      
      if (ebitMargin > 25) {
        insights.push({ type: 'positive', text: `Superior EBIT margin of ${ebitMargin.toFixed(1)}% - highly efficient operations`, icon: Trophy });
      } else if (ebitMargin > 15) {
        insights.push({ type: 'positive', text: `Strong EBIT margin of ${ebitMargin.toFixed(1)}%`, icon: CheckCircle2 });
      } else if (ebitMargin < 0) {
        insights.push({ type: 'negative', text: `Negative EBIT margin of ${ebitMargin.toFixed(1)}% - operational losses`, icon: AlertCircle });
      }
      
      // Margin trend
      if (prevIdx >= 0) {
        const prevNetMargin = realMetrics.revenue[prevIdx] > 0 ? (realMetrics.netProfit[prevIdx] / realMetrics.revenue[prevIdx]) * 100 : 0;
        const marginChange = netProfitMargin - prevNetMargin;
        if (marginChange > 2) {
          insights.push({ type: 'positive', text: `Net margin improved by ${marginChange.toFixed(1)} percentage points - increasing profitability`, icon: TrendingUp });
        } else if (marginChange < -2) {
          insights.push({ type: 'negative', text: `Net margin declined by ${Math.abs(marginChange).toFixed(1)} percentage points`, icon: AlertCircle });
        }
      }
      
      // ===== CASH FLOW ANALYSIS =====
      const latestFCF = realMetrics.freeCashFlow?.[latestIdx] || 0;
      const latestOperatingCF = realMetrics.netCashflowOperating?.[latestIdx] || 0;
      
      if (latestFCF > 0) {
        insights.push({ type: 'positive', text: `Positive free cash flow of $${(latestFCF / 1000000).toFixed(2)}M - strong cash generation`, icon: CheckCircle2 });
      } else if (latestFCF < 0) {
        insights.push({ type: 'negative', text: `Negative free cash flow of $${(Math.abs(latestFCF) / 1000000).toFixed(2)}M - cash outflow`, icon: AlertCircle });
      }
      
      if (latestOperatingCF > latestProfit && latestProfit > 0) {
        insights.push({ type: 'positive', text: `Operating cash flow exceeds net profit - high quality earnings`, icon: Trophy });
      }
      
      // ===== VALUATION METRICS =====
      if (realDCFData) {
        const fairValue = realDCFData.fairValuePerShare;
        const currentPrice = companyData?.marketData?.sharePrice ? parseFloat(companyData.marketData.sharePrice) : 0;
        
        if (currentPrice > 0) {
          const premium = ((fairValue - currentPrice) / currentPrice) * 100;
          if (premium > 25) {
            insights.push({ type: 'positive', text: `Significantly undervalued - trading at ${premium.toFixed(1)}% discount to DCF fair value of $${fairValue.toFixed(2)}`, icon: Trophy });
          } else if (premium > 15) {
            insights.push({ type: 'positive', text: `Undervalued - ${premium.toFixed(1)}% discount to DCF fair value of $${fairValue.toFixed(2)}`, icon: TrendingUp });
          } else if (premium > 5) {
            insights.push({ type: 'positive', text: `Slight discount of ${premium.toFixed(1)}% to DCF fair value`, icon: CheckCircle2 });
          } else if (premium < -15) {
            insights.push({ type: 'negative', text: `Overvalued - trading at ${Math.abs(premium).toFixed(1)}% premium to DCF fair value`, icon: AlertCircle });
          } else if (premium < -5) {
            insights.push({ type: 'caution', text: `Trading at ${Math.abs(premium).toFixed(1)}% premium to fair value`, icon: AlertTriangle });
          } else {
            insights.push({ type: 'positive', text: `Fairly valued - trading near DCF fair value of $${fairValue.toFixed(2)}`, icon: CheckCircle2 });
          }
        }
      }
      
      // ===== BALANCE SHEET STRENGTH =====
      const cashPosition = realMetrics.cash?.[latestIdx] || 0;
      const totalAssets = realMetrics.totalAssets?.[latestIdx] || 0;
      const totalDebt = realMetrics.totalDebt?.[latestIdx] || 0;
      
      if (cashPosition > totalDebt) {
        insights.push({ type: 'positive', text: `Net cash position of $${((cashPosition - totalDebt) / 1000000).toFixed(2)}M - zero net debt`, icon: Trophy });
      }
      
      const cashToAssets = totalAssets > 0 ? (cashPosition / totalAssets) * 100 : 0;
      if (cashToAssets > 20) {
        insights.push({ type: 'positive', text: `Strong cash position at ${cashToAssets.toFixed(1)}% of total assets`, icon: CheckCircle2 });
      }
      
      // ===== GROWTH & MOMENTUM =====
      if (realMetrics.years.length >= 3) {
        const revenueCAGR = (Math.pow(realMetrics.revenue[latestIdx] / realMetrics.revenue[0], 1 / (realMetrics.years.length - 1)) - 1) * 100;
        if (revenueCAGR > 8) {
          insights.push({ type: 'positive', text: `Impressive ${revenueCAGR.toFixed(1)}% revenue CAGR over ${realMetrics.years.length} years - strong growth trajectory`, icon: Trophy });
        } else if (revenueCAGR > 5) {
          insights.push({ type: 'positive', text: `Solid ${revenueCAGR.toFixed(1)}% revenue CAGR - consistent growth`, icon: TrendingUp });
        }
      }
      
      // ===== WORKING CAPITAL =====
      const currentAssets = realMetrics.currentAssets?.[latestIdx] || 0;
      const currentLiabilities = realMetrics.currentLiabilities?.[latestIdx] || 0;
      const workingCapital = currentAssets - currentLiabilities;
      
      if (workingCapital > 0) {
        insights.push({ type: 'positive', text: `Positive working capital of $${(workingCapital / 1000000).toFixed(2)}M - operational flexibility`, icon: CheckCircle2 });
      } else {
        insights.push({ type: 'negative', text: `Negative working capital of $${(Math.abs(workingCapital) / 1000000).toFixed(2)}M - potential liquidity stress`, icon: AlertCircle });
      }
      
      console.log('✅ Generated', insights.length, 'AI-powered insights from real data');
    } else {
      insights.push(
        { type: 'caution', text: '📊 Upload financial statements to unlock AI-powered insights', icon: AlertTriangle },
        { type: 'caution', text: '🤖 Advanced algorithms will analyze your data and generate personalized insights', icon: Info },
        { type: 'caution', text: '📈 Get insights on profitability, liquidity, growth trends, and valuation', icon: Info }
      );
    }
    
    return {
    header: {
        latestReport: realMetrics?.years?.[realMetrics.years.length - 1] 
          ? `FY${realMetrics.years[realMetrics.years.length - 1]}` 
          : 'No data',
        nextEarnings: 'Based on your data',
        filings: companyData?.name || 'Company Reports'
      },
      insights,
      isRealData: !!(realMetrics && realRatios)
    };
  }, [realMetrics, realRatios, realDCFData, companyData]);

  const getInsightIcon = (type) => {
    switch (type) {
      case 'positive':
        return CheckCircle2;
      case 'negative':
        return AlertCircle;
      case 'caution':
        return AlertTriangle;
      default:
        return FileText;
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      case 'caution':
        return 'text-orange-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="w-full px-6 py-6 space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">News & Market Insights</h1>
        <p className="text-base text-gray-600">Articles and updates relevant to your company</p>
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
      {financialInsights.isRealData ? (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-green-700">AI-Generated Insights from Your Financial Data</span>
          </div>
          <span className="text-xs text-green-600">{financialInsights.insights.length} insights found</span>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-700">Upload Financial Data</span>
          </div>
          <span className="text-xs text-blue-600">Get AI-generated insights based on your financials</span>
        </div>
      )}

      {/* Financial Insights Section */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-5">
          Financial Insights
          {financialInsights.isRealData && <span className="ml-2 text-green-600 text-sm">● Real Data</span>}
        </h2>
        
        {/* Header Information */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 pb-4 border-b border-gray-200">
          <div>
            <p className="text-[10px] text-gray-600 mb-0.5">Latest Report</p>
            <p className="text-xs font-semibold text-gray-900">{financialInsights.header.latestReport}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-600 mb-0.5">Next Earnings</p>
            <p className="text-xs font-semibold text-gray-900">{financialInsights.header.nextEarnings}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-600 mb-0.5">Filings</p>
            <p className="text-xs font-semibold text-gray-900">{financialInsights.header.filings}</p>
          </div>
        </div>

        {/* Financial Insights List */}
        <div className="space-y-2">
          {financialInsights.insights.map((insight, idx) => {
            const Icon = getInsightIcon(insight.type);
            const iconColor = getInsightColor(insight.type);
            
            return (
              <div key={idx} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                <div className={`mt-0.5 flex-shrink-0 ${iconColor}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs text-gray-900 flex-1">{insight.text}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {categories.slice(1).map(category => {
          const Icon = getCategoryIcon(category);
          return (
            <div key={category} className="bg-white border border-gray-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-gray-100 rounded-lg">
                  <Icon className="h-3 w-3 text-gray-600" />
                </div>
                <p className="text-[10px] font-medium text-gray-600">{category}</p>
              </div>
              <p className="text-lg font-bold text-gray-900">{articleCounts[category]}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">articles</p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-3 w-3 text-gray-500" />
          <span className="text-xs text-gray-600">Filter by:</span>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedFilter(category)}
              className={`px-2.5 py-1 text-xs transition-colors rounded ${
                selectedFilter === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category === 'all' ? 'All' : category} ({articleCounts[category]})
            </button>
          ))}
        </div>
      </div>

      {/* Articles List */}
      {filteredArticles.length > 0 ? (
        <div className="space-y-3">
          {filteredArticles.map((article) => {
            const Icon = article.icon || FileText;
            const categoryColor = getCategoryColor(article.category);
            
            return (
              <div key={article.id} className={`bg-white border ${article.isRealData ? 'border-green-300 shadow-md' : 'border-gray-200'} rounded-lg p-3 hover:bg-gray-50 transition-colors`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-0.5 text-[10px] font-medium rounded ${categoryColor}`}>
                        {article.category || 'News'}
                      </span>
                      {article.isRealData && (
                        <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-green-100 text-green-800">
                          ● AI Generated
                        </span>
                      )}
                      <span className="text-[10px] text-gray-500 flex items-center gap-1">
                        <Calendar className="h-2.5 w-2.5" />
                        {formatDate(article.publishedAt)}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 mb-2">
                      <div className="p-1.5 bg-gray-100 rounded-lg mt-0.5">
                        <Icon className="h-3 w-3 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <h2 className="text-sm font-semibold text-gray-900 mb-1">
                          {article.title}
                        </h2>
                        <p className="text-xs text-gray-600 mb-2">
                          {article.summary}
                        </p>
                      </div>
                    </div>
                    {article.keyTakeaways && article.keyTakeaways.length > 0 && (
                      <div className="mt-2 p-2 bg-blue-50 border border-blue-100 rounded-lg">
                        <p className="text-[10px] font-semibold text-blue-900 mb-1">Key Takeaways:</p>
                        <ul className="list-disc list-inside space-y-0.5">
                          {article.keyTakeaways.map((takeaway, idx) => (
                            <li key={idx} className="text-[10px] text-blue-800">
                              {takeaway}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
                      <div className="flex items-center gap-3 text-[10px] text-gray-500">
                        <span>By {article.author}</span>
                      </div>
                      <button className="flex items-center gap-1 text-[10px] text-blue-600 hover:text-blue-700">
                        <span>Read more</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                </div>
                {article.content && (
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-700 leading-relaxed">
                      {article.content}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-gray-900 mb-1">No Articles Available</h3>
          <p className="text-xs text-gray-600">
            {selectedFilter !== 'all' 
              ? `No articles found in the "${selectedFilter}" category.`
              : 'Articles and research reports for your company will appear here when available.'
            }
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className={`${financialInsights.isRealData ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'} border rounded-lg p-3`}>
        <div className="flex items-start gap-2">
          <Info className={`h-4 w-4 ${financialInsights.isRealData ? 'text-green-600' : 'text-blue-600'} mt-0.5`} />
          <div>
            <h3 className={`text-xs font-semibold ${financialInsights.isRealData ? 'text-green-900' : 'text-blue-900'} mb-0.5`}>
              {financialInsights.isRealData ? '🤖 AI-Powered Insights' : 'About News & Market Insights'}
            </h3>
            <p className={`text-[10px] ${financialInsights.isRealData ? 'text-green-800' : 'text-blue-800'}`}>
              {financialInsights.isRealData ? (
                <>
                  <strong>AI-Generated Articles:</strong> Automatically created from your financial statements data. 
                  <strong> Financial Insights:</strong> {financialInsights.insights.length} intelligent insights analyzing revenue growth, profitability, 
                  liquidity, leverage, operational efficiency, margins, cash flow, valuation, and multi-year trends. 
                  Updates automatically when you modify your financial statements.
                </>
              ) : (
                <>
                  This section will display AI-generated articles and insights when you upload your financial statements. 
                  The system will automatically analyze your data to provide comprehensive insights on profitability, 
                  growth trends, financial health, and valuation metrics.
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsInsights;

