import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, TrendingUp, TrendingDown, ArrowRight, MapPin } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';

const EconomicCalendar = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCountry, setSelectedCountry] = useState('All');

  // Economic events - Zimbabwe and Africa focus
  const economicEvents = [
    {
      id: 1,
      date: new Date().toISOString().split('T')[0],
      time: '08:00',
      country: 'Zimbabwe',
      event: 'Reserve Bank of Zimbabwe Interest Rate Decision',
      impact: 'High',
      previous: '18.00%',
      forecast: '18.25%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 2,
      date: new Date().toISOString().split('T')[0],
      time: '10:30',
      country: 'South Africa',
      event: 'CPI (Consumer Price Index) YoY',
      impact: 'High',
      previous: '5.2%',
      forecast: '5.4%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 3,
      date: new Date().toISOString().split('T')[0],
      time: '12:00',
      country: 'Zimbabwe',
      event: 'ZSE All Share Index Performance',
      impact: 'Medium',
      previous: '125.50',
      forecast: '126.20',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 4,
      date: new Date().toISOString().split('T')[0],
      time: '14:00',
      country: 'Kenya',
      event: 'Central Bank of Kenya Policy Rate',
      impact: 'High',
      previous: '13.00%',
      forecast: '13.25%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 5,
      date: new Date().toISOString().split('T')[0],
      time: '15:30',
      country: 'Nigeria',
      event: 'GDP Growth Rate QoQ',
      impact: 'High',
      previous: '2.5%',
      forecast: '2.8%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 6,
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
      time: '09:00',
      country: 'Zimbabwe',
      event: 'Inflation Rate MoM',
      impact: 'High',
      previous: '3.2%',
      forecast: '3.5%',
      actual: '3.4%',
      status: 'completed',
      change: 0.2
    },
    {
      id: 7,
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      time: '11:00',
      country: 'Botswana',
      event: 'Unemployment Rate',
      impact: 'Medium',
      previous: '20.5%',
      forecast: '20.3%',
      actual: '20.2%',
      status: 'completed',
      change: -0.3
    },
    {
      id: 8,
      date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0], // 2 days ago
      time: '10:00',
      country: 'Zambia',
      event: 'Trade Balance',
      impact: 'Medium',
      previous: '-$150M',
      forecast: '-$120M',
      actual: '-$135M',
      status: 'completed',
      change: 15
    },
    {
      id: 9,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      time: '08:30',
      country: 'Zimbabwe',
      event: 'Manufacturing PMI',
      impact: 'Medium',
      previous: '52.3',
      forecast: '52.8',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 10,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '13:00',
      country: 'Ghana',
      event: 'Central Bank Policy Rate',
      impact: 'High',
      previous: '29.00%',
      forecast: '29.50%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 11,
      date: new Date().toISOString().split('T')[0],
      time: '16:00',
      country: 'Tanzania',
      event: 'Bank of Tanzania Interest Rate',
      impact: 'High',
      previous: '6.00%',
      forecast: '6.25%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 12,
      date: new Date().toISOString().split('T')[0],
      time: '17:00',
      country: 'Uganda',
      event: 'Bank of Uganda Policy Rate',
      impact: 'High',
      previous: '10.00%',
      forecast: '10.25%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 13,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '09:00',
      country: 'Egypt',
      event: 'Central Bank of Egypt Interest Rate',
      impact: 'High',
      previous: '19.25%',
      forecast: '19.50%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 14,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '10:00',
      country: 'Morocco',
      event: 'Bank Al-Maghrib Policy Rate',
      impact: 'High',
      previous: '3.00%',
      forecast: '3.25%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 15,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '11:00',
      country: 'Angola',
      event: 'National Bank of Angola Interest Rate',
      impact: 'High',
      previous: '19.50%',
      forecast: '19.75%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 16,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '12:00',
      country: 'Mozambique',
      event: 'Bank of Mozambique Policy Rate',
      impact: 'Medium',
      previous: '17.25%',
      forecast: '17.50%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 17,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '14:00',
      country: 'Ethiopia',
      event: 'National Bank of Ethiopia Interest Rate',
      impact: 'High',
      previous: '7.00%',
      forecast: '7.25%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 18,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '15:00',
      country: 'Rwanda',
      event: 'National Bank of Rwanda Policy Rate',
      impact: 'Medium',
      previous: '7.50%',
      forecast: '7.75%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 19,
      date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      time: '08:00',
      country: 'Tunisia',
      event: 'Central Bank of Tunisia Interest Rate',
      impact: 'High',
      previous: '8.00%',
      forecast: '8.25%',
      actual: null,
      status: 'upcoming'
    },
    {
      id: 20,
      date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      time: '09:00',
      country: 'Algeria',
      event: 'Bank of Algeria Policy Rate',
      impact: 'Medium',
      previous: '3.00%',
      forecast: '3.25%',
      actual: null,
      status: 'upcoming'
    }
  ];

  useEffect(() => {
    loadEconomicNews();
  }, []);

  const loadEconomicNews = async () => {
    setIsLoading(true);
    try {
      // Fetch deals/news that are related to economic indicators, Zimbabwe, and Africa
      const allNews = await fetchDealsNews();
      
      // Filter for economic calendar related articles
      const economicArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const economicKeywords = [
          'interest rate', 'inflation', 'gdp', 'unemployment', 'cpi',
          'central bank', 'monetary policy', 'economic indicator',
          'trade balance', 'pmi', 'manufacturing', 'retail sales',
          'economic data', 'economic release', 'economic calendar',
          'reserve bank', 'policy rate', 'inflation rate'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zse', 'zim', 'harare', 'reserve bank of zimbabwe'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasEconomicKeyword = economicKeywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasEconomicKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      // If we have filtered articles, use them; otherwise try broader search
      let finalArticles = economicArticles;
      
      if (finalArticles.length === 0) {
        // Fallback: get any economic indicator articles
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('interest rate') || 
                 combined.includes('inflation') ||
                 combined.includes('gdp') ||
                 combined.includes('central bank') ||
                 combined.includes('economic');
        });
        finalArticles = fallbackArticles.length > 0 ? fallbackArticles : allNews.slice(0, 10);
      }
      
      setArticles(finalArticles);
    } catch (error) {
      console.error('Error loading economic news:', error);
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

  // Filter events by date and country
  const filteredEvents = economicEvents.filter(event => {
    const matchesDate = event.date === selectedDate;
    const matchesCountry = selectedCountry === 'All' || event.country === selectedCountry;
    return matchesDate && matchesCountry;
  }).sort((a, b) => {
    // Sort by time
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.time.localeCompare(b.time);
  });

  const getImpactColor = (impact) => {
    switch(impact) {
      case 'High': return 'bg-red-100 text-red-800 border-red-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const countries = ['All', ...new Set(economicEvents.map(e => e.country))];

  return (
    <MarketPageHeader 
      title="Economic Calendar" 
      subtitle="Key economic events and indicators for Zimbabwe and Africa"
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
                <p className="text-gray-600">Check back later for economic calendar news and updates.</p>
              </div>
            )}
          </div>

          {/* Right Column - Economic Calendar */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <div className="mb-4 pb-3 border-b border-gray-300">
                <h2 className="text-xl font-bold text-gray-900 mb-3">Calendar</h2>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-gray-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Country</label>
                    <select
                      value={selectedCountry}
                      onChange={(e) => setSelectedCountry(e.target.value)}
                      className="w-full text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:outline-none focus:border-gray-400"
                    >
                      {countries.map(country => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {filteredEvents.length > 0 ? (
                  filteredEvents.map((event) => (
                    <div key={event.id} className="border border-gray-200 rounded p-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3 text-gray-500" />
                          <span className="text-xs font-semibold text-gray-700">{event.time}</span>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded border ${getImpactColor(event.impact)}`}>
                          {event.impact}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mb-1">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-600">{event.country}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">{event.event}</h4>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">Previous:</span>
                          <span className="ml-1 font-medium text-gray-700">{event.previous}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Forecast:</span>
                          <span className="ml-1 font-medium text-gray-700">{event.forecast}</span>
                        </div>
                      </div>
                      {event.actual && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Actual:</span>
                            <span className={`text-xs font-semibold flex items-center gap-1 ${
                              event.change && event.change > 0 ? 'text-red-600' : 
                              event.change && event.change < 0 ? 'text-green-600' : 'text-gray-900'
                            }`}>
                              {event.actual}
                              {event.change && event.change > 0 && <TrendingUp className="h-3 w-3" />}
                              {event.change && event.change < 0 && <TrendingDown className="h-3 w-3" />}
                            </span>
                          </div>
                        </div>
                      )}
                      {event.status === 'upcoming' && (
                        <div className="mt-2 pt-2 border-t border-gray-200">
                          <span className="text-xs text-blue-600 font-medium">Upcoming</span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-sm text-gray-500">
                    No events scheduled for this date
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default EconomicCalendar;

