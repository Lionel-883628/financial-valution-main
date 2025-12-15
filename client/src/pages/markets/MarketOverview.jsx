import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';

const MarketOverview = () => {
  return (
    <MarketPageHeader 
      title="Market Overview"
      subtitle="Zimbabwe Stock Exchange market data and analysis"
      fullWidth={true}
    >
      <div className="w-full">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <p className="text-gray-600">Market overview content will be displayed here.</p>
        </div>
      </div>
    </MarketPageHeader>
  );
};

export default MarketOverview;
