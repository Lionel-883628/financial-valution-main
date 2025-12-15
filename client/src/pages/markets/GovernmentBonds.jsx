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

const GovernmentBonds = () => {
  const [selectedTenor, setSelectedTenor] = useState('5Y');

  // Zimbabwe Government Bonds
  const bonds = [
    { tenor: '91 Day', yield: 18.25, change: 0.15, maturity: '2024-04-15', issueSize: 'ZWL 500M' },
    { tenor: '182 Day', yield: 19.50, change: 0.20, maturity: '2024-07-15', issueSize: 'ZWL 750M' },
    { tenor: '273 Day', yield: 20.75, change: -0.10, maturity: '2024-10-15', issueSize: 'ZWL 1.2B' },
    { tenor: '1Y', yield: 22.00, change: 0.25, maturity: '2025-01-15', issueSize: 'ZWL 2.0B' },
    { tenor: '2Y', yield: 23.50, change: 0.30, maturity: '2026-01-15', issueSize: 'ZWL 1.5B' },
    { tenor: '5Y', yield: 25.75, change: 0.15, maturity: '2029-01-15', issueSize: 'ZWL 3.0B' },
    { tenor: '10Y', yield: 27.00, change: -0.05, maturity: '2034-01-15', issueSize: 'ZWL 2.5B' }
  ];

  const yieldCurveData = {
    labels: bonds.map(b => b.tenor),
    datasets: [
      {
        label: 'Yield (%)',
        data: bonds.map(b => b.yield),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  return (
    <MarketPageHeader 
      title="Zimbabwe Government Bonds"
      subtitle="Treasury bonds and bills issued by the Reserve Bank of Zimbabwe"
      fullWidth={true}
    >
      <div className="w-full">

      {/* Yield Curve Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Yield Curve</h2>
        <Line
          data={yieldCurveData}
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

      {/* Bonds Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tenor</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Yield (%)</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Maturity Date</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Issue Size</th>
              </tr>
            </thead>
            <tbody>
              {bonds.map((bond, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-900">{bond.tenor}</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-900">{bond.yield.toFixed(2)}%</td>
                  <td className={`py-3 px-4 text-right font-semibold flex items-center justify-end gap-1 ${
                    bond.change >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {bond.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {bond.change >= 0 ? '+' : ''}{bond.change.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 text-gray-700">{bond.maturity}</td>
                  <td className="py-3 px-4 text-right text-gray-700">{bond.issueSize}</td>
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

export default GovernmentBonds;

