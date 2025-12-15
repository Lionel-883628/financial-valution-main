import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';
import ValuationDetails from './pages/ValuationDetails';
import FinancialPerformance from './pages/FinancialPerformance';
import RatioAnalysis from './pages/RatioAnalysis';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import DataInputSheet from './pages/input-data/DataInputSheet';
import FinancialStatementsSheet from './pages/input-data/FinancialStatementsSheet';
import UploadData from './pages/upload-data/UploadData';
import WorkingCapitalSchedule from './pages/valuation/WorkingCapitalSchedule';
import CapExSchedule from './pages/valuation/CapExSchedule';
import MultipleValuationMethods from './pages/valuation/MultipleValuationMethods';
import FinancialForecasting from './pages/forecasting/FinancialForecasting';
import MetricAnalysis from './pages/MetricAnalysis';
import FinancialHealth from './pages/FinancialHealth';
import ArticleDetail from './pages/ArticleDetail';
import MarketOverview from './pages/markets/MarketOverview';
import StockScreener from './pages/markets/StockScreener';
import CompanyAnalysis from './pages/markets/CompanyAnalysis';
import SectorPerformance from './pages/markets/SectorPerformance';
import MarketIndices from './pages/markets/MarketIndices';
import GovernmentBonds from './pages/markets/GovernmentBonds';
import CorporateBonds from './pages/markets/CorporateBonds';
import YieldCurves from './pages/markets/YieldCurves';
import CreditAnalysis from './pages/markets/CreditAnalysis';
import BondPricing from './pages/markets/BondPricing';
import CurrencyRates from './pages/markets/CurrencyRates';
import FXAnalysis from './pages/markets/FXAnalysis';
import Commodities from './pages/markets/Commodities';
import EnergyMarkets from './pages/markets/EnergyMarkets';
import PreciousMetals from './pages/markets/PreciousMetals';
import RiskAnalysis from './pages/markets/RiskAnalysis';
import EconomicIndicators from './pages/markets/EconomicIndicators';
import Deals from './pages/markets/Deals';
import FixedIncome from './pages/markets/FixedIncome';
import ETFs from './pages/markets/ETFs';
import FXCenter from './pages/markets/FXCenter';
import AltInvesting from './pages/markets/AltInvesting';
import EconomicCalendar from './pages/markets/EconomicCalendar';
import Stocks from './pages/markets/Stocks';
import RatesBonds from './pages/markets/RatesBonds';
import Futures from './pages/markets/Futures';
import Data from './pages/markets/Data';
import AboutUs from './pages/AboutUs';
import PlatformDemo from './pages/PlatformDemo';
import CustomerSupport from './pages/CustomerSupport';
import Subscribe from './pages/Subscribe';
import { initializeMockData } from './utils/mockData';

function AppRoutes() {
  // Protected Route Component - must be inside AppRoutes to access AuthProvider
  const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();
    
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    
    return children;
  };

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/article/:id" element={<ArticleDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/about-us" element={<AboutUs />} />
      <Route path="/platform-demo" element={<PlatformDemo />} />
      <Route path="/customer-support" element={<CustomerSupport />} />
      <Route path="/subscribe" element={<Subscribe />} />

      {/* Public Market Pages - Standalone, no layout */}
      <Route path="/markets/overview" element={<MarketOverview />} />
      <Route path="/markets/stock-screener" element={<StockScreener />} />
      <Route path="/markets/company-analysis" element={<CompanyAnalysis />} />
      <Route path="/markets/sector-performance" element={<SectorPerformance />} />
      <Route path="/markets/indices" element={<MarketIndices />} />
      <Route path="/markets/government-bonds" element={<GovernmentBonds />} />
      <Route path="/markets/corporate-bonds" element={<CorporateBonds />} />
      <Route path="/markets/yield-curves" element={<YieldCurves />} />
      <Route path="/markets/credit-analysis" element={<CreditAnalysis />} />
      <Route path="/markets/bond-pricing" element={<BondPricing />} />
      <Route path="/markets/currency-rates" element={<CurrencyRates />} />
      <Route path="/markets/fx-analysis" element={<FXAnalysis />} />
      <Route path="/markets/commodities" element={<Commodities />} />
      <Route path="/markets/energy" element={<EnergyMarkets />} />
      <Route path="/markets/precious-metals" element={<PreciousMetals />} />
      <Route path="/markets/risk-analysis" element={<RiskAnalysis />} />
      <Route path="/markets/economic-indicators" element={<EconomicIndicators />} />
      <Route path="/markets/deals" element={<Deals />} />
      <Route path="/markets/fixed-income" element={<FixedIncome />} />
      <Route path="/markets/etfs" element={<ETFs />} />
      <Route path="/markets/fx-center" element={<FXCenter />} />
      <Route path="/markets/alt-investing" element={<AltInvesting />} />
      <Route path="/markets/economic-calendar" element={<EconomicCalendar />} />
      <Route path="/markets/stocks" element={<Stocks />} />
      <Route path="/markets/rates-bonds" element={<RatesBonds />} />
      <Route path="/markets/futures" element={<Futures />} />
      <Route path="/markets/data" element={<Data />} />

      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="valuation" element={<ValuationDetails />} />
        <Route path="financial-performance" element={<FinancialPerformance />} />
        <Route path="ratio-analysis" element={<RatioAnalysis />} />
        <Route path="reports" element={<Reports />} />
        <Route path="profile" element={<Profile />} />
        <Route path="data-input" element={<DataInputSheet />} />
        <Route path="financial-statements" element={<FinancialStatementsSheet />} />
        <Route path="upload" element={<UploadData />} />
              <Route path="working-capital" element={<WorkingCapitalSchedule />} />
              <Route path="capex-schedule" element={<CapExSchedule />} />
              <Route path="valuation-methods" element={<MultipleValuationMethods />} />
              <Route path="forecasting" element={<FinancialForecasting />} />
              <Route path="metric-analysis" element={<MetricAnalysis />} />
              <Route path="financial-health" element={<FinancialHealth />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  // Initialize mock data on app load
  useEffect(() => {
    initializeMockData();
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
