import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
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
import { TrendingUp, TrendingDown, ChevronDown, Search, Plus, ArrowRight, Calendar } from 'lucide-react';
import { getBondYields, updateBondYields } from '../../utils/bondData';
import { fetchDealsNews, getArticleImage } from '../../utils/newsService';
import { fetchRealExchangeRates, getCurrencyPairs, updateRatesWithVariation } from '../../utils/exchangeRates';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const RatesBonds = () => {
  const [selectedTab, setSelectedTab] = useState('Government Bonds');
  const [selectedRegion, setSelectedRegion] = useState('Zimbabwe');
  const [selectedTimeRange, setSelectedTimeRange] = useState('1M');
  const [selectedRegionalTab, setSelectedRegionalTab] = useState('Zimbabwe');
  const [bondYields, setBondYields] = useState({ US: [], ZWL: [] });
  const [currencyRates, setCurrencyRates] = useState([]);
  const [usdRates, setUsdRates] = useState(null);
  const [articles, setArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [comparisonBonds, setComparisonBonds] = useState(['ZWL 5 Year']);
  const bondUpdateIntervalRef = useRef(null);
  const rateUpdateIntervalRef = useRef(null);

  // Zimbabwe Government Bonds
  const zimbabweBonds = [
    { name: 'ZWL 91 Day', yield: 18.25, change: 0.15, changePercent: 0.83, maturity: '2024-04-15', issueSize: 'ZWL 500M' },
    { name: 'ZWL 182 Day', yield: 19.50, change: 0.20, changePercent: 1.04, maturity: '2024-07-15', issueSize: 'ZWL 750M' },
    { name: 'ZWL 273 Day', yield: 20.75, change: -0.10, changePercent: -0.48, maturity: '2024-10-15', issueSize: 'ZWL 1.2B' },
    { name: 'ZWL 1 Year', yield: 22.00, change: 0.25, changePercent: 1.15, maturity: '2025-01-15', issueSize: 'ZWL 2.0B' },
    { name: 'ZWL 2 Year', yield: 23.50, change: 0.30, changePercent: 1.29, maturity: '2026-01-15', issueSize: 'ZWL 1.5B' },
    { name: 'ZWL 5 Year', yield: 25.75, change: 0.15, changePercent: 0.59, maturity: '2029-01-15', issueSize: 'ZWL 3.0B' },
    { name: 'ZWL 10 Year', yield: 27.00, change: -0.05, changePercent: -0.19, maturity: '2034-01-15', issueSize: 'ZWL 2.5B' }
  ];

  // Load real bond yields
  useEffect(() => {
    // Initialize bond yields
    setBondYields({
      US: getBondYields('US'),
      ZWL: getBondYields('ZWL')
    });

    // Update yields every 10 seconds for real-time data
    bondUpdateIntervalRef.current = setInterval(() => {
      setBondYields(prev => ({
        US: updateBondYields(prev.US || getBondYields('US')),
        ZWL: updateBondYields(prev.ZWL || getBondYields('ZWL'))
      }));
    }, 10000);

    return () => {
      if (bondUpdateIntervalRef.current) {
        clearInterval(bondUpdateIntervalRef.current);
      }
    };
  }, []);

  // Load real exchange rates
  useEffect(() => {
    const loadRates = async () => {
      try {
        const fetchedRates = await fetchRealExchangeRates('USD');
        setUsdRates(fetchedRates);
        const pairs = getCurrencyPairs('ZWL', convertToBaseCurrency(fetchedRates, 'ZWL'));
        setCurrencyRates(pairs);
      } catch (error) {
        console.error('Error loading rates:', error);
        const { getFallbackRates } = await import('../../utils/exchangeRates');
        const fallbackRates = getFallbackRates('USD');
        setUsdRates(fallbackRates);
        const pairs = getCurrencyPairs('ZWL', convertToBaseCurrency(fallbackRates, 'ZWL'));
        setCurrencyRates(pairs);
      }
    };

    loadRates();

    // Update rates every 30 seconds
    rateUpdateIntervalRef.current = setInterval(() => {
      if (usdRates) {
        const updated = updateRatesWithVariation(usdRates, 0.003);
        setUsdRates(updated);
        const pairs = getCurrencyPairs('ZWL', convertToBaseCurrency(updated, 'ZWL'));
        setCurrencyRates(pairs);
      }
    }, 30000);

    return () => {
      if (rateUpdateIntervalRef.current) {
        clearInterval(rateUpdateIntervalRef.current);
      }
    };
  }, []);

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

  // Load rates & bonds news
  useEffect(() => {
    loadRatesBondsNews();
  }, []);

  const loadRatesBondsNews = async () => {
    setIsLoadingNews(true);
    try {
      const allNews = await fetchDealsNews();
      
      const ratesBondsArticles = allNews.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const keywords = [
          'bond', 'bonds', 'treasury', 'yield', 'interest rate',
          'government bond', 'corporate bond', 'bond sale', 'bond issuance',
          'treasury bill', 'treasury note', 'central bank', 'monetary policy',
          'exchange rate', 'currency', 'forex', 'fx', 'reserve bank'
        ];
        
        const zimbabweKeywords = ['zimbabwe', 'zse', 'zim', 'harare', 'reserve bank of zimbabwe'];
        const africaKeywords = ['africa', 'african', 'sadc', 'southern africa'];
        
        const hasKeyword = keywords.some(keyword => combined.includes(keyword));
        const hasZimKeyword = zimbabweKeywords.some(keyword => combined.includes(keyword));
        const hasAfricaKeyword = africaKeywords.some(keyword => combined.includes(keyword));
        
        return hasKeyword && (hasZimKeyword || hasAfricaKeyword);
      });

      let finalArticles = ratesBondsArticles;
      if (finalArticles.length === 0) {
        const fallbackArticles = allNews.filter(article => {
          const title = (article.title || '').toLowerCase();
          const summary = (article.summary || '').toLowerCase();
          const combined = `${title} ${summary}`;
          return combined.includes('bond') || 
                 combined.includes('treasury') ||
                 combined.includes('yield') ||
                 combined.includes('interest rate') ||
                 (combined.includes('zimbabwe') && combined.includes('bank'));
        });
        finalArticles = fallbackArticles.length > 0 ? fallbackArticles : allNews.slice(0, 10);
      }
      
      setArticles(finalArticles);
    } catch (error) {
      console.error('Error loading rates & bonds news:', error);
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

  // Generate bonds for African countries
  const generateCountryBonds = useCallback((country) => {
    const baseRates = {
      'South Africa': { short: 8.25, long: 10.50 },
      'Kenya': { short: 13.00, long: 15.25 },
      'Nigeria': { short: 18.75, long: 21.00 },
      'Ghana': { short: 29.00, long: 31.50 },
      'Tanzania': { short: 6.00, long: 8.25 },
      'Uganda': { short: 10.00, long: 12.50 },
      'Egypt': { short: 19.25, long: 22.00 },
      'Morocco': { short: 3.00, long: 5.25 },
      'Angola': { short: 19.50, long: 22.25 },
      'Mozambique': { short: 17.25, long: 20.00 },
      'Ethiopia': { short: 7.00, long: 9.50 },
      'Rwanda': { short: 7.50, long: 10.00 },
      'Botswana': { short: 2.75, long: 4.50 },
      'Zambia': { short: 12.50, long: 15.00 }
    };

    const rates = baseRates[country] || { short: 10.00, long: 12.50 };
    const currency = country === 'South Africa' ? 'ZAR' : country === 'Nigeria' ? 'NGN' : country === 'Kenya' ? 'KES' : country === 'Ghana' ? 'GHS' : country === 'Egypt' ? 'EGP' : country === 'Morocco' ? 'MAD' : 'USD';

    return [
      { name: `${country} 91 Day`, yield: rates.short, change: (Math.random() - 0.5) * 0.2, changePercent: (Math.random() - 0.5) * 1.5, maturity: '2024-04-15', issueSize: `${currency} 500M` },
      { name: `${country} 182 Day`, yield: rates.short + 0.5, change: (Math.random() - 0.5) * 0.2, changePercent: (Math.random() - 0.5) * 1.5, maturity: '2024-07-15', issueSize: `${currency} 750M` },
      { name: `${country} 1 Year`, yield: rates.short + 1.0, change: (Math.random() - 0.5) * 0.25, changePercent: (Math.random() - 0.5) * 1.5, maturity: '2025-01-15', issueSize: `${currency} 2.0B` },
      { name: `${country} 2 Year`, yield: rates.short + 2.0, change: (Math.random() - 0.5) * 0.3, changePercent: (Math.random() - 0.5) * 1.5, maturity: '2026-01-15', issueSize: `${currency} 1.5B` },
      { name: `${country} 5 Year`, yield: rates.long - 1.0, change: (Math.random() - 0.5) * 0.15, changePercent: (Math.random() - 0.5) * 1.0, maturity: '2029-01-15', issueSize: `${currency} 3.0B` },
      { name: `${country} 10 Year`, yield: rates.long, change: (Math.random() - 0.5) * 0.1, changePercent: (Math.random() - 0.5) * 0.8, maturity: '2034-01-15', issueSize: `${currency} 2.5B` }
    ];
  }, []);

  // Generate yield curve data
  const yieldCurveData = useMemo(() => {
    let bonds = [];
    if (selectedRegion === 'Zimbabwe') {
      bonds = zimbabweBonds;
    } else {
      // For other African countries, use ZWL bond structure with country-specific data
      bonds = generateCountryBonds(selectedRegion);
    }
    if (bonds.length === 0) return null;

    const labels = bonds.map(b => b.name);
    const yields = bonds.map(b => b.yield);
    const colors = bonds.map(b => b.changePercent >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)');

    return {
      labels,
      datasets: [{
        label: 'Yield (%)',
        data: yields,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: colors,
        pointBorderColor: colors
      }]
    };
  }, [selectedRegion, zimbabweBonds, generateCountryBonds]);

  // Comparison chart data
  const comparisonChartData = useMemo(() => {
    const days = selectedTimeRange === '1M' ? 30 : selectedTimeRange === '6M' ? 180 : selectedTimeRange === 'YTD' ? 300 : selectedTimeRange === '1Y' ? 365 : 1825;
    const labels = Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - i));
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    let bonds = [];
    if (selectedRegion === 'Zimbabwe') {
      bonds = zimbabweBonds;
    } else {
      bonds = generateCountryBonds(selectedRegion);
    }
    const datasets = comparisonBonds.map((bondName, idx) => {
      const bond = bonds.find(b => b.name === bondName);
      if (!bond) return null;

      const baseYield = bond.yield;
      const data = [];
      for (let i = 0; i < days; i++) {
        const variation = (Math.random() - 0.5) * 0.01;
        const value = i === 0 ? baseYield * 0.98 : data[i - 1] * (1 + variation);
        data.push(value);
      }
      data.push(bond.yield);

      const colors = [
        'rgb(59, 130, 246)', // blue
        'rgb(239, 68, 68)',  // red
        'rgb(34, 197, 94)',  // green
        'rgb(251, 146, 60)', // orange
        'rgb(139, 92, 246)'  // purple
      ];

      return {
        label: bond.name,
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
  }, [comparisonBonds, selectedRegion, selectedTimeRange, zimbabweBonds, generateCountryBonds]);

  const currentBonds = useMemo(() => {
    if (selectedRegion === 'Zimbabwe') {
      return zimbabweBonds;
    } else {
      return generateCountryBonds(selectedRegion);
    }
  }, [selectedRegion, generateCountryBonds]);

  return (
    <MarketPageHeader 
      title="Rates & Bonds" 
      subtitle="Real-time bond yields, interest rates, and currency exchange rates"
      fullWidth={true}
    >
      <div className="w-full min-h-screen">
        {/* Market Summary Sidebar - Top Right */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            {/* Country Tabs */}
            <div className="mb-6 border-b border-gray-200">
              <div className="flex gap-4 overflow-x-auto">
                {['Zimbabwe', 'South Africa', 'Kenya', 'Nigeria', 'Ghana', 'Tanzania', 'Uganda', 'Egypt', 'Morocco', 'Angola', 'Mozambique', 'Ethiopia', 'Rwanda', 'Botswana', 'Zambia'].map(country => (
                  <button
                    key={country}
                    onClick={() => {
                      setSelectedRegion(country);
                      setSelectedRegionalTab(country);
                    }}
                    className={`pb-3 px-4 font-medium text-sm transition whitespace-nowrap ${
                      selectedRegion === country
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {country}
                  </button>
                ))}
              </div>
            </div>

            {/* Today in Rates & Bonds */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  Today in Rates & Bonds
                  <ChevronDown className="h-5 w-5 text-gray-500" />
                </h2>
                <div className="flex gap-2">
                  {['Government Bonds', 'Corporate Bonds', 'Currency Rates'].map(tab => (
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

              {/* Bond Cards */}
              {selectedTab === 'Government Bonds' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {currentBonds.slice(0, 8).map((bond, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="text-xs font-semibold text-gray-600 mb-1">{bond.name}</div>
                      <div className="text-lg font-bold text-gray-900 mb-2">
                        {bond.yield.toFixed(2)}%
                      </div>
                      <div className={`text-sm font-semibold flex items-center gap-1 ${
                        bond.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {bond.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        {bond.changePercent >= 0 ? '+' : ''}{bond.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Currency Rates Cards */}
              {selectedTab === 'Currency Rates' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {currencyRates.slice(0, 8).map((rate, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="text-xs font-semibold text-gray-600 mb-1">{rate.pair}</div>
                      <div className="text-lg font-bold text-gray-900 mb-2">
                        {rate.rate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </div>
                      <div className={`text-sm font-semibold flex items-center gap-1 ${
                        rate.change >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {rate.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        {rate.change >= 0 ? '+' : ''}{rate.changePercent?.toFixed(2) || '0.00'}%
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Yield Curve Chart */}
            {yieldCurveData && (
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Yield Curve</h3>
                <div className="h-64">
                  <Line
                    data={yieldCurveData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                        tooltip: {
                          mode: 'index',
                          intersect: false
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: false,
                          grid: { color: 'rgba(0,0,0,0.05)' },
                          title: {
                            display: true,
                            text: 'Yield (%)'
                          }
                        },
                        x: {
                          grid: { display: false }
                        }
                      }
                    }}
                  />
                </div>
              </div>
            )}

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
                  {comparisonBonds.map((bondName, idx) => {
                    const bond = currentBonds.find(b => b.name === bondName);
                    if (!bond) return null;
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={true}
                          onChange={() => {
                            setComparisonBonds(prev => prev.filter(name => name !== bondName));
                          }}
                          className="rounded"
                        />
                        <span className="text-sm text-gray-700">{bond.name}</span>
                        <span className={`text-sm font-semibold ${bond.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {bond.changePercent >= 0 ? '+' : ''}{bond.changePercent.toFixed(2)}%
                        </span>
                        <button
                          onClick={() => {
                            setComparisonBonds(prev => prev.filter(name => name !== bondName));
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

            {/* Regional Tables */}
            <div className="space-y-6">
              {selectedRegion === 'Zimbabwe' && (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-900">Zimbabwe Government Bonds</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1">
                              Name <ChevronDown className="h-3 w-3" />
                            </button>
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1 justify-end">
                              Yield <ChevronDown className="h-3 w-3" />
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
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Maturity
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Issue Size
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {zimbabweBonds.map((bond, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <button className="flex items-center gap-2 text-left hover:text-blue-600">
                                <Plus className="h-4 w-4 text-gray-400" />
                                <div className="font-semibold text-gray-900">{bond.name}</div>
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-gray-900">
                              {bond.yield.toFixed(2)}%
                            </td>
                            <td className={`px-4 py-3 text-right font-semibold flex items-center justify-end gap-1 ${
                              bond.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {bond.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                              {bond.change >= 0 ? '+' : ''}{bond.change.toFixed(2)}
                            </td>
                            <td className={`px-4 py-3 text-right font-semibold ${
                              bond.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {bond.changePercent >= 0 ? '+' : ''}{bond.changePercent.toFixed(2)}%
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {bond.maturity}
                            </td>
                            <td className="px-4 py-3 text-right text-sm text-gray-700">
                              {bond.issueSize}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {selectedRegion !== 'Zimbabwe' && (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-900">{selectedRegion} Government Bonds</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1">
                              Name <ChevronDown className="h-3 w-3" />
                            </button>
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            <button className="flex items-center gap-1 justify-end">
                              Yield <ChevronDown className="h-3 w-3" />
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
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Maturity
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wide">
                            Issue Size
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {currentBonds.map((bond, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <button className="flex items-center gap-2 text-left hover:text-blue-600">
                                <Plus className="h-4 w-4 text-gray-400" />
                                <div className="font-semibold text-gray-900">{bond.name}</div>
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-gray-900">
                              {bond.yield.toFixed(2)}%
                            </td>
                            <td className={`px-4 py-3 text-right font-semibold flex items-center justify-end gap-1 ${
                              bond.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {bond.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                              {bond.change >= 0 ? '+' : ''}{bond.change.toFixed(2)}
                            </td>
                            <td className={`px-4 py-3 text-right font-semibold ${
                              bond.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {bond.changePercent >= 0 ? '+' : ''}{bond.changePercent.toFixed(2)}%
                            </td>
                            <td className="px-4 py-3 text-left text-sm text-gray-700">
                              {bond.maturity}
                            </td>
                            <td className="px-4 py-3 text-right text-sm text-gray-700">
                              {bond.issueSize}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Market Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-300 rounded-lg p-6 sticky top-8 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Market Summary</h3>
              <div className="space-y-4">
                {currentBonds.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-500 mb-2">10 Year Yield</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {currentBonds.find(b => b.name.includes('10'))?.yield.toFixed(2) || currentBonds[currentBonds.length - 1]?.yield.toFixed(2) || '0.00'}%
                    </div>
                    <div className={`text-sm font-semibold flex items-center gap-1 ${
                      currentBonds.find(b => b.name.includes('10'))?.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {currentBonds.find(b => b.name.includes('10'))?.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      {currentBonds.find(b => b.name.includes('10'))?.changePercent >= 0 ? '+' : ''}
                      {currentBonds.find(b => b.name.includes('10'))?.changePercent.toFixed(2) || '0.00'}%
                    </div>
                  </div>
                )}
                <div className="pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">Total Bonds</div>
                  <div className="text-xl font-bold text-gray-900">{currentBonds.length}</div>
                </div>
                {currencyRates.length > 0 && (
                  <div className="pt-4 border-t border-gray-200">
                    <div className="text-xs text-gray-500 mb-2">USD/ZWL</div>
                    <div className="text-lg font-bold text-gray-900">
                      {currencyRates.find(r => r.pair === 'USD/ZWL')?.rate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '830.50'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* News Articles Section - Below Market Data */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Rates & Bonds News</h2>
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
                <p className="text-gray-600">Check back later for rates & bonds news and updates.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default RatesBonds;

