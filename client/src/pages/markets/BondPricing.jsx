import React, { useState } from 'react';
import { Calculator, TrendingUp, TrendingDown } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';

const BondPricing = () => {
  const [selectedBond, setSelectedBond] = useState(null);
  const [price, setPrice] = useState('');
  const [yieldResult, setYieldResult] = useState(null);

  const bonds = [
    { name: 'Econet 5Y 24.5%', faceValue: 1000, coupon: 24.5, maturity: 5, currentYield: 25.25 },
    { name: 'Delta 3Y 23.75%', faceValue: 1000, coupon: 23.75, maturity: 3, currentYield: 24.50 },
    { name: 'CBZ 7Y 24%', faceValue: 1000, coupon: 24.0, maturity: 7, currentYield: 24.75 }
  ];

  const calculatePrice = (bond) => {
    if (!price) return;
    const p = parseFloat(price);
    const faceValue = bond.faceValue;
    const couponRate = bond.coupon / 100;
    const yearsToMaturity = bond.maturity;
    const marketYield = bond.currentYield / 100;

    // Simplified bond pricing formula
    const annualCoupon = faceValue * couponRate;
    const presentValueCoupons = annualCoupon * ((1 - Math.pow(1 + marketYield, -yearsToMaturity)) / marketYield);
    const presentValueFace = faceValue / Math.pow(1 + marketYield, yearsToMaturity);
    const calculatedPrice = presentValueCoupons + presentValueFace;

    setYieldResult({
      calculatedPrice: calculatedPrice.toFixed(2),
      currentPrice: p,
      difference: (calculatedPrice - p).toFixed(2),
      premium: ((calculatedPrice - p) / p * 100).toFixed(2)
    });
  };

  return (
    <MarketPageHeader 
      title="Bond Pricing Calculator"
      subtitle="Calculate bond prices and yields for Zimbabwe corporate bonds"
      fullWidth={true}
    >
      <div className="w-full">

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bond Selection */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Bond</h2>
          <div className="space-y-3">
            {bonds.map((bond, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setSelectedBond(bond);
                  setPrice('');
                  setYieldResult(null);
                }}
                className={`p-4 border-2 rounded-lg cursor-pointer transition ${
                  selectedBond?.name === bond.name
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold text-gray-900">{bond.name}</div>
                <div className="text-sm text-gray-600 mt-1">
                  Face Value: ZWL {bond.faceValue} | Coupon: {bond.coupon}% | Maturity: {bond.maturity}Y
                </div>
                <div className="text-sm text-gray-600">Current Yield: {bond.currentYield}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Calculator */}
        {selectedBond && (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Bond Pricing
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Current Market Price (ZWL)
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Enter market price"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => calculatePrice(selectedBond)}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Calculate
              </button>

              {yieldResult && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-3">
                  <div>
                    <div className="text-sm text-gray-600">Calculated Fair Price</div>
                    <div className="text-2xl font-bold text-gray-900">
                      ZWL {yieldResult.calculatedPrice}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Current Market Price</div>
                    <div className="text-xl font-semibold text-gray-700">
                      ZWL {yieldResult.currentPrice}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Price Difference</div>
                    <div className={`text-xl font-semibold flex items-center gap-1 ${
                      parseFloat(yieldResult.difference) >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {parseFloat(yieldResult.difference) >= 0 ? (
                        <TrendingUp className="h-5 w-5" />
                      ) : (
                        <TrendingDown className="h-5 w-5" />
                      )}
                      ZWL {yieldResult.difference} ({yieldResult.premium}%)
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      </div>
    </MarketPageHeader>
  );
};

export default BondPricing;

