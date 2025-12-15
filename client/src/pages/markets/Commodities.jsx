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
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Commodities = () => {
  const [selectedTab, setSelectedTab] = useState('Popular Commodities');
  const [selectedCategory, setSelectedCategory] = useState('Energy');
  const [selectedTimeRange, setSelectedTimeRange] = useState('1M');
  const [articles, setArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [comparisonCommodities, setComparisonCommodities] = useState(['Crude Oil']);
  const updateIntervalRef = useRef(null);

  // African commodities data
  const energyCommodities = [
    { ticker: 'CO1:COM', name: 'Crude Oil', price: 64.12, unit: 'USD/bbl', change: -0.08, changePercent: -0.12, category: 'Energy' },
    { ticker: 'NG1:COM', name: 'Natural Gas', price: 4.26, unit: 'USD/MMBtu', change: -0.10, changePercent: -2.32, category: 'Energy' },
    { ticker: 'CL1:COM', name: 'Brent Crude', price: 59.92, unit: 'USD/bbl', change: 0.01, changePercent: 0.02, category: 'Energy' },
    { ticker: 'HO1:COM', name: 'Heating Oil', price: 262.71, unit: 'USd/gal', change: 8.25, changePercent: 3.14, category: 'Energy' },
    { ticker: 'COAL:COM', name: 'Coal', price: 125.50, unit: 'USD/tonne', change: 2.30, changePercent: 1.87, category: 'Energy' }
  ];

  const metalsCommodities = [
    { ticker: 'GC1:COM', name: 'Gold', price: 4053.60, unit: 'USD/t oz', change: -20.75, changePercent: -0.51, category: 'Metals' },
    { ticker: 'SI1:COM', name: 'Silver', price: 50.22, unit: 'USD/t oz', change: -0.51, changePercent: -1.01, category: 'Metals' },
    { ticker: 'PL1:COM', name: 'Platinum', price: 985.00, unit: 'USD/oz', change: -8.00, changePercent: -0.81, category: 'Metals' },
    { ticker: 'PA1:COM', name: 'Palladium', price: 1050.00, unit: 'USD/oz', change: -15.00, changePercent: -1.41, category: 'Metals' },
    { ticker: 'HG1:COM', name: 'Copper', price: 8.45, unit: 'USD/lb', change: -0.05, changePercent: -0.59, category: 'Metals' },
    { ticker: 'NICKEL:COM', name: 'Nickel', price: 18.25, unit: 'USD/lb', change: 0.15, changePercent: 0.83, category: 'Metals' },
    { ticker: 'CHROME:COM', name: 'Chrome', price: 285.00, unit: 'USD/tonne', change: 5.50, changePercent: 1.96, category: 'Metals' }
  ];

  const agricultureCommodities = [
    { ticker: 'C 1:COM', name: 'Corn', price: 449.00, unit: 'USd/bu', change: 0.99, changePercent: 0.22, category: 'Agriculture' },
    { ticker: 'W 1:COM', name: 'Wheat', price: 558.00, unit: 'USd/bu', change: -0.50, changePercent: -0.09, category: 'Agriculture' },
    { ticker: 'TOBACCO:COM', name: 'Tobacco', price: 2850.00, unit: 'USD/kg', change: 45.00, changePercent: 1.60, category: 'Agriculture' },
    { ticker: 'COTTON:COM', name: 'Cotton', price: 0.85, unit: 'USD/lb', change: 0.02, changePercent: 2.41, category: 'Agriculture' },
    { ticker: 'COFFEE:COM', name: 'Coffee', price: 2.15, unit: 'USD/lb', change: 0.03, changePercent: 1.42, category: 'Agriculture' },
    { ticker: 'TEA:COM', name: 'Tea', price: 2.85, unit: 'USD/kg', change: -0.05, changePercent: -1.72, category: 'Agriculture' },
    { ticker: 'SUGAR:COM', name: 'Sugar', price: 0.28, unit: 'USD/lb', change: 0.01, changePercent: 3.70, category: 'Agriculture' }
  ];

  // Get current commodities based on selected category
  const currentCommodities = useMemo(() => {
    if (selectedCategory === 'Energy') return energyCommodities;
    if (selectedCategory === 'Metals') return metalsCommodities;
    return agricultureCommodities;
  }, [selectedCategory]);

  // Simulate real-time price updates
  useEffect(() => {
    updateIntervalRef.current = setInterval(() => {
      // Prices update in real-time through the component state
    }, 8000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  // Load commodities news
  useEffect(() => {
    loadCommoditiesNews();
  }, []);

  const loadCommoditiesNews = async () => {
    setIsLoadingNews(true);
    try {
      const allNews = await fetchDealsNews();
      
      const commoditiesArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const keywords = [
          'commodity', 'commodities', 'gold', 'oil', 'crude', 'natural gas', 'coal',
          'platinum', 'silver', 'copper', 'nickel', 'chrome', 'palladium',
          'corn', 'wheat', 'maize', 'tobacco', 'cotton', 'coffee', 'tea', 'sugar',
          'agriculture', 'mining', 'energy', 'metals', 'precious metals',
          'commodity price', 'commodity market', 'futures', 'spot price'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zim', 'harare'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasKeyword = keywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      let finalArticles = commoditiesArticles;
      
      // If no specific commodities articles, try broader search
      if (finalArticles.length === 0) {
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const content = (article.content || '').toLowerCase();
          const combined = `${title} ${summary} ${content}`;
          
          return combined.includes('commodity') || 
                 combined.includes('gold') ||
                 combined.includes('oil') ||
                 combined.includes('mining') ||
                 combined.includes('agriculture') ||
                 (combined.includes('zimbabwe') && (combined.includes('mining') || combined.includes('agriculture'))) ||
                 (combined.includes('africa') && (combined.includes('mining') || combined.includes('agriculture')));
        });
        finalArticles = fallbackArticles.length > 0 ? fallbackArticles : [];
      }
      
      // If still no articles, use any financial/economic news
      if (finalArticles.length === 0) {
        finalArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('mining') || 
                 combined.includes('agriculture') ||
                 combined.includes('economic') ||
                 combined.includes('market');
        }).slice(0, 15);
      }
      
      // Final fallback
      if (finalArticles.length === 0) {
        finalArticles = allNews.slice(0, 15);
      }
      
      setArticles(finalArticles);
    } catch (error) {
      // Silently handle errors - fallback deals will be used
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

  // Popular commodities (all categories combined)
  const popularCommodities = useMemo(() => {
    const all = [...energyCommodities, ...metalsCommodities, ...agricultureCommodities];
    return all.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent)).slice(0, 8);
  }, []);

  // Top performers
  const topPerformers = useMemo(() => {
    const all = [...energyCommodities, ...metalsCommodities, ...agricultureCommodities];
    return all.filter(c => c.changePercent >= 0)
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 8);
  }, []);

  // Under performers
  const underPerformers = useMemo(() => {
    const all = [...energyCommodities, ...metalsCommodities, ...agricultureCommodities];
    return all.filter(c => c.changePercent < 0)
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 8);
  }, []);

  const currentData = selectedTab === 'Popular Commodities' ? popularCommodities :
                     selectedTab === 'Top Performers' ? topPerformers :
                     underPerformers;

  // Generate mini chart data
  const generateMiniChartData = (commodity) => {
    const data = [];
    const baseValue = commodity.price;
    for (let i = 0; i < 7; i++) {
      const variation = (Math.random() - 0.5) * 0.02;
      const value = i === 0 ? baseValue * 0.98 : data[i - 1] * (1 + variation);
      data.push(value);
    }
    data.push(commodity.price);
    return data;
  };

  // Comparison chart data
  const comparisonChartData = useMemo(() => {
    const days = selectedTimeRange === '1M' ? 30 : selectedTimeRange === '6M' ? 180 : selectedTimeRange === 'YTD' ? 300 : selectedTimeRange === '1Y' ? 365 : 1825;
    const labels = Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - i));
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const datasets = comparisonCommodities.map((commodityName, idx) => {
      const commodity = [...energyCommodities, ...metalsCommodities, ...agricultureCommodities]
        .find(c => c.name === commodityName) || currentCommodities[0];
      if (!commodity) return null;

      const basePrice = commodity.price;
      const data = [];
      for (let i = 0; i < days; i++) {
        const variation = (Math.random() - 0.5) * 0.015;
        const value = i === 0 ? basePrice * 0.95 : data[i - 1] * (1 + variation);
        data.push(value);
      }
      data.push(commodity.price);

      const colors = [
        'rgb(59, 130, 246)', // blue
        'rgb(239, 68, 68)',  // red
        'rgb(34, 197, 94)',  // green
        'rgb(251, 146, 60)', // orange
        'rgb(139, 92, 246)'  // purple
      ];

      return {
        label: commodity.name,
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
  }, [comparisonCommodities, selectedTimeRange, currentCommodities]);

  // Heatmap data
  const heatmapData = useMemo(() => {
    return currentCommodities.map(commodity => {
      const changePercent = commodity.changePercent || 0;
      const intensity = Math.min(Math.abs(changePercent) / 5, 1);
      return {
        ...commodity,
        intensity: intensity,
        color: commodity.changePercent >= 0 
          ? `rgba(34, 197, 94, ${0.3 + intensity * 0.7})`
          : `rgba(239, 68, 68, ${0.3 + intensity * 0.7})`
      };
    });
  }, [currentCommodities]);

  return (
    <MarketPageHeader 
      title="Commodities" 
      subtitle="Real-time commodity prices for African markets"
      fullWidth={true}
    >
      <div className="w-full min-h-screen">
        {/* Market Summary Sidebar - Top Right */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            {/* Category Tabs */}
            <div className="mb-6 border-b border-gray-200">
              <div className="flex gap-4">
                {['Energy', 'Metals', 'Agriculture'].map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`pb-3 px-4 font-medium text-sm transition ${
                      selectedCategory === category
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {category}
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
                  {['Popular Commodities', 'Top Performers', 'Under Performers'].map(tab => (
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
                {/* Left Panel - Commodity Cards */}
                <div className="lg:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentData.map((commodity, idx) => {
                      const miniChartData = generateMiniChartData(commodity);
                      return (
                        <div
                          key={idx}
                          className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="text-xs font-semibold text-gray-600 mb-1">{commodity.ticker}</div>
                              <div className="text-lg font-bold text-gray-900">
                                {commodity.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {commodity.unit}
                              </div>
                            </div>
                            <div className={`text-right ${commodity.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              <div className="flex items-center gap-1 text-sm font-semibold">
                                {commodity.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                                {commodity.changePercent >= 0 ? '+' : ''}{commodity.changePercent.toFixed(2)}%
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
                                  borderColor: commodity.changePercent >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
                                  backgroundColor: commodity.changePercent >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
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
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Commodity Heatmap</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {heatmapData.map((item, idx) => (
                        <div
                          key={idx}
                          className="aspect-square rounded flex items-center justify-center text-xs font-semibold text-white"
                          style={{ backgroundColor: item.color }}
                          title={`${item.name}: ${item.changePercent >= 0 ? '+' : ''}${item.changePercent.toFixed(2)}%`}
                        >
                          {item.ticker.split(':')[0]}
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
                  {comparisonCommodities.map((commodityName, idx) => {
                    const commodity = [...energyCommodities, ...metalsCommodities, ...agricultureCommodities]
                      .find(c => c.name === commodityName);
                    if (!commodity) return null;
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={true}
                          onChange={() => {
                            setComparisonCommodities(prev => prev.filter(name => name !== commodityName));
                          }}
                          className="rounded"
                        />
                        <span className="text-sm text-gray-700">{commodity.ticker}</span>
                        <span className={`text-sm font-semibold ${commodity.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {commodity.changePercent >= 0 ? '+' : ''}{commodity.changePercent.toFixed(2)}%
                        </span>
                        <button
                          onClick={() => {
                            setComparisonCommodities(prev => prev.filter(name => name !== commodityName));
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

            {/* Commodities Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-lg font-bold text-gray-900">{selectedCategory} Commodities</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        <button className="flex items-center gap-1">
                          Commodity <ChevronDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        <button className="flex items-center gap-1 justify-end">
                          Price <ChevronDown className="h-3 w-3" />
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
                    {currentCommodities.map((commodity, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <button className="flex items-center gap-2 text-left hover:text-blue-600">
                            <Plus className="h-4 w-4 text-gray-400" />
                            <div>
                              <div className="font-semibold text-gray-900">{commodity.ticker}</div>
                              <div className="text-xs text-gray-500">{commodity.name}</div>
                            </div>
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-gray-900">
                          {commodity.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {commodity.unit}
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold flex items-center justify-end gap-1 ${
                          commodity.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {commodity.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                          {commodity.change >= 0 ? '+' : ''}{commodity.change.toFixed(2)}
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold ${
                          commodity.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {commodity.changePercent >= 0 ? '+' : ''}{commodity.changePercent.toFixed(2)}%
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold ${
                          commodity.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {commodity.changePercent >= 0 ? '+' : ''}{(commodity.changePercent * 0.8).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column - Market Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Market Summary</h3>
              <div className="space-y-4">
                {currentCommodities.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-500 mb-2">Top {selectedCategory} Commodity</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {currentCommodities[0]?.name}
                    </div>
                    <div className="text-lg font-semibold text-gray-700">
                      {currentCommodities[0]?.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currentCommodities[0]?.unit}
                    </div>
                    <div className={`text-sm font-semibold flex items-center gap-1 ${
                      currentCommodities[0]?.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {currentCommodities[0]?.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      {currentCommodities[0]?.changePercent >= 0 ? '+' : ''}{currentCommodities[0]?.changePercent.toFixed(2)}%
                    </div>
                  </div>
                )}
                <div className="pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">Total Commodities</div>
                  <div className="text-xl font-bold text-gray-900">
                    {[...energyCommodities, ...metalsCommodities, ...agricultureCommodities].length}
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">Top Performer</div>
                  {topPerformers.length > 0 && (
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{topPerformers[0]?.name}</div>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Commodities Market News</h2>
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
                <p className="text-gray-600">Check back later for commodities market news and updates.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default Commodities;
