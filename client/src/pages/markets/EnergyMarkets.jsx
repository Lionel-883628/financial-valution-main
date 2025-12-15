import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import MarketPageHeader from '../../components/MarketPageHeader';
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
import { TrendingUp, TrendingDown, Zap, Search, Calendar, ExternalLink, Clock } from 'lucide-react';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const EnergyMarkets = () => {
  const [selectedEnergy, setSelectedEnergy] = useState('Crude Oil');
  const [articles, setArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [energyData, setEnergyData] = useState({});
  const updateIntervalRef = useRef(null);

  // African and Zimbabwe energy products with real-time simulation
  const initialEnergyProducts = {
    'Crude Oil': {
      price: 78.50,
      unit: 'USD/bbl',
      change: 1.25,
      changePercent: 1.62,
      volume: '2.5M',
      high: 79.20,
      low: 77.80,
      data: [76, 76.5, 77, 77.5, 78, 78.5]
    },
    'Natural Gas': {
      price: 2.85,
      unit: 'USD/MMBtu',
      change: -0.05,
      changePercent: -1.72,
      volume: '1.8M',
      high: 2.92,
      low: 2.83,
      data: [2.9, 2.88, 2.87, 2.86, 2.85, 2.85]
    },
    'Coal': {
      price: 125.50,
      unit: 'USD/tonne',
      change: 2.50,
      changePercent: 2.04,
      volume: '850K',
      high: 126.00,
      low: 123.00,
      data: [122, 122.5, 123, 123.5, 124, 125.5]
    },
    'Electricity': {
      price: 0.12,
      unit: 'USD/kWh',
      change: 0.001,
      changePercent: 0.84,
      volume: 'N/A',
      high: 0.125,
      low: 0.118,
      data: [0.118, 0.119, 0.1195, 0.12, 0.12, 0.12]
    },
    'Solar Energy': {
      price: 0.08,
      unit: 'USD/kWh',
      change: 0.002,
      changePercent: 2.56,
      volume: 'N/A',
      high: 0.085,
      low: 0.078,
      data: [0.078, 0.079, 0.08, 0.081, 0.082, 0.08]
    },
    'Hydroelectric': {
      price: 0.06,
      unit: 'USD/kWh',
      change: 0.001,
      changePercent: 1.69,
      volume: 'N/A',
      high: 0.065,
      low: 0.058,
      data: [0.058, 0.059, 0.06, 0.061, 0.062, 0.06]
    }
  };

  useEffect(() => {
    setEnergyData(initialEnergyProducts);
    
    // Simulate real-time price updates
    updateIntervalRef.current = setInterval(() => {
      setEnergyData(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
          updated[key] = {
            ...updated[key],
            price: Math.max(0.01, updated[key].price * (1 + variation)),
            change: updated[key].change + (Math.random() - 0.5) * 0.1,
            changePercent: ((updated[key].price * (1 + variation) - initialEnergyProducts[key].price) / initialEnergyProducts[key].price) * 100
          };
        });
        return updated;
      });
    }, 10000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  // Load energy news
  useEffect(() => {
    loadEnergyNews();
  }, []);

  const loadEnergyNews = async () => {
    setIsLoadingNews(true);
    try {
      const allNews = await fetchDealsNews();
      
      const energyArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const keywords = [
          'energy', 'oil', 'crude', 'natural gas', 'coal', 'electricity',
          'solar', 'hydroelectric', 'renewable energy', 'power', 'energy sector',
          'energy market', 'energy price', 'energy production', 'energy supply',
          'zimbabwe energy', 'africa energy', 'african energy'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zim', 'harare'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasKeyword = keywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      let finalArticles = energyArticles;
      
      if (finalArticles.length === 0) {
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('energy') || 
                 combined.includes('oil') ||
                 combined.includes('power') ||
                 (combined.includes('zimbabwe') && (combined.includes('energy') || combined.includes('power'))) ||
                 (combined.includes('africa') && (combined.includes('energy') || combined.includes('power')));
        });
        finalArticles = fallbackArticles.length > 0 ? fallbackArticles : allNews.slice(0, 10);
      }
      
      setArticles(finalArticles);
    } catch (error) {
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

  const chartData = useMemo(() => {
    const selected = energyData[selectedEnergy];
    if (!selected) return null;
    
    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Today'],
      datasets: [
        {
          label: selectedEnergy,
          data: selected.data,
          borderColor: selected.changePercent >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
          backgroundColor: selected.changePercent >= 0 
            ? 'rgba(34, 197, 94, 0.1)' 
            : 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    };
  }, [selectedEnergy, energyData]);

  const topPerformers = useMemo(() => {
    return Object.entries(energyData)
      .map(([name, data]) => ({ name, ...data }))
      .filter(e => e.changePercent >= 0)
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 5);
  }, [energyData]);

  const underPerformers = useMemo(() => {
    return Object.entries(energyData)
      .map(([name, data]) => ({ name, ...data }))
      .filter(e => e.changePercent < 0)
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 5);
  }, [energyData]);

  return (
    <MarketPageHeader 
      title="Energy Markets"
      subtitle="Zimbabwe and African energy prices and market trends"
      fullWidth={true}
    >
      <div className="w-full min-h-screen bg-gray-50">
        {/* Search Bar */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Energy Markets</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search quotes, indexes..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Column - News Articles (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Today in the Markets */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Today in the Markets</h2>
              
              {/* Energy Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {Object.entries(energyData).slice(0, 6).map(([name, data]) => (
                  <div
                    key={name}
                    onClick={() => setSelectedEnergy(name)}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition ${
                      selectedEnergy === name ? 'border-blue-500 shadow-lg bg-blue-50' : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <div className="text-xs text-gray-600 font-medium">{name}</div>
                    </div>
                    <div className="text-xl font-bold text-gray-900 mb-1">
                      {data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-xs text-gray-500 mb-1">{data.unit}</div>
                    <div className={`flex items-center gap-1 text-xs font-semibold ${
                      data.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {data.changePercent >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                      {data.changePercent >= 0 ? '+' : ''}{data.changePercent.toFixed(2)}%
                    </div>
                  </div>
                ))}
              </div>

              {/* Top/Under Performers */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Top Performers</h3>
                  <div className="space-y-2">
                    {topPerformers.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <span className="text-sm font-medium text-gray-900">{item.name}</span>
                        <span className="text-sm font-semibold text-green-600">
                          +{item.changePercent.toFixed(2)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Under Performers</h3>
                  <div className="space-y-2">
                    {underPerformers.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-red-50 rounded">
                        <span className="text-sm font-medium text-gray-900">{item.name}</span>
                        <span className="text-sm font-semibold text-red-600">
                          {item.changePercent.toFixed(2)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Chart */}
            {chartData && (
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">{selectedEnergy} - Weekly Trend</h2>
                <Line
                  data={chartData}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { display: false }
                    },
                    scales: {
                      y: {
                        beginAtZero: false,
                        grid: { color: 'rgba(0,0,0,0.05)' }
                      }
                    }
                  }}
                />
              </div>
            )}

            {/* Energy Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Energy Markets</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Energy Product</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Price</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Change</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Change %</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Volume</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(energyData).map(([name, data]) => (
                      <tr key={name} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 font-semibold text-gray-900">{name}</td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">
                          {data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${
                          data.change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {data.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                          {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)}
                        </td>
                        <td className={`py-3 px-4 text-right font-semibold ${
                          data.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {data.changePercent >= 0 ? '+' : ''}{data.changePercent.toFixed(2)}%
                        </td>
                        <td className="py-3 px-4 text-right text-gray-700">{data.volume}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* News Articles */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Energy Market News</h2>
              {isLoadingNews ? (
                <div className="text-center py-8 text-gray-500">Loading news...</div>
              ) : articles.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No articles available</div>
              ) : (
                <div className="space-y-4">
                  {articles.slice(0, 10).map((article) => (
                    <div key={article.id} className="border-b border-gray-100 pb-4 last:border-0">
                      <div className="flex items-start gap-4">
                        {article.image && (
                          <img
                            src={getArticleImage(article)}
                            alt={article.title}
                            className="w-24 h-24 object-cover rounded"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop';
                            }}
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1 hover:text-blue-600 cursor-pointer">
                            {article.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{article.summary}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDate(article.publishedAt)}
                            </span>
                            <span>{article.source?.source || 'News Source'}</span>
                            {article.externalUrl && (
                              <a
                                href={article.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                              >
                                Read more <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Market Summary (1/3 width) */}
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Market Summary</h2>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Total Energy Products</div>
                  <div className="text-2xl font-bold text-gray-900">{Object.keys(energyData).length}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Average Change</div>
                  <div className={`text-2xl font-bold ${
                    Object.values(energyData).reduce((sum, e) => sum + e.changePercent, 0) / Object.keys(energyData).length >= 0
                      ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {Object.values(energyData).reduce((sum, e) => sum + e.changePercent, 0) / Object.keys(energyData).length >= 0 ? '+' : ''}
                    {(Object.values(energyData).reduce((sum, e) => sum + e.changePercent, 0) / Object.keys(energyData).length).toFixed(2)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Top Performer</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {topPerformers[0]?.name || 'N/A'}
                  </div>
                  <div className="text-sm text-green-600">
                    +{topPerformers[0]?.changePercent.toFixed(2)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Worst Performer</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {underPerformers[0]?.name || 'N/A'}
                  </div>
                  <div className="text-sm text-red-600">
                    {underPerformers[0]?.changePercent.toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default EnergyMarkets;
