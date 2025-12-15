import { useState, useEffect } from 'react';
import { Menu, Bell, Building2, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Header = ({ onMenuClick }) => {
  const { user, isAdmin, switchCompany, getAllCompanies } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  
  // Exchange selector state
  const [selectedExchange, setSelectedExchange] = useState(() => {
    return localStorage.getItem('selectedExchange') || 'ZSE';
  });
  const [liveStocks, setLiveStocks] = useState(null);

  // Load companies when admin status changes
  useEffect(() => {
    if (isAdmin) {
      const allCompanies = getAllCompanies();
      console.log('🔍 Admin detected, companies found:', allCompanies.length);
      console.log('🔍 User role:', user?.role, 'User email:', user?.email);
      setCompanies(allCompanies);
    } else {
      console.log('⚠️ Not admin - isAdmin:', isAdmin, 'user:', user);
      setCompanies([]);
    }
  }, [isAdmin, user, getAllCompanies]);

  // Refresh companies list when data is updated (for admin)
  useEffect(() => {
    if (!isAdmin) return;
    
    const refreshCompanies = () => {
      const allCompanies = getAllCompanies();
      setCompanies(allCompanies);
    };
    
    // Refresh on window focus
    window.addEventListener('focus', refreshCompanies);
    
    // Listen for financial data updates (companies might be saved)
    window.addEventListener('financialDataUpdated', refreshCompanies);
    
    // Also listen for storage changes (when companies are added/updated in other tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'companies' || !e.key) {
        refreshCompanies();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('focus', refreshCompanies);
      window.removeEventListener('financialDataUpdated', refreshCompanies);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isAdmin, getAllCompanies]);

  const handleCompanySelect = (companyId) => {
    switchCompany(companyId);
    setShowCompanyDropdown(false);
  };

  const currentCompany = companies.find(c => c.id === user?.companyId);

  // Exchange data
  const exchangeData = {
    ZSE: {
      name: 'ZSE',
      fullName: 'Zimbabwe Stock Exchange',
      color: '#8B4513',
      stocks: [
        { ticker: 'MSM', name: 'Masimba Holdings', price: '8.50', change: '+0.30', changePercent: '+3.66%', color: 'text-green-600' },
        { ticker: 'DLTA', name: 'Delta Corp', price: '85.30', change: '-2.10', changePercent: '-2.40%', color: 'text-red-600' },
        { ticker: 'INN', name: 'Innscor Africa', price: '45.20', change: '+1.80', changePercent: '+4.15%', color: 'text-green-600' },
        { ticker: 'CBZ', name: 'CBZ Holdings', price: '12.50', change: '+0.25', changePercent: '+2.04%', color: 'text-green-600' },
        { ticker: 'OKZ', name: 'OK Zimbabwe', price: '8.75', change: '-0.15', changePercent: '-1.69%', color: 'text-red-600' },
        { ticker: 'SEED', name: 'Seed Co', price: '15.80', change: '+0.30', changePercent: '+1.94%', color: 'text-green-600' },
        { ticker: 'SIM', name: 'Simbisa Brands', price: '22.50', change: '-0.50', changePercent: '-2.17%', color: 'text-red-600' },
        { ticker: 'FCB', name: 'First Capital Bank', price: '6.25', change: '+0.12', changePercent: '+1.96%', color: 'text-green-600' },
        { ticker: 'OMZ', name: 'Old Mutual Zim', price: '18.75', change: '+0.35', changePercent: '+1.90%', color: 'text-green-600' },
        { ticker: 'BAT', name: 'BAT Zimbabwe', price: '35.50', change: '-0.75', changePercent: '-2.07%', color: 'text-red-600' },
        { ticker: 'ECON', name: 'Econet Wireless', price: '125.50', change: '+3.20', changePercent: '+2.61%', color: 'text-green-600' },
        { ticker: 'NMB', name: 'NMB Bank', price: '4.20', change: '+0.08', changePercent: '+1.94%', color: 'text-green-600' },
        { ticker: 'AFDIS', name: 'AFDIS', price: '28.90', change: '-0.40', changePercent: '-1.37%', color: 'text-red-600' },
        { ticker: 'ART', name: 'Art Corporation', price: '3.15', change: '+0.05', changePercent: '+1.61%', color: 'text-green-600' },
        { ticker: 'BIND', name: 'Bindura Nickel', price: '1.85', change: '-0.02', changePercent: '-1.07%', color: 'text-red-600' },
      ]
    },
    VX: {
      name: 'VX',
      fullName: 'Victoria Falls Exchange',
      color: '#1e40af',
      stocks: [
        { ticker: 'VX001', name: 'Victoria Mining', price: '12.30', change: '+0.45', changePercent: '+3.80%', color: 'text-green-600' },
        { ticker: 'VX002', name: 'Falls Energy', price: '8.90', change: '-0.20', changePercent: '-2.20%', color: 'text-red-600' },
        { ticker: 'VX003', name: 'Tourism Holdings', price: '15.60', change: '+0.35', changePercent: '+2.30%', color: 'text-green-600' },
        { ticker: 'VX004', name: 'Zambezi Bank', price: '9.25', change: '+0.15', changePercent: '+1.65%', color: 'text-green-600' },
        { ticker: 'VX005', name: 'Victoria Real Estate', price: '22.40', change: '-0.30', changePercent: '-1.32%', color: 'text-red-600' },
        { ticker: 'VX006', name: 'Falls Telecom', price: '18.75', change: '+0.50', changePercent: '+2.74%', color: 'text-green-600' },
        { ticker: 'VX007', name: 'Zambezi Power', price: '11.20', change: '+0.25', changePercent: '+2.28%', color: 'text-green-600' },
        { ticker: 'VX008', name: 'Victoria Agriculture', price: '7.80', change: '-0.10', changePercent: '-1.27%', color: 'text-red-600' },
        { ticker: 'VX009', name: 'Falls Construction', price: '14.50', change: '+0.40', changePercent: '+2.84%', color: 'text-green-600' },
        { ticker: 'VX010', name: 'Zambezi Logistics', price: '6.90', change: '+0.12', changePercent: '+1.77%', color: 'text-green-600' },
      ]
    }
  };

  // Listen for real-time stock updates
  useEffect(() => {
    const handleStocksUpdated = (e) => {
      if (selectedExchange === 'ZSE' && e.detail?.stocks) {
        setLiveStocks(e.detail.stocks);
      }
    };
    
    window.addEventListener('stocksUpdated', handleStocksUpdated);
    return () => window.removeEventListener('stocksUpdated', handleStocksUpdated);
  }, [selectedExchange]);

  const currentExchange = exchangeData[selectedExchange];
  // Use live stocks if available for ZSE, otherwise use static data
  const currentStocks = (selectedExchange === 'ZSE' && liveStocks) 
    ? liveStocks 
    : (currentExchange?.stocks || []);

  const handleExchangeChange = (exchange) => {
    setSelectedExchange(exchange);
    localStorage.setItem('selectedExchange', exchange);
    // Dispatch event to notify components of exchange change
    window.dispatchEvent(new CustomEvent('exchangeChanged', { detail: { exchange } }));
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-x-4 border-b border-[var(--app-card-border,#e5eaf5)] bg-white/80 backdrop-blur-xl px-4 sm:gap-x-6 sm:px-6 lg:px-10 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
        {/* Mobile menu button */}
        <button
          type="button"
          className="-m-2.5 p-2.5 text-slate-600 lg:hidden"
          onClick={onMenuClick}
        >
          <span className="sr-only">Open sidebar</span>
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>

        {/* Separator */}
        <div className="h-6 w-px bg-gray-200 lg:hidden" aria-hidden="true" />

        {/* Stock Market Ticker - Between left and right */}
        <div className="hidden md:flex flex-1 items-center overflow-hidden mx-4">
          <div className="relative group">
            <div 
              className="rounded px-3 py-1 mr-2 flex-shrink-0 cursor-pointer hover:opacity-90 transition"
              style={{ backgroundColor: currentExchange?.color || '#8B4513' }}
            >
              <select
                value={selectedExchange}
                onChange={(e) => handleExchangeChange(e.target.value)}
                className="text-white text-xs font-bold uppercase tracking-wider bg-transparent border-none outline-none cursor-pointer appearance-none pr-6"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath fill='white' d='M5 7L1 3h8z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.25rem center',
                  backgroundSize: '10px'
                }}
              >
                <option value="ZSE" className="bg-[#8B4513]">ZSE</option>
                <option value="VX" className="bg-[#1e40af]">VX</option>
              </select>
            </div>
          </div>
          <div className="flex-1 overflow-hidden relative">
            <div className="animate-scroll flex items-center gap-6 whitespace-nowrap">
              {/* First set */}
              {currentStocks.map((stock, idx) => {
                const price = typeof stock.price === 'number' ? stock.price.toFixed(2) : stock.price;
                const change = stock.change || '0.00';
                const changePercent = stock.changePercent || '0.00%';
                const color = stock.color || (changePercent.includes('+') ? 'text-green-600' : 'text-red-600');
                return (
                  <div key={`first-${idx}`} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="font-semibold">{stock.ticker}</span>
                    <span className="text-gray-600">{price}</span>
                    <span className={color}>{change}</span>
                    <span className={color}>{changePercent}</span>
                  </div>
                );
              })}
              {/* Duplicate set for seamless loop */}
              {currentStocks.map((stock, idx) => {
                const price = typeof stock.price === 'number' ? stock.price.toFixed(2) : stock.price;
                const change = stock.change || '0.00';
                const changePercent = stock.changePercent || '0.00%';
                const color = stock.color || (changePercent.includes('+') ? 'text-green-600' : 'text-red-600');
                return (
                  <div key={`second-${idx}`} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="font-semibold">{stock.ticker}</span>
                    <span className="text-gray-600">{price}</span>
                    <span className={color}>{change}</span>
                    <span className={color}>{changePercent}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Spacer for mobile */}
        <div className="flex flex-1 md:hidden" />

        {/* Right side */}
        <div className="flex items-center gap-x-4 lg:gap-x-6 text-[13px]">
          {/* Notifications */}
          <button
            type="button"
            className="-m-2.5 p-2.5 text-slate-400 hover:text-slate-600 transition"
          >
            <span className="sr-only">View notifications</span>
            <Bell className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Separator */}
          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200" aria-hidden="true" />

          {/* User info */}
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-semibold text-slate-900">
              {user?.username || 'User'}
            </span>
            <span className="text-[11px] text-slate-500">Investor Workspace</span>
          </div>
        </div>
      </header>

      {/* Admin Company Selector - Below Header */}
      {isAdmin && (
        <div className="sticky top-14 z-30 bg-blue-50/80 backdrop-blur-sm border-b border-blue-200 px-4 sm:px-6 lg:px-10 py-2">
          <div className="flex items-center gap-3">
            <Building2 className="h-4 w-4 text-blue-600" />
            <span className="text-xs font-semibold text-blue-900">Viewing Company:</span>
            {companies.length > 0 ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCompanyDropdown(!showCompanyDropdown)}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-700 bg-white border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors shadow-sm"
                >
                  <span className="max-w-[200px] truncate">
                    {currentCompany?.companyInfo?.name || currentCompany?.name || 'Select Company'}
                  </span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${showCompanyDropdown ? 'rotate-180' : ''}`} />
                </button>

                {showCompanyDropdown && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowCompanyDropdown(false)}
                    />
                    <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-blue-200 rounded-lg shadow-lg z-20 max-h-64 overflow-y-auto">
                      {companies.map((company) => {
                        const companyName = company.companyInfo?.name || company.name || 'Unnamed Company';
                        const isSelected = company.id === user?.companyId;
                        return (
                          <button
                            key={company.id}
                            type="button"
                            onClick={() => handleCompanySelect(company.id)}
                            className={`w-full text-left px-4 py-2.5 text-xs hover:bg-blue-50 transition-colors ${
                              isSelected ? 'bg-blue-100 font-semibold text-blue-900' : 'text-gray-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="truncate">{companyName}</span>
                              {isSelected && (
                                <span className="ml-2 text-blue-600">✓</span>
                              )}
                            </div>
                            {company.companyInfo?.ticker && (
                              <div className="text-[10px] text-gray-500 mt-0.5">
                                {company.companyInfo.ticker}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <span className="text-xs text-blue-700 italic">No companies available</span>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
