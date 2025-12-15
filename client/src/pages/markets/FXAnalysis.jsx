import React, { useState } from 'react';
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
  Legend
} from 'chart.js';
import { TrendingUp, TrendingDown } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const FXAnalysis = () => {
  const [selectedPair, setSelectedPair] = useState('USD/ZWL');

  const fxPairs = {
    'USD/ZWL': {
      current: 830.50,
      change: 2.50,
      changePercent: 0.30,
      data: [825, 827, 828, 829, 830, 830.5]
    },
    'EUR/ZWL': {
      current: 897.34,
      change: -1.25,
      changePercent: -0.14,
      data: [900, 899, 898, 898.5, 897.5, 897.34]
    },
    'GBP/ZWL': {
      current: 1054.23,
      change: 3.45,
      changePercent: 0.33,
      data: [1050, 1051, 1052, 1053, 1054, 1054.23]
    },
    'ZAR/ZWL': {
      current: 45.67,
      change: 0.85,
      changePercent: 1.90,
      data: [44.5, 44.8, 45.0, 45.2, 45.5, 45.67]
    }
  };

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Today'],
    datasets: [
      {
        label: selectedPair,
        data: fxPairs[selectedPair].data,
        borderColor: fxPairs[selectedPair].changePercent >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
        backgroundColor: fxPairs[selectedPair].changePercent >= 0 
          ? 'rgba(34, 197, 94, 0.1)' 
          : 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  return (
    <MarketPageHeader 
      title="Foreign Exchange Analysis"
      subtitle="Zimbabwe Dollar exchange rate analysis and trends"
      fullWidth={true}
    >
      <div className="w-full">

      {/* FX Pairs Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Object.entries(fxPairs).map(([pair, data]) => (
          <div
            key={pair}
            onClick={() => setSelectedPair(pair)}
            className={`bg-white border-2 rounded-lg p-4 cursor-pointer transition ${
              selectedPair === pair ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-sm text-gray-600 mb-1">{pair}</div>
            <div className="text-2xl font-bold text-gray-900 mb-2">{data.current.toFixed(2)}</div>
            <div className={`flex items-center gap-1 text-sm font-semibold ${
              data.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {data.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {data.changePercent >= 0 ? '+' : ''}{data.changePercent.toFixed(2)}%
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{selectedPair} - Weekly Trend</h2>
        <Line
          data={chartData}
          options={{
            responsive: true,
            plugins: {
              legend: { display: false }
            },
            scales: {
              y: {
                beginAtZero: false,
                grid: { color: 'rgba(0,0,0,0.05)' }
              }
            }
          }}
        />
      </div>

      {/* FX Analysis Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Currency Pair</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Current Rate</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change %</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">52W High</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">52W Low</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(fxPairs).map(([pair, data]) => (
                <tr key={pair} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-900">{pair}</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-900">{data.current.toFixed(2)}</td>
                  <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${
                    data.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {data.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)}
                  </td>
                  <td className={`py-3 px-4 text-right font-semibold ${
                    data.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {data.changePercent >= 0 ? '+' : ''}{data.changePercent.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    {(data.current * 1.1).toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    {(data.current * 0.9).toFixed(2)}
                  </td>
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

export default FXAnalysis;

