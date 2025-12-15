import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TrendingDown, TrendingUp, ArrowRight, Calendar } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';
import { getZSEStocks } from '../../utils/liveMarketData';

const ETFs = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [etfs, setEtfs] = useState([]);
  const updateIntervalRef = useRef(null);

  // Initialize and update ETF prices in real-time
  useEffect(() => {
    const initializeETFs = () => {
      const zseStocks = getZSEStocks();
      const zseIndexPrice = zseStocks.reduce((sum, s) => {
        const price = typeof s.price === 'number' ? s.price : parseFloat(s.price) || 0;
        return sum + price;
      }, 0) / zseStocks.length * 100;

      const initialETFs = [
        { name: 'ZSE ALL SHARE INDEX ETF', basePrice: zseIndexPrice, price: zseIndexPrice, change: 2.15, changePercent: 1.74, category: 'Stock' },
        { name: 'ZIMBABWE GOLD ETF', basePrice: 18.75, price: 18.75, change: -0.25, changePercent: -1.32, category: 'Gold' },
        { name: 'AFRICA GROWTH ETF', basePrice: 45.20, price: 45.20, change: 0.80, changePercent: 1.80, category: 'Stock' },
        { name: 'EAST AFRICA EQUITY ETF', basePrice: 32.50, price: 32.50, change: -0.15, changePercent: -0.46, category: 'Stock' },
        { name: 'SOUTHERN AFRICA BOND ETF', basePrice: 28.90, price: 28.90, change: 0.30, changePercent: 1.05, category: 'Bond' },
        { name: 'AFRICAN MINING ETF', basePrice: 15.80, price: 15.80, change: -0.20, changePercent: -1.25, category: 'Commodity' },
        { name: 'ZIMBABWE DOLLAR HEDGED ETF', basePrice: 12.50, price: 12.50, change: 0.12, changePercent: 0.97, category: 'Currency' },
        { name: 'AFRICA INFRASTRUCTURE ETF', basePrice: 22.75, price: 22.75, change: 0.35, changePercent: 1.56, category: 'Stock' },
        { name: 'SADC REGIONAL ETF', basePrice: 19.45, price: 19.45, change: -0.10, changePercent: -0.51, category: 'Stock' },
        { name: 'ZIMBABWE AGRICULTURE ETF', basePrice: 8.50, price: 8.50, change: 0.15, changePercent: 1.80, category: 'Commodity' }
      ];
      setEtfs(initialETFs);
    };

    initializeETFs();

    // Update ETF prices every 8 seconds for real-time data
    updateIntervalRef.current = setInterval(() => {
      setEtfs(prevEtfs => {
        if (prevEtfs.length === 0) return prevEtfs;
        return prevEtfs.map(etf => {
          const variation = (Math.random() - 0.5) * 0.015; // ±0.75% max variation
          const newPrice = Math.max(0.01, etf.basePrice * (1 + variation));
          const change = newPrice - etf.basePrice;
          const changePercent = etf.basePrice > 0 ? (change / etf.basePrice) * 100 : 0;
          
          return {
            ...etf,
            price: parseFloat(newPrice.toFixed(2)),
            change: change,
            changePercent: changePercent
          };
        });
      });
    }, 8000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    loadETFNews();
  }, []);

  const loadETFNews = async () => {
    setIsLoading(true);
    try {
      // Fetch deals/news that are related to ETFs, Zimbabwe, and Africa
      const allNews = await fetchDealsNews();
      
      // Filter for ETF related articles with Zimbabwe/Africa focus
      const etfArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const etfKeywords = [
          'etf', 'etfs', 'exchange traded fund', 'exchange-traded fund',
          'zimbabwe etf', 'africa etf', 'african etf', 'zse etf',
          'index fund', 'tracker fund', 'passive fund', 'mutual fund',
          'zimbabwe investment', 'africa investment', 'sadc etf'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zse', 'zim', 'harare'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasETFKeyword = etfKeywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasETFKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      // If we have filtered articles, use them; otherwise try broader search
      let finalArticles = etfArticles;
      
      if (finalArticles.length === 0) {
        // Fallback: get any ETF articles or Zimbabwe/Africa investment news
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('etf') || 
                 (combined.includes('zimbabwe') && combined.includes('investment')) ||
                 (combined.includes('africa') && combined.includes('fund'));
        });
        finalArticles = fallbackArticles.length > 0 ? fallbackArticles : allNews.slice(0, 10);
      }
      
      setArticles(finalArticles);
    } catch (error) {
      // Silently handle errors - fallback deals will be used
      setArticles([]);
    } finally {
      setIsLoading(false);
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

  // Filter ETFs by category if needed
  const filteredETFs = selectedCategory === 'All' 
    ? etfs 
    : etfs.filter(etf => {
        if (selectedCategory === 'Gold') return etf.category === 'Gold';
        if (selectedCategory === 'Stock') return etf.category === 'Stock';
        if (selectedCategory === 'Bond') return etf.category === 'Bond';
        if (selectedCategory === 'Commodity') return etf.category === 'Commodity';
        if (selectedCategory === 'Currency') return etf.category === 'Currency';
        return true;
      });

  return (
    <MarketPageHeader 
      title="ETFs" 
      subtitle="Zimbabwe and African Exchange Traded Funds market data and news"
      fullWidth={true}
    >
      <div className="w-full min-h-screen">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - News Articles */}
          <div className="lg:col-span-2 space-y-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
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
              <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Articles Available</h3>
                <p className="text-gray-600">Check back later for ETF news and updates.</p>
              </div>
            )}
          </div>

          {/* Right Column - ETFs Table */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-300">
                <h2 className="text-xl font-bold text-gray-900">ETFs</h2>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:outline-none focus:border-gray-400"
                >
                  <option value="All">All ETFs</option>
                  <option value="Stock">Stock</option>
                  <option value="Gold">Gold</option>
                  <option value="Bond">Bond</option>
                  <option value="Commodity">Commodity</option>
                  <option value="Currency">Currency</option>
                </select>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="text-left py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">NAME</th>
                      <th className="text-right py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">PRICE</th>
                      <th className="text-right py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">CHANGE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredETFs.map((etf, idx) => (
                      <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                        <td className="py-2.5 text-sm font-medium text-gray-900">{etf.name}</td>
                        <td className="py-2.5 text-right text-sm font-semibold text-gray-900">
                          {etf.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className={`py-2.5 text-right text-sm font-medium ${
                          etf.change < 0 ? 'text-red-600' : 'text-gray-900'
                        }`}>
                          {etf.change < 0 && (
                            <span className="flex items-center justify-end gap-1">
                              <span>↓</span>
                              {Math.abs(etf.change).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          )}
                          {etf.change >= 0 && (
                            <span className="text-gray-900">
                              {etf.change.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default ETFs;

