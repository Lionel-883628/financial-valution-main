import React, { useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import MarketPageHeader from '../../components/MarketPageHeader';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const EconomicIndicators = () => {
  const [selectedIndicator, setSelectedIndicator] = useState('GDP Growth');

  const indicators = {
    'GDP Growth': {
      current: 5.2,
      previous: 4.8,
      change: 0.4,
      unit: '%',
      data: [3.5, 4.0, 4.5, 4.8, 5.0, 5.2]
    },
    'Inflation Rate': {
      current: 18.5,
      previous: 19.2,
      change: -0.7,
      unit: '%',
      data: [22.0, 21.0, 20.0, 19.5, 19.2, 18.5]
    },
    'Interest Rate': {
      current: 20.0,
      previous: 20.5,
      change: -0.5,
      unit: '%',
      data: [22.0, 21.5, 21.0, 20.5, 20.5, 20.0]
    },
    'Unemployment': {
      current: 8.2,
      previous: 8.5,
      change: -0.3,
      unit: '%',
      data: [9.5, 9.0, 8.8, 8.5, 8.3, 8.2]
    },
    'Exchange Rate (USD/ZWL)': {
      current: 830.50,
      previous: 828.00,
      change: 2.50,
      unit: '',
      data: [820, 822, 824, 826, 828, 830.5]
    }
  };

  const chartData = {
    labels: ['Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023', 'Q1 2024', 'Q2 2024'],
    datasets: [
      {
        label: selectedIndicator,
        data: indicators[selectedIndicator].data,
        borderColor: indicators[selectedIndicator].change >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)',
        backgroundColor: indicators[selectedIndicator].change >= 0 
          ? 'rgba(34, 197, 94, 0.1)' 
          : 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  return (
    <MarketPageHeader 
      title="Zimbabwe Economic Indicators"
      subtitle="Key economic metrics and trends for Zimbabwe"
      fullWidth={true}
    >
      <div className="w-full">

      {/* Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {Object.entries(indicators).map(([name, data]) => (
          <div
            key={name}
            onClick={() => setSelectedIndicator(name)}
            className={`bg-white border-2 rounded-lg p-4 cursor-pointer transition ${
              selectedIndicator === name ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-xs text-gray-600 mb-1 truncate">{name}</div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {data.current.toLocaleString()}{data.unit}
            </div>
            <div className={`flex items-center gap-1 text-xs font-semibold ${
              data.change >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {data.change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {data.change >= 0 ? '+' : ''}{data.change.toFixed(1)}{data.unit}
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">{selectedIndicator} - Historical Trend</h2>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-green-500 animate-pulse" />
            <span className="text-sm text-gray-600">Updated: {new Date().toLocaleDateString()}</span>
          </div>
        </div>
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

      {/* Indicators Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Indicator</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Current</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Previous</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Trend</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(indicators).map(([name, data]) => (
                <tr key={name} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-900">{name}</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-900">
                    {data.current.toLocaleString()}{data.unit}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    {data.previous.toLocaleString()}{data.unit}
                  </td>
                  <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${
                    data.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {data.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {data.change >= 0 ? '+' : ''}{data.change.toFixed(1)}{data.unit}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      data.change >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {data.change >= 0 ? 'Improving' : 'Declining'}
                    </span>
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

export default EconomicIndicators;

