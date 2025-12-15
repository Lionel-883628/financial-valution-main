import React from 'react';
import { Bar } from 'react-chartjs-2';
import MarketPageHeader from '../../components/MarketPageHeader';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Shield, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const CreditAnalysis = () => {
  const creditRatings = [
    { issuer: 'Econet Wireless', rating: 'AA-', outlook: 'Stable', spread: 125 },
    { issuer: 'Delta Corporation', rating: 'A+', outlook: 'Positive', spread: 150 },
    { issuer: 'CBZ Holdings', rating: 'AA', outlook: 'Stable', spread: 100 },
    { issuer: 'Innscor Africa', rating: 'A', outlook: 'Stable', spread: 175 },
    { issuer: 'Masimba Holdings', rating: 'BBB+', outlook: 'Positive', spread: 250 }
  ];

  const chartData = {
    labels: creditRatings.map(c => c.issuer),
    datasets: [
      {
        label: 'Credit Spread (bps)',
        data: creditRatings.map(c => c.spread),
        backgroundColor: creditRatings.map(c => {
          if (c.rating.startsWith('AA')) return 'rgba(34, 197, 94, 0.8)';
          if (c.rating.startsWith('A')) return 'rgba(59, 130, 246, 0.8)';
          return 'rgba(245, 158, 11, 0.8)';
        })
      }
    ]
  };

  const getRatingColor = (rating) => {
    if (rating.startsWith('AA')) return 'text-green-600 bg-green-100';
    if (rating.startsWith('A')) return 'text-blue-600 bg-blue-100';
    return 'text-yellow-600 bg-yellow-100';
  };

  const getOutlookIcon = (outlook) => {
    if (outlook === 'Positive') return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (outlook === 'Negative') return <AlertTriangle className="h-4 w-4 text-red-600" />;
    return <CheckCircle className="h-4 w-4 text-blue-600" />;
  };

  return (
    <MarketPageHeader 
      title="Credit Analysis"
      subtitle="Credit ratings and spreads for Zimbabwe corporate issuers"
      fullWidth={true}
    >
      <div className="w-full">

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Credit Spreads Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Credit Spreads</h2>
          <Bar
            data={chartData}
            options={{
              responsive: true,
              plugins: {
                legend: { display: false }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  title: { display: true, text: 'Spread (basis points)' },
                  grid: { color: 'rgba(0,0,0,0.05)' }
                }
              }
            }}
          />
        </div>

        {/* Rating Distribution */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Rating Distribution</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="font-semibold text-gray-900">Investment Grade (AA-A)</span>
              </div>
              <span className="text-2xl font-bold text-green-600">3</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <span className="font-semibold text-gray-900">Upper Medium (BBB+)</span>
              </div>
              <span className="text-2xl font-bold text-blue-600">1</span>
            </div>
          </div>
        </div>
      </div>

      {/* Credit Ratings Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Issuer</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Credit Rating</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Outlook</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Spread (bps)</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Yield (%)</th>
              </tr>
            </thead>
            <tbody>
              {creditRatings.map((credit, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold text-gray-900">{credit.issuer}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded text-sm font-semibold ${getRatingColor(credit.rating)}`}>
                      {credit.rating}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {getOutlookIcon(credit.outlook)}
                      <span className="text-gray-700">{credit.outlook}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">{credit.spread} bps</td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    {(25.00 + credit.spread / 100).toFixed(2)}%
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

export default CreditAnalysis;

