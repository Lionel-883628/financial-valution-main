import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, BarChart3, Building2, TrendingUp, FileText, Calculator, ArrowRight, Check } from 'lucide-react';

const PlatformDemo = () => {
  const [selectedFeature, setSelectedFeature] = useState('dashboard');

  const features = {
    dashboard: {
      title: 'Dashboard Overview',
      description: 'Comprehensive financial dashboard with real-time metrics and company insights.',
      highlights: [
        'Real-time market data integration',
        'Key financial ratios and metrics',
        'Valuation summary and fair value calculations',
        'Performance charts and visualizations'
      ]
    },
    valuation: {
      title: 'DCF Valuation',
      description: 'Advanced discounted cash flow analysis with customizable assumptions.',
      highlights: [
        '10-year cash flow projections',
        'WACC calculation and sensitivity analysis',
        'Terminal value calculations',
        'Fair value per share estimates'
      ]
    },
    analysis: {
      title: 'Financial Analysis',
      description: 'Deep dive into company financial health and performance metrics.',
      highlights: [
        'Financial health scoring',
        'Ratio analysis and benchmarking',
        'Credit analysis and risk assessment',
        'Growth and profitability trends'
      ]
    },
    markets: {
      title: 'Market Data',
      description: 'Real-time market data, indices, and sector performance analysis.',
      highlights: [
        'Live stock prices and trading data',
        'Market indices and benchmarks',
        'Sector performance tracking',
        'Top gainers and losers'
      ]
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-black text-white border-b border-gray-800">
        <div className="w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold hover:text-gray-300 transition">
              Investx
            </Link>
            <div className="flex items-center gap-4">
              <Link 
                to="/login" 
                className="text-sm hover:text-gray-300 transition px-3 py-1 rounded hover:bg-gray-800"
              >
                Sign In
              </Link>
              <Link
                to="/subscribe"
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-medium transition"
              >
                Subscribe
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Play className="h-12 w-12" />
            <h1 className="text-5xl font-bold">Platform Demo</h1>
          </div>
          <p className="text-xl text-blue-100 mb-8">
            Explore the powerful features of Investx - Your comprehensive financial analysis platform
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Feature Tabs */}
        <div className="mb-12">
          <div className="flex flex-wrap gap-4 border-b border-gray-200">
            {Object.keys(features).map((key) => (
              <button
                key={key}
                onClick={() => setSelectedFeature(key)}
                className={`px-6 py-3 font-semibold transition ${
                  selectedFeature === key
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {features[key].title}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Feature Display */}
        <div className="bg-white border border-gray-200 rounded-lg p-8 mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                {features[selectedFeature].title}
              </h2>
              <p className="text-lg text-gray-700 mb-6">
                {features[selectedFeature].description}
              </p>
              <ul className="space-y-3">
                {features[selectedFeature].highlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center min-h-[300px]">
              <div className="text-center">
                <BarChart3 className="h-24 w-24 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-semibold">Interactive Demo Preview</p>
                <p className="text-sm text-gray-500 mt-2">Sign up to access full features</p>
              </div>
            </div>
          </div>
        </div>

        {/* Key Features Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Building2 className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Company Analysis</h3>
              <p className="text-gray-600 text-sm">
                Comprehensive company profiles with financial statements and performance metrics
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Calculator className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Valuation Tools</h3>
              <p className="text-gray-600 text-sm">
                Multiple valuation methods including DCF, comparable companies, and asset-based
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Market Data</h3>
              <p className="text-gray-600 text-sm">
                Real-time stock prices, indices, and market performance tracking
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
              <div className="bg-orange-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <FileText className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Reports & Insights</h3>
              <p className="text-gray-600 text-sm">
                Generate professional reports and get AI-powered financial insights
              </p>
            </div>
          </div>
        </div>

        {/* Use Cases */}
        <div className="bg-gray-50 rounded-lg p-8 mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Who Uses Investx?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Investment Analysts</h3>
              <p className="text-gray-600">
                Conduct thorough company valuations and financial analysis for investment decisions
              </p>
            </div>
            <div className="bg-white rounded-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Portfolio Managers</h3>
              <p className="text-gray-600">
                Monitor portfolio performance and identify investment opportunities in ZSE markets
              </p>
            </div>
            <div className="bg-white rounded-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Financial Advisors</h3>
              <p className="text-gray-600">
                Provide clients with professional analysis and recommendations based on accurate data
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg p-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Experience Investx?</h2>
          <p className="text-blue-100 mb-6 text-lg">
            Start your free trial or subscribe to unlock all features
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/subscribe"
              className="bg-white text-blue-600 hover:bg-gray-100 px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2"
            >
              Get Started <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/about-us"
              className="bg-blue-700 hover:bg-blue-800 px-6 py-3 rounded-lg font-semibold transition"
            >
              Learn More
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="w-full px-6">
          <div className="max-w-6xl mx-auto text-center text-sm text-gray-400">
            © 2024 Investx Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PlatformDemo;

