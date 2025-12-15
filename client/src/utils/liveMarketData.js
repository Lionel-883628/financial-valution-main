// Live Market Data Service - Simulates real-time market updates
// In production, this would connect to a WebSocket or real-time API

/**
 * Generate live market updates
 */
export const generateLiveMarketUpdates = () => {
  const updates = [
    {
      id: `update-${Date.now()}`,
      type: 'market',
      symbol: 'ZSE',
      message: 'ZSE Index reaches new 52-week high at 12,345.67 points',
      change: '+1.23%',
      isPositive: true,
      timestamp: new Date()
    },
    {
      id: `update-${Date.now() + 1}`,
      type: 'stock',
      symbol: 'MSM',
      message: 'Masimba Holdings surges 3.66% on strong earnings report',
      change: '+3.66%',
      isPositive: true,
      timestamp: new Date()
    },
    {
      id: `update-${Date.now() + 2}`,
      type: 'stock',
      symbol: 'DLTA',
      message: 'Delta Corporation announces dividend increase of 15%',
      change: '+2.10%',
      isPositive: true,
      timestamp: new Date()
    },
    {
      id: `update-${Date.now() + 3}`,
      type: 'news',
      symbol: 'BREAKING',
      message: 'CBZ Holdings reports record quarterly profits',
      change: null,
      isPositive: true,
      timestamp: new Date()
    },
    {
      id: `update-${Date.now() + 4}`,
      type: 'stock',
      symbol: 'ECON',
      message: 'Econet Wireless expands 5G coverage to Harare suburbs',
      change: '+2.61%',
      isPositive: true,
      timestamp: new Date()
    },
    {
      id: `update-${Date.now() + 5}`,
      type: 'market',
      symbol: 'ZSE',
      message: 'Zimbabwe construction sector shows 8% year-over-year growth',
      change: '+0.85%',
      isPositive: true,
      timestamp: new Date()
    }
  ];

  return updates;
};

/**
 * Get current market indices
 */
export const getMarketIndices = () => {
  return [
    {
      name: 'ZSE All Share',
      value: '12,345.67',
      change: '+152.34',
      changePercent: '+1.25%',
      isUp: true
    },
    {
      name: 'ZSE Top 10',
      value: '8,234.56',
      change: '+89.12',
      changePercent: '+1.09%',
      isUp: true
    },
    {
      name: 'ZSE Mining',
      value: '3,456.78',
      change: '-12.34',
      changePercent: '-0.36%',
      isUp: false
    },
    {
      name: 'ZSE Industrial',
      value: '9,876.54',
      change: '+234.56',
      changePercent: '+2.43%',
      isUp: true
    }
  ];
};

/**
 * Get top movers (gainers and losers)
 */
export const getTopMovers = () => {
  return {
    gainers: [
      { symbol: 'MSM', name: 'Masimba Holdings', price: '8.50', change: '+0.30', changePercent: '+3.66%' },
      { symbol: 'INN', name: 'Innscor Africa', price: '45.20', change: '+1.80', changePercent: '+4.15%' },
      { symbol: 'ECON', name: 'Econet Wireless', price: '125.50', change: '+3.20', changePercent: '+2.61%' },
      { symbol: 'CBZ', name: 'CBZ Holdings', price: '12.50', change: '+0.25', changePercent: '+2.04%' },
      { symbol: 'SEED', name: 'Seed Co', price: '15.80', change: '+0.30', changePercent: '+1.94%' }
    ],
    losers: [
      { symbol: 'DLTA', name: 'Delta Corp', price: '85.30', change: '-2.10', changePercent: '-2.40%' },
      { symbol: 'SIM', name: 'Simbisa Brands', price: '22.50', change: '-0.50', changePercent: '-2.17%' },
      { symbol: 'BAT', name: 'BAT Zimbabwe', price: '35.50', change: '-0.75', changePercent: '-2.07%' },
      { symbol: 'OKZ', name: 'OK Zimbabwe', price: '8.75', change: '-0.15', changePercent: '-1.69%' }
    ]
  };
};

/**
 * Get market summary
 */
export const getMarketSummary = () => {
  return {
    totalVolume: 'ZWL 2.45B',
    totalValue: 'ZWL 18.67B',
    advancing: 45,
    declining: 23,
    unchanged: 12,
    marketStatus: 'OPEN',
    lastUpdate: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  };
};

/**
 * Simulate real-time price updates
 */
export const simulatePriceUpdate = (currentPrice, volatility = 0.02) => {
  const change = (Math.random() - 0.5) * volatility;
  const newPrice = parseFloat(currentPrice) * (1 + change);
  return newPrice.toFixed(2);
};

/**
 * Update stock price with realistic variation
 */
