import React, { useState } from 'react';
import { Bar, Radar } from 'react-chartjs-2';
import MarketPageHeader from '../../components/MarketPageHeader';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { AlertTriangle, Shield, TrendingDown, TrendingUp } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, RadialLinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const RiskAnalysis = () => {
  const [selectedCompany, setSelectedCompany] = useState('Masimba Holdings');

  const companies = {
    'Masimba Holdings': {
      creditRisk: 65,
      marketRisk: 70,
      liquidityRisk: 60,
      operationalRisk: 55,
      overallRisk: 62.5
    },
    'Econet Wireless': {
      creditRisk: 45,
      marketRisk: 50,
      liquidityRisk: 40,
      operationalRisk: 45,
      overallRisk: 45
    },
    'Delta Corporation': {
      creditRisk: 50,
      marketRisk: 55,
      liquidityRisk: 50,
      operationalRisk: 50,
      overallRisk: 51.25
    }
  };

  const riskData = companies[selectedCompany];

  const radarData = {
    labels: ['Credit Risk', 'Market Risk', 'Liquidity Risk', 'Operational Risk'],
    datasets: [
      {
        label: 'Risk Score',
        data: [
          riskData.creditRisk,
          riskData.marketRisk,
          riskData.liquidityRisk,
          riskData.operationalRisk
        ],
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderColor: 'rgba(239, 68, 68, 1)',
        pointBackgroundColor: 'rgba(239, 68, 68, 1)'
      }
    ]
  };

  const riskComparisonData = {
    labels: Object.keys(companies),
    datasets: [
      {
        label: 'Overall Risk Score',
        data: Object.values(companies).map(c => c.overallRisk),
        backgroundColor: [
          'rgba(239, 68, 68, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)'
        ]
      }
    ]
  };

  const getRiskLevel = (score) => {
    if (score < 40) return { level: 'Low', color: 'green', bgColor: 'bg-green-100', textColor: 'text-green-800', barColor: 'bg-green-600' };
    if (score < 60) return { level: 'Medium', color: 'yellow', bgColor: 'bg-yellow-100', textColor: 'text-yellow-800', barColor: 'bg-yellow-600' };
    if (score < 80) return { level: 'High', color: 'orange', bgColor: 'bg-orange-100', textColor: 'text-orange-800', barColor: 'bg-orange-600' };
    return { level: 'Very High', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-800', barColor: 'bg-red-600' };
  };

  return (
    <MarketPageHeader 
      title="Risk Analysis"
      subtitle="Comprehensive risk assessment for Zimbabwe Stock Exchange companies"
      fullWidth={true}
    >
      <div className="w-full">

      {/* Company Selector */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Company</label>
        <select
          value={selectedCompany}
          onChange={(e) => setSelectedCompany(e.target.value)}
          className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          {Object.keys(companies).map(company => (
            <option key={company} value={company}>{company}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Risk Radar Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">{selectedCompany} - Risk Profile</h2>
          <Radar
            data={radarData}
            options={{
              responsive: true,
              scales: {
                r: {
                  beginAtZero: true,
                  max: 100,
                  ticks: { stepSize: 20 }
                }
              }
            }}
          />
        </div>

        {/* Risk Scores */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Risk Breakdown</h2>
          <div className="space-y-4">
            {[
              { name: 'Credit Risk', score: riskData.creditRisk },
              { name: 'Market Risk', score: riskData.marketRisk },
              { name: 'Liquidity Risk', score: riskData.liquidityRisk },
              { name: 'Operational Risk', score: riskData.operationalRisk }
            ].map((risk, idx) => {
              const riskLevel = getRiskLevel(risk.score);
              return (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-700">{risk.name}</span>
                    <span className={`text-sm font-bold ${riskLevel.textColor}`}>
                      {risk.score}/100
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${riskLevel.barColor} h-2 rounded-full`}
                      style={{ width: `${risk.score}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-gray-900">Overall Risk</span>
                <span className={`text-2xl font-bold ${getRiskLevel(riskData.overallRisk).textColor}`}>
                  {riskData.overallRisk.toFixed(1)}/100
                </span>
              </div>
              <div className="mt-2">
                <span className={`px-3 py-1 ${getRiskLevel(riskData.overallRisk).bgColor} ${getRiskLevel(riskData.overallRisk).textColor} rounded text-sm font-semibold`}>
                  {getRiskLevel(riskData.overallRisk).level} Risk
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Comparison */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Risk Comparison</h2>
        <Bar
          data={riskComparisonData}
          options={{
            responsive: true,
            plugins: {
              legend: { display: false }
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                title: { display: true, text: 'Risk Score' },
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

export default RiskAnalysis;

