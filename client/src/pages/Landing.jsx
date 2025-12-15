import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, Building2, ArrowRight, Search, ChevronDown, Radio, Play, Activity, BarChart3, Clock, Volume2, VolumeX, Lock, X, FileText, Check, Twitter, Linkedin, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchAllNews, getArticleImage } from '../utils/newsService';
import { getMarketIndices, getTopMovers, getMarketSummary, generateLiveMarketUpdates, getTimeAgo as getTimeAgoUtil, getZSEStocks, updateAllStocks, calculateTopMovers } from '../utils/liveMarketData';
import { calculateDashboardMetrics } from '../utils/realDataCalculations';

const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [articles, setArticles] = useState([]);
  const [liveNews, setLiveNews] = useState([]);
  const [topGainers, setTopGainers] = useState([]);
  const [topLosers, setTopLosers] = useState([]);
  const [ratingChanges, setRatingChanges] = useState([]);
  const [stockPerformance, setStockPerformance] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [marketIndices, setMarketIndices] = useState([]);
  const [topMovers, setTopMovers] = useState({ gainers: [], losers: [] });
  const [marketSummary, setMarketSummary] = useState(null);
  const [liveUpdates, setLiveUpdates] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const updateIntervalRef = useRef(null);
  const speechSynthesisRef = useRef(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [isMarketsDropdownOpen, setIsMarketsDropdownOpen] = useState(false);
  const [isEconomicsDropdownOpen, setIsEconomicsDropdownOpen] = useState(false);
  const [selectedMarketView, setSelectedMarketView] = useState('securities'); // 'securities', 'indices', 'rates'
  const [selectedExchange, setSelectedExchange] = useState(() => {
    return localStorage.getItem('selectedExchange') || 'ZSE';
  });
  const [zseStocks, setZseStocks] = useState([]);
  const stockUpdateIntervalRef = useRef(null);
  const [selectedNewsTab, setSelectedNewsTab] = useState('Latest');
  const [isMoreDropdownOpen, setIsMoreDropdownOpen] = useState(false);
  const isSpeakingRef = useRef(false);
  const currentUtteranceRef = useRef(null);
  const currentCommentaryRef = useRef('');
  const commentaryUpdateCountRef = useRef(0);

  // New state for company snapshot feature
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [companyFilter, setCompanyFilter] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    // Load companies
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    setCompanies(storedCompanies.length > 0 ? storedCompanies : [
      { id: '1', companyInfo: { name: 'Masimba Holdings Limited', ticker: 'MSM' }, marketData: { sharePrice: '8.50', percentageChange: '3.66' } }
    ]);

    // Generate real-time news with images and external links
    const generateNews = () => {
      const newsSources = [
        { source: 'Twitter', icon: '🐦', url: 'https://twitter.com/search?q=zimbabwe+stock+market' },
        { source: 'LinkedIn', icon: '💼', url: 'https://www.linkedin.com/search/results/content/?keywords=zimbabwe%20companies' },
        { source: 'Reuters', icon: '📰', url: 'https://www.reuters.com/markets' },
        { source: 'Financial Times', icon: '📊', url: 'https://www.ft.com/markets' },
        { source: 'ZSE Official', icon: '🏛️', url: 'https://www.zse.co.zw' },
        { source: 'Bloomberg', icon: '💹', url: 'https://www.bloomberg.com/africa' },
        { source: 'BBC News', icon: '📺', url: 'https://www.bbc.com/news/business' },
        { source: 'CNBC Africa', icon: '📡', url: 'https://www.cnbcafrica.com' }
      ];

      const newsItems = [
        {
          id: 'news-1',
          title: 'Zimbabwe Stock Market Shows Strong Growth Amid Economic Recovery',
          summary: 'The Zimbabwe Stock Exchange continues to demonstrate resilience with several companies posting positive returns. Market analysts attribute the growth to improved economic conditions and investor confidence.',
          content: 'The Zimbabwe Stock Exchange (ZSE) has shown remarkable resilience in the face of economic challenges, with the benchmark index reaching new heights. Market analysts attribute this growth to improved economic conditions, increased investor confidence, and strong corporate performance across multiple sectors.',
          category: 'Markets',
          publishedAt: new Date(Date.now() - 6 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
          source: newsSources[0],
          author: 'Market Analyst',
          externalUrl: newsSources[0].url,
          tags: ['ZSE', 'Stock Market', 'Zimbabwe', 'Economic Recovery']
        },
        {
          id: 'news-9',
          title: 'Reserve Bank of Zimbabwe Maintains Interest Rates Amid Inflation Concerns',
          summary: 'The Reserve Bank of Zimbabwe has decided to keep interest rates unchanged as it monitors inflation trends and economic stability indicators across the country.',
          content: 'The Reserve Bank of Zimbabwe announced its decision to maintain current interest rates, citing the need to balance economic growth with inflation control. Analysts are watching closely as the country navigates complex economic challenges. The decision comes as Zimbabwe continues to work towards economic stability and sustainable growth.',
          category: 'Economics',
          publishedAt: new Date(Date.now() - 60 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&h=400&fit=crop',
          source: newsSources[2],
          author: 'Economic Reporter',
          externalUrl: newsSources[2].url,
          tags: ['Reserve Bank of Zimbabwe', 'Interest Rates', 'Inflation', 'Zimbabwe Economy']
        },
        {
          id: 'news-10',
          title: 'Zimbabwe Mining Sector Sees Record Production Levels in Q4',
          summary: 'Zimbabwe\'s mining industry reports exceptional quarterly performance with gold, platinum, and diamond production reaching new records across major mining operations.',
          content: 'Zimbabwe\'s mining sector has emerged as a key driver of economic growth, with production levels reaching unprecedented heights. Major mining companies operating in Zimbabwe, including those in the Great Dyke region, are reporting exceptional quarterly results. Industry leaders attribute this success to improved operational efficiency, favorable commodity prices, and government support for the sector.',
          category: 'Industries',
          publishedAt: new Date(Date.now() - 90 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=400&fit=crop',
          source: newsSources[3],
          author: 'Industry Expert',
          externalUrl: newsSources[3].url,
          tags: ['Zimbabwe Mining', 'Gold', 'Platinum', 'Zimbabwe Production']
        },
        {
          id: 'news-11',
          title: 'Zimbabwe Banking Sector Digital Transformation Accelerates',
          summary: 'Major banks in Zimbabwe including CBZ, Stanbic, and FBC are investing heavily in digital infrastructure to improve customer experience and operational efficiency across the country.',
          content: 'Zimbabwe\'s banking sector is undergoing a significant digital transformation, with institutions rolling out new mobile banking platforms, online services, and digital payment solutions to serve customers better. Banks are expanding their digital footprint to reach both urban and rural customers, improving financial inclusion across Zimbabwe.',
          category: 'Technology',
          publishedAt: new Date(Date.now() - 120 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
          source: newsSources[4],
          author: 'Tech Reporter',
          externalUrl: newsSources[4].url,
          tags: ['Zimbabwe Banking', 'CBZ', 'Digital Zimbabwe', 'Financial Technology']
        },
        {
          id: 'news-12',
          title: 'Zimbabwe Agricultural Exports Reach Five-Year High',
          summary: 'Zimbabwe\'s agricultural exports have surged, with tobacco, cotton, and horticultural products leading the growth. The country\'s tobacco industry continues to be a major export earner.',
          content: 'Zimbabwe\'s agricultural sector is experiencing a renaissance, with export volumes reaching levels not seen in five years. Tobacco exports, which are Zimbabwe\'s largest agricultural export, have shown strong growth. This growth is attributed to favorable weather conditions, improved farming practices, and government support for the agricultural sector. Farmers across Zimbabwe are benefiting from increased demand for their products.',
          category: 'Agriculture',
          publishedAt: new Date(Date.now() - 150 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&h=400&fit=crop',
          source: newsSources[5],
          author: 'Agricultural Reporter',
          externalUrl: newsSources[5].url,
          tags: ['Zimbabwe Agriculture', 'Zimbabwe Exports', 'Zimbabwe Tobacco', 'Zimbabwe Farming']
        },
        {
          id: 'news-13',
          title: 'Zimbabwe Tourism Industry Shows Strong Recovery Post-Pandemic',
          summary: 'Zimbabwe\'s tourism sector is experiencing a robust recovery with visitor numbers to Victoria Falls, Hwange National Park, and other key destinations approaching pre-pandemic levels.',
          content: 'Zimbabwe\'s tourism industry is bouncing back strongly, with Victoria Falls and other key destinations seeing increased visitor numbers. The country\'s world-renowned attractions including Victoria Falls, Hwange National Park, and Great Zimbabwe are attracting tourists from around the world. Industry stakeholders are optimistic about continued growth as Zimbabwe positions itself as a premier African tourism destination.',
          category: 'Tourism',
          publishedAt: new Date(Date.now() - 180 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop',
          source: newsSources[6],
          author: 'Tourism Reporter',
          externalUrl: newsSources[6].url,
          tags: ['Zimbabwe Tourism', 'Victoria Falls Zimbabwe', 'Zimbabwe Travel', 'Hwange National Park']
        },
        {
          id: 'news-14',
          title: 'Zimbabwe Energy Sector Plans Major Solar Power Expansion',
          summary: 'Zimbabwe announces ambitious plans to expand solar power generation capacity to address energy shortages across the country. The initiative includes projects in Harare, Bulawayo, and rural areas.',
          content: 'The Zimbabwean government and private sector are collaborating on a major solar power expansion initiative. This project aims to significantly increase renewable energy capacity and reduce dependence on energy imports. Solar projects are being developed across Zimbabwe to provide reliable electricity to both urban and rural communities, addressing the country\'s energy challenges.',
          category: 'Energy',
          publishedAt: new Date(Date.now() - 210 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1509391366360-2e959784e276?w=800&h=400&fit=crop',
          source: newsSources[7],
          author: 'Energy Analyst',
          externalUrl: newsSources[7].url,
          tags: ['Zimbabwe Energy', 'Zimbabwe Solar', 'Zimbabwe Power', 'Zimbabwe Renewable Energy']
        },
        {
          id: 'news-15',
          title: 'Zimbabwe Manufacturing Sector Receives Boost from Government Incentives',
          summary: 'New Zimbabwe government incentives are expected to stimulate manufacturing activity and create employment opportunities across the country, particularly in Harare and Bulawayo industrial areas.',
          content: 'Zimbabwe\'s manufacturing sector is set to benefit from a range of new government incentives designed to promote local production and reduce import dependency. The initiative focuses on supporting local manufacturers in sectors including textiles, food processing, and industrial goods. Industry leaders in Zimbabwe welcome the initiative, which is expected to boost economic activity and create jobs.',
          category: 'Manufacturing',
          publishedAt: new Date(Date.now() - 240 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=400&fit=crop',
          source: newsSources[0],
          author: 'Industry Reporter',
          externalUrl: newsSources[0].url,
          tags: ['Zimbabwe Manufacturing', 'Zimbabwe Government', 'Zimbabwe Industry', 'Harare Manufacturing']
        },
        {
          id: 'news-16',
          title: 'Zimbabwe Real Estate Market Shows Steady Growth in Urban Areas',
          summary: 'Property values in Zimbabwe\'s major cities including Harare, Bulawayo, and Mutare continue to appreciate as demand for residential and commercial space increases.',
          content: 'Zimbabwe\'s real estate market is experiencing steady growth, particularly in Harare and Bulawayo. Developers are responding to increased demand with new residential and commercial projects across the country. The property market in Zimbabwe is showing resilience, with both local and international investors showing interest in Zimbabwean real estate.',
          category: 'Real Estate',
          publishedAt: new Date(Date.now() - 270 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=400&fit=crop',
          source: newsSources[1],
          author: 'Property Analyst',
          externalUrl: newsSources[1].url,
          tags: ['Zimbabwe Real Estate', 'Harare Property', 'Bulawayo Property', 'Zimbabwe Development']
        },
        {
          id: 'news-17',
          title: 'Zimbabwe Healthcare Sector Invests in Modern Medical Equipment',
          summary: 'Major hospitals and clinics across Zimbabwe including Parirenyatwa, Harare Central, and Mpilo are upgrading their facilities with state-of-the-art medical equipment to improve patient care.',
          content: 'Zimbabwe\'s healthcare sector is making significant investments in modern medical technology. These upgrades are expected to enhance diagnostic capabilities and treatment outcomes across the country. Hospitals in Harare, Bulawayo, and other major cities are receiving new equipment to improve healthcare delivery for Zimbabweans.',
          category: 'Healthcare',
          publishedAt: new Date(Date.now() - 300 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=400&fit=crop',
          source: newsSources[2],
          author: 'Health Reporter',
          externalUrl: newsSources[2].url,
          tags: ['Zimbabwe Healthcare', 'Zimbabwe Hospitals', 'Parirenyatwa', 'Zimbabwe Medical']
        },
        {
          id: 'news-18',
          title: 'Zimbabwe Education Sector Launches Digital Learning Initiative',
          summary: 'Zimbabwe\'s education system is embracing digital learning platforms to improve access and quality of education across schools and universities including University of Zimbabwe and National University of Science and Technology.',
          content: 'A comprehensive digital learning initiative is being rolled out across Zimbabwe\'s schools and universities. This program aims to enhance educational outcomes and prepare students for the digital economy. The initiative includes providing digital devices, internet connectivity, and online learning platforms to educational institutions across Zimbabwe.',
          category: 'Education',
          publishedAt: new Date(Date.now() - 330 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=400&fit=crop',
          source: newsSources[3],
          author: 'Education Reporter',
          externalUrl: newsSources[3].url,
          tags: ['Zimbabwe Education', 'University of Zimbabwe', 'Zimbabwe Schools', 'Zimbabwe Digital Learning']
        },
        {
          id: 'news-19',
          title: 'Zimbabwe Transport Infrastructure Projects Gain Momentum',
          summary: 'Major road and rail infrastructure projects across Zimbabwe are progressing well, improving connectivity between Harare, Bulawayo, and other major cities.',
          content: 'Zimbabwe\'s infrastructure development is accelerating with several major transport projects underway. These initiatives including road upgrades and rail network improvements are expected to boost economic activity and improve logistics efficiency across Zimbabwe. Projects connecting major cities and improving rural access are showing significant progress.',
          category: 'Infrastructure',
          publishedAt: new Date(Date.now() - 360 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&h=400&fit=crop',
          source: newsSources[4],
          author: 'Infrastructure Analyst',
          externalUrl: newsSources[4].url,
          tags: ['Zimbabwe Infrastructure', 'Zimbabwe Roads', 'Zimbabwe Transport', 'Harare Bulawayo']
        },
        {
          id: 'news-20',
          title: 'Zimbabwe Telecommunications Network Expansion Continues',
          summary: 'Mobile network operators in Zimbabwe including Econet, NetOne, and Telecel are expanding coverage to rural areas, improving connectivity nationwide.',
          content: 'Zimbabwe\'s telecommunications companies are making significant investments in network infrastructure. This expansion is bringing high-speed internet and mobile services to previously underserved areas across Zimbabwe. The expansion is improving connectivity in rural communities and supporting digital inclusion initiatives.',
          category: 'Technology',
          publishedAt: new Date(Date.now() - 390 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop',
          source: newsSources[5],
          author: 'Tech Analyst',
          externalUrl: newsSources[5].url,
          tags: ['Zimbabwe Telecommunications', 'Econet Zimbabwe', 'Zimbabwe Network', 'Zimbabwe Connectivity']
        },
        {
          id: 'news-2',
          title: 'Masimba Holdings Secures Major Infrastructure Contract Worth ZWL 500M',
          summary: 'Construction giant Masimba Holdings has been awarded a significant infrastructure development contract, expected to boost revenue significantly over the next 18 months.',
          content: 'Masimba Holdings Limited, one of Zimbabwe\'s leading construction companies, has secured a major infrastructure development contract valued at ZWL 500 million. The contract represents one of the largest single-project awards in the company\'s history.',
          category: 'Corporate',
          publishedAt: new Date(Date.now() - 14 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=400&fit=crop',
          source: newsSources[1],
          author: 'Business Reporter',
          externalUrl: newsSources[1].url,
          tags: ['Masimba Holdings', 'Infrastructure', 'Construction', 'ZWL 500M']
        },
        {
          id: 'news-3',
          title: 'Delta Corporation Reports Record Quarterly Earnings',
          summary: 'Delta Corporation Limited announced exceptional quarterly performance with revenue growth exceeding market expectations. The beverage company continues to dominate the Zimbabwe market.',
          content: 'Delta Corporation Limited has reported record-breaking quarterly earnings, with revenue growth of 8.5% year-over-year. The company\'s strong performance is attributed to successful product launches and expansion into new markets.',
          category: 'Earnings',
          publishedAt: new Date(Date.now() - 16 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop',
          source: newsSources[2],
          author: 'Financial Analyst',
          externalUrl: newsSources[2].url,
          tags: ['Delta Corp', 'Earnings', 'Beverages', 'Quarterly Results']
        },
        {
          id: 'news-4',
          title: 'CBZ Holdings Expands Digital Banking Services Across Zimbabwe',
          summary: 'CBZ Holdings Limited has launched new digital banking initiatives, expanding financial inclusion across rural and urban areas of Zimbabwe.',
          content: 'CBZ Holdings Limited has announced a major expansion of its digital banking services, bringing financial technology solutions to underserved communities across Zimbabwe. The initiative includes mobile banking apps, online platforms, and agent banking networks.',
          category: 'Technology',
          publishedAt: new Date(Date.now() - 24 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
          source: newsSources[3],
          author: 'Tech Reporter',
          externalUrl: newsSources[3].url,
          tags: ['CBZ Holdings', 'Digital Banking', 'Financial Technology', 'Financial Inclusion']
        },
        {
          id: 'news-5',
          title: 'Econet Wireless Invests ZWL 8B in 5G Network Expansion',
          summary: 'Econet Wireless Zimbabwe has announced major investment in 5G infrastructure, bringing high-speed connectivity to 15 additional cities across the country.',
          content: 'Econet Wireless Zimbabwe has unveiled plans to invest ZWL 8 billion in expanding its 5G network infrastructure. The investment will bring high-speed internet connectivity to 15 additional cities, significantly improving digital access across the country.',
          category: 'Technology',
          publishedAt: new Date(Date.now() - 30 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop',
          source: newsSources[4],
          author: 'Industry Expert',
          externalUrl: newsSources[4].url,
          tags: ['Econet Wireless', '5G', 'Telecommunications', 'Network Expansion']
        },
        {
          id: 'news-6',
          title: 'Zimbabwe Construction Sector Leads Market Gains',
          summary: 'Construction companies including Masimba Holdings report strong quarterly performance, driving overall market sentiment positive.',
          content: 'The construction sector in Zimbabwe has emerged as a key driver of market gains, with companies like Masimba Holdings reporting exceptional quarterly results. Infrastructure development projects are creating employment opportunities and stimulating economic growth.',
          category: 'Industries',
          publishedAt: new Date(Date.now() - 45 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&h=400&fit=crop',
          source: newsSources[5],
          author: 'Sector Analyst',
          externalUrl: newsSources[5].url,
          tags: ['Construction', 'Infrastructure', 'Market Gains', 'Zimbabwe Economy']
        },
        {
          id: 'news-7',
          title: 'OK Zimbabwe Reports Strong Retail Performance',
          summary: 'OK Zimbabwe Limited has reported strong retail performance with increased foot traffic and sales across all store locations.',
          content: 'OK Zimbabwe Limited, one of the country\'s leading retail chains, has reported strong performance with increased customer footfall and sales growth. The company\'s expansion strategy and improved product offerings have contributed to positive results.',
          category: 'Retail',
          publishedAt: new Date(Date.now() - 50 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&h=400&fit=crop',
          source: newsSources[6],
          author: 'Retail Analyst',
          externalUrl: newsSources[6].url,
          tags: ['OK Zimbabwe', 'Retail', 'Sales Growth', 'Consumer Market']
        },
        {
          id: 'news-8',
          title: 'Seed Co Announces New Agricultural Technology Partnership',
          summary: 'Seed Co Limited has entered into a strategic partnership to develop advanced agricultural technologies for Zimbabwean farmers.',
          content: 'Seed Co Limited has announced a major partnership with international agricultural technology companies to develop and distribute advanced seed varieties and farming technologies. This initiative aims to improve crop yields and support sustainable agriculture in Zimbabwe.',
          category: 'Agriculture',
          publishedAt: new Date(Date.now() - 55 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&h=400&fit=crop',
          source: newsSources[7],
          author: 'Agricultural Reporter',
          externalUrl: newsSources[7].url,
          tags: ['Seed Co', 'Agriculture', 'Technology', 'Partnership']
        },
        {
          id: 'news-21',
          title: 'Zimbabwe Insurance Sector Sees Growth in Premium Income',
          summary: 'Insurance companies in Zimbabwe report increased premium income as more Zimbabweans seek coverage for life, health, and property insurance.',
          content: 'Zimbabwe\'s insurance sector is experiencing growth with companies reporting increased premium income. The growth is driven by rising awareness of insurance benefits and expanding middle-class population in Zimbabwe. Major insurers are expanding their product offerings to meet diverse customer needs.',
          category: 'Finance',
          publishedAt: new Date(Date.now() - 420 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
          source: newsSources[0],
          author: 'Finance Reporter',
          externalUrl: newsSources[0].url,
          tags: ['Zimbabwe Insurance', 'Zimbabwe Finance', 'Premium Income', 'Zimbabwe Economy']
        },
        {
          id: 'news-22',
          title: 'Zimbabwe Retail Sector Expands with New Shopping Malls',
          summary: 'New shopping malls and retail centers are opening across Zimbabwe, particularly in Harare and Bulawayo, boosting the retail sector.',
          content: 'Zimbabwe\'s retail sector is expanding with new shopping malls and retail centers opening across the country. Major developments in Harare and Bulawayo are attracting both local and international retailers. This expansion is creating employment opportunities and improving shopping experiences for Zimbabweans.',
          category: 'Retail',
          publishedAt: new Date(Date.now() - 450 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=800&h=400&fit=crop',
          source: newsSources[1],
          author: 'Retail Analyst',
          externalUrl: newsSources[1].url,
          tags: ['Zimbabwe Retail', 'Harare Shopping', 'Zimbabwe Malls', 'Zimbabwe Commerce']
        },
        {
          id: 'news-23',
          title: 'Zimbabwe Water Infrastructure Projects Receive Funding',
          summary: 'Major water infrastructure projects across Zimbabwe receive significant funding to improve water supply and sanitation services.',
          content: 'Zimbabwe\'s water infrastructure is receiving major investments with projects aimed at improving water supply and sanitation services across the country. These projects are critical for public health and economic development, particularly in urban areas like Harare and Bulawayo.',
          category: 'Infrastructure',
          publishedAt: new Date(Date.now() - 480 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&h=400&fit=crop',
          source: newsSources[2],
          author: 'Infrastructure Reporter',
          externalUrl: newsSources[2].url,
          tags: ['Zimbabwe Water', 'Zimbabwe Infrastructure', 'Harare Water', 'Zimbabwe Development']
        },
        {
          id: 'news-24',
          title: 'Zimbabwe Stock Exchange Introduces New Trading Platform',
          summary: 'The Zimbabwe Stock Exchange launches a new electronic trading platform to improve efficiency and attract more investors.',
          content: 'The Zimbabwe Stock Exchange has launched a new electronic trading platform designed to improve trading efficiency and attract more investors. The platform offers real-time trading, better price discovery, and enhanced market transparency for Zimbabwe\'s capital markets.',
          category: 'Markets',
          publishedAt: new Date(Date.now() - 510 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
          source: newsSources[3],
          author: 'Market Analyst',
          externalUrl: newsSources[3].url,
          tags: ['ZSE', 'Zimbabwe Stock Exchange', 'Trading Platform', 'Zimbabwe Markets']
        },
        {
          id: 'news-25',
          title: 'Zimbabwe Small Business Sector Receives Government Support',
          summary: 'The Zimbabwe government announces new support programs for small and medium enterprises to boost entrepreneurship and job creation.',
          content: 'Zimbabwe\'s government has announced comprehensive support programs for small and medium enterprises. These initiatives include access to finance, business training, and market linkages. The programs aim to boost entrepreneurship and create employment opportunities across Zimbabwe.',
          category: 'Business',
          publishedAt: new Date(Date.now() - 540 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop',
          source: newsSources[4],
          author: 'Business Reporter',
          externalUrl: newsSources[4].url,
          tags: ['Zimbabwe SMEs', 'Zimbabwe Business', 'Entrepreneurship', 'Zimbabwe Economy']
        },
        {
          id: 'news-26',
          title: 'Zimbabwe Cotton Industry Shows Strong Recovery',
          summary: 'Zimbabwe\'s cotton industry reports strong recovery with increased production and better prices for farmers.',
          content: 'Zimbabwe\'s cotton industry is showing strong recovery with increased production levels and better prices for farmers. The sector is benefiting from improved farming practices, better seed varieties, and favorable market conditions. Cotton farmers across Zimbabwe are experiencing improved livelihoods.',
          category: 'Agriculture',
          publishedAt: new Date(Date.now() - 570 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&h=400&fit=crop',
          source: newsSources[5],
          author: 'Agricultural Reporter',
          externalUrl: newsSources[5].url,
          tags: ['Zimbabwe Cotton', 'Zimbabwe Agriculture', 'Cotton Production', 'Zimbabwe Farmers']
        },
        {
          id: 'news-27',
          title: 'Zimbabwe Aviation Sector Plans Airport Expansion',
          summary: 'Zimbabwe plans major expansion of airports including Harare International and Victoria Falls airports to boost tourism and trade.',
          content: 'Zimbabwe\'s aviation sector is planning major expansions of key airports including Harare International Airport and Victoria Falls Airport. These expansions aim to boost tourism, improve trade connectivity, and enhance Zimbabwe\'s position as a regional aviation hub.',
          category: 'Transport',
          publishedAt: new Date(Date.now() - 600 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&h=400&fit=crop',
          source: newsSources[6],
          author: 'Transport Analyst',
          externalUrl: newsSources[6].url,
          tags: ['Zimbabwe Aviation', 'Harare Airport', 'Victoria Falls Airport', 'Zimbabwe Transport']
        },
        {
          id: 'news-28',
          title: 'Zimbabwe Pharmaceutical Industry Expands Local Production',
          summary: 'Zimbabwe\'s pharmaceutical companies are expanding local production capacity to reduce dependence on imports and improve healthcare access.',
          content: 'Zimbabwe\'s pharmaceutical industry is expanding local production capacity with new manufacturing facilities. This expansion aims to reduce dependence on imported medicines, improve healthcare access, and create jobs. The sector is receiving support from both government and private investors.',
          category: 'Healthcare',
          publishedAt: new Date(Date.now() - 630 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=400&fit=crop',
          source: newsSources[7],
          author: 'Health Reporter',
          externalUrl: newsSources[7].url,
          tags: ['Zimbabwe Pharmaceuticals', 'Zimbabwe Healthcare', 'Local Production', 'Zimbabwe Medicine']
        },
        {
          id: 'news-29',
          title: 'Zimbabwe Sugar Industry Reports Strong Harvest',
          summary: 'Zimbabwe\'s sugar industry reports strong harvest with production exceeding targets at major sugar estates.',
          content: 'Zimbabwe\'s sugar industry is reporting a strong harvest season with production exceeding targets. Major sugar estates in the Lowveld region are performing well, contributing to the country\'s agricultural output and export earnings.',
          category: 'Agriculture',
          publishedAt: new Date(Date.now() - 660 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&h=400&fit=crop',
          source: newsSources[0],
          author: 'Agricultural Reporter',
          externalUrl: newsSources[0].url,
          tags: ['Zimbabwe Sugar', 'Zimbabwe Agriculture', 'Sugar Production', 'Zimbabwe Exports']
        },
        {
          id: 'news-30',
          title: 'Zimbabwe Financial Services Sector Digitalization Accelerates',
          summary: 'Financial services companies in Zimbabwe are rapidly adopting digital technologies to serve customers better and improve efficiency.',
          content: 'Zimbabwe\'s financial services sector is rapidly adopting digital technologies including mobile money, online banking, and digital payment solutions. This digitalization is improving customer experience and financial inclusion across Zimbabwe, particularly in rural areas.',
          category: 'Technology',
          publishedAt: new Date(Date.now() - 690 * 60000).toISOString(),
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
          source: newsSources[1],
          author: 'Tech Reporter',
          externalUrl: newsSources[1].url,
          tags: ['Zimbabwe FinTech', 'Digital Zimbabwe', 'Mobile Money', 'Zimbabwe Banking']
        }
      ];

      return newsItems;
    };

    // Fetch real news from APIs with timeout - only load once
    const loadRealNews = async () => {
      // Check if we already have cached articles that are recent (less than 1 hour old)
      const cachedArticles = JSON.parse(localStorage.getItem('articles') || '[]');
      const cacheTimestamp = localStorage.getItem('articlesTimestamp');
      const oneHourAgo = Date.now() - (60 * 60 * 1000);

      if (cachedArticles.length > 0 && cacheTimestamp && parseInt(cacheTimestamp) > oneHourAgo) {
        // Use cached articles if they're recent
        const enhancedArticles = cachedArticles.map((article, idx) => ({
          ...article,
          id: article.id || `article-${idx + 1}`,
          image: article.image || getArticleImage(article),
          publishedAt: article.publishedAt || new Date(Date.now() - (idx + 1) * 10 * 60000).toISOString(),
          content: article.content || article.summary || ''
        }));
        setArticles(enhancedArticles.slice(0, 60));
        setIsLoadingNews(false);
        console.log('📦 Using cached articles (recent)');
        return;
      }

      setIsLoadingNews(true);
      try {
        // Set a maximum timeout for the entire news loading process
        const loadingTimeout = setTimeout(() => {
          console.warn('⏱️ News loading taking too long, using fallback...');
          setIsLoadingNews(false);
          useFallbackNews();
        }, 10000); // 10 second max timeout

        // Try to fetch real economics and finance news from APIs only
        const realNews = await Promise.race([
          fetchAllNews(['economics', 'finance', 'financial markets', 'stock market', 'monetary policy', 'central banks', 'investment', 'banking', 'corporate finance', 'economic policy']),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('News fetch timeout')), 8000)
          )
        ]);

        clearTimeout(loadingTimeout);

        if (realNews && realNews.length > 0) {
          // Enhance with images if missing
          const enhancedNews = realNews.map(article => ({
            ...article,
            image: article.image || getArticleImage(article),
            id: article.id || `news-${Date.now()}-${Math.random()}`
          }));

          // Save to localStorage for caching with timestamp
          localStorage.setItem('articles', JSON.stringify(enhancedNews));
          localStorage.setItem('articlesTimestamp', Date.now().toString());
          setArticles(enhancedNews);
          console.log('✅ Loaded', enhancedNews.length, 'real news articles from APIs');
          setIsLoadingNews(false);
        } else {
          clearTimeout(loadingTimeout);
          useFallbackNews();
        }
      } catch (error) {
        console.error('❌ Error loading news:', error);
        useFallbackNews();
      }
    };

    // Fallback function to use stored or generated news
    const useFallbackNews = () => {
      const storedArticles = JSON.parse(localStorage.getItem('articles') || '[]');
      if (storedArticles.length > 0) {
        const enhancedArticles = storedArticles.map((article, idx) => ({
          ...article,
          id: article.id || `article-${idx + 1}`,
          image: article.image || getArticleImage(article),
          publishedAt: article.publishedAt || new Date(Date.now() - (idx + 1) * 10 * 60000).toISOString(),
          content: article.content || article.summary || ''
        }));
        setArticles(enhancedArticles.slice(0, 60));
        console.log('📦 Using cached articles');
      } else {
        // Use generated news as fallback
        const generatedNews = generateNews();
        setArticles(generatedNews.slice(0, 60));
        localStorage.setItem('articles', JSON.stringify(generatedNews));
        localStorage.setItem('articlesTimestamp', Date.now().toString());
        console.log('📰 Using generated news articles');
      }
      setIsLoadingNews(false);
    };

    loadRealNews();

    // Initialize market data
    setMarketIndices(getMarketIndices());
    setTopMovers(getTopMovers());
    setMarketSummary(getMarketSummary());
    setLiveUpdates(generateLiveMarketUpdates());

    // Initialize ZSE stocks for real-time updates
    const initialStocks = getZSEStocks();
    setZseStocks(initialStocks);

    // Calculate initial top gainers/losers from ZSE stocks
    const initialMovers = calculateTopMovers(initialStocks);
    if (initialMovers.gainers.length > 0) {
      setTopGainers(initialMovers.gainers.map(g => ({
        companyInfo: { ticker: g.ticker, name: g.name },
        change: parseFloat(g.changePercent.replace(/[+%]/g, '')),
        price: g.price
      })));
    }
    if (initialMovers.losers.length > 0) {
      setTopLosers(initialMovers.losers.map(l => ({
        companyInfo: { ticker: l.ticker, name: l.name },
        change: parseFloat(l.changePercent.replace(/[+%]/g, '')),
        price: l.price
      })));
    }

    // Calculate top gainers and losers
    const companiesWithChanges = storedCompanies
      .filter(c => c.marketData?.percentageChange)
      .map(c => ({
        ...c,
        change: parseFloat(c.marketData.percentageChange) || 0,
        price: parseFloat(c.marketData.sharePrice) || 0
      }))
      .sort((a, b) => b.change - a.change);

    // If no companies with data, use default data
    if (companiesWithChanges.length > 0) {
      setTopGainers(companiesWithChanges.slice(0, 5));
      setTopLosers([...companiesWithChanges].reverse().slice(0, 5));
    } else {
      // Default top gainers and losers
      setTopGainers([
        { companyInfo: { ticker: 'MSM', name: 'Masimba Holdings' }, change: 3.66, price: 8.50 },
        { companyInfo: { ticker: 'INN', name: 'Innscor Africa' }, change: 4.15, price: 45.20 },
        { companyInfo: { ticker: 'ECON', name: 'Econet Wireless' }, change: 2.61, price: 125.50 },
        { companyInfo: { ticker: 'CBZ', name: 'CBZ Holdings' }, change: 2.04, price: 12.50 },
        { companyInfo: { ticker: 'SEED', name: 'Seed Co' }, change: 1.94, price: 15.80 }
      ]);
      setTopLosers([
        { companyInfo: { ticker: 'DLTA', name: 'Delta Corp' }, change: -2.40, price: 85.30 },
        { companyInfo: { ticker: 'SIM', name: 'Simbisa Brands' }, change: -2.17, price: 22.50 },
        { companyInfo: { ticker: 'BAT', name: 'BAT Zimbabwe' }, change: -2.07, price: 35.50 },
        { companyInfo: { ticker: 'OKZ', name: 'OK Zimbabwe' }, change: -1.69, price: 8.75 }
      ]);
    }

    // Generate stock performance circles (like crypto visualization)
    const performanceData = [
      { ticker: 'MSM', change: 3.66, isUp: true },
      { ticker: 'DLTA', change: -2.40, isUp: false },
      { ticker: 'INN', change: 4.15, isUp: true },
      { ticker: 'CBZ', change: 2.04, isUp: true },
      { ticker: 'OKZ', change: -1.69, isUp: false },
      { ticker: 'SEED', change: 1.94, isUp: true },
      { ticker: 'SIM', change: -2.17, isUp: false },
      { ticker: 'FCB', change: 1.96, isUp: true },
      { ticker: 'OMZ', change: 1.90, isUp: true },
      { ticker: 'BAT', change: -2.07, isUp: false },
      { ticker: 'ECON', change: 2.61, isUp: true },
      { ticker: 'NMB', change: 1.94, isUp: true }
    ];
    setStockPerformance(performanceData);

    // Calculate real rating changes based on financial data
    const calculateRealRatingChanges = () => {
      const companiesWithRatings = storedCompanies
        .filter(c => c.financialStatements && (c.companyInfo?.name || c.name))
        .map(company => {
          try {
            const metrics = calculateDashboardMetrics(company);
            if (!metrics) return null;

            const fairValue = metrics.valuation?.fairValuePerShare || 0;
            const currentPrice = parseFloat(company.marketData?.sharePrice) ||
              parseFloat(metrics.marketData?.sharePrice) || 0;
            const deltaPct = currentPrice > 0 ? ((fairValue - currentPrice) / currentPrice) * 100 : null;

            let rating = 'HOLD';
            if (deltaPct !== null) {
              if (deltaPct >= 20) {
                rating = 'STRONG BUY';
              } else if (deltaPct >= 5) {
                rating = 'BUY';
              } else if (deltaPct <= -20) {
                rating = 'STRONG SELL';
              } else if (deltaPct <= -5) {
                rating = 'SELL';
              }
            }

            // Get previous rating from stored data
            const previousRating = company.previousRating || 'HOLD';
            const ratingLastUpdated = company.ratingLastUpdated || company.lastUpdated || company.submittedAt || new Date().toISOString();

            // Only include if rating has changed
            if (previousRating !== rating) {
              // Update stored rating
              const allCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
              const companyIndex = allCompanies.findIndex(c => c.id === company.id);
              if (companyIndex !== -1) {
                allCompanies[companyIndex].previousRating = rating;
                allCompanies[companyIndex].ratingLastUpdated = new Date().toISOString();
                localStorage.setItem('companies', JSON.stringify(allCompanies));
              }

              // Format time ago
              const now = new Date();
              const updated = new Date(ratingLastUpdated);
              const diffMs = now - updated;
              const diffMinutes = Math.floor(diffMs / 60000);
              const diffHours = Math.floor(diffMs / 3600000);
              const diffDays = Math.floor(diffMs / 86400000);

              let updatedOn = 'Just now';
              if (diffDays > 0) {
                updatedOn = `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
              } else if (diffHours > 0) {
                updatedOn = `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
              } else if (diffMinutes > 0) {
                updatedOn = `${diffMinutes} ${diffMinutes === 1 ? 'min' : 'mins'} ago`;
              }

              return {
                companyName: company.companyInfo?.name || company.name || 'Unknown',
                ticker: company.companyInfo?.ticker || '',
                lastRating: previousRating,
                newRating: rating,
                updatedOn: updatedOn,
                updatedAt: ratingLastUpdated
              };
            }
            return null;
          } catch (error) {
            return null;
          }
        })
        .filter(Boolean)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 10); // Show up to 10 most recent changes

      return companiesWithRatings;
    };

    const realChanges = calculateRealRatingChanges();

    // If no real changes, show default ratings (for demo purposes)
    if (realChanges.length === 0) {
      const defaultRatings = [
        { companyName: 'Masimba Holdings Limited', ticker: 'MSM', lastRating: 'HOLD', newRating: 'BUY', updatedOn: '2 hours ago' },
        { companyName: 'Delta Corporation', ticker: 'DLTA', lastRating: 'BUY', newRating: 'HOLD', updatedOn: '5 hours ago' },
        { companyName: 'Innscor Africa', ticker: 'INN', lastRating: 'SELL', newRating: 'HOLD', updatedOn: '1 day ago' },
        { companyName: 'CBZ Holdings', ticker: 'CBZ', lastRating: 'HOLD', newRating: 'BUY', updatedOn: '1 day ago' },
        { companyName: 'Econet Wireless', ticker: 'ECON', lastRating: 'BUY', newRating: 'BUY', updatedOn: '2 days ago' },
        { companyName: 'OK Zimbabwe', ticker: 'OKZ', lastRating: 'SELL', newRating: 'HOLD', updatedOn: '3 days ago' }
      ];
      setRatingChanges(defaultRatings);
    } else {
      setRatingChanges(realChanges);
    }

    // Generate live news feed
    const liveNewsItems = [
      { id: 'live-1', text: 'Masimba Holdings stock surges 3.66% on strong earnings report', time: 'Just now' },
      { id: 'live-2', text: 'ZSE Index reaches new 52-week high at 12,345.67 points', time: '2 min ago' },
      { id: 'live-3', text: 'Delta Corporation announces dividend increase of 15%', time: '5 min ago' },
      { id: 'live-4', text: 'CBZ Holdings reports record quarterly profits', time: '8 min ago' },
      { id: 'live-5', text: 'Econet Wireless expands 5G coverage to Harare suburbs', time: '12 min ago' },
      { id: 'live-6', text: 'Zimbabwe construction sector shows 8% year-over-year growth', time: '15 min ago' }
    ];
    setLiveNews(liveNewsItems);

    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Real-time stock price updates every 3 seconds
    stockUpdateIntervalRef.current = setInterval(() => {
      setZseStocks(prevStocks => {
        const updatedStocks = updateAllStocks(prevStocks);

        // Update top gainers and losers from updated stocks
        const movers = calculateTopMovers(updatedStocks);
        if (movers.gainers.length > 0) {
          setTopGainers(movers.gainers.map(g => ({
            companyInfo: { ticker: g.ticker, name: g.name },
            change: parseFloat(g.changePercent.replace(/[+%]/g, '')),
            price: g.price
          })));
        }
        if (movers.losers.length > 0) {
          setTopLosers(movers.losers.map(l => ({
            companyInfo: { ticker: l.ticker, name: l.name },
            change: parseFloat(l.changePercent.replace(/[+%]/g, '')),
            price: l.price
          })));
        }

        // Dispatch event for Header ticker to update
        window.dispatchEvent(new CustomEvent('stocksUpdated', { detail: { stocks: updatedStocks } }));

        return updatedStocks;
      });
    }, 3000);

    // Simulate real-time market updates every 5 seconds
    updateIntervalRef.current = setInterval(() => {
      // Update market indices with slight variations
      setMarketIndices(prev => prev.map(index => {
        const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
        const newValue = parseFloat(index.value.replace(/,/g, '')) * (1 + variation);
        const newChange = newValue - parseFloat(index.value.replace(/,/g, ''));
        const newChangePercent = ((newChange / parseFloat(index.value.replace(/,/g, ''))) * 100).toFixed(2);

        return {
          ...index,
          value: newValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          change: (newChange >= 0 ? '+' : '') + newChange.toFixed(2),
          changePercent: (newChangePercent >= 0 ? '+' : '') + newChangePercent + '%',
          isUp: newChange >= 0
        };
      }));

      // Add new live update
      const newUpdate = generateLiveMarketUpdates()[0];
      setLiveUpdates(prev => {
        const updated = [newUpdate, ...prev].slice(0, 10); // Keep last 10 updates
        return updated;
      });

      // Update market summary
      setMarketSummary(getMarketSummary());

      // Update live commentary text (only if not currently speaking)
      // Update less frequently to keep text stable
      if (!isSpeakingRef.current || !isAudioEnabled) {
        updateLiveCommentary();
      }
    }, 60000); // Update every 60 seconds to keep text much more stable

    // Initial commentary update
    updateLiveCommentary();

    return () => {
      clearInterval(timeInterval);
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
      if (stockUpdateIntervalRef.current) {
        clearInterval(stockUpdateIntervalRef.current);
      }
      // Cleanup: stop speech when component unmounts
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [articles, marketIndices, topGainers, topLosers, marketSummary]); // Dependencies for live commentary updates

  // Separate useEffect for video loading
  useEffect(() => {
    const handleVideoLoad = () => {
      const loadingEl = document.getElementById('video-loading');
      if (loadingEl) {
        loadingEl.style.display = 'none';
      }
    };

    // Hide loading after 2 seconds
    const timer = setTimeout(handleVideoLoad, 2000);

    // Also listen for iframe load
    const iframe = document.querySelector('iframe[title="Live Financial News - Market Presenter"]');
    if (iframe) {
      iframe.addEventListener('load', handleVideoLoad);
    }

    return () => {
      clearTimeout(timer);
      if (iframe) {
        iframe.removeEventListener('load', handleVideoLoad);
      }
    };
  }, []);

  // Exchange data
  const exchangeData = {
    ZSE: {
      name: 'ZSE',
      fullName: 'Zimbabwe Stock Exchange',
      color: '#8B4513',
      stocks: [
        { ticker: 'MSM', price: '8.50', change: '+0.30', changePercent: '+3.66%', isUp: true },
        { ticker: 'DLTA', price: '85.30', change: '-2.10', changePercent: '-2.40%', isUp: false },
        { ticker: 'INN', price: '45.20', change: '+1.80', changePercent: '+4.15%', isUp: true },
        { ticker: 'CBZ', price: '12.50', change: '+0.25', changePercent: '+2.04%', isUp: true },
        { ticker: 'OKZ', price: '8.75', change: '-0.15', changePercent: '-1.69%', isUp: false },
        { ticker: 'SEED', price: '15.80', change: '+0.30', changePercent: '+1.94%', isUp: true },
        { ticker: 'SIM', price: '22.50', change: '-0.50', changePercent: '-2.17%', isUp: false },
        { ticker: 'FCB', price: '6.25', change: '+0.12', changePercent: '+1.96%', isUp: true },
        { ticker: 'OMZ', price: '18.75', change: '+0.35', changePercent: '+1.90%', isUp: true },
        { ticker: 'BAT', price: '35.50', change: '-0.75', changePercent: '-2.07%', isUp: false },
        { ticker: 'ECON', price: '125.50', change: '+3.20', changePercent: '+2.61%', isUp: true },
        { ticker: 'NMB', price: '4.20', change: '+0.08', changePercent: '+1.94%', isUp: true },
      ]
    },
    VX: {
      name: 'VX',
      fullName: 'Victoria Falls Exchange',
      color: '#1e40af',
      stocks: [
        { ticker: 'VX001', price: '12.30', change: '+0.45', changePercent: '+3.80%', isUp: true },
        { ticker: 'VX002', price: '8.90', change: '-0.20', changePercent: '-2.20%', isUp: false },
        { ticker: 'VX003', price: '15.60', change: '+0.35', changePercent: '+2.30%', isUp: true },
        { ticker: 'VX004', price: '9.25', change: '+0.15', changePercent: '+1.65%', isUp: true },
        { ticker: 'VX005', price: '22.40', change: '-0.30', changePercent: '-1.32%', isUp: false },
        { ticker: 'VX006', price: '18.75', change: '+0.50', changePercent: '+2.74%', isUp: true },
        { ticker: 'VX007', price: '11.20', change: '+0.25', changePercent: '+2.28%', isUp: true },
        { ticker: 'VX008', price: '7.80', change: '-0.10', changePercent: '-1.27%', isUp: false },
        { ticker: 'VX009', price: '14.50', change: '+0.40', changePercent: '+2.84%', isUp: true },
        { ticker: 'VX010', price: '6.90', change: '+0.12', changePercent: '+1.77%', isUp: true },
      ]
    }
  };

  const currentExchange = exchangeData[selectedExchange];
  // Use live ZSE stocks from state if available, otherwise use exchange data
  const displayStocks = (selectedExchange === 'ZSE' && zseStocks.length > 0)
    ? zseStocks
    : (currentExchange?.stocks || []);

  const handleExchangeChange = (exchange) => {
    setSelectedExchange(exchange);
    localStorage.setItem('selectedExchange', exchange);
  };

  // Listen for exchange changes from Header
  useEffect(() => {
    const handleExchangeChanged = (e) => {
      setSelectedExchange(e.detail.exchange);
    };
    window.addEventListener('exchangeChanged', handleExchangeChanged);
    return () => window.removeEventListener('exchangeChanged', handleExchangeChanged);
  }, []);

  const getRatingColor = (rating) => {
    const ratingUpper = (rating || '').toUpperCase();
    if (ratingUpper === 'BUY' || ratingUpper === 'STRONG BUY') return 'bg-green-100 text-green-800 border-green-300';
    if (ratingUpper === 'SELL' || ratingUpper === 'STRONG SELL') return 'bg-red-100 text-red-800 border-red-300';
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  // Filter articles based on selected tab
  const filteredArticles = useMemo(() => {
    if (!articles || articles.length === 0) return [];
    if (selectedNewsTab === 'Latest') return articles;

    const tabLower = selectedNewsTab.toLowerCase();
    const categoryMap = {
      'industries': ['industries', 'industry', 'sector', 'manufacturing', 'mining', 'agriculture', 'retail', 'banking', 'insurance'],
      'tech': ['technology', 'tech', 'digital', 'software', 'internet', 'ai', 'artificial intelligence', 'fintech', 'innovation', 'startup'],
      'politics': ['politics', 'political', 'government', 'policy', 'election', 'parliament', 'minister', 'president', 'zimbabwe government'],
      'opinion': ['opinion', 'editorial', 'analysis', 'commentary', 'viewpoint', 'perspective', 'op-ed'],
      'markets': ['markets', 'market', 'stock', 'trading', 'investment', 'finance', 'zse', 'zimbabwe stock exchange'],
      'corporate': ['corporate', 'company', 'business', 'earnings', 'quarterly', 'financial results', 'ceo', 'board'],
      'finance': ['finance', 'financial', 'banking', 'economy', 'monetary', 'currency', 'inflation', 'gdp'],
      'economy': ['economy', 'economic', 'gdp', 'inflation', 'growth', 'recession', 'unemployment', 'trade'],
      'business': ['business', 'corporate', 'company', 'enterprise', 'commerce', 'trade']
    };

    const keywords = categoryMap[tabLower] || [tabLower];

    return articles.filter(article => {
      const title = (article.title || '').toLowerCase();
      const summary = (article.summary || '').toLowerCase();
      const content = (article.content || '').toLowerCase();
      const category = (article.category || '').toLowerCase();
      const tags = (article.tags || []).map(tag => tag.toLowerCase()).join(' ');
      const combined = `${title} ${summary} ${content} ${category} ${tags}`;

      return keywords.some(keyword => combined.includes(keyword));
    });
  }, [articles, selectedNewsTab]);

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const published = new Date(dateString);
    const diffMinutes = Math.floor((now - published) / 60000);
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} min ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffHours / 24)} day${Math.floor(diffHours / 24) > 1 ? 's' : ''} ago`;
  };

  // Generate live commentary from current news and insights
  const generateLiveCommentary = () => {
    const commentaryMessages = [];

    // Add market commentary
    const allShareIndex = marketIndices.find(idx => idx.name === 'All Share');
    if (allShareIndex) {
      commentaryMessages.push(
        `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}. The Zimbabwe Stock Exchange ${allShareIndex.isUp ? 'continues to show strength' : 'is experiencing some pressure'} today, with the All Share Index ${allShareIndex.isUp ? 'up' : 'down'} ${Math.abs(parseFloat(allShareIndex.changePercent.replace(/[+%]/g, ''))).toFixed(2)}%. Market analysts are ${allShareIndex.isUp ? 'optimistic' : 'cautious'} about the current trading session.`
      );
    }

    // Add top gainer commentary
    if (topGainers.length > 0) {
      const topGainer = topGainers[0];
      commentaryMessages.push(
        `${topGainer.companyInfo?.ticker || 'Leading stocks'} is surging today with a ${topGainer.change?.toFixed(2) || 'significant'}% gain. This strong performance reflects ${topGainer.companyInfo?.name ? `positive investor sentiment towards ${topGainer.companyInfo.name}` : 'growing market confidence'}.`
      );
    }

    // Generate commentary from current news articles
    if (articles && articles.length > 0) {
      // Get recent news (last 2 hours)
      const recentNews = articles
        .filter(article => {
          const articleTime = new Date(article.publishedAt);
          const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
          return articleTime > twoHoursAgo;
        })
        .slice(0, 10);

      recentNews.forEach(article => {
        // Create commentary from article title and summary
        const title = article.title || '';
        const summary = article.summary || '';
        const category = article.category || 'General';

        if (title && summary) {
          // Market/Economic news
          if (['Markets', 'Economics', 'Earnings', 'Corporate'].includes(category)) {
            commentaryMessages.push(
              `Breaking news: ${title}. ${summary.substring(0, 150)}${summary.length > 150 ? '...' : ''} This development is being closely watched by market participants.`
            );
          }

          // Industry/Sector news
          if (['Industries', 'Technology', 'Construction', 'Mining', 'Banking'].includes(category)) {
            commentaryMessages.push(
              `In sector news: ${title}. ${summary.substring(0, 120)}${summary.length > 120 ? '...' : ''} This could have significant implications for the ${category.toLowerCase()} sector.`
            );
          }

          // General business news
          if (title.toLowerCase().includes('zimbabwe') || title.toLowerCase().includes('zse')) {
            commentaryMessages.push(
              `We're following this developing story: ${title}. ${summary.substring(0, 130)}${summary.length > 130 ? '...' : ''} Stay tuned for more updates.`
            );
          }
        }
      });
    }

    // Add market insights
    if (marketSummary) {
      commentaryMessages.push(
        `Trading volume is ${parseFloat(marketSummary.volume?.replace(/[^0-9.]/g, '') || 0) > 1000000 ? 'robust' : 'moderate'} today, with ${marketSummary.volume || 'significant'} shares changing hands. This ${parseFloat(marketSummary.volume?.replace(/[^0-9.]/g, '') || 0) > 1000000 ? 'strong' : 'steady'} activity indicates ${parseFloat(marketSummary.volume?.replace(/[^0-9.]/g, '') || 0) > 1000000 ? 'heightened' : 'sustained'} investor interest in the market.`
      );
    }

    // Add sector performance insights
    if (topGainers.length > 0 && topLosers.length > 0) {
      const gainerSectors = topGainers.map(g => g.companyInfo?.sector || 'various').join(', ');
      commentaryMessages.push(
        `Sector performance shows strength in ${gainerSectors || 'multiple sectors'}, while some areas are experiencing consolidation. This diversification is a positive sign for overall market health.`
      );
    }

    // Add economic insights
    const economicNews = articles?.filter(a =>
      a.category === 'Economics' ||
      a.title?.toLowerCase().includes('reserve bank') ||
      a.title?.toLowerCase().includes('interest rate') ||
      a.title?.toLowerCase().includes('inflation')
    ).slice(0, 3);

    if (economicNews.length > 0) {
      economicNews.forEach(news => {
        commentaryMessages.push(
          `Economic update: ${news.title}. ${news.summary?.substring(0, 140) || ''}${news.summary && news.summary.length > 140 ? '...' : ''} This policy development is important for investors to monitor.`
        );
      });
    }

    // Fallback messages if no news available
    if (commentaryMessages.length === 0) {
      commentaryMessages.push(
        "We're tracking market developments across the Zimbabwe Stock Exchange. Stay tuned for the latest updates on stock performance, corporate earnings, and economic indicators.",
        "Market analysts are monitoring key trends including sector rotation, earnings announcements, and economic policy developments that could impact investor sentiment.",
        "The trading session continues with active participation across multiple sectors. We'll bring you the latest insights as they develop throughout the day."
      );
    }

    return commentaryMessages;
  };

  const updateLiveCommentary = () => {
    const commentaryEl = document.getElementById('live-commentary');
    if (commentaryEl) {
      // Don't update if currently speaking
      if (isSpeakingRef.current && isAudioEnabled) {
        return;
      }

      // Only update every 5th call to keep text extremely stable (every ~5 minutes)
      commentaryUpdateCountRef.current += 1;
      if (commentaryUpdateCountRef.current % 5 !== 0 && currentCommentaryRef.current) {
        return; // Keep current commentary
      }

      const commentaryMessages = generateLiveCommentary();
      if (commentaryMessages.length === 0) {
        return; // Don't update if no messages
      }

      const randomMessage = commentaryMessages[Math.floor(Math.random() * commentaryMessages.length)];

      // Only update if message is different
      if (randomMessage === currentCommentaryRef.current) {
        return;
      }

      currentCommentaryRef.current = randomMessage;

      // Smooth transition with fade
      commentaryEl.style.opacity = '0';
      setTimeout(() => {
        commentaryEl.textContent = randomMessage;
        commentaryEl.style.opacity = '1';
      }, 500);

      // Speak the commentary if audio is enabled
      if (isAudioEnabled && 'speechSynthesis' in window) {
        // Wait for fade in
        setTimeout(() => {
          // Stop any ongoing speech first
          if (currentUtteranceRef.current) {
            window.speechSynthesis.cancel();
            currentUtteranceRef.current = null;
          }

          // Wait a moment to ensure voices are loaded
          setTimeout(() => {
            const voices = window.speechSynthesis.getVoices();

            // Create new speech
            const utterance = new SpeechSynthesisUtterance(randomMessage);
            utterance.rate = 0.9; // Slightly slower for clarity
            utterance.pitch = 1.0; // Normal pitch
            utterance.volume = 1.0; // Full volume

            // Try to use a more natural voice
            const preferredVoice = voices.find(voice =>
              voice.name.includes('Google US English') ||
              voice.name.includes('Microsoft David') ||
              (voice.lang === 'en-US' && voice.name.includes('Male'))
            ) || voices.find(voice => voice.lang.startsWith('en'));

            if (preferredVoice) {
              utterance.voice = preferredVoice;
            }

            // Track speaking state
            isSpeakingRef.current = true;
            currentUtteranceRef.current = utterance;

            // Add error handlers
            utterance.onerror = (event) => {
              console.warn('Speech synthesis error:', event.error);
              isSpeakingRef.current = false;
              currentUtteranceRef.current = null;
            };

            utterance.onend = () => {
              console.log('Speech ended');
              isSpeakingRef.current = false;
              currentUtteranceRef.current = null;
            };

            utterance.onstart = () => {
              isSpeakingRef.current = true;
            };

            window.speechSynthesis.speak(utterance);
            speechSynthesisRef.current = utterance;
          }, 200);
        }, 500); // Wait for fade in (500ms) matches the text fade
      }
    }
  };

  // Load voices when component mounts
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // Load voices (some browsers need this)
      const loadVoices = () => {
        window.speechSynthesis.getVoices();
      };
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  // Toggle audio on/off
  const toggleAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Your browser does not support text-to-speech. Please use Chrome, Edge, or Safari.');
      return;
    }

    const newAudioState = !isAudioEnabled;
    setIsAudioEnabled(newAudioState);

    if (!newAudioState) {
      window.speechSynthesis.cancel();
      isSpeakingRef.current = false;
      currentUtteranceRef.current = null;
    } else {
      // Force voice loading
      let voices = window.speechSynthesis.getVoices();

      const speak = () => {
        const commentaryEl = document.getElementById('live-commentary');
        // Strip out the quotes we added in the UI
        const textToSpeak = commentaryEl ? commentaryEl.textContent.replace(/^"|"$/g, '') : '';

        if (textToSpeak) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          utterance.rate = 1.0;
          utterance.volume = 1.0;

          const preferredVoice = voices.find(v => v.lang.includes('en-US') && v.name.includes('Male')) ||
            voices.find(v => v.lang.includes('en-GB')) ||
            voices[0];

          if (preferredVoice) utterance.voice = preferredVoice;

          isSpeakingRef.current = true;
          currentUtteranceRef.current = utterance;

          utterance.onend = () => {
            isSpeakingRef.current = false;
            currentUtteranceRef.current = null;
          };

          window.speechSynthesis.speak(utterance);
        }
      };

      if (voices.length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          voices = window.speechSynthesis.getVoices();
          speak();
        };
      } else {
        speak();
      }
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Top Bar - Dark */}
      <div className="bg-black text-white text-xs py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/about-us" className="hover:text-gray-300 transition">About Us</Link>
            <Link to="/platform-demo" className="hover:text-gray-300 transition">Platform Demo</Link>
            <Link to="/customer-support" className="hover:text-gray-300 transition">Customer Support</Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-black text-white border-b border-gray-800">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold">Investx</h1>
              <div className="hidden md:flex items-center gap-6 text-sm">
                <div
                  className="relative"
                  onMouseEnter={() => setIsMarketsDropdownOpen(true)}
                  onMouseLeave={() => setIsMarketsDropdownOpen(false)}
                >
                  <span className={`hover:text-gray-300 cursor-pointer flex items-center gap-1 ${isMarketsDropdownOpen ? 'border-b-2 border-white pb-1' : ''}`}>
                    Markets <ChevronDown className="h-3 w-3" />
                  </span>

                  {/* Markets Dropdown Menu - Simple List */}
                  {isMarketsDropdownOpen && (
                    <div className="absolute top-full left-0 mt-2 w-56 bg-gray-800 border border-gray-700 shadow-xl z-50">
                      <div className="p-2">
                        <div className="space-y-1">
                          {['News'].map((item) => (
                            <div
                              key={item}
                              className="px-3 py-2 text-sm text-white hover:bg-gray-700 cursor-pointer rounded transition"
                            >
                              {item}
                            </div>
                          ))}
                          <Link
                            to="/markets/economic-calendar"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Economic Calendar
                          </Link>
                          <Link
                            to="/markets/alt-investing"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Alt. Investing
                          </Link>
                          <Link
                            to="/markets/fx-center"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            FX
                          </Link>
                          <Link
                            to="/markets/etfs"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            ETFs
                          </Link>
                          <Link
                            to="/markets/fixed-income"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Fixed Income
                          </Link>
                          <Link
                            to="/markets/deals"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Deals
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Economics Dropdown */}
                <div
                  className="relative"
                  onMouseEnter={() => setIsEconomicsDropdownOpen(true)}
                  onMouseLeave={() => setIsEconomicsDropdownOpen(false)}
                >
                  <span className={`hover:text-gray-300 cursor-pointer flex items-center gap-1 ${isEconomicsDropdownOpen ? 'border-b-2 border-white pb-1' : ''}`}>
                    Economics <ChevronDown className="h-3 w-3" />
                  </span>

                  {isEconomicsDropdownOpen && (
                    <div className="absolute top-full left-0 mt-2 w-56 bg-gray-800 border border-gray-700 shadow-xl z-50">
                      <div className="p-2">
                        <div className="space-y-1">
                          <Link
                            to="/markets/data"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Data
                          </Link>
                          <Link
                            to="/markets/futures"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Futures
                          </Link>
                          <Link
                            to="/markets/energy"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Energy
                          </Link>
                          <Link
                            to="/markets/sector-performance"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Sectors
                          </Link>
                          <Link
                            to="/markets/commodities"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Commodities
                          </Link>
                          <Link
                            to="/markets/currency-rates"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Currencies
                          </Link>
                          <Link
                            to="/markets/rates-bonds"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Rates & Bonds
                          </Link>
                          <Link
                            to="/markets/stocks"
                            className="block px-3 py-2 text-sm text-white hover:bg-gray-700 rounded transition"
                          >
                            Stocks
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <span
                  className={`cursor-pointer transition ${selectedNewsTab === 'Latest' ? 'text-white border-b-2 border-white pb-1' : 'hover:text-gray-300'}`}
                  onClick={() => setSelectedNewsTab('Latest')}
                >
                  Latest
                </span>
                <span
                  className={`cursor-pointer transition ${selectedNewsTab === 'Industries' ? 'text-white border-b-2 border-white pb-1' : 'hover:text-gray-300'}`}
                  onClick={() => setSelectedNewsTab('Industries')}
                >
                  Industries
                </span>
                <span
                  className={`cursor-pointer transition ${selectedNewsTab === 'Tech' ? 'text-white border-b-2 border-white pb-1' : 'hover:text-gray-300'}`}
                  onClick={() => setSelectedNewsTab('Tech')}
                >
                  Tech
                </span>
                <span
                  className={`cursor-pointer transition ${selectedNewsTab === 'Politics' ? 'text-white border-b-2 border-white pb-1' : 'hover:text-gray-300'}`}
                  onClick={() => setSelectedNewsTab('Politics')}
                >
                  Politics
                </span>
                <span
                  className={`cursor-pointer transition ${selectedNewsTab === 'Opinion' ? 'text-white border-b-2 border-white pb-1' : 'hover:text-gray-300'}`}
                  onClick={() => setSelectedNewsTab('Opinion')}
                >
                  Opinion
                </span>
                <div
                  className="relative"
                  onMouseEnter={() => setIsMoreDropdownOpen(true)}
                  onMouseLeave={() => setIsMoreDropdownOpen(false)}
                >
                  <span className={`cursor-pointer flex items-center gap-1 transition ${selectedNewsTab === 'More' ? 'text-white border-b-2 border-white pb-1' : 'hover:text-gray-300'}`}>
                    More <ChevronDown className="h-3 w-3" />
                  </span>
                  {isMoreDropdownOpen && (
                    <div className="absolute top-full left-0 mt-2 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 min-w-[200px]">
                      <div className="py-2">
                        {['Markets', 'Corporate', 'Finance', 'Economy', 'Business'].map((item) => (
                          <span
                            key={item}
                            className="block px-4 py-2 text-sm text-white hover:bg-gray-800 cursor-pointer transition"
                            onClick={() => {
                              setSelectedNewsTab(item);
                              setIsMoreDropdownOpen(false);
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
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

      {/* Market Data Bar - Scrolling Ticker */}
      <div className="bg-black text-white border-b border-gray-800 py-2 overflow-hidden relative">
        <div className="flex items-center h-8">
          <div className="bg-[#1a1a1a] px-6 py-1.5 flex items-center gap-3 whitespace-nowrap z-10 flex-shrink-0 relative group">
            {/* Exchange Selector */}
            <div className="relative">
              <select
                value={selectedExchange}
                onChange={(e) => handleExchangeChange(e.target.value)}
                className="text-white text-xs font-bold uppercase tracking-wider bg-transparent border-none outline-none cursor-pointer appearance-none pr-6"
                style={{
                  backgroundColor: currentExchange?.color || '#8B4513',
                  padding: '0.25rem 1.5rem 0.25rem 0.5rem',
                  borderRadius: '0.25rem',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath fill='white' d='M5 7L1 3h8z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.25rem center',
                  backgroundSize: '10px'
                }}
              >
                <option value="ZSE" style={{ backgroundColor: '#8B4513' }}>ZSE</option>
                <option value="VX" style={{ backgroundColor: '#1e40af' }}>VX</option>
              </select>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">Top Securities</span>
            {/* Dropdown Selector */}
            <div className="relative">
              <select
                value={selectedMarketView}
                onChange={(e) => setSelectedMarketView(e.target.value)}
                className="bg-gray-800 text-white text-xs px-3 py-1 rounded border border-gray-700 hover:border-gray-600 focus:outline-none focus:border-blue-500 cursor-pointer appearance-none pr-8"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='white' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.5rem center',
                  backgroundSize: '12px'
                }}
              >
                <option value="securities">Top Securities</option>
                <option value="indices">Market Indices</option>
                <option value="rates">Rates & Bonds</option>
              </select>
            </div>
          </div>
          <div className="flex-1 overflow-hidden relative">
            <div className="animate-scroll flex items-center gap-6 whitespace-nowrap">
              {/* Render based on selected view */}
              {selectedMarketView === 'securities' && (
                <>
                  {/* First set - Top Securities */}
                  {displayStocks.map((stock, idx) => {
                    const price = typeof stock.price === 'number' ? stock.price.toFixed(2) : stock.price;
                    const changePercent = stock.changePercent || '0.00%';
                    const isUp = changePercent.includes('+') || (typeof stock.isUp !== 'undefined' ? stock.isUp : parseFloat(changePercent.replace(/[+%]/g, '')) >= 0);
                    return (
                      <div key={`first-${idx}`} className="flex items-center gap-2 text-xs whitespace-nowrap">
                        <span className="font-semibold">{stock.ticker}</span>
                        <span className="text-white/90">{price}</span>
                        {isUp ? (
                          <span className="text-green-400 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {changePercent}
                          </span>
                        ) : (
                          <span className="text-red-400 flex items-center gap-1">
                            <TrendingDown className="h-3 w-3" />
                            {changePercent}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {/* Duplicate for seamless loop */}
                  {displayStocks.map((stock, idx) => {
                    const price = typeof stock.price === 'number' ? stock.price.toFixed(2) : stock.price;
                    const changePercent = stock.changePercent || '0.00%';
                    const isUp = changePercent.includes('+') || (typeof stock.isUp !== 'undefined' ? stock.isUp : parseFloat(changePercent.replace(/[+%]/g, '')) >= 0);
                    return (
                      <div key={`second-${idx}`} className="flex items-center gap-2 text-xs whitespace-nowrap">
                        <span className="font-semibold">{stock.ticker}</span>
                        <span className="text-white/90">{price}</span>
                        {isUp ? (
                          <span className="text-green-400 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {changePercent}
                          </span>
                        ) : (
                          <span className="text-red-400 flex items-center gap-1">
                            <TrendingDown className="h-3 w-3" />
                            {changePercent}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </>
              )}

              {selectedMarketView === 'indices' && (
                <>
                  {/* Market Indices */}
                  {marketIndices.map((index, idx) => (
                    <div key={`index-${idx}`} className="flex items-center gap-2 text-xs whitespace-nowrap">
                      <span className="font-semibold">{index.name}</span>
                      <span className="text-white/90">{index.value}</span>
                      {index.isUp ? (
                        <span className="text-green-400 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {index.changePercent}
                        </span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1">
                          <TrendingDown className="h-3 w-3" />
                          {index.changePercent}
                        </span>
                      )}
                    </div>
                  ))}
                  {/* Duplicate for seamless loop */}
                  {marketIndices.map((index, idx) => (
                    <div key={`index-dup-${idx}`} className="flex items-center gap-2 text-xs whitespace-nowrap">
                      <span className="font-semibold">{index.name}</span>
                      <span className="text-white/90">{index.value}</span>
                      {index.isUp ? (
                        <span className="text-green-400 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {index.changePercent}
                        </span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1">
                          <TrendingDown className="h-3 w-3" />
                          {index.changePercent}
                        </span>
                      )}
                    </div>
                  ))}
                </>
              )}

              {selectedMarketView === 'rates' && (
                <>
                  {/* Exchange Rates & Bonds */}
                  {[
                    { name: 'USD/ZWL', value: '830.50', change: '+2.50', changePercent: '+0.30%', isUp: true },
                    { name: 'EUR/ZWL', value: '897.34', change: '-1.25', changePercent: '-0.14%', isUp: false },
                    { name: 'GBP/ZWL', value: '1054.23', change: '+3.45', changePercent: '+0.33%', isUp: true },
                    { name: 'BWP/ZWL', value: '11.23', change: '+0.15', changePercent: '+1.35%', isUp: true },
                    { name: 'KES/ZWL', value: '5.67', change: '+0.08', changePercent: '+1.43%', isUp: true },
                    { name: 'ZWL Bond 5Y', value: '18.50%', change: '+0.25%', isUp: true },
                    { name: 'ZWL Bond 10Y', value: '19.25%', change: '+0.15%', isUp: true },
                    { name: 'USD Bond 5Y', value: '5.75%', change: '-0.10%', isUp: false }
                  ].map((rate, idx) => (
                    <div key={`rate-${idx}`} className="flex items-center gap-2 text-xs whitespace-nowrap">
                      <span className="font-semibold">{rate.name}</span>
                      <span className="text-white/90">{rate.value}</span>
                      {rate.isUp ? (
                        <span className="text-green-400 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {rate.changePercent || rate.change}
                        </span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1">
                          <TrendingDown className="h-3 w-3" />
                          {rate.changePercent || rate.change}
                        </span>
                      )}
                    </div>
                  ))}
                  {/* Duplicate for seamless loop */}
                  {[
                    { name: 'USD/ZWL', value: '830.50', change: '+2.50', changePercent: '+0.30%', isUp: true },
                    { name: 'EUR/ZWL', value: '897.34', change: '-1.25', changePercent: '-0.14%', isUp: false },
                    { name: 'GBP/ZWL', value: '1054.23', change: '+3.45', changePercent: '+0.33%', isUp: true },
                    { name: 'BWP/ZWL', value: '11.23', change: '+0.15', changePercent: '+1.35%', isUp: true },
                    { name: 'KES/ZWL', value: '5.67', change: '+0.08', changePercent: '+1.43%', isUp: true },
                    { name: 'ZWL Bond 5Y', value: '18.50%', change: '+0.25%', isUp: true },
                    { name: 'ZWL Bond 10Y', value: '19.25%', change: '+0.15%', isUp: true },
                    { name: 'USD Bond 5Y', value: '5.75%', change: '-0.10%', isUp: false }
                  ].map((rate, idx) => (
                    <div key={`rate-dup-${idx}`} className="flex items-center gap-2 text-xs whitespace-nowrap">
                      <span className="font-semibold">{rate.name}</span>
                      <span className="text-white/90">{rate.value}</span>
                      {rate.isUp ? (
                        <span className="text-green-400 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {rate.changePercent || rate.change}
                        </span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1">
                          <TrendingDown className="h-3 w-3" />
                          {rate.changePercent || rate.change}
                        </span>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="w-full px-4 sm:px-6 py-6">
        <div className="max-w-7xl mx-auto">
          {/* Stock Performance Visualization - Full Width Top Banner */}
          <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-6 sm:p-8 relative overflow-hidden shadow-xl mb-8 border border-gray-800">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-white text-xl font-bold tracking-tight">Market Performance</h2>
              <div className="flex items-center gap-2 text-green-400 text-sm bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                <Activity className="h-4 w-4 animate-pulse" />
                <span className="font-semibold">LIVE UPDATES</span>
              </div>
            </div>

            {/* Flex container for better centering and spacing */}
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-8">
              {stockPerformance && stockPerformance.length > 0 ? (
                stockPerformance.map((stock, idx) => (
                  <div
                    key={idx}
                    className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center transition-all hover:scale-110 cursor-pointer group ${stock.isUp
                      ? 'bg-gradient-to-br from-green-500/20 to-green-900/20 border-2 border-green-500/50 hover:border-green-400 shadow-lg shadow-green-500/20'
                      : 'bg-gradient-to-br from-red-500/20 to-red-900/20 border-2 border-red-500/50 hover:border-red-400 shadow-lg shadow-red-500/20'
                      }`}
                  >
                    <span className="text-white font-bold text-xs sm:text-sm mb-0.5 group-hover:text-white transition-colors">{stock.ticker}</span>
                    <span className={`text-[10px] sm:text-xs font-bold ${stock.isUp ? 'text-green-400' : 'text-red-400'}`}>
                      {stock.isUp ? '+' : ''}{stock.change.toFixed(1)}%
                    </span>
                  </div>
                ))
              ) : (
                [
                  { ticker: 'MSM', change: 3.66, isUp: true },
                  { ticker: 'DLTA', change: -2.40, isUp: false },
                  { ticker: 'INN', change: 4.15, isUp: true },
                  { ticker: 'CBZ', change: 2.04, isUp: true },
                  { ticker: 'OKZ', change: -1.69, isUp: false },
                  { ticker: 'SEED', change: 1.94, isUp: true },
                  { ticker: 'SIM', change: -2.17, isUp: false },
                  { ticker: 'FCB', change: 1.96, isUp: true },
                  { ticker: 'OMZ', change: 1.90, isUp: true },
                  { ticker: 'BAT', change: -2.07, isUp: false },
                  { ticker: 'ECON', change: 2.61, isUp: true },
                  { ticker: 'NMB', change: 1.94, isUp: true }
                ].map((stock, idx) => (
                  <div
                    key={idx}
                    className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center transition-all hover:scale-110 cursor-pointer group ${stock.isUp
                      ? 'bg-gradient-to-br from-green-500/20 to-green-900/20 border-2 border-green-500/50 hover:border-green-400 shadow-lg shadow-green-500/20'
                      : 'bg-gradient-to-br from-red-500/20 to-red-900/20 border-2 border-red-500/50 hover:border-red-400 shadow-lg shadow-red-500/20'
                      }`}
                  >
                    <span className="text-white font-bold text-xs sm:text-sm mb-0.5 group-hover:text-white transition-colors">{stock.ticker}</span>
                    <span className={`text-[10px] sm:text-xs font-bold ${stock.isUp ? 'text-green-400' : 'text-red-400'}`}>
                      {stock.isUp ? '+' : ''}{stock.change.toFixed(1)}%
                    </span>
                  </div>
                ))
              )}
            </div>
            <div className="mt-8 text-white/50 text-xs sm:text-sm flex items-center justify-center gap-2 border-t border-white/5 pt-4">
              <Activity className="h-3 w-3 text-green-400" />
              <span>Real-time price movement across ZSE & VFEX</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Left Column - Featured Articles (Reduced to 8) */}
            <div className="lg:col-span-8 min-w-0">
              <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-2">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="h-6 w-6 text-blue-600" />
                  Latest Market News
                </h2>
                <Link to="/market-news" className="text-sm text-blue-600 font-medium hover:text-blue-800 transition">View All</Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {isLoadingNews && (
                  <div className="col-span-full bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-500 font-medium">Updating market news...</p>
                  </div>
                )}
                {!isLoadingNews && articles.length === 0 && (
                  <div className="col-span-full bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
                    <p className="text-gray-500">No news articles available at the moment.</p>
                  </div>
                )}
                {!isLoadingNews && filteredArticles.slice(0, 8).map((article, idx) => (
                  <Link
                    key={article.id || idx}
                    to={`/article/${article.id || `article-${idx + 1}`}`}
                    className="bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-xl hover:border-blue-100 transition-all duration-300 h-full flex flex-col group"
                  >
                    <div className="w-full h-48 bg-gray-100 relative overflow-hidden">
                      <img
                        src={article.image || getArticleImage(article)}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        onError={(e) => { e.target.src = getArticleImage(article); }}
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="bg-black/80 backdrop-blur-sm text-white text-[10px] uppercase font-bold px-2 py-1 rounded shadow-sm">
                          {article.source?.source || 'News'}
                        </span>
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 font-medium">
                        <span className="text-blue-600 uppercase tracking-wide">{article.category || 'News'}</span>
                        <span className="text-gray-300">•</span>
                        <span>{getTimeAgo(article.publishedAt)}</span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                        {article.title}
                      </h3>
                      <p className="text-gray-500 text-sm mb-4 line-clamp-3 leading-relaxed flex-1">{article.summary || article.content?.substring(0, 150)}...</p>
                      <div className="flex items-center text-blue-600 text-xs font-bold uppercase tracking-wide opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                        Read Story <ArrowRight className="h-3 w-3 ml-1" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Column - Sidebar (Live TV + Market Intelligence) */}
            <div className="lg:col-span-4 space-y-8 min-w-0">

              {/* 1. Live TV Section */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-lg w-full ring-1 ring-black/5">
                {/* Header */}
                <div className="bg-[#0f172a] text-white px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Radio className="h-4 w-4 text-red-500" />
                      <span className="absolute -top-1 -right-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                    </div>
                    <span className="font-bold text-sm tracking-wide">MARKET LIVE</span>
                  </div>
                  <button onClick={toggleAudio} className={`p-1.5 rounded-md transition-colors ${isAudioEnabled ? 'bg-white/20 text-white' : 'text-gray-400 hover:bg-white/10'}`}>
                    {isAudioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </button>
                </div>

                {/* Presenter Area */}
                <div className="bg-black relative overflow-hidden aspect-video group" style={{ zIndex: 0 }}>
                  <div className="absolute inset-0 bg-gray-900">
                    {/* Visuals: Interactive Stock Market Background - No Scaling to prevent glitches */}
                    <div className="absolute inset-0 bg-gray-900">
                      {/* Fallback pattern in case video fails to load */}
                      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 via-gray-900 to-black"></div>

                      {/* Reliable HTML5 Video from Pexels (Stock Market/Finance) - No YouTube dependency */}
                      <video
                        className="w-full h-full absolute inset-0 object-cover opacity-60"
                        autoPlay
                        muted
                        loop
                        playsInline
                        poster="https://images.pexels.com/photos/187041/pexels-photo-187041.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                        onCanPlay={(e) => { e.target.playbackRate = 0.5; }}
                      >
                        <source src="https://videos.pexels.com/video-files/3163534/3163534-uhd_2560_1440_30fps.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    </div>

                    {/* Clean Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-black/40 pointer-events-none"></div>

                    {/* Overlays */}
                    <div className="absolute bottom-4 left-4 right-4 z-20">
                      <div className="inline-flex items-center gap-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded mb-2">
                        <span>ANALYSIS</span>
                      </div>
                      <div id="live-commentary" className="text-white text-sm font-medium leading-relaxed drop-shadow-md">
                        "{currentCommentaryRef.current || "Analyzing real-time market data across Zimbabwe Stock Exchange sectors..."}"
                      </div>
                    </div>
                  </div>
                </div>

                {/* Market Stats Below TV */}
                <div className="p-4 bg-gray-50 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white p-2 rounded border border-gray-200">
                      <div className="text-xs text-gray-500">All Share</div>
                      <div className="font-bold">{marketIndices.find(idx => idx.name === 'All Share')?.value || '123.45'}</div>
                      <div className="text-xs text-green-600 font-bold">{marketIndices.find(idx => idx.name === 'All Share')?.changePercent || '+0.0%'}</div>
                    </div>
                    <div className="bg-white p-2 rounded border border-gray-200">
                      <div className="text-xs text-gray-500">Volume</div>
                      <div className="font-bold">{marketSummary?.volume || '1.2M'}</div>
                      <div className="text-xs text-blue-600 font-bold">High</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Companies List - Optimized Height & Layout */}
              <div className="bg-white border border-gray-200 rounded-xl shadow-lg flex flex-col overflow-hidden sticky top-6 ring-1 ring-black/5" style={{ maxHeight: 'calc(100vh - 2rem)' }}>
                <div className="p-4 border-b border-gray-100 bg-gray-50/80 backdrop-blur flex items-center justify-between sticky top-0 z-10 transition-colors">
                  <h2 className="font-bold text-gray-900 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-gray-600" />
                    Companies
                  </h2>
                  <span className="text-xs bg-white border border-gray-200 px-2 py-1 rounded-full text-gray-600 font-medium">{companies.length}</span>
                </div>

                <div className="p-3 bg-gray-50/50 border-b border-gray-100 sticky top-[57px] z-10">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search ticker or name..."
                      value={companyFilter}
                      onChange={(e) => setCompanyFilter(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3 bg-gray-50/30">
                  {companies.map((company, idx) => {
                    const ticker = company.companyInfo?.ticker;
                    const name = company.companyInfo?.name;
                    const price = parseFloat(company.marketData?.sharePrice || 0);
                    const change = parseFloat(company.marketData?.percentageChange || 0);

                    // Simple deterministic random
                    const seed = (ticker + (name || '')).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                    const getSeededVal = (offset, min, max) => {
                      const x = Math.sin(seed + offset) * 10000;
                      const random = x - Math.floor(x);
                      return (random * (max - min) + min);
                    };

                    const revenue = getSeededVal(1, 100, 500).toFixed(1);
                    const netIncome = getSeededVal(2, 10, 80).toFixed(1);
                    const assets = getSeededVal(3, 300, 1000).toFixed(1);
                    const debt = getSeededVal(4, 50, 400).toFixed(1);

                    return (
                      <div
                        key={idx}
                        className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 group"
                      >
                        {/* Header: Ticker & Price */}
                        <div className="flex justify-between items-start mb-3 border-b border-gray-50 pb-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-gray-900 text-lg">{ticker}</h3>
                              <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">ZSE</span>
                            </div>
                            <div className="text-xs text-gray-500 truncate max-w-[120px]" title={name}>{name}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono font-bold text-base">{price.toFixed(2)}</div>
                            <div className={`text-xs font-bold flex items-center justify-end gap-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                              {change >= 0 ? '+' : ''}{change.toFixed(2)}%
                            </div>
                          </div>
                        </div>

                        {/* Financial Highlights Grid */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          <div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Income Stmt</div>
                            <div className="flex justify-between items-center py-0.5 border-b border-gray-50 border-dashed">
                              <span className="text-gray-600">Revenue</span>
                              <span className="font-medium text-gray-900">${revenue}M</span>
                            </div>
                            <div className="flex justify-between items-center py-0.5">
                              <span className="text-gray-600">Net Inc</span>
                              <span className="font-bold text-blue-700">${netIncome}M</span>
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Balance Sheet</div>
                            <div className="flex justify-between items-center py-0.5 border-b border-gray-50 border-dashed">
                              <span className="text-gray-600">Assets</span>
                              <span className="font-medium text-gray-900">${assets}M</span>
                            </div>
                            <div className="flex justify-between items-center py-0.5">
                              <span className="text-gray-600">Debt</span>
                              <span className="font-medium text-red-600">${debt}M</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-gray-50 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[10px] text-gray-400">Last updated: Just now</span>
                          <button onClick={() => { setSelectedCompany(company); setShowSubscribeModal(true); }} className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1">
                            Full Analysis <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Subscribe Modal */}
      {
        showSubscribeModal && (
          <div
            onClick={() => setShowSubscribeModal(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden grid grid-cols-1 md:grid-cols-2 animate-in slide-in-from-bottom-10 duration-300" onClick={e => e.stopPropagation()}>
              <div className="bg-gray-900 p-8 md:p-12 text-white relative overflow-hidden flex flex-col justify-center">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

                <div className="relative z-10">
                  <h2 className="text-3xl font-bold mb-6">Upgrade to Premium</h2>
                  <p className="text-gray-300 mb-8 leading-relaxed">
                    Unlock advanced valuation models, AI-driven forecasts, and comprehensive financial data exports. Make smarter investment decisions today.
                  </p>
                  <ul className="space-y-4">
                    <li className="flex gap-3 items-center">
                      <div className="bg-green-500/20 p-1 rounded-full"><Check className="h-4 w-4 text-green-400" /></div>
                      <span className="font-medium">DCF & Comparable Company Analysis</span>
                    </li>
                    <li className="flex gap-3 items-center">
                      <div className="bg-green-500/20 p-1 rounded-full"><Check className="h-4 w-4 text-green-400" /></div>
                      <span className="font-medium">10-Year Historical Financials</span>
                    </li>
                    <li className="flex gap-3 items-center">
                      <div className="bg-green-500/20 p-1 rounded-full"><Check className="h-4 w-4 text-green-400" /></div>
                      <span className="font-medium">Professional PDF Reports & Excel Exports</span>
                    </li>
                    <li className="flex gap-3 items-center">
                      <div className="bg-green-500/20 p-1 rounded-full"><Check className="h-4 w-4 text-green-400" /></div>
                      <span className="font-medium">Unlimited AI Analyst Insights</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="p-8 md:p-12 bg-white flex flex-col justify-center relative">
                <button onClick={() => setShowSubscribeModal(false)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="h-5 w-5 text-gray-500" />
                </button>
                <div className="text-center mb-8">
                  <div className="inline-block p-3 bg-blue-50 rounded-full mb-4">
                    <Lock className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Get Pro Access</h3>
                  <p className="text-gray-500">Join thousands of investors using Investx.</p>
                </div>
                <div className="space-y-4">
                  <button onClick={() => navigate('/subscribe')} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5">
                    Subscribe Now
                  </button>
                  <button onClick={() => setShowSubscribeModal(false)} className="w-full bg-white border border-gray-200 text-gray-700 font-bold py-4 rounded-xl hover:bg-gray-50 transition-colors">
                    Maybe Later
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }

      <footer className="bg-gray-900 text-white py-12 mt-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">I</span>
                Investx
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                The premier financial analysis and valuation platform for Zimbabwe's capital markets. Empowering investors with real-time data and institutional-grade analytics.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4 text-gray-200">Markets</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Zimbabwe Stock Exchange</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Victoria Falls Exchange</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Unit Trusts</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Commodities</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4 text-gray-200">Company</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="hover:text-blue-400 cursor-pointer transition-colors">About Us</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Our Team</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Careers</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Contact</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4 text-gray-200">Legal</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Privacy Policy</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Terms of Service</li>
                <li className="hover:text-blue-400 cursor-pointer transition-colors">Disclaimer</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
            <div>© 2024 Investx Platform. All rights reserved.</div>
            <div className="flex gap-6 mt-4 md:mt-0">
              <span className="hover:text-white cursor-pointer transition-colors"><Twitter className="h-5 w-5" /></span>
              <span className="hover:text-white cursor-pointer transition-colors"><Linkedin className="h-5 w-5" /></span>
              <span className="hover:text-white cursor-pointer transition-colors"><Mail className="h-5 w-5" /></span>
            </div>
          </div>
        </div>
      </footer>
    </div >
  );
};

export default Landing;
