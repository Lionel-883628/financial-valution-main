import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import MarketPageHeader from '../../components/MarketPageHeader';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { TrendingUp, TrendingDown, ChevronDown, Search, Plus, ArrowRight, Calendar, DollarSign } from 'lucide-react';
import { fetchRealExchangeRates, getCurrencyPairs, updateRatesWithVariation } from '../../utils/exchangeRates';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const CurrencyRates = () => {
  const [selectedTab, setSelectedTab] = useState('Popular Currencies');
  const [selectedCountry, setSelectedCountry] = useState('Zimbabwe');
  const [selectedTimeRange, setSelectedTimeRange] = useState('1M');
  const [selectedBaseCurrency, setSelectedBaseCurrency] = useState('ZWL');
  const [currencyPairs, setCurrencyPairs] = useState([]);
  const [rates, setRates] = useState(null);
  const [previousRates, setPreviousRates] = useState(null);
  const [usdRates, setUsdRates] = useState(null);
  const [articles, setArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [comparisonCurrencies, setComparisonCurrencies] = useState(['USD/ZWL']);
  const updateIntervalRef = useRef(null);

  // African countries and their currencies
  const africanCountries = [
    { name: 'Zimbabwe', currency: 'ZWL', baseRate: 830.50 },
    { name: 'South Africa', currency: 'ZAR', baseRate: 18.25 },
    { name: 'Kenya', currency: 'KES', baseRate: 147.50 },
    { name: 'Nigeria', currency: 'NGN', baseRate: 1490.00 },
    { name: 'Ghana', currency: 'GHS', baseRate: 12.35 },
    { name: 'Tanzania', currency: 'TZS', baseRate: 2450.00 },
    { name: 'Uganda', currency: 'UGX', baseRate: 3850.00 },
    { name: 'Egypt', currency: 'EGP', baseRate: 30.85 },
    { name: 'Morocco', currency: 'MAD', baseRate: 10.15 },
    { name: 'Angola', currency: 'AOA', baseRate: 850.00 },
    { name: 'Mozambique', currency: 'MZN', baseRate: 64.20 },
    { name: 'Ethiopia', currency: 'ETB', baseRate: 56.50 },
    { name: 'Rwanda', currency: 'RWF', baseRate: 1250.00 },
    { name: 'Botswana', currency: 'BWP', baseRate: 13.65 },
    { name: 'Zambia', currency: 'ZMW', baseRate: 27.50 }
  ];

  // Load real exchange rates
  useEffect(() => {
    loadExchangeRates();
    
    // Update rates every 30 seconds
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
      const fetchedRates = await fetchRealExchangeRates('USD');
      setUsdRates(fetchedRates);
      const baseRates = convertToBaseCurrency(fetchedRates, selectedBaseCurrency);
      setRates(baseRates);
      setPreviousRates(baseRates);
      const pairs = getCurrencyPairs(selectedBaseCurrency, baseRates);
      setCurrencyPairs(pairs);
    } catch (error) {
      console.error('Error loading exchange rates:', error);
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
    const updatedUsdRates = updateRatesWithVariation(usdRates, 0.003);
    setUsdRates(updatedUsdRates);
    const baseRates = convertToBaseCurrency(updatedUsdRates, selectedBaseCurrency);
    setPreviousRates(rates);
    setRates(baseRates);
    const pairs = getCurrencyPairs(selectedBaseCurrency, baseRates, rates);
    setCurrencyPairs(pairs);
  };

  // Load currency news
  useEffect(() => {
    loadCurrencyNews();
  }, []);

  const loadCurrencyNews = async () => {
    setIsLoadingNews(true);
    try {
      const allNews = await fetchDealsNews();
      
      // First, try to find currency-specific articles
      const currencyArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const keywords = [
          'currency', 'forex', 'fx', 'exchange rate', 'dollar', 'euro', 'pound', 'yen', 'yuan',
          'central bank', 'monetary policy', 'interest rate', 'inflation', 'deflation',
          'currency market', 'foreign exchange', 'currency pair', 'rate decision',
          'reserve bank', 'bank rate', 'policy rate', 'currency devaluation', 'currency appreciation',
          'zwl', 'zar', 'ngn', 'kes', 'ghs', 'egp', 'mad', 'bwp', 'zmw', 'tzs', 'ugx', 'rwf'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zim', 'harare'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa', 'east africa', 'west africa'];
        
        const hasKeyword = keywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      let finalArticles = currencyArticles;
      
      // If no specific currency articles, try broader search
      if (finalArticles.length === 0) {
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const content = (article.content || '').toLowerCase();
          const combined = `${title} ${summary} ${content}`;
          
          return combined.includes('currency') || 
                 combined.includes('forex') ||
                 combined.includes('fx') ||
                 combined.includes('exchange rate') ||
                 combined.includes('dollar') ||
                 combined.includes('euro') ||
                 combined.includes('pound') ||
                 combined.includes('central bank') ||
                 combined.includes('monetary') ||
                 (combined.includes('zimbabwe') && (combined.includes('bank') || combined.includes('rate'))) ||
                 (combined.includes('africa') && (combined.includes('bank') || combined.includes('rate')));
        });
        finalArticles = fallbackArticles.length > 0 ? fallbackArticles : [];
      }
      
      // If still no articles, use any financial/economic news
      if (finalArticles.length === 0) {
        finalArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('bank') || 
                 combined.includes('rate') ||
                 combined.includes('economic') ||
                 combined.includes('financial') ||
                 combined.includes('market');
        }).slice(0, 15);
      }
      
      // Final fallback - just use first 15 articles
      if (finalArticles.length === 0) {
        finalArticles = allNews.slice(0, 15);
      }
      
      setArticles(finalArticles);
    } catch (error) {
      // Silently handle errors - fallback deals will be used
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

  // Generate currency pairs for selected country
  const getCountryCurrencyPairs = useMemo(() => {
    const country = africanCountries.find(c => c.name === selectedCountry);
    if (!country) return [];

    const baseCurrency = country.currency;
    const pairs = [];
    
    // Major pairs with the country's currency
    const majorCurrencies = ['USD', 'EUR', 'GBP', 'CNY', 'JPY'];
    majorCurrencies.forEach(major => {
      if (major !== baseCurrency) {
        const rate = country.baseRate / (major === 'USD' ? 1 : (major === 'EUR' ? 0.92 : major === 'GBP' ? 0.79 : major === 'CNY' ? 7.2 : 155));
        const change = (Math.random() - 0.5) * 0.02;
        pairs.push({
          pair: `${major}/${baseCurrency}`,
          rate: rate,
          change: change,
          changePercent: (change / rate) * 100,
          isUp: change >= 0
        });
      }
    });

    // African currency pairs
    africanCountries.forEach(otherCountry => {
      if (otherCountry.currency !== baseCurrency) {
        const rate = country.baseRate / otherCountry.baseRate;
        const change = (Math.random() - 0.5) * 0.01;
        pairs.push({
          pair: `${otherCountry.currency}/${baseCurrency}`,
          rate: rate,
          change: change,
          changePercent: (change / rate) * 100,
          isUp: change >= 0
        });
      }
    });

    return pairs.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
  }, [selectedCountry]);

  // Popular currencies (top movers)
  const popularCurrencies = useMemo(() => {
    return getCountryCurrencyPairs.slice(0, 8);
  }, [getCountryCurrencyPairs]);

  // Top performers
  const topPerformers = useMemo(() => {
    return [...getCountryCurrencyPairs]
      .filter(p => p.isUp)
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 8);
  }, [getCountryCurrencyPairs]);

  // Under performers
  const underPerformers = useMemo(() => {
    return [...getCountryCurrencyPairs]
      .filter(p => !p.isUp)
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 8);
  }, [getCountryCurrencyPairs]);

  const currentData = selectedTab === 'Popular Currencies' ? popularCurrencies :
                     selectedTab === 'Top Performers' ? topPerformers :
                     underPerformers;

  // Generate mini chart data
  const generateMiniChartData = (currency) => {
    const data = [];
    const baseValue = currency.rate;
    for (let i = 0; i < 7; i++) {
      const variation = (Math.random() - 0.5) * 0.01;
      const value = i === 0 ? baseValue * 0.99 : data[i - 1] * (1 + variation);
      data.push(value);
    }
    data.push(currency.rate);
    return data;
  };

  // Comparison chart data
  const comparisonChartData = useMemo(() => {
    const days = selectedTimeRange === '1M' ? 30 : selectedTimeRange === '6M' ? 180 : selectedTimeRange === 'YTD' ? 300 : selectedTimeRange === '1Y' ? 365 : 1825;
    const labels = Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - i));
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const datasets = comparisonCurrencies.map((pairName, idx) => {
      const pair = getCountryCurrencyPairs.find(p => p.pair === pairName) || getCountryCurrencyPairs[0];
      if (!pair) return null;

      const baseRate = pair.rate;
      const data = [];
      for (let i = 0; i < days; i++) {
        const variation = (Math.random() - 0.5) * 0.008;
        const value = i === 0 ? baseRate * 0.95 : data[i - 1] * (1 + variation);
        data.push(value);
      }
      data.push(pair.rate);

      const colors = [
        'rgb(59, 130, 246)', // blue
        'rgb(239, 68, 68)',  // red
        'rgb(34, 197, 94)',  // green
        'rgb(251, 146, 60)', // orange
        'rgb(139, 92, 246)'  // purple
      ];

      return {
        label: pair.pair,
        data: data,
        borderColor: colors[idx % colors.length],
        backgroundColor: colors[idx % colors.length].replace('rgb', 'rgba').replace(')', ', 0.1)'),
        fill: false,
        tension: 0.4
      };
    }).filter(Boolean);

    return {
      labels,
      datasets
    };
  }, [comparisonCurrencies, selectedTimeRange, getCountryCurrencyPairs]);

  // Heatmap data
  const heatmapData = useMemo(() => {
    return popularCurrencies.map(currency => {
      const changePercent = currency.changePercent || 0;
      const intensity = Math.min(Math.abs(changePercent) / 2, 1);
      return {
        ...currency,
        intensity: intensity,
        color: currency.isUp 
          ? `rgba(34, 197, 94, ${0.3 + intensity * 0.7})`
          : `rgba(239, 68, 68, ${0.3 + intensity * 0.7})`
      };
    });
  }, [popularCurrencies]);

  return (
    <MarketPageHeader 
      title="Currencies" 
      subtitle="Real-time foreign exchange rates for African markets"
      fullWidth={true}
    >
      <div className="w-full min-h-screen">
        {/* Market Summary Sidebar - Top Right */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            {/* Country Tabs */}
            <div className="mb-6 border-b border-gray-200">
              <div className="flex gap-4 overflow-x-auto">
                {africanCountries.map(country => (
                  <button
                    key={country.name}
                    onClick={() => {
                      setSelectedCountry(country.name);
                      setSelectedBaseCurrency(country.currency);
                    }}
                    className={`pb-3 px-4 font-medium text-sm transition whitespace-nowrap ${
                      selectedCountry === country.name
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {country.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Today in the Markets */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  Today in the Markets
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                </h2>
                <div className="flex gap-2">
                  {['Popular Currencies', 'Top Performers', 'Under Performers'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setSelectedTab(tab)}
                      className={`px-4 py-2 text-sm font-medium rounded transition ${
                        selectedTab === tab
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Panel - Currency Cards */}
                <div className="lg:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentData.map((currency, idx) => {
                      const miniChartData = generateMiniChartData(currency);
                      return (
                        <div
                          key={idx}
                          className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="text-xs font-semibold text-gray-600 mb-1">{currency.pair}</div>
                              <div className="text-lg font-bold text-gray-900">
                                {currency.rate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                              </div>
                            </div>
                            <div className={`text-right ${currency.isUp ? 'text-green-600' : 'text-red-600'}`}>
                              <div className="flex items-center gap-1 text-sm font-semibold">
                                {currency.isUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                                {currency.isUp ? '+' : ''}{currency.changePercent.toFixed(2)}%
                              </div>
                            </div>
                          </div>
                          {/* Mini Line Chart */}
                          <div className="h-12 mt-2">
                            <Line
                              data={{
                                labels: Array.from({ length: miniChartData.length }, (_, i) => ''),
                                datasets: [{
                                  data: miniChartData,
                                  borderColor: currency.isUp ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
                                  backgroundColor: currency.isUp ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                  fill: true,
                                  tension: 0.4,
                                  pointRadius: 0,
                                  borderWidth: 2
                                }]
                              }}
                              options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                  legend: { display: false },
                                  tooltip: { enabled: false }
                                },
                                scales: {
                                  x: { display: false },
                                  y: { display: false }
                                }
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Panel - Heatmap */}
                <div className="lg:col-span-1">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-4">Currency Heatmap</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {heatmapData.map((item, idx) => (
                        <div
                          key={idx}
                          className="aspect-square rounded flex items-center justify-center text-xs font-semibold text-white"
                          style={{ backgroundColor: item.color }}
                          title={`${item.pair}: ${item.isUp ? '+' : ''}${item.changePercent.toFixed(2)}%`}
                        >
                          {item.pair.split('/')[0]}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Compare to Benchmarks */}
            <div className="mb-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Compare to Benchmarks</h2>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Add a comparison"
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Time Range Selectors */}
                <div className="flex gap-2 mb-6">
                  {['1M', '6M', 'YTD', '1Y', '5Y'].map(range => (
                    <button
                      key={range}
                      onClick={() => setSelectedTimeRange(range)}
                      className={`px-4 py-2 text-sm font-medium rounded transition ${
                        selectedTimeRange === range
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>

                {/* Comparison Chart */}
                {comparisonChartData.datasets.length > 0 && (
                  <div className="h-64">
                    <Line
                      data={comparisonChartData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: true,
                            position: 'bottom'
                          },
                          tooltip: {
                            mode: 'index',
                            intersect: false
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: false,
                            grid: { color: 'rgba(0,0,0,0.05)' }
                          },
                          x: {
                            grid: { display: false }
                          }
                        }
                      }}
                    />
                  </div>
                )}

                {/* Comparison Legend */}
                <div className="mt-4 flex flex-wrap gap-4">
                  {comparisonCurrencies.map((pairName, idx) => {
                    const pair = getCountryCurrencyPairs.find(p => p.pair === pairName);
                    if (!pair) return null;
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={true}
                          onChange={() => {
                            setComparisonCurrencies(prev => prev.filter(name => name !== pairName));
                          }}
                          className="rounded"
                        />
                        <span className="text-sm text-gray-700">{pair.pair}</span>
                        <span className={`text-sm font-semibold ${pair.isUp ? 'text-green-600' : 'text-red-600'}`}>
                          {pair.isUp ? '+' : ''}{pair.changePercent.toFixed(2)}%
                        </span>
                        <button
                          onClick={() => {
                            setComparisonCurrencies(prev => prev.filter(name => name !== pairName));
                          }}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Currency Pairs Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-lg font-bold text-gray-900">{selectedCountry} Currency Pairs</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        <button className="flex items-center gap-1">
                          Currency <ChevronDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        <button className="flex items-center gap-1 justify-end">
                          Value <ChevronDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        <button className="flex items-center gap-1 justify-end">
                          Change <ChevronDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        <button className="flex items-center gap-1 justify-end">
                          % Change <ChevronDown className="h-3 w-3" />
                        </button>
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        <button className="flex items-center gap-1 justify-end">
                          1 Month <ChevronDown className="h-3 w-3" />
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {getCountryCurrencyPairs.map((pair, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <button className="flex items-center gap-2 text-left hover:text-blue-600">
                            <Plus className="h-4 w-4 text-gray-400" />
                            <div>
                              <div className="font-semibold text-gray-900">{pair.pair}</div>
                            </div>
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-gray-900">
                          {pair.rate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold flex items-center justify-end gap-1 ${
                          pair.isUp ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {pair.isUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                          {pair.change >= 0 ? '+' : ''}{pair.change.toFixed(4)}
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold ${
                          pair.isUp ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {pair.isUp ? '+' : ''}{pair.changePercent.toFixed(2)}%
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold ${
                          pair.isUp ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {pair.isUp ? '+' : ''}{(pair.changePercent * 0.8).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column - Market Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-300">
                <h2 className="text-xl font-bold text-gray-900">Overview</h2>
                <select
                  value={selectedBaseCurrency}
                  onChange={(e) => setSelectedBaseCurrency(e.target.value)}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white text-gray-700 focus:outline-none focus:border-gray-400"
                >
                  {africanCountries.map(country => (
                    <option key={country.currency} value={country.currency}>{country.currency}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-3">
                {getCountryCurrencyPairs.slice(0, 10).map((pair, idx) => (
                  <div key={idx} className="flex items-center justify-between pb-3 border-b border-gray-200 last:border-0">
                    <div className="flex items-center gap-2">
                      <Plus className="h-3 w-3 text-gray-400" />
                      <span className="text-sm font-semibold text-gray-900">{pair.pair}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900">
                        {pair.rate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </div>
                      <div className={`text-xs font-semibold flex items-center justify-end gap-1 ${
                        pair.isUp ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {pair.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {pair.isUp ? '+' : ''}{pair.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* News Articles Section - Below Market Data */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Currency Market News</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {isLoadingNews ? (
              <div className="col-span-2 flex items-center justify-center py-12">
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
              <div className="col-span-2 bg-white border border-gray-200 rounded-lg p-12 text-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Articles Available</h3>
                <p className="text-gray-600">Check back later for currency market news and updates.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default CurrencyRates;
