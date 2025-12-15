import React, { useState, useEffect, useMemo } from 'react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { Search, Download, Calendar, TrendingUp, TrendingDown, BarChart3, FileText, Database, Activity } from 'lucide-react';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';
import { getZSEStocks } from '../../utils/liveMarketData';

const Data = () => {
  const [selectedCategory, setSelectedCategory] = useState('Market Data');
  const [articles, setArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [stocks, setStocks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Data categories
  const dataCategories = {
    'Market Data': {
      icon: <BarChart3 className="h-5 w-5" />,
      description: 'Real-time and historical market data for stocks, indices, and securities',
      datasets: [
        { name: 'ZSE Stock Prices', records: '250+', lastUpdated: '2 min ago', format: 'CSV, JSON, Excel' },
        { name: 'Market Indices', records: '15+', lastUpdated: '1 min ago', format: 'CSV, JSON' },
        { name: 'Sector Performance', records: '12 sectors', lastUpdated: '5 min ago', format: 'CSV, JSON' },
        { name: 'Top Gainers/Losers', records: 'Daily', lastUpdated: 'Real-time', format: 'CSV, JSON' },
        { name: 'Volume Data', records: '250+ stocks', lastUpdated: 'Real-time', format: 'CSV, JSON' }
      ]
    },
    'Financial Statements': {
      icon: <FileText className="h-5 w-5" />,
      description: 'Company financial statements, balance sheets, income statements, and cash flow',
      datasets: [
        { name: 'Income Statements', records: '150+ companies', lastUpdated: 'Quarterly', format: 'Excel, PDF, JSON' },
        { name: 'Balance Sheets', records: '150+ companies', lastUpdated: 'Quarterly', format: 'Excel, PDF, JSON' },
        { name: 'Cash Flow Statements', records: '150+ companies', lastUpdated: 'Quarterly', format: 'Excel, PDF, JSON' },
        { name: 'Annual Reports', records: '150+ companies', lastUpdated: 'Annually', format: 'PDF' },
        { name: 'Quarterly Reports', records: '150+ companies', lastUpdated: 'Quarterly', format: 'PDF, Excel' }
      ]
    },
    'Economic Data': {
      icon: <Database className="h-5 w-5" />,
      description: 'Economic indicators, GDP, inflation, interest rates, and monetary policy data',
      datasets: [
        { name: 'GDP Data', records: 'Historical', lastUpdated: 'Quarterly', format: 'CSV, JSON' },
        { name: 'Inflation Rates', records: 'Monthly', lastUpdated: 'Monthly', format: 'CSV, JSON' },
        { name: 'Interest Rates', records: 'Daily', lastUpdated: 'Daily', format: 'CSV, JSON' },
        { name: 'Exchange Rates', records: 'Daily', lastUpdated: 'Real-time', format: 'CSV, JSON' },
        { name: 'Trade Data', records: 'Monthly', lastUpdated: 'Monthly', format: 'CSV, JSON' }
      ]
    },
    'Bond Data': {
      icon: <Activity className="h-5 w-5" />,
      description: 'Government and corporate bond yields, prices, and issuance data',
      datasets: [
        { name: 'Government Bonds', records: '50+ bonds', lastUpdated: 'Daily', format: 'CSV, JSON' },
        { name: 'Corporate Bonds', records: '30+ bonds', lastUpdated: 'Daily', format: 'CSV, JSON' },
        { name: 'Bond Yields', records: '80+ bonds', lastUpdated: 'Real-time', format: 'CSV, JSON' },
        { name: 'Yield Curves', records: 'Historical', lastUpdated: 'Daily', format: 'CSV, JSON' },
        { name: 'Bond Issuance', records: 'All issuances', lastUpdated: 'Real-time', format: 'CSV, JSON' }
      ]
    }
  };

  useEffect(() => {
    loadStocks();
    loadDataNews();
  }, []);

  const loadStocks = () => {
    const zseStocks = getZSEStocks();
    setStocks(zseStocks);
  };

  const loadDataNews = async () => {
    setIsLoadingNews(true);
    try {
      const allNews = await fetchDealsNews();
      
      const dataArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const keywords = [
          'data', 'dataset', 'database', 'financial data', 'market data',
          'economic data', 'statistics', 'analytics', 'research', 'report',
          'financial report', 'market report', 'economic report'
        ];
        
        return keywords.some(keyword => combined.includes(keyword));
      });

      let finalArticles = dataArticles;
      
      if (finalArticles.length === 0) {
        finalArticles = allNews.slice(0, 10);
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

  const filteredStocks = useMemo(() => {
    if (!searchQuery) return stocks.slice(0, 20);
    const query = searchQuery.toLowerCase();
    return stocks.filter(stock => 
      stock.ticker?.toLowerCase().includes(query) ||
      stock.name?.toLowerCase().includes(query)
    ).slice(0, 20);
  }, [stocks, searchQuery]);

  const currentCategory = dataCategories[selectedCategory];

  return (
    <MarketPageHeader 
      title="Market Data"
      subtitle="Comprehensive financial and market data downloads"
      fullWidth={true}
    >
      <div className="w-full min-h-screen bg-gray-50">
        {/* Search Bar */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Market Data</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search datasets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Column - Data Categories (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Category Tabs */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex gap-2 flex-wrap">
                {Object.keys(dataCategories).map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded text-sm font-medium transition flex items-center gap-2 ${
                      selectedCategory === category
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {dataCategories[category].icon}
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Category */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                {currentCategory.icon}
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{selectedCategory}</h2>
                  <p className="text-sm text-gray-600">{currentCategory.description}</p>
                </div>
              </div>

              <div className="space-y-3">
                {currentCategory.datasets.map((dataset, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{dataset.name}</h3>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>{dataset.records}</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {dataset.lastUpdated}
                          </span>
                          <span>{dataset.format}</span>
                        </div>
                      </div>
                      <button className="ml-4 px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stock Data Table */}
            {selectedCategory === 'Market Data' && (
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Stock Data</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Ticker</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Company</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Price</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Change</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Change %</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-gray-700 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStocks.map((stock, idx) => (
                        <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 font-mono text-sm font-semibold text-gray-900">{stock.ticker}</td>
                          <td className="py-3 px-4 text-gray-900">{stock.name}</td>
                          <td className="py-3 px-4 text-right font-bold text-gray-900">
                            ${(stock.price || 0).toFixed(2)}
                          </td>
                          <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${
                            (parseFloat(stock.change) || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {(parseFloat(stock.change) || 0) >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                            {(parseFloat(stock.change) || 0) >= 0 ? '+' : ''}{(parseFloat(stock.change) || 0).toFixed(2)}
                          </td>
                          <td className={`py-3 px-4 text-right font-semibold ${
                            (parseFloat(stock.changePercent?.replace('%', '') || '0')) >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {(parseFloat(stock.changePercent?.replace('%', '') || '0')) >= 0 ? '+' : ''}{(parseFloat(stock.changePercent?.replace('%', '') || '0')).toFixed(2)}%
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button className="px-3 py-1 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 transition flex items-center gap-1">
                              <Download className="h-3 w-3" />
                              Export
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* News Articles */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Data & Research News</h2>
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
                              e.target.src = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop';
                            }}
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1 hover:text-blue-600 cursor-pointer">
                            {article.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{article.summary}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{formatDate(article.publishedAt)}</span>
                            <span>{article.source?.source || 'News Source'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Quick Stats (1/3 width) */}
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h2>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Total Datasets</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {Object.values(dataCategories).reduce((sum, cat) => sum + cat.datasets.length, 0)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Data Categories</div>
                  <div className="text-2xl font-bold text-gray-900">{Object.keys(dataCategories).length}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Available Stocks</div>
                  <div className="text-2xl font-bold text-gray-900">{stocks.length}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Last Updated</div>
                  <div className="text-lg font-semibold text-gray-900">Just now</div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Export Formats</h2>
              <div className="space-y-2">
                {['CSV', 'JSON', 'Excel', 'PDF'].map((format) => (
                  <div key={format} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm font-medium text-gray-900">{format}</span>
                    <span className="text-xs text-gray-500">Available</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default Data;

