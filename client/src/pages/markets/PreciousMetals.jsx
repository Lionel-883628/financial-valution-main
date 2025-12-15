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
import { TrendingUp, TrendingDown, Gem } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const PreciousMetals = () => {
  const [selectedMetal, setSelectedMetal] = useState('Gold');

  const metals = {
    'Gold': {
      price: 2025.50,
      unit: 'USD/oz',
      change: 12.25,
      changePercent: 0.61,
      data: [2010, 2015, 2020, 2022, 2024, 2025.5]
    },
    'Platinum': {
      price: 985.75,
      unit: 'USD/oz',
      change: -8.25,
      changePercent: -0.83,
      data: [990, 988, 987, 986, 985, 985.75]
    },
    'Silver': {
      price: 24.50,
      unit: 'USD/oz',
      change: 0.35,
      changePercent: 1.45,
      data: [24.0, 24.1, 24.2, 24.3, 24.4, 24.5]
    },
    'Palladium': {
      price: 1050.00,
      unit: 'USD/oz',
      change: -15.50,
      changePercent: -1.45,
      data: [1060, 1058, 1055, 1052, 1051, 1050]
    },
    'Rhodium': {
      price: 4850.00,
      unit: 'USD/oz',
      change: 25.00,
      changePercent: 0.52,
      data: [4800, 4810, 4820, 4830, 4840, 4850]
    }
  };

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Today'],
    datasets: [
      {
        label: selectedMetal,
        data: metals[selectedMetal].data,
        borderColor: metals[selectedMetal].changePercent >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
        backgroundColor: metals[selectedMetal].changePercent >= 0 
          ? 'rgba(34, 197, 94, 0.1)' 
          : 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  return (
    <MarketPageHeader 
      title="Precious Metals"
      subtitle="Zimbabwe precious metals prices and market data"
      fullWidth={true}
    >
      <div className="w-full">

      {/* Metals Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {Object.entries(metals).map(([name, data]) => (
          <div
            key={name}
            onClick={() => setSelectedMetal(name)}
            className={`bg-white border-2 rounded-lg p-4 cursor-pointer transition ${
              selectedMetal === name ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <Gem className="h-5 w-5 text-yellow-500" />
              <div className="text-sm text-gray-600">{name}</div>
            </div>
            <div className="text-xl font-bold text-gray-900 mb-2">
              ${data.price.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mb-1">{data.unit}</div>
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
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{selectedMetal} - Weekly Trend</h2>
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

      {/* Metals Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Metal</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Price (USD/oz)</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change %</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">52W High</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">52W Low</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(metals).map(([name, data]) => (
                <tr key={name} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-900">{name}</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-900">
                    ${data.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${
                    data.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {data.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    ${data.change >= 0 ? '+' : ''}{data.change.toFixed(2)}
                  </td>
                  <td className={`py-3 px-4 text-right font-semibold ${
                    data.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {data.changePercent >= 0 ? '+' : ''}{data.changePercent.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    ${(data.price * 1.1).toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    ${(data.price * 0.9).toFixed(2)}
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

export default PreciousMetals;

