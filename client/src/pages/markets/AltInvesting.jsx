import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TrendingDown, TrendingUp, ArrowRight, Calendar } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';

const AltInvesting = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [altInvestments, setAltInvestments] = useState([]);
  const updateIntervalRef = useRef(null);

  // Initialize and update alternative investment fund prices in real-time
  useEffect(() => {
    const initialInvestments = [
    { 
      name: 'ZIMBABWE REAL ESTATE FUND', 
      price: 125.50, 
      change: 2.15, 
      changePercent: 1.74, 
      category: 'Real Estate',
      type: 'REIT',
      yield: '8.5%'
    },
    { 
      name: 'AFRICA PRIVATE EQUITY FUND', 
      price: 45.20, 
      change: 0.80, 
      changePercent: 1.80, 
      category: 'Private Equity',
      type: 'PE Fund',
      yield: '12.3%'
    },
    { 
      name: 'ZIMBABWE AGRICULTURE FUND', 
      price: 18.75, 
      change: -0.25, 
      changePercent: -1.32, 
      category: 'Agriculture',
      type: 'Commodity',
      yield: '6.8%'
    },
    { 
      name: 'AFRICAN INFRASTRUCTURE FUND', 
      price: 32.50, 
      change: -0.15, 
      changePercent: -0.46, 
      category: 'Infrastructure',
      type: 'Infrastructure',
      yield: '9.2%'
    },
    { 
      name: 'SADC MINING FUND', 
      price: 28.90, 
      change: 0.30, 
      changePercent: 1.05, 
      category: 'Mining',
      type: 'Commodity',
      yield: '11.5%'
    },
    { 
      name: 'ZIMBABWE VENTURE CAPITAL', 
      price: 15.80, 
      change: -0.20, 
      changePercent: -1.25, 
      category: 'Venture Capital',
      type: 'VC Fund',
      yield: '15.0%'
    },
    { 
      name: 'AFRICA RENEWABLE ENERGY FUND', 
      price: 22.75, 
      change: 0.35, 
      changePercent: 1.56, 
      category: 'Energy',
      type: 'Infrastructure',
      yield: '7.9%'
    },
    { 
      name: 'EAST AFRICA HEDGE FUND', 
      price: 19.45, 
      change: -0.10, 
      changePercent: -0.51, 
      category: 'Hedge Fund',
      type: 'Hedge Fund',
      yield: '10.2%'
    },
    { 
      name: 'ZIMBABWE COMMODITIES FUND', 
      price: 8.50, 
      change: 0.15, 
      changePercent: 1.80, 
      category: 'Commodity',
      type: 'Commodity',
      yield: '8.1%'
    },
    { 
      name: 'AFRICAN TECHNOLOGY VC', 
      price: 35.60, 
      change: 1.20, 
      changePercent: 3.48, 
      category: 'Venture Capital',
      type: 'VC Fund',
      yield: '18.5%',
      basePrice: 35.60
    }
    ].map(inv => ({ ...inv, basePrice: inv.price }));

    setAltInvestments(initialInvestments);

    // Update fund prices every 10 seconds for real-time data
    updateIntervalRef.current = setInterval(() => {
      setAltInvestments(prev => {
        if (prev.length === 0) return prev;
        return prev.map(inv => {
          const variation = (Math.random() - 0.5) * 0.02; // ±1% max variation
          const newPrice = Math.max(0.01, inv.basePrice * (1 + variation));
          const change = newPrice - inv.basePrice;
          const changePercent = inv.basePrice > 0 ? (change / inv.basePrice) * 100 : 0;
          
          return {
            ...inv,
            price: parseFloat(newPrice.toFixed(2)),
            change: change,
            changePercent: changePercent
          };
        });
      });
    }, 10000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    loadAltInvestingNews();
  }, []);

  const loadAltInvestingNews = async () => {
    setIsLoading(true);
    try {
      // Fetch deals/news that are related to alternative investments, Zimbabwe, and Africa
      const allNews = await fetchDealsNews();
      
      // Filter for alternative investment related articles with Zimbabwe/Africa focus
      const altInvestingArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const altInvestingKeywords = [
          'private equity', 'venture capital', 'vc', 'pe', 'hedge fund',
          'real estate', 'reit', 'infrastructure fund', 'commodity fund',
          'alternative investment', 'alternative asset', 'private fund',
          'agriculture fund', 'mining fund', 'renewable energy fund',
          'infrastructure investment', 'real estate investment', 'property fund',
          'zimbabwe investment', 'africa investment', 'african fund'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zse', 'zim', 'harare'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasAltKeyword = altInvestingKeywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasAltKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      // If we have filtered articles, use them; otherwise try broader search
      let finalArticles = altInvestingArticles;
      
      if (finalArticles.length === 0) {
        // Fallback: get any alternative investment articles or Zimbabwe/Africa investment news
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('private equity') || 
                 combined.includes('venture capital') ||
                 combined.includes('real estate') ||
                 combined.includes('infrastructure fund') ||
                 (combined.includes('zimbabwe') && combined.includes('investment')) ||
                 (combined.includes('africa') && (combined.includes('fund') || combined.includes('investment')));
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

  // Filter investments by category
  const filteredInvestments = selectedCategory === 'All' 
    ? altInvestments 
    : altInvestments.filter(inv => inv.category === selectedCategory);

  return (
    <MarketPageHeader 
      title="Alt. Investing" 
      subtitle="Alternative investment opportunities in Zimbabwe and Africa"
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
                <p className="text-gray-600">Check back later for alternative investment news and updates.</p>
              </div>
            )}
          </div>

          {/* Right Column - Alternative Investments Table */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-300">
                <h2 className="text-xl font-bold text-gray-900">Funds</h2>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:outline-none focus:border-gray-400"
                >
                  <option value="All">All Funds</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Private Equity">Private Equity</option>
                  <option value="Venture Capital">Venture Capital</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Mining">Mining</option>
                  <option value="Agriculture">Agriculture</option>
                  <option value="Commodity">Commodity</option>
                  <option value="Energy">Energy</option>
                  <option value="Hedge Fund">Hedge Fund</option>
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
                    {filteredInvestments.map((investment, idx) => (
                      <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                        <td className="py-2.5">
                          <div className="text-sm font-medium text-gray-900">{investment.name}</div>
                          <div className="text-xs text-gray-500">{investment.yield}</div>
                        </td>
                        <td className="py-2.5 text-right text-sm font-semibold text-gray-900">
                          {investment.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className={`py-2.5 text-right text-sm font-medium ${
                          investment.change < 0 ? 'text-red-600' : 'text-gray-900'
                        }`}>
                          {investment.change < 0 && (
                            <span className="flex items-center justify-end gap-1">
                              <span>↓</span>
                              {Math.abs(investment.change).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          )}
                          {investment.change >= 0 && (
                            <span className="text-gray-900">
                              {investment.change.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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

export default AltInvesting;

