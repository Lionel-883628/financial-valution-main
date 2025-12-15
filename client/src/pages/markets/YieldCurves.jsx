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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const YieldCurves = () => {
  const [selectedType, setSelectedType] = useState('Government');

  const governmentYields = {
    labels: ['91D', '182D', '273D', '1Y', '2Y', '5Y', '10Y'],
    data: [18.25, 19.50, 20.75, 22.00, 23.50, 25.75, 27.00]
  };

  const corporateYields = {
    labels: ['1Y', '2Y', '3Y', '5Y', '7Y', '10Y'],
    data: [24.00, 24.50, 25.00, 25.75, 26.25, 27.00]
  };

  const currentData = selectedType === 'Government' ? governmentYields : corporateYields;

  const chartData = {
    labels: currentData.labels,
    datasets: [
      {
        label: `${selectedType} Yield Curve`,
        data: currentData.data,
        borderColor: selectedType === 'Government' ? 'rgb(59, 130, 246)' : 'rgb(16, 185, 129)',
        backgroundColor: selectedType === 'Government' 
          ? 'rgba(59, 130, 246, 0.1)' 
          : 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  return (
    <MarketPageHeader 
      title="Zimbabwe Yield Curves"
      subtitle="Government and corporate bond yield curves"
      fullWidth={true}
    >
      <div className="w-full">
        <div className="mb-6 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedType('Government')}
            className={`px-4 py-2 rounded-lg transition ${
              selectedType === 'Government'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Government
          </button>
          <button
            onClick={() => setSelectedType('Corporate')}
            className={`px-4 py-2 rounded-lg transition ${
              selectedType === 'Corporate'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Corporate
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{selectedType} Yield Curve</h2>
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
                title: { display: true, text: 'Yield (%)' },
                grid: { color: 'rgba(0,0,0,0.05)' }
              }
            }
          }}
        />
      </div>
      </div>
    </MarketPageHeader>
  );
};

export default YieldCurves;

