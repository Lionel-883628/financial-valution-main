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
import { TrendingUp, TrendingDown, Search, Calendar, ExternalLink, Clock, Activity } from 'lucide-react';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const Futures = () => {
  const [selectedCategory, setSelectedCategory] = useState('Commodities');
  const [articles, setArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [futuresData, setFuturesData] = useState({});
  const updateIntervalRef = useRef(null);

  // African and Zimbabwe futures contracts
  const initialFutures = {
    'Commodities': [
      { symbol: 'GC1:COM', name: 'Gold Futures', price: 4053.60, unit: 'USD/t oz', change: -20.75, changePercent: -0.51, volume: '125K', openInterest: '450K', expiry: '2024-02-28' },
      { symbol: 'CL1:COM', name: 'Crude Oil Futures', price: 78.50, unit: 'USD/bbl', change: 1.25, changePercent: 1.62, volume: '850K', openInterest: '2.1M', expiry: '2024-03-15' },
      { symbol: 'NG1:COM', name: 'Natural Gas Futures', price: 2.85, unit: 'USD/MMBtu', change: -0.05, changePercent: -1.72, volume: '320K', openInterest: '980K', expiry: '2024-03-20' },
      { symbol: 'C 1:COM', name: 'Corn Futures', price: 449.00, unit: 'USd/bu', change: 0.99, changePercent: 0.22, volume: '180K', openInterest: '650K', expiry: '2024-03-10' },
      { symbol: 'W 1:COM', name: 'Wheat Futures', price: 558.00, unit: 'USd/bu', change: -0.50, changePercent: -0.09, volume: '95K', openInterest: '420K', expiry: '2024-03-12' },
      { symbol: 'SI1:COM', name: 'Silver Futures', price: 50.22, unit: 'USD/t oz', change: -0.51, changePercent: -1.01, volume: '75K', openInterest: '280K', expiry: '2024-02-28' }
    ],
    'Currencies': [
      { symbol: '6E1:CMX', name: 'EUR/USD Futures', price: 1.0850, unit: 'USD', change: 0.0025, changePercent: 0.23, volume: '450K', openInterest: '1.2M', expiry: '2024-03-15' },
      { symbol: '6B1:CMX', name: 'GBP/USD Futures', price: 1.2650, unit: 'USD', change: -0.0015, changePercent: -0.12, volume: '280K', openInterest: '850K', expiry: '2024-03-15' },
      { symbol: '6J1:CMX', name: 'JPY/USD Futures', price: 0.0067, unit: 'USD', change: 0.0001, changePercent: 1.52, volume: '320K', openInterest: '980K', expiry: '2024-03-15' },
      { symbol: 'ZWL1:CMX', name: 'ZWL/USD Futures', price: 0.0025, unit: 'USD', change: 0.0001, changePercent: 4.17, volume: '15K', openInterest: '45K', expiry: '2024-03-15' },
      { symbol: 'ZAR1:CMX', name: 'ZAR/USD Futures', price: 0.0542, unit: 'USD', change: -0.0003, changePercent: -0.55, volume: '85K', openInterest: '250K', expiry: '2024-03-15' },
      { symbol: 'NGN1:CMX', name: 'NGN/USD Futures', price: 0.0007, unit: 'USD', change: 0.00001, changePercent: 1.43, volume: '25K', openInterest: '75K', expiry: '2024-03-15' }
    ],
    'Indices': [
      { symbol: 'ES1:IND', name: 'S&P 500 E-mini', price: 6672.41, unit: 'Points', change: -62.15, changePercent: -0.92, volume: '2.5M', openInterest: '8.5M', expiry: '2024-03-15' },
      { symbol: 'NQ1:IND', name: 'Nasdaq E-mini', price: 22708.07, unit: 'Points', change: -192.50, changePercent: -0.84, volume: '1.8M', openInterest: '6.2M', expiry: '2024-03-15' },
      { symbol: 'YM1:IND', name: 'Dow E-mini', price: 46590.24, unit: 'Points', change: -555.80, changePercent: -1.18, volume: '450K', openInterest: '1.8M', expiry: '2024-03-15' },
      { symbol: 'ZSE1:IND', name: 'ZSE All Share Futures', price: 1250.50, unit: 'Points', change: 12.25, changePercent: 0.99, volume: '25K', openInterest: '85K', expiry: '2024-03-15' },
      { symbol: 'JSE1:IND', name: 'JSE All Share Futures', price: 78500.00, unit: 'Points', change: -250.00, changePercent: -0.32, volume: '180K', openInterest: '650K', expiry: '2024-03-15' },
      { symbol: 'NGSE1:IND', name: 'NGSE All Share Futures', price: 98500.00, unit: 'Points', change: 450.00, changePercent: 0.46, volume: '95K', openInterest: '420K', expiry: '2024-03-15' }
    ],
    'Bonds': [
      { symbol: 'ZB1:CMX', name: '30Y Treasury Bond', price: 142.50, unit: 'Points', change: -0.25, changePercent: -0.18, volume: '850K', openInterest: '2.1M', expiry: '2024-03-20' },
      { symbol: 'ZN1:CMX', name: '10Y Treasury Note', price: 108.75, unit: 'Points', change: 0.15, changePercent: 0.14, volume: '1.2M', openInterest: '3.5M', expiry: '2024-03-20' },
      { symbol: 'ZF1:CMX', name: '5Y Treasury Note', price: 105.25, unit: 'Points', change: 0.10, changePercent: 0.10, volume: '650K', openInterest: '1.8M', expiry: '2024-03-20' },
      { symbol: 'ZWL1:CMX', name: 'Zimbabwe 10Y Bond', price: 95.50, unit: 'Points', change: 0.50, changePercent: 0.53, volume: '15K', openInterest: '45K', expiry: '2024-06-15' },
      { symbol: 'ZAR1:CMX', name: 'South Africa 10Y Bond', price: 98.25, unit: 'Points', change: -0.15, changePercent: -0.15, volume: '85K', openInterest: '250K', expiry: '2024-06-15' }
    ]
  };

  useEffect(() => {
    setFuturesData(initialFutures);
    
    // Simulate real-time price updates
    updateIntervalRef.current = setInterval(() => {
      setFuturesData(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(category => {
          updated[category] = updated[category].map(future => {
            const variation = (Math.random() - 0.5) * 0.01; // ±0.5% variation
            const basePrice = future.price;
            const newPrice = Math.max(0.01, basePrice * (1 + variation));
            return {
              ...future,
              price: newPrice,
              change: future.change + (Math.random() - 0.5) * (basePrice * 0.001),
              changePercent: ((newPrice - basePrice) / basePrice) * 100
            };
          });
        });
        return updated;
      });
    }, 12000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  // Load futures news
  useEffect(() => {
    loadFuturesNews();
  }, []);

  const loadFuturesNews = async () => {
    setIsLoadingNews(true);
    try {
      const allNews = await fetchDealsNews();
      
      const futuresArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const keywords = [
          'futures', 'futures contract', 'derivatives', 'options', 'forward contract',
          'commodity futures', 'currency futures', 'index futures', 'bond futures',
          'trading', 'speculation', 'hedging', 'futures market', 'futures exchange'
        ];
        
        return keywords.some(keyword => combined.includes(keyword));
      });

      let finalArticles = futuresArticles;
      
      if (finalArticles.length === 0) {
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('futures') || 
                 combined.includes('derivatives') ||
                 combined.includes('trading') ||
                 combined.includes('commodity') ||
                 combined.includes('currency');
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

  const currentFutures = useMemo(() => {
    return futuresData[selectedCategory] || [];
  }, [selectedCategory, futuresData]);

  const topPerformers = useMemo(() => {
    return currentFutures
      .filter(f => f.changePercent >= 0)
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 5);
  }, [currentFutures]);

  const underPerformers = useMemo(() => {
    return currentFutures
      .filter(f => f.changePercent < 0)
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 5);
  }, [currentFutures]);

  return (
    <MarketPageHeader 
      title="Futures Markets"
      subtitle="Futures contracts and derivatives trading"
      fullWidth={true}
    >
      <div className="w-full min-h-screen bg-gray-50">
        {/* Search Bar */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Futures Markets</h1>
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
            {/* Category Tabs */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex gap-2">
                {['Commodities', 'Currencies', 'Indices', 'Bonds'].map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded text-sm font-medium transition ${
                      selectedCategory === category
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Today in the Markets */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Today in the Markets</h2>
              
              {/* Top/Under Performers */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Top Performers</h3>
                  <div className="space-y-2">
                    {topPerformers.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <div>
                          <span className="text-sm font-medium text-gray-900">{item.name}</span>
                          <div className="text-xs text-gray-500">{item.symbol}</div>
                        </div>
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
                        <div>
                          <span className="text-sm font-medium text-gray-900">{item.name}</span>
                          <div className="text-xs text-gray-500">{item.symbol}</div>
                        </div>
                        <span className="text-sm font-semibold text-red-600">
                          {item.changePercent.toFixed(2)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Futures Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">{selectedCategory} Futures</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Symbol</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Contract</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Price</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Change</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Change %</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Volume</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Open Interest</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Expiry</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentFutures.map((future, idx) => (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 font-mono text-sm text-gray-900">{future.symbol}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{future.name}</td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">
                          {future.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                        </td>
                        <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${
                          future.change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {future.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                          {future.change >= 0 ? '+' : ''}{future.change.toFixed(4)}
                        </td>
                        <td className={`py-3 px-4 text-right font-semibold ${
                          future.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {future.changePercent >= 0 ? '+' : ''}{future.changePercent.toFixed(2)}%
                        </td>
                        <td className="py-3 px-4 text-right text-gray-700">{future.volume}</td>
                        <td className="py-3 px-4 text-right text-gray-700">{future.openInterest}</td>
                        <td className="py-3 px-4 text-right text-gray-700 text-xs">
                          {new Date(future.expiry).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* News Articles */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Futures Market News</h2>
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
                              e.target.src = 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&h=400&fit=crop';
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
                  <div className="text-xs text-gray-500 mb-1">Total Contracts</div>
                  <div className="text-2xl font-bold text-gray-900">{currentFutures.length}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Average Change</div>
                  <div className={`text-2xl font-bold ${
                    currentFutures.reduce((sum, f) => sum + f.changePercent, 0) / currentFutures.length >= 0
                      ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {currentFutures.reduce((sum, f) => sum + f.changePercent, 0) / currentFutures.length >= 0 ? '+' : ''}
                    {(currentFutures.reduce((sum, f) => sum + f.changePercent, 0) / currentFutures.length).toFixed(2)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Total Volume</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {currentFutures.reduce((sum, f) => {
                      const vol = parseFloat(f.volume.replace(/[KM]/g, match => match === 'K' ? '000' : '000000')) || 0;
                      return sum + vol;
                    }, 0).toLocaleString()}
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

export default Futures;

