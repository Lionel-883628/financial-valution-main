import React, { useState, useEffect, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import MarketPageHeader from '../../components/MarketPageHeader';
import {
  Chart as ChartJS,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Search } from 'lucide-react';
import { getZSEStocks, updateAllStocks } from '../../utils/liveMarketData';

ChartJS.register(ArcElement, Title, Tooltip, Legend);

const SectorPerformance = () => {
  const [zseStocks, setZseStocks] = useState([]);

  // Load real ZSE stock data
  useEffect(() => {
    const initialStocks = getZSEStocks();
    setZseStocks(initialStocks);

    // Update stocks every 5 seconds for real-time data
    const interval = setInterval(() => {
      setZseStocks(prevStocks => {
        if (prevStocks.length === 0) return prevStocks;
        return updateAllStocks(prevStocks);
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Calculate real sector data from actual stock data
  const sectorData = useMemo(() => {
    if (zseStocks.length === 0) return [];

    // Group stocks by sector
    const sectorMap = new Map();
    
    zseStocks.forEach(stock => {
      const name = (stock.name || '').toLowerCase();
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
      else if (name.includes('mining') || name.includes('nickel') || name.includes('bindura')) sector = 'Mining';

      if (!sectorMap.has(sector)) {
        sectorMap.set(sector, []);
      }
      sectorMap.get(sector).push(stock);
    });

    // Calculate sector metrics
    const sectors = Array.from(sectorMap.entries()).map(([sector, stocks]) => {
      const changes = stocks.map(s => parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0'));
      const avgChange = changes.reduce((sum, c) => sum + c, 0) / changes.length;
      
      // Find top performer
      const topStock = stocks.reduce((top, s) => {
        const topChange = parseFloat(top.changePercent?.replace(/[+%]/g, '') || '0');
        const sChange = parseFloat(s.changePercent?.replace(/[+%]/g, '') || '0');
        return sChange > topChange ? s : top;
      }, stocks[0]);

      // Calculate market cap
      const totalMarketCap = stocks.reduce((sum, s) => {
        const price = typeof s.price === 'number' ? s.price : parseFloat(s.price) || 0;
        return sum + (price * 220000000); // Approximate shares
      }, 0);
      const marketCapFormatted = totalMarketCap >= 1000000000
        ? `ZWL ${(totalMarketCap / 1000000000).toFixed(1)}B`
        : `ZWL ${(totalMarketCap / 1000000).toFixed(0)}M`;

      return {
        sector,
        change: avgChange,
        marketCap: marketCapFormatted,
        stocks: stocks.length,
        topPerformer: topStock.name,
        topChange: parseFloat(topStock.changePercent?.replace(/[+%]/g, '') || '0')
      };
    }).sort((a, b) => b.change - a.change);

    return sectors;
  }, [zseStocks]);

  // Use calculated data or fallback
  const displaySectorData = sectorData.length > 0 ? sectorData : [
    {
      sector: 'Construction',
      change: 3.45,
      marketCap: 'ZWL 2.8B',
      stocks: 8,
      topPerformer: 'Masimba Holdings',
      topChange: 3.66
    },
    {
      sector: 'Telecommunications',
      change: 2.61,
      marketCap: 'ZWL 18.5B',
      stocks: 3,
      topPerformer: 'Econet Wireless',
      topChange: 2.61
    },
    {
      sector: 'Banking',
      change: 2.04,
      marketCap: 'ZWL 4.2B',
      stocks: 12,
      topPerformer: 'CBZ Holdings',
      topChange: 2.04
    },
    {
      sector: 'Retail',
      change: 1.85,
      marketCap: 'ZWL 7.8B',
      stocks: 6,
      topPerformer: 'Innscor Africa',
      topChange: 4.15
    },
    {
      sector: 'Agriculture',
      change: 1.94,
      marketCap: 'ZWL 1.5B',
      stocks: 5,
      topPerformer: 'Seed Co',
      topChange: 1.94
    },
    {
      sector: 'Beverages',
      change: -2.40,
      marketCap: 'ZWL 11.2B',
      stocks: 4,
      topPerformer: 'Delta Corporation',
      topChange: -2.40
    },
    {
      sector: 'Mining',
      change: -0.67,
      marketCap: 'ZWL 4.2B',
      stocks: 4,
      topPerformer: 'Various',
      topChange: -0.67
    },
    {
      sector: 'Insurance',
      change: 1.90,
      marketCap: 'ZWL 2.3B',
      stocks: 3,
      topPerformer: 'Old Mutual',
      topChange: 1.90
    }
  ];

  const finalSectorData = displaySectorData;

  // Calculate overall performance
  const overallChange = finalSectorData.length > 0
    ? finalSectorData.reduce((sum, s) => sum + s.change, 0) / finalSectorData.length
    : 0;

  // Sort sectors by performance (best to worst)
  const sortedSectors = [...finalSectorData].sort((a, b) => b.change - a.change);

  // Prepare donut chart data
  const donutData = {
    labels: finalSectorData.map(s => s.sector),
    datasets: [
      {
        data: finalSectorData.map(s => Math.abs(s.change)),
        backgroundColor: finalSectorData.map(s => 
          s.change >= 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'
        ),
        borderWidth: 0
      }
    ]
  };

  return (
    <MarketPageHeader 
      title="Sector Performance"
      subtitle="Performance analysis by sector"
      fullWidth={true}
    >
      <div className="w-full min-h-screen">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Sector Performance</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search quotes, indexes..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Section - Donut Chart */}
          <div className="bg-white border border-gray-200 rounded-lg p-8">
            <div className="relative" style={{ height: '500px' }}>
              <Doughnut
                data={donutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: true,
                      position: 'bottom',
                      labels: {
                        padding: 15,
                        usePointStyle: true,
                        font: {
                          size: 11
                        },
                        generateLabels: (chart) => {
                          const data = chart.data;
                          if (data.labels.length && data.datasets.length) {
                            return data.labels.map((label, i) => {
                              const value = finalSectorData[i]?.change || 0;
                              const color = value >= 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)';
                              return {
                                text: `${label} ${value >= 0 ? '+' : ''}${value.toFixed(2)}%`,
                                fillStyle: color,
                                strokeStyle: color,
                                lineWidth: 0,
                                hidden: false,
                                index: i
                              };
                            });
                          }
                          return [];
                        }
                      }
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const label = context.label || '';
                          const value = finalSectorData[context.dataIndex]?.change || 0;
                          return `${label}: ${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
                        }
                      }
                    }
                  },
                  cutout: '60%'
                }}
              />
              {/* Center Label */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <div className="text-sm text-gray-500 mb-1">All Sectors</div>
                  <div className={`text-2xl font-bold ${overallChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {overallChange >= 0 ? '+' : ''}{overallChange.toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Sector List */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="mb-4">
              <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">% PRICE CHANGE</div>
            </div>
            <div className="space-y-2">
              {/* Overall Performance */}
              <div className={`p-3 rounded ${overallChange >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-900">All Sectors</span>
                  <span className={`font-bold ${overallChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {overallChange >= 0 ? '+' : ''}{overallChange.toFixed(2)}%
                  </span>
                </div>
              </div>
              {/* Individual Sectors */}
              {sortedSectors.map((sector, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{sector.sector}</span>
                    <span className={`font-semibold ${sector.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {sector.change >= 0 ? '+' : ''}{sector.change.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default SectorPerformance;

