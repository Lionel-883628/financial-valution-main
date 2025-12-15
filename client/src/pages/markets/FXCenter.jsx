import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TrendingDown, TrendingUp, ArrowRight, Calendar } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';
import { fetchRealExchangeRates, getCurrencyPairs, updateRatesWithVariation } from '../../utils/exchangeRates';

const FXCenter = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBaseCurrency, setSelectedBaseCurrency] = useState('ZWL');
  const [currencyPairs, setCurrencyPairs] = useState([]);
  const [rates, setRates] = useState(null);
  const [previousRates, setPreviousRates] = useState(null);
  const [usdRates, setUsdRates] = useState(null);
  const updateIntervalRef = useRef(null);

  useEffect(() => {
    loadFXNews();
  }, []);

  useEffect(() => {
    loadExchangeRates();
    
    // Update rates every 30 seconds to simulate real-time
    updateIntervalRef.current = setInterval(() => {
      updateRates();
    }, 30000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, [selectedBaseCurrency]);

  const loadExchangeRates = async () => {
    try {
      // Fetch real exchange rates (always fetch in USD first)
      const fetchedRates = await fetchRealExchangeRates('USD');
      setUsdRates(fetchedRates);
      
      // Convert to selected base currency
      const baseRates = convertToBaseCurrency(fetchedRates, selectedBaseCurrency);
      setRates(baseRates);
      setPreviousRates(baseRates);
      
      // Generate currency pairs
      const pairs = getCurrencyPairs(selectedBaseCurrency, baseRates);
      setCurrencyPairs(pairs);
    } catch (error) {
      console.error('Error loading exchange rates:', error);
      // Use fallback rates
      const { getFallbackRates } = await import('../../utils/exchangeRates');
      const fallbackUsdRates = getFallbackRates('USD');
      setUsdRates(fallbackUsdRates);
      const fallbackRates = convertToBaseCurrency(fallbackUsdRates, selectedBaseCurrency);
      setRates(fallbackRates);
      setPreviousRates(fallbackRates);
      const pairs = getCurrencyPairs(selectedBaseCurrency, fallbackRates);
      setCurrencyPairs(pairs);
    }
  };

  const convertToBaseCurrency = (usdRates, baseCurrency) => {
    if (baseCurrency === 'USD') return usdRates;
    
    const baseRate = usdRates[baseCurrency] || 1;
    const converted = {};
    
    Object.keys(usdRates).forEach(currency => {
      if (currency === baseCurrency) {
        converted[currency] = 1.0;
      } else {
        converted[currency] = usdRates[currency] / baseRate;
      }
    });
    
    return converted;
  };

  const updateRates = async () => {
    if (!usdRates) return;
    
    // Update USD rates with small variations
    const updatedUsdRates = updateRatesWithVariation(usdRates, 0.003); // 0.3% max variation
    setUsdRates(updatedUsdRates);
    
    // Convert to current base currency
    const baseRates = convertToBaseCurrency(updatedUsdRates, selectedBaseCurrency);
    setPreviousRates(rates);
    setRates(baseRates);
    
    // Regenerate pairs with changes
    const pairs = getCurrencyPairs(selectedBaseCurrency, baseRates, rates);
    setCurrencyPairs(pairs);
  };

  useEffect(() => {
    // When base currency changes, convert from stored USD rates
    if (usdRates) {
      const baseRates = convertToBaseCurrency(usdRates, selectedBaseCurrency);
      setRates(baseRates);
      const pairs = getCurrencyPairs(selectedBaseCurrency, baseRates, previousRates);
      setCurrencyPairs(pairs);
    }
  }, [selectedBaseCurrency, usdRates]);

  const loadFXNews = async () => {
    setIsLoading(true);
    try {
      // Fetch deals/news that are related to FX, currencies, Zimbabwe, and Africa
      const allNews = await fetchDealsNews();
      
      // Filter for FX/currency related articles with Zimbabwe/Africa focus
      const fxArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const fxKeywords = [
          'currency', 'currencies', 'forex', 'fx', 'foreign exchange',
          'exchange rate', 'dollar', 'euro', 'pound', 'yuan', 'rand',
          'zimbabwe dollar', 'zwl', 'usd', 'eur', 'gbp', 'cny', 'zar',
          'central bank', 'monetary policy', 'interest rate', 'inflation',
          'currency devaluation', 'currency appreciation', 'currency market'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zse', 'zim', 'harare', 'reserve bank of zimbabwe'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasFXKeyword = fxKeywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasFXKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      // If we have filtered articles, use them; otherwise try broader search
      let finalArticles = fxArticles;
      
      if (finalArticles.length === 0) {
        // Fallback: get any FX/currency articles or Zimbabwe/Africa currency news
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('currency') || 
                 combined.includes('forex') ||
                 combined.includes('fx') ||
                 (combined.includes('zimbabwe') && (combined.includes('dollar') || combined.includes('currency'))) ||
                 (combined.includes('africa') && combined.includes('currency'));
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

  const currentPairs = currencyPairs.length > 0 ? currencyPairs : [];

  return (
    <MarketPageHeader 
      title="FX Center" 
      subtitle="Tracking the ups and downs of currency markets"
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
                <p className="text-gray-600">Check back later for FX and currency news and updates.</p>
              </div>
            )}
          </div>

          {/* Right Column - Currency Pairs Table */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-300">
                <h2 className="text-xl font-bold text-gray-900">Rates</h2>
                <select
                  value={selectedBaseCurrency}
                  onChange={(e) => setSelectedBaseCurrency(e.target.value)}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:outline-none focus:border-gray-400"
                >
                  <option value="ZWL">ZWL</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="text-left py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">PAIR</th>
                      <th className="text-right py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">RATE</th>
                      <th className="text-right py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide">CHANGE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentPairs.map((pair, idx) => (
                      <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                        <td className="py-2.5 text-sm font-medium text-gray-900">{pair.pair}</td>
                        <td className="py-2.5 text-right text-sm font-semibold text-gray-900">
                          {pair.rate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                        </td>
                        <td className={`py-2.5 text-right text-sm font-medium ${
                          pair.change < 0 ? 'text-red-600' : pair.change > 0 ? 'text-green-600' : 'text-gray-900'
                        }`}>
                          {pair.change < 0 && (
                            <span className="flex items-center justify-end gap-1">
                              <span>↓</span>
                              {Math.abs(pair.change).toLocaleString('en-US', { 
                                minimumFractionDigits: pair.rate > 1 ? 2 : 4, 
                                maximumFractionDigits: pair.rate > 1 ? 2 : 4 
                              })}
                            </span>
                          )}
                          {pair.change > 0 && (
                            <span className="flex items-center justify-end gap-1 text-green-600">
                              <span>↑</span>
                              {pair.change.toLocaleString('en-US', { 
                                minimumFractionDigits: pair.rate > 1 ? 2 : 4, 
                                maximumFractionDigits: pair.rate > 1 ? 2 : 4 
                              })}
                            </span>
                          )}
                          {pair.change === 0 && (
                            <span className="text-gray-900">0.00</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Link
                to="/markets/currency-rates"
                className="block mt-4 text-center text-xs text-gray-600 hover:text-gray-900 font-medium hover:underline"
              >
                More on Currency Rates
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default FXCenter;

