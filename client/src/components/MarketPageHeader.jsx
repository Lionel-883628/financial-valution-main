import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const MarketPageHeader = ({ title, subtitle, children, fullWidth = true }) => {
  return (
    <div className="min-h-screen bg-gray-50 w-full">
      {/* Simple Header */}
      <header className="bg-black text-white border-b border-gray-800 w-full">
        <div className={`${fullWidth ? 'w-full' : 'max-w-7xl mx-auto'} px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/" 
                className="flex items-center gap-2 hover:text-gray-300 transition"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Home</span>
              </Link>
              <span className="text-gray-500">|</span>
              <Link to="/" className="text-xl font-bold hover:text-gray-300 transition">
                Investx
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="hover:text-gray-300 transition">Sign In</Link>
              <Link
                to="/subscribe"
                className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded transition"
              >
                Subscribe
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <div className={`${fullWidth ? 'w-full' : 'max-w-7xl mx-auto'} px-6 py-8`}>
        {title && (
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
            {subtitle && <p className="text-gray-600">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export default MarketPageHeader;

