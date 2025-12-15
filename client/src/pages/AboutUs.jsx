import { Link } from 'react-router-dom';
import { Building2, Target, Users, Award, TrendingUp, Globe } from 'lucide-react';

const AboutUs = () => {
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
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">About Investx</h1>
          <p className="text-xl text-gray-300 mb-8">
            Professional financial analysis and valuation platform for Zimbabwe companies
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Mission Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <Target className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Our Mission</h2>
          </div>
          <p className="text-lg text-gray-700 leading-relaxed mb-4">
            Investx is dedicated to providing comprehensive financial analysis and valuation tools 
            specifically designed for Zimbabwean companies. We empower investors, analysts, and 
            financial professionals with the data and insights they need to make informed decisions 
            in the Zimbabwe Stock Exchange and broader African markets.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed">
            Our platform combines real-time market data, advanced valuation models, and professional 
            financial analysis to deliver accurate, actionable intelligence for the Zimbabwean 
            financial ecosystem.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Real-Time Market Data</h3>
            <p className="text-gray-600">
              Access live stock prices, market indices, and trading data from the Zimbabwe Stock Exchange 
              and other African markets.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
            <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Building2 className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Advanced Valuation Models</h3>
            <p className="text-gray-600">
              Professional DCF analysis, ratio calculations, and multiple valuation methods to assess 
              company value accurately.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
            <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Award className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Professional Analysis</h3>
            <p className="text-gray-600">
              Comprehensive financial health scoring, credit analysis, and risk assessment tools 
              for thorough company evaluation.
            </p>
          </div>
        </div>

        {/* Values Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <Users className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border-l-4 border-blue-600 pl-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Accuracy</h3>
              <p className="text-gray-600">
                We ensure all financial data and calculations are precise and based on verified sources.
              </p>
            </div>
            <div className="border-l-4 border-green-600 pl-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Transparency</h3>
              <p className="text-gray-600">
                Clear methodologies and open communication about our analysis processes and data sources.
              </p>
            </div>
            <div className="border-l-4 border-purple-600 pl-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Innovation</h3>
              <p className="text-gray-600">
                Continuously improving our platform with new features and cutting-edge financial analysis tools.
              </p>
            </div>
            <div className="border-l-4 border-orange-600 pl-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Local Focus</h3>
              <p className="text-gray-600">
                Deep understanding of Zimbabwean and African markets, tailored to local business needs.
              </p>
            </div>
          </div>
        </div>

        {/* Coverage Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-8 mb-16">
          <div className="flex items-center gap-3 mb-6">
            <Globe className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Market Coverage</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Zimbabwe Stock Exchange (ZSE)</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Real-time stock prices and trading data</li>
                <li>• Market indices (All Share, Top 10, Mining, Industrial)</li>
                <li>• Company profiles and financial statements</li>
                <li>• Sector performance analysis</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">African Markets</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Cross-border market analysis</li>
                <li>• Regional economic indicators</li>
                <li>• Currency exchange rates</li>
                <li>• Commodities and futures markets</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gray-900 text-white rounded-lg p-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-gray-300 mb-6 text-lg">
            Join Investx today and unlock powerful financial analysis tools for Zimbabwean markets.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/subscribe"
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg text-white font-semibold transition"
            >
              Subscribe Now
            </Link>
            <Link
              to="/platform-demo"
              className="bg-white text-gray-900 hover:bg-gray-100 px-6 py-3 rounded-lg font-semibold transition"
            >
              View Demo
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

export default AboutUs;

