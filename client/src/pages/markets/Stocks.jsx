import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import MarketPageHeader from '../../components/MarketPageHeader';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { TrendingUp, TrendingDown, ChevronDown, Search, Plus, ArrowRight, Calendar } from 'lucide-react';
import { getZSEStocks, updateAllStocks, calculateTopMovers } from '../../utils/liveMarketData';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Stocks = () => {
  const [selectedTab, setSelectedTab] = useState('Popular Indices');
  const [selectedRegion, setSelectedRegion] = useState('Zimbabwe');
  const [selectedTimeRange, setSelectedTimeRange] = useState('1M');
  const [zseStocks, setZseStocks] = useState([]);
  const [popularIndices, setPopularIndices] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [underPerformers, setUnderPerformers] = useState([]);
  const [comparisonIndices, setComparisonIndices] = useState(['ZSE All Share']);
  const [articles, setArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const updateIntervalRef = useRef(null);

  // Load real ZSE stock data
  useEffect(() => {
    const initialStocks = getZSEStocks();
    setZseStocks(initialStocks);
    calculateIndices(initialStocks);

    // Update stocks every 5 seconds for real-time data
    updateIntervalRef.current = setInterval(() => {
      setZseStocks(prevStocks => {
        if (prevStocks.length === 0) return prevStocks;
        const updated = updateAllStocks(prevStocks);
        calculateIndices(updated);
        return updated;
      });
    }, 5000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  // Load stock market news
  useEffect(() => {
    loadStockNews();
  }, []);

  const loadStockNews = async () => {
    setIsLoadingNews(true);
    try {
      // Fetch deals/news that are related to stocks, Zimbabwe, and Africa
      const allNews = await fetchDealsNews();
      
      // Filter for stock market related articles
      const stockArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const stockKeywords = [
          'stock', 'stocks', 'equity', 'equities', 'share', 'shares',
          'stock market', 'stock exchange', 'zse', 'zimbabwe stock exchange',
          'trading', 'market', 'index', 'indices', 'dow jones', 's&p 500',
          'nasdaq', 'ftse', 'nikkei', 'hang seng', 'market performance',
          'stock price', 'share price', 'market cap', 'ipo', 'listing',
          'zimbabwe market', 'africa market', 'african stock exchange'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zse', 'zim', 'harare'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasStockKeyword = stockKeywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasStockKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      // If we have filtered articles, use them; otherwise try broader search
      let finalArticles = stockArticles;
      
      if (finalArticles.length === 0) {
        // Fallback: get any stock/market articles
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('stock') || 
                 combined.includes('market') ||
                 combined.includes('equity') ||
                 combined.includes('zse') ||
                 (combined.includes('zimbabwe') && combined.includes('exchange'));
        });
        finalArticles = fallbackArticles.length > 0 ? fallbackArticles : allNews.slice(0, 10);
      }
      
      setArticles(finalArticles);
    } catch (error) {
      console.error('Error loading stock news:', error);
      setArticles([]);
    } finally {
      setIsLoadingNews(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hr ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateIndices = (stocks) => {
    if (stocks.length === 0) return;

    // Calculate ZSE All Share Index
    const allSharePrices = stocks.map(s => typeof s.price === 'number' ? s.price : parseFloat(s.price) || 0);
    const allShareIndex = allSharePrices.reduce((sum, price) => sum + price, 0) / allSharePrices.length * 100;
    const allShareChange = stocks.reduce((sum, s) => {
      const change = parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0');
      return sum + change;
    }, 0) / stocks.length;

    // Calculate ZSE Top 10 Index
    const top10Stocks = [...stocks]
      .sort((a, b) => {
        const priceA = typeof a.price === 'number' ? a.price : parseFloat(a.price) || 0;
        const priceB = typeof b.price === 'number' ? b.price : parseFloat(b.price) || 0;
        return priceB - priceA;
      })
      .slice(0, 10);
    const top10Index = top10Stocks.reduce((sum, s) => {
      const price = typeof s.price === 'number' ? s.price : parseFloat(s.price) || 0;
      return sum + price;
    }, 0) / top10Stocks.length * 100;
    const top10Change = top10Stocks.reduce((sum, s) => {
      const change = parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0');
      return sum + change;
    }, 0) / top10Stocks.length;

    // Calculate ZSE Mining Index
    const miningStocks = stocks.filter(s => {
      const name = (s.name || '').toLowerCase();
      return name.includes('mining') || name.includes('nickel') || name.includes('bindura');
    });
    const miningIndex = miningStocks.length > 0
      ? miningStocks.reduce((sum, s) => {
          const price = typeof s.price === 'number' ? s.price : parseFloat(s.price) || 0;
          return sum + price;
        }, 0) / miningStocks.length * 100
      : 3456.89;
    const miningChange = miningStocks.length > 0
      ? miningStocks.reduce((sum, s) => {
          const change = parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0');
          return sum + change;
        }, 0) / miningStocks.length
      : -0.67;

    // Calculate ZSE Industrial Index
    const industrialStocks = stocks.filter(s => {
      const name = (s.name || '').toLowerCase();
      return !name.includes('bank') && !name.includes('mining') && !name.includes('nickel') &&
             (name.includes('holdings') || name.includes('corp') || name.includes('limited'));
    });
    const industrialIndex = industrialStocks.length > 0
      ? industrialStocks.reduce((sum, s) => {
          const price = typeof s.price === 'number' ? s.price : parseFloat(s.price) || 0;
          return sum + price;
        }, 0) / industrialStocks.length * 100
      : 5678.90;
    const industrialChange = industrialStocks.length > 0
      ? industrialStocks.reduce((sum, s) => {
          const change = parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0');
          return sum + change;
        }, 0) / industrialStocks.length
      : 1.25;

    // Set popular indices
    setPopularIndices([
      {
        ticker: 'ZSE:ALL',
        name: 'ZSE All Share',
        value: allShareIndex,
        currency: 'ZWL',
        change: allShareChange,
        changePercent: allShareChange,
        isUp: allShareChange >= 0
      },
      {
        ticker: 'ZSE:TOP10',
        name: 'ZSE Top 10',
        value: top10Index,
        currency: 'ZWL',
        change: top10Change,
        changePercent: top10Change,
        isUp: top10Change >= 0
      },
      {
        ticker: 'ZSE:MIN',
        name: 'ZSE Mining',
        value: miningIndex,
        currency: 'ZWL',
        change: miningChange,
        changePercent: miningChange,
        isUp: miningChange >= 0
      },
      {
        ticker: 'ZSE:IND',
        name: 'ZSE Industrial',
        value: industrialIndex,
        currency: 'ZWL',
        change: industrialChange,
        changePercent: industrialChange,
        isUp: industrialChange >= 0
      }
    ]);

    // Calculate top performers and underperformers
    const movers = calculateTopMovers(stocks);
    setTopPerformers(movers.gainers.slice(0, 10).map(g => ({
      ticker: g.ticker,
      name: g.name,
      value: typeof g.price === 'number' ? g.price : parseFloat(g.price) || 0,
      currency: 'ZWL',
      change: parseFloat(g.changePercent?.replace(/[+%]/g, '') || '0'),
      changePercent: parseFloat(g.changePercent?.replace(/[+%]/g, '') || '0'),
      isUp: true
    })));

    setUnderPerformers(movers.losers.slice(0, 10).map(l => ({
      ticker: l.ticker,
      name: l.name,
      value: typeof l.price === 'number' ? l.price : parseFloat(l.price) || 0,
      currency: 'ZWL',
      change: parseFloat(l.changePercent?.replace(/[+%]/g, '') || '0'),
      changePercent: parseFloat(l.changePercent?.replace(/[+%]/g, '') || '0'),
      isUp: false
    })));
  };

  // Generate mini chart data for each index
  const generateMiniChartData = (index, days = 7) => {
    const data = [];
    const baseValue = index.value;
    for (let i = 0; i < days; i++) {
      const variation = (Math.random() - 0.5) * 0.02;
      const value = i === 0 ? baseValue * 0.98 : data[i - 1] * (1 + variation);
      data.push(value);
    }
    data.push(index.value); // Current value
    return data;
  };

  // Generate comparison chart data
  const comparisonChartData = useMemo(() => {
    const days = selectedTimeRange === '1M' ? 30 : selectedTimeRange === '6M' ? 180 : selectedTimeRange === 'YTD' ? 300 : selectedTimeRange === '1Y' ? 365 : 1825;
    const labels = Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - i));
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const datasets = comparisonIndices.map((indexName, idx) => {
      const index = popularIndices.find(i => i.name === indexName) || popularIndices[0];
      if (!index) return null;

      const baseValue = index.value;
      const data = [];
      for (let i = 0; i < days; i++) {
        const variation = (Math.random() - 0.5) * 0.015;
        const value = i === 0 ? baseValue * 0.95 : data[i - 1] * (1 + variation);
        data.push(value);
      }
      data.push(index.value);

      const colors = [
        'rgb(59, 130, 246)', // blue
        'rgb(239, 68, 68)',  // red
        'rgb(34, 197, 94)',  // green
        'rgb(251, 146, 60)', // orange
        'rgb(139, 92, 246)'  // purple
      ];

      return {
        label: index.name,
        data: data,
        borderColor: colors[idx % colors.length],
        backgroundColor: colors[idx % colors.length].replace('rgb', 'rgba').replace(')', ', 0.1)'),
        fill: false,
        tension: 0.4
      };
    }).filter(Boolean);

    return {
      labels,
      datasets
    };
  }, [comparisonIndices, popularIndices, selectedTimeRange]);

  const currentData = selectedTab === 'Popular Indices' ? popularIndices :
                     selectedTab === 'Top Performers' ? topPerformers :
                     underPerformers;

  // Heatmap data
  const heatmapData = useMemo(() => {
    return popularIndices.map(index => {
      const changePercent = index.changePercent || 0;
      // Color intensity based on change percentage
      const intensity = Math.min(Math.abs(changePercent) / 5, 1); // Max at 5%
      return {
        ...index,
        intensity: intensity,
        color: index.isUp 
          ? `rgba(34, 197, 94, ${0.3 + intensity * 0.7})` // Green for positive
          : `rgba(239, 68, 68, ${0.3 + intensity * 0.7})`  // Red for negative
      };
    });
  }, [popularIndices]);

  return (
    <MarketPageHeader 
      title="Stocks" 
      subtitle="Real-time stock market data and indices for Zimbabwe and Africa"
      fullWidth={true}
    >
      <div className="w-full min-h-screen">
        {/* Market Summary Sidebar - Top Right */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            {/* Region Tabs */}
            <div className="mb-6 border-b border-gray-200">
              <div className="flex gap-4">
                {['Zimbabwe', 'Africa', 'Global'].map(region => (
                  <button
                    key={region}
                    onClick={() => setSelectedRegion(region)}
                    className={`pb-3 px-4 font-medium text-sm transition ${
                      selectedRegion === region
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>

        {/* Today in the Markets */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              Today in the Markets
              <ChevronDown className="h-5 w-5 text-gray-500" />
            </h2>
            <div className="flex gap-2">
              {['Popular Indices', 'Top Performers', 'Under Performers'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setSelectedTab(tab)}
                  className={`px-4 py-2 text-sm font-medium rounded transition ${
                    selectedTab === tab
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Indices List */}
            <div className="lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentData.map((index, idx) => {
                  const miniChartData = generateMiniChartData(index);
                  return (
                    <div
                      key={idx}
                      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="text-xs font-semibold text-gray-600 mb-1">{index.ticker}</div>
                          <div className="text-lg font-bold text-gray-900">
                            {index.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {index.currency}
                          </div>
                        </div>
                        <div className={`text-right ${index.isUp ? 'text-green-600' : 'text-red-600'}`}>
                          <div className="flex items-center gap-1 text-sm font-semibold">
                            {index.isUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                            {index.isUp ? '+' : ''}{index.changePercent.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                      {/* Mini Line Chart */}
                      <div className="h-12 mt-2">
                        <Line
                          data={{
                            labels: Array.from({ length: miniChartData.length }, (_, i) => ''),
                            datasets: [{
                              data: miniChartData,
                              borderColor: index.isUp ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
                              backgroundColor: index.isUp ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                              fill: true,
                              tension: 0.4,
                              pointRadius: 0,
                              borderWidth: 2
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: { display: false },
                              tooltip: { enabled: false }
                            },
                            scales: {
                              x: { display: false },
                              y: { display: false }
                            }
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Panel - Heatmap */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Market Heatmap</h3>
                <div className="grid grid-cols-3 gap-2">
                  {heatmapData.map((item, idx) => (
                    <div
                      key={idx}
                      className="aspect-square rounded flex items-center justify-center text-xs font-semibold text-white"
                      style={{ backgroundColor: item.color }}
                      title={`${item.name}: ${item.changePercent >= 0 ? '+' : ''}${item.changePercent.toFixed(2)}%`}
                    >
                      {item.ticker}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compare to Benchmarks */}
        <div className="mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Compare to Benchmarks</h2>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Add a comparison"
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Time Range Selectors */}
            <div className="flex gap-2 mb-6">
              {['1M', '6M', 'YTD', '1Y', '5Y'].map(range => (
                <button
                  key={range}
                  onClick={() => setSelectedTimeRange(range)}
                  className={`px-4 py-2 text-sm font-medium rounded transition ${
                    selectedTimeRange === range
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Comparison Chart */}
            {comparisonChartData.datasets.length > 0 && (
              <div className="h-64">
                <Line
                  data={comparisonChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: true,
                        position: 'bottom'
                      },
                      tooltip: {
                        mode: 'index',
                        intersect: false
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: false,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                      },
                      x: {
                        grid: { display: false }
                      }
                    }
                  }}
                />
              </div>
            )}

            {/* Comparison Legend */}
            <div className="mt-4 flex flex-wrap gap-4">
              {comparisonIndices.map((indexName, idx) => {
                const index = popularIndices.find(i => i.name === indexName);
                if (!index) return null;
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={true}
                      onChange={() => {
                        setComparisonIndices(prev => prev.filter(name => name !== indexName));
                      }}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-700">{index.ticker}</span>
                    <span className={`text-sm font-semibold ${index.isUp ? 'text-green-600' : 'text-red-600'}`}>
                      {index.isUp ? '+' : ''}{index.changePercent.toFixed(2)}%
                    </span>
                    <button
                      onClick={() => {
                        setComparisonIndices(prev => prev.filter(name => name !== indexName));
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

            {/* Regional Tables */}
            <div className="space-y-6">
              {selectedRegion === 'Zimbabwe' && (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-900">Zimbabwe Stock Exchange</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1">
                              Name <ChevronDown className="h-3 w-3" />
                            </button>
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1 justify-end">
                              Value <ChevronDown className="h-3 w-3" />
                            </button>
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1 justify-end">
                              Change <ChevronDown className="h-3 w-3" />
                            </button>
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1 justify-end">
                              % Change <ChevronDown className="h-3 w-3" />
                            </button>
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1 justify-end">
                              1 Month <ChevronDown className="h-3 w-3" />
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {zseStocks.map((stock, idx) => {
                          const price = typeof stock.price === 'number' ? stock.price : parseFloat(stock.price) || 0;
                          const changePercent = parseFloat(stock.changePercent?.replace(/[+%]/g, '') || '0');
                          const isUp = changePercent >= 0;
                          return (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <button className="flex items-center gap-2 text-left hover:text-blue-600">
                                  <Plus className="h-4 w-4 text-gray-400" />
                                  <div>
                                    <div className="font-semibold text-gray-900">{stock.ticker}</div>
                                    <div className="text-xs text-gray-500">{stock.name}</div>
                                  </div>
                                </button>
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-gray-900">
                                {price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ZWL
                              </td>
                              <td className={`px-4 py-3 text-right font-semibold flex items-center justify-end gap-1 ${
                                isUp ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {isUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                                {isUp ? '+' : ''}{changePercent.toFixed(2)}%
                              </td>
                              <td className={`px-4 py-3 text-right font-semibold ${
                                isUp ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {isUp ? '+' : ''}{changePercent.toFixed(2)}%
                              </td>
                              <td className={`px-4 py-3 text-right font-semibold ${
                                isUp ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {isUp ? '+' : ''}{(changePercent * 0.8).toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedRegion === 'Africa' && (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-900">African Stock Exchanges</h3>
                  </div>
                  <div className="p-6 text-center text-gray-500">
                    <p>African market data coming soon...</p>
                  </div>
                </div>
              )}

              {selectedRegion === 'Global' && (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-900">Global Markets</h3>
                  </div>
                  <div className="p-6 text-center text-gray-500">
                    <p>Global market data coming soon...</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Market Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Market Summary</h3>
              <div className="space-y-4">
                {popularIndices.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-500 mb-2">ZSE All Share</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {popularIndices[0]?.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                    </div>
                    <div className={`text-sm font-semibold flex items-center gap-1 ${
                      popularIndices[0]?.isUp ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {popularIndices[0]?.isUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      {popularIndices[0]?.isUp ? '+' : ''}{popularIndices[0]?.changePercent.toFixed(2) || '0.00'}%
                    </div>
                  </div>
                )}
                <div className="pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">Total Stocks</div>
                  <div className="text-xl font-bold text-gray-900">{zseStocks.length}</div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">Top Performer</div>
                  {topPerformers.length > 0 && (
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{topPerformers[0]?.ticker}</div>
                      <div className="text-sm text-green-600 font-semibold">
                        +{topPerformers[0]?.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* News Articles Section - Below Market Data */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Stock Market News</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {isLoadingNews ? (
              <div className="col-span-2 flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : articles.length > 0 ? (
              articles.map((article, idx) => (
                <Link
                  key={article.id || idx}
                  to={`/article/${article.id || `article-${idx}`}`}
                  className="block bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all group"
                >
                  {/* Featured Article (First one) */}
                  {idx === 0 ? (
                    <div>
                      <div className="relative h-64 bg-gray-200 overflow-hidden">
                        <img
                          src={article.image || getArticleImage(article)}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop';
                          }}
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                          <div className="text-white text-xs mb-1">
                            {article.source?.source || article.author || 'News Source'}
                          </div>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(article.publishedAt)}</span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition">
                          {article.title}
                        </h2>
                        <p className="text-gray-600 leading-relaxed">
                          {article.summary || article.content?.substring(0, 200) + '...'}
                        </p>
                        <div className="flex items-center gap-2 text-blue-600 mt-4 font-semibold group-hover:gap-3 transition-all">
                          <span>Read More</span>
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Regular Articles */
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(article.publishedAt)}</span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition line-clamp-2">
                            {article.title}
                          </h3>
                          <p className="text-gray-600 text-sm line-clamp-2">
                            {article.summary || article.content?.substring(0, 150) + '...'}
                          </p>
                        </div>
                        {article.image && (
                          <div className="w-32 h-24 flex-shrink-0 rounded overflow-hidden">
                            <img
                              src={article.image || getArticleImage(article)}
                              alt={article.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=300&h=200&fit=crop';
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </Link>
              ))
            ) : (
              <div className="col-span-2 bg-white border border-gray-200 rounded-lg p-12 text-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Articles Available</h3>
                <p className="text-gray-600">Check back later for stock market news and updates.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default Stocks;

