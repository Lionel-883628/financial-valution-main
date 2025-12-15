import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, ArrowRight, Calendar } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';
import { getBondYields, updateBondYields } from '../../utils/bondData';

const FixedIncome = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBondType, setSelectedBondType] = useState('US');
  const [bondYields, setBondYields] = useState({ US: [], ZWL: [] });
  const updateIntervalRef = useRef(null);

  // Load real bond yields
  useEffect(() => {
    // Initialize bond yields
    setBondYields({
      US: getBondYields('US'),
      ZWL: getBondYields('ZWL')
    });

    // Update yields every 10 seconds for real-time data
    updateIntervalRef.current = setInterval(() => {
      setBondYields(prev => ({
        US: updateBondYields(prev.US || getBondYields('US')),
        ZWL: updateBondYields(prev.ZWL || getBondYields('ZWL'))
      }));
    }, 10000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    loadFixedIncomeNews();
  }, []);

  const loadFixedIncomeNews = async () => {
    setIsLoading(true);
    try {
      // Fetch deals/news that are related to fixed income (bonds, debt, etc.)
      const allNews = await fetchDealsNews();
      
      // Filter for fixed income related articles
      const fixedIncomeArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const fixedIncomeKeywords = [
          'bond', 'bonds', 'treasury', 'fixed income', 'debt', 'yield',
          'government bond', 'corporate bond', 'bond sale', 'bond issuance',
          'treasury bill', 'treasury note', 'municipal bond', 'sovereign bond',
          'interest rate', 'central bank', 'monetary policy', 'debt issuance'
        ];
        
        return fixedIncomeKeywords.some(keyword => combined.includes(keyword));
      });

      // If we have filtered articles, use them; otherwise use all deals
      const finalArticles = fixedIncomeArticles.length > 0 
        ? fixedIncomeArticles 
        : allNews.length > 0 ? allNews.slice(0, 10) : []; // Fallback to general deals
      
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

  const currentBonds = bondYields[selectedBondType] || bondYields.US || [];

  return (
    <MarketPageHeader 
      title="Fixed Income" 
      subtitle="Bond markets, yields, and fixed income news"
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
                <p className="text-gray-600">Check back later for fixed income news and updates.</p>
              </div>
            )}
          </div>

          {/* Right Column - Bonds Table */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-300">
                <h2 className="text-xl font-bold text-gray-900">Bonds</h2>
                <select
                  value={selectedBondType}
                  onChange={(e) => setSelectedBondType(e.target.value)}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:outline-none focus:border-gray-400"
                >
                  <option value="US">US Bonds</option>
                  <option value="ZWL">ZWL Bonds</option>
                </select>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="text-left py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">NAME</th>
                      <th className="text-right py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">YIELD %</th>
                      <th className="text-right py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">CHANGE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentBonds.map((bond, idx) => (
                      <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                        <td className="py-2.5 text-sm font-medium text-gray-900">{bond.name}</td>
                        <td className="py-2.5 text-right text-sm font-semibold text-gray-900">{bond.yield.toFixed(2)}</td>
                        <td className={`py-2.5 text-right text-sm font-medium ${
                          bond.change < 0 ? 'text-red-600' : 'text-gray-900'
                        }`}>
                          {bond.change < 0 && (
                            <span className="flex items-center justify-end gap-1">
                              <span>↓</span>
                              {Math.abs(bond.change).toFixed(2)}
                            </span>
                          )}
                          {bond.change >= 0 && (
                            <span className="text-gray-900">{bond.change.toFixed(2)}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Link
                to="/markets/government-bonds"
                className="block mt-4 text-center text-xs text-gray-600 hover:text-gray-900 font-medium hover:underline"
              >
                More on Rates & Bonds
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default FixedIncome;

