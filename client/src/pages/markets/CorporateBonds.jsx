import React from 'react';
import { TrendingUp, TrendingDown, Building2 } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';

const CorporateBonds = () => {
  // Zimbabwe Corporate Bonds
  const corporateBonds = [
    {
      issuer: 'Econet Wireless Zimbabwe',
      rating: 'AA-',
      coupon: 24.50,
      yield: 25.25,
      maturity: '2027-06-15',
      issueSize: 'ZWL 2.5B',
      change: 0.15
    },
    {
      issuer: 'Delta Corporation Limited',
      rating: 'A+',
      coupon: 23.75,
      yield: 24.50,
      maturity: '2026-12-15',
      issueSize: 'ZWL 1.8B',
      change: 0.20
    },
    {
      issuer: 'CBZ Holdings Limited',
      rating: 'AA',
      coupon: 24.00,
      yield: 24.75,
      maturity: '2028-03-15',
      issueSize: 'ZWL 1.2B',
      change: -0.10
    },
    {
      issuer: 'Innscor Africa Limited',
      rating: 'A',
      coupon: 25.25,
      yield: 26.00,
      maturity: '2026-09-15',
      issueSize: 'ZWL 950M',
      change: 0.25
    },
    {
      issuer: 'Masimba Holdings Limited',
      rating: 'BBB+',
      coupon: 26.50,
      yield: 27.25,
      maturity: '2025-12-15',
      issueSize: 'ZWL 500M',
      change: 0.30
    }
  ];

  return (
    <MarketPageHeader 
      title="Zimbabwe Corporate Bonds"
      subtitle="Corporate bond issues from Zimbabwe Stock Exchange listed companies"
      fullWidth={true}
    >
      <div className="w-full">

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Issuer</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Rating</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Coupon (%)</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Yield (%)</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Change</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Maturity</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Issue Size</th>
              </tr>
            </thead>
            <tbody>
              {corporateBonds.map((bond, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-gray-400" />
                      <span className="font-semibold text-gray-900">{bond.issuer}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                      {bond.rating}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">{bond.coupon.toFixed(2)}%</td>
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

export default CorporateBonds;

