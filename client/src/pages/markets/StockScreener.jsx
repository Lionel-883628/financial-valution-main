import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Filter, TrendingUp, TrendingDown } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { getZSEStocks, updateAllStocks } from '../../utils/liveMarketData';

const StockScreener = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    sector: 'all',
    minPrice: '',
    maxPrice: '',
    minChange: '',
    maxChange: ''
  });
  const [zseStocks, setZseStocks] = useState([]);
  const updateIntervalRef = useRef(null);

  // Load real ZSE stock data
  useEffect(() => {
    // Initialize with real ZSE stocks
    const initialStocks = getZSEStocks();
    setZseStocks(initialStocks);

    // Update stocks every 5 seconds for real-time data
    updateIntervalRef.current = setInterval(() => {
      setZseStocks(prevStocks => {
        if (prevStocks.length === 0) return prevStocks;
        return updateAllStocks(prevStocks);
      });
    }, 5000);

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, []);

  // Map ZSE stocks to screener format with real-time data
  const screenerStocks = useMemo(() => {
    return zseStocks.map(stock => {
      const changePercent = parseFloat(stock.changePercent?.replace(/[+%]/g, '') || '0');
      const price = typeof stock.price === 'number' ? stock.price : parseFloat(stock.price) || 0;
      
      // Calculate market cap (simplified - would use real shares outstanding in production)
      const marketCap = price * 220000000; // Approximate shares
      const marketCapFormatted = marketCap >= 1000000000 
        ? `ZWL ${(marketCap / 1000000000).toFixed(1)}B`
        : `ZWL ${(marketCap / 1000000).toFixed(0)}M`;
      
      // Estimate P/E ratio (simplified)
      const pe = price > 0 ? (price / (price * 0.08)).toFixed(1) : 'N/A';
      
      // Determine sector from company name
      const name = stock.name?.toLowerCase() || '';
      let sector = 'Other';
      if (name.includes('bank') || name.includes('capital')) sector = 'Banking';
      else if (name.includes('construction') || name.includes('masimba')) sector = 'Construction';
      else if (name.includes('beverage') || name.includes('delta')) sector = 'Beverages';
      else if (name.includes('retail') || name.includes('innscor') || name.includes('ok zimbabwe')) sector = 'Retail';
      else if (name.includes('agriculture') || name.includes('seed')) sector = 'Agriculture';
      else if (name.includes('food') || name.includes('simbisa')) sector = 'Food Services';
      else if (name.includes('insurance') || name.includes('mutual')) sector = 'Insurance';
      else if (name.includes('tobacco') || name.includes('bat')) sector = 'Tobacco';
      else if (name.includes('telecom') || name.includes('econet') || name.includes('wireless')) sector = 'Telecommunications';
      
      return {
        ticker: stock.ticker,
        name: stock.name,
        sector: sector,
        price: price,
        change: changePercent,
        volume: '125K', // Would come from real data
        marketCap: marketCapFormatted,
        pe: parseFloat(pe)
      };
    });
  }, [zseStocks]);

  const sectors = ['all', ...new Set(screenerStocks.map(s => s.sector))];

  const filteredStocks = useMemo(() => {
    return screenerStocks.filter(stock => {
      const matchesSearch = stock.ticker.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           stock.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSector = filters.sector === 'all' || stock.sector === filters.sector;
      const matchesMinPrice = !filters.minPrice || stock.price >= parseFloat(filters.minPrice);
      const matchesMaxPrice = !filters.maxPrice || stock.price <= parseFloat(filters.maxPrice);
      const matchesMinChange = !filters.minChange || stock.change >= parseFloat(filters.minChange);
      const matchesMaxChange = !filters.maxChange || stock.change <= parseFloat(filters.maxChange);

      return matchesSearch && matchesSector && matchesMinPrice && matchesMaxPrice && matchesMinChange && matchesMaxChange;
    });
  }, [searchTerm, filters]);

  return (
    <MarketPageHeader 
      title="ZSE Stock Screener"
      subtitle="Screen and filter Zimbabwe Stock Exchange listed companies"
      fullWidth={true}
    >
      <div className="w-full">

      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Search */}
          <div className="lg:col-span-3">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by ticker or company name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Sector Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Sector</label>
            <select
              value={filters.sector}
              onChange={(e) => setFilters({ ...filters, sector: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {sectors.map(sector => (
                <option key={sector} value={sector}>
                  {sector === 'all' ? 'All Sectors' : sector}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Price Range (ZWL)</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Change % Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Change % Range</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min %"
                value={filters.minChange}
                onChange={(e) => setFilters({ ...filters, minChange: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="number"
                placeholder="Max %"
                value={filters.maxChange}
                onChange={(e) => setFilters({ ...filters, maxChange: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
          <Filter className="h-4 w-4" />
          <span>{filteredStocks.length} stocks found</span>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Ticker</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Company Name</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Sector</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Price (ZWL)</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change %</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Volume</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Market Cap</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">P/E</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.map((stock, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-900">{stock.ticker}</td>
                  <td className="py-3 px-4 text-gray-700">{stock.name}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                      {stock.sector}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">{stock.price.toFixed(2)}</td>
                  <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stock.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 text-right text-gray-600">{stock.volume}</td>
                  <td className="py-3 px-4 text-right text-gray-700">{stock.marketCap}</td>
                  <td className="py-3 px-4 text-right text-gray-700">{stock.pe}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </MarketPageHeader>
  );
};

export default StockScreener;