export const updateStockPrice = (stock, basePrice = null, volatility = 0.015) => {
  // Use base price if provided, otherwise use current price
  const base = basePrice || parseFloat(stock.basePrice || stock.price) || parseFloat(stock.price?.toString().replace(/,/g, '')) || 0;
  if (base === 0) return stock;
  
  // Get current price (may have been updated)
  const currentPrice = parseFloat(stock.price) || parseFloat(stock.price?.toString().replace(/,/g, '')) || base;
  
  // Small random variation (±0.3% to ±1.5%)
  const variation = (Math.random() - 0.5) * volatility * 2;
  const newPrice = Math.max(0.01, currentPrice * (1 + variation));
  
  // Calculate change from base price
  const totalChange = newPrice - base;
  const totalChangePercent = ((totalChange / base) * 100);
  
  // Calculate incremental change
  const priceChange = newPrice - currentPrice;
  
  return {
    ...stock,
    basePrice: base, // Store base price for reference
    price: parseFloat(newPrice.toFixed(2)),
    change: (priceChange >= 0 ? '+' : '') + priceChange.toFixed(2),
    changePercent: totalChangePercent >= 0 ? `+${totalChangePercent.toFixed(2)}%` : `${totalChangePercent.toFixed(2)}%`,
    color: totalChangePercent >= 0 ? 'text-green-600' : 'text-red-600'
  };
};

/**
 * Get all ZSE stocks with base prices
 */
export const getZSEStocks = () => {
  return [
    { ticker: 'MSM', name: 'Masimba Holdings', basePrice: 8.50, price: 8.50, change: '+0.30', changePercent: '+3.66%', color: 'text-green-600' },
    { ticker: 'DLTA', name: 'Delta Corp', basePrice: 85.30, price: 85.30, change: '-2.10', changePercent: '-2.40%', color: 'text-red-600' },
    { ticker: 'INN', name: 'Innscor Africa', basePrice: 45.20, price: 45.20, change: '+1.80', changePercent: '+4.15%', color: 'text-green-600' },
    { ticker: 'CBZ', name: 'CBZ Holdings', basePrice: 12.50, price: 12.50, change: '+0.25', changePercent: '+2.04%', color: 'text-green-600' },
    { ticker: 'OKZ', name: 'OK Zimbabwe', basePrice: 8.75, price: 8.75, change: '-0.15', changePercent: '-1.69%', color: 'text-red-600' },
    { ticker: 'SEED', name: 'Seed Co', basePrice: 15.80, price: 15.80, change: '+0.30', changePercent: '+1.94%', color: 'text-green-600' },
    { ticker: 'SIM', name: 'Simbisa Brands', basePrice: 22.50, price: 22.50, change: '-0.50', changePercent: '-2.17%', color: 'text-red-600' },
    { ticker: 'FCB', name: 'First Capital Bank', basePrice: 6.25, price: 6.25, change: '+0.12', changePercent: '+1.96%', color: 'text-green-600' },
    { ticker: 'OMZ', name: 'Old Mutual Zim', basePrice: 18.75, price: 18.75, change: '+0.35', changePercent: '+1.90%', color: 'text-green-600' },
    { ticker: 'BAT', name: 'BAT Zimbabwe', basePrice: 35.50, price: 35.50, change: '-0.75', changePercent: '-2.07%', color: 'text-red-600' },
    { ticker: 'ECON', name: 'Econet Wireless', basePrice: 125.50, price: 125.50, change: '+3.20', changePercent: '+2.61%', color: 'text-green-600' },
    { ticker: 'NMB', name: 'NMB Bank', basePrice: 4.20, price: 4.20, change: '+0.08', changePercent: '+1.94%', color: 'text-green-600' },
    { ticker: 'AFDIS', name: 'AFDIS', basePrice: 28.90, price: 28.90, change: '-0.40', changePercent: '-1.37%', color: 'text-red-600' },
    { ticker: 'ART', name: 'Art Corporation', basePrice: 3.15, price: 3.15, change: '+0.05', changePercent: '+1.61%', color: 'text-green-600' },
    { ticker: 'BIND', name: 'Bindura Nickel', basePrice: 1.85, price: 1.85, change: '-0.02', changePercent: '-1.07%', color: 'text-red-600' },
  ];
};

/**
 * Update all stocks with real-time price changes
 */
export const updateAllStocks = (stocks) => {
  return stocks.map(stock => {
    const basePrice = stock.basePrice || stock.price;
    return updateStockPrice(stock, basePrice, 0.015); // 1.5% max volatility per update
  });
};

/**
 * Calculate top gainers and losers from stock data
 */
export const calculateTopMovers = (stocks) => {
  const sorted = [...stocks].sort((a, b) => {
    const aChange = parseFloat(a.changePercent?.replace(/[+%]/g, '') || '0');
    const bChange = parseFloat(b.changePercent?.replace(/[+%]/g, '') || '0');
    return bChange - aChange;
  });
  
  return {
    gainers: sorted.filter(s => {
      const change = parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0');
      return change > 0;
    }).slice(0, 5),
    losers: sorted.filter(s => {
      const change = parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0');
      return change < 0;
    }).reverse().slice(0, 5)
  };
};

/**
 * Format time ago
 */
export const getTimeAgo = (timestamp) => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffSeconds = Math.floor((now - time) / 1000);
  
  if (diffSeconds < 10) return 'Just now';
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  return `${Math.floor(diffMinutes / 60)}h ago`;
};

export default {
  generateLiveMarketUpdates,
  getMarketIndices,
  getTopMovers,
  getMarketSummary,
  simulatePriceUpdate,
  getTimeAgo,
  updateStockPrice,
  getZSEStocks,
  updateAllStocks,
  calculateTopMovers
};

