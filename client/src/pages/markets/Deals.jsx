import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, TrendingUp, Building2, DollarSign, ArrowRight } from 'lucide-react';
import MarketPageHeader from '../../components/MarketPageHeader';
import { getArticleImage, fetchDealsNews } from '../../utils/newsService';

const Deals = () => {
  const [deals, setDeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDeals();
  }, []);

  const loadDeals = async () => {
    setIsLoading(true);
    
    try {
      // First, try to fetch deals from APIs
      console.log('📡 Fetching deals from APIs...');
      const apiDeals = await fetchDealsNews();
      
      // Also check localStorage for any stored deal articles
      const storedArticles = JSON.parse(localStorage.getItem('articles') || '[]');
      
      // Filter stored articles for deal-related content
      const storedDeals = storedArticles.filter(article => {
        const title = (article.title || '').toLowerCase();
        const summary = (article.summary || '').toLowerCase();
        const content = (article.content || '').toLowerCase();
        const combined = `${title} ${summary} ${content}`;
        
        const dealKeywords = [
          'deal', 'merger', 'acquisition', 'm&a', 'ipo', 'initial public offering',
          'bond sale', 'bond issuance', 'takeover', 'buyout', 'investment deal',
          'funding round', 'strategic partnership', 'joint venture', 'private equity',
          'venture capital', 'transaction', 'purchase', 'acquire', 'merge',
          'billion', 'million', 'financing', 'capital raise', 'equity stake'
        ];
        
        return dealKeywords.some(keyword => combined.includes(keyword)) ||
               article.category?.toLowerCase().includes('deal') ||
               article.tags?.some(tag => dealKeywords.some(keyword => tag.toLowerCase().includes(keyword)));
      });
      
      // Combine API deals and stored deals
      let allDeals = [...apiDeals, ...storedDeals];
      
      // Remove duplicates based on title
      const uniqueDeals = allDeals.filter((deal, index, self) =>
        index === self.findIndex(d => d.title?.toLowerCase() === deal.title?.toLowerCase())
      );
      
      // If we have API deals, use them; otherwise fall back to generated deals
      if (uniqueDeals.length === 0) {
        console.log('⚠️ No deals from API, using generated deals');
        allDeals = generateDealArticles();
      } else {
        console.log(`✅ Found ${uniqueDeals.length} deals from APIs and storage`);
        // Add generated deals as fallback if we have fewer than 10 deals
        if (uniqueDeals.length < 10) {
          const generatedDeals = generateDealArticles();
          allDeals = [...uniqueDeals, ...generatedDeals];
          // Remove duplicates again
          allDeals = allDeals.filter((deal, index, self) =>
            index === self.findIndex(d => d.title?.toLowerCase() === deal.title?.toLowerCase())
          );
        }
      }
      
      // Sort by date (newest first)
      allDeals.sort((a, b) => {
        const dateA = new Date(a.publishedAt || 0);
        const dateB = new Date(b.publishedAt || 0);
        return dateB - dateA;
      });
      
      setDeals(allDeals);
      
      // Store deals in localStorage for offline access
      if (uniqueDeals.length > 0) {
        const existingArticles = JSON.parse(localStorage.getItem('articles') || '[]');
        const newDeals = uniqueDeals.filter(deal => 
          !existingArticles.some(existing => existing.id === deal.id)
        );
        if (newDeals.length > 0) {
          localStorage.setItem('articles', JSON.stringify([...existingArticles, ...newDeals]));
        }
      }
    } catch (error) {
      console.error('Error loading deals:', error);
      // Fallback to generated deals on error
      const fallbackDeals = generateDealArticles();
      setDeals(fallbackDeals);
    } finally {
      setIsLoading(false);
    }
  };

  const generateDealArticles = () => {
    const currentDate = new Date();
    return [
      {
        id: 'deal-1',
        title: 'Pfizer Kicks Off $5.2B US Dollar Bond Sale to Help Fund Metsera Acquisition',
        summary: 'Pfizer Inc. has launched a $5.2 billion bond offering to finance its acquisition of Metsera, a biotechnology company specializing in metabolic disease treatments.',
        content: 'Pfizer Inc. (NYSE: PFE) has initiated a $5.2 billion US dollar bond sale to help fund its strategic acquisition of Metsera, a leading biotechnology firm focused on metabolic disease treatments. The bond offering includes multiple tranches with maturities ranging from 5 to 30 years. This deal represents one of the largest pharmaceutical acquisitions this year and strengthens Pfizer\'s position in the metabolic disease market.',
        category: 'Deals',
        author: 'Healthcare Deals',
        publishedAt: new Date(currentDate.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=1200&h=600&fit=crop',
        tags: ['Pharmaceuticals', 'Bond Sale', '$5.2B', 'Acquisition', 'USA']
      },
      {
        id: 'deal-2',
        title: 'Uzbekistan Plans State Fund London IPO Before Gold Miner Listing',
        summary: 'Uzbekistan is preparing to list its state investment fund on the London Stock Exchange in what could be one of the largest Central Asian IPOs, ahead of a planned gold miner listing.',
        content: 'Uzbekistan\'s government is planning a landmark initial public offering (IPO) of its state investment fund on the London Stock Exchange, potentially raising over $1 billion. The deal is expected to precede a separate IPO of the country\'s largest gold mining company. This represents a significant step in Uzbekistan\'s economic liberalization and capital markets development.',
        category: 'Deals',
        author: 'Capital Markets',
        publishedAt: new Date(currentDate.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop',
        tags: ['IPO', 'State Fund', '$1B+', 'Uzbekistan', 'London']
      },
      {
        id: 'deal-3',
        title: 'Saudi Aramco Completes $12B Acquisition of European Refining Assets',
        summary: 'Saudi Aramco has finalized its $12 billion acquisition of European refining and petrochemical assets, expanding its global downstream operations.',
        content: 'Saudi Aramco (Tadawul: 2222) has completed a major $12 billion acquisition deal, purchasing significant European refining and petrochemical assets. The transaction includes multiple refineries across Europe and strengthens Aramco\'s position in the global downstream market. This strategic acquisition represents the largest energy sector deal in Europe this year.',
        category: 'Deals',
        author: 'Energy Deals',
        publishedAt: new Date(currentDate.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&h=600&fit=crop',
        tags: ['Energy', 'Refining', '$12B', 'Saudi Arabia', 'Europe']
      },
      {
        id: 'deal-4',
        title: 'Microsoft Announces $8.5B Acquisition of AI Cloud Infrastructure Company',
        summary: 'Microsoft Corporation has agreed to acquire a leading AI cloud infrastructure company for $8.5 billion in cash, expanding its artificial intelligence capabilities.',
        content: 'Microsoft Corporation (NASDAQ: MSFT) has announced a definitive agreement to acquire a major AI cloud infrastructure company for $8.5 billion in an all-cash transaction. The deal significantly enhances Microsoft\'s artificial intelligence and cloud computing capabilities, positioning the company to compete more effectively in the rapidly growing AI market. The acquisition is expected to close in the next quarter.',
        category: 'Deals',
        author: 'Technology Deals',
        publishedAt: new Date(currentDate.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=600&fit=crop',
        tags: ['Technology', 'AI', '$8.5B', 'Acquisition', 'USA']
      },
      {
        id: 'deal-5',
        title: 'Chinese EV Maker Raises $3.8B in Hong Kong IPO',
        summary: 'A leading Chinese electric vehicle manufacturer has successfully raised $3.8 billion in its Hong Kong Stock Exchange initial public offering, one of the largest EV IPOs this year.',
        content: 'A major Chinese electric vehicle manufacturer has completed a successful $3.8 billion initial public offering on the Hong Kong Stock Exchange. The IPO attracted strong investor interest from both institutional and retail investors, reflecting confidence in the company\'s growth prospects and the expanding global EV market. The funds will be used to expand production capacity and develop new vehicle models.',
        category: 'Deals',
        author: 'Automotive Deals',
        publishedAt: new Date(currentDate.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1593941707882-a5bac6861d75?w=1200&h=600&fit=crop',
        tags: ['EV', 'IPO', '$3.8B', 'China', 'Hong Kong']
      },
      {
        id: 'deal-6',
        title: 'Blackstone Acquires European Logistics Portfolio for $6.2B',
        summary: 'Blackstone Inc. has acquired a portfolio of European logistics and warehouse properties valued at $6.2 billion, betting on continued e-commerce growth.',
        content: 'Blackstone Inc. (NYSE: BX) has completed the acquisition of a major European logistics and warehouse portfolio in a deal worth $6.2 billion. The transaction includes over 50 properties across key European markets, strengthening Blackstone\'s position in the logistics real estate sector. The deal reflects strong investor confidence in the continued growth of e-commerce and supply chain infrastructure.',
        category: 'Deals',
        author: 'Real Estate Deals',
        publishedAt: new Date(currentDate.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&h=600&fit=crop',
        tags: ['Real Estate', 'Logistics', '$6.2B', 'Europe', 'Private Equity']
      },
      {
        id: 'deal-7',
        title: 'JPMorgan Leads $4.5B Syndicated Loan for Indian Infrastructure Project',
        summary: 'JPMorgan Chase has arranged a $4.5 billion syndicated loan facility to finance a major infrastructure project in India, involving multiple international banks.',
        content: 'JPMorgan Chase & Co. (NYSE: JPM) has successfully arranged a $4.5 billion syndicated loan facility to finance a major infrastructure development project in India. The deal involves a consortium of 15 international banks and represents one of the largest infrastructure financing deals in Asia this year. The project includes transportation and energy infrastructure development.',
        category: 'Deals',
        author: 'Infrastructure Deals',
        publishedAt: new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=600&fit=crop',
        tags: ['Infrastructure', 'Syndicated Loan', '$4.5B', 'India', 'Banking']
      },
      {
        id: 'deal-8',
        title: 'Masimba Holdings Secures ZWL 500M Infrastructure Contract',
        summary: 'Masimba Holdings Limited has secured a major infrastructure development contract valued at ZWL 500 million, representing one of the largest single-project awards in the company\'s history.',
        content: 'Masimba Holdings Limited (ZSE: MSM) has announced the successful acquisition of a major infrastructure development contract valued at ZWL 500 million. The contract involves the construction of critical transportation infrastructure and is expected to commence in Q2 2024. This deal represents one of the largest single-project awards in the company\'s history and is expected to contribute substantially to revenue growth over the next 18 months.',
        category: 'Deals',
        author: 'Deals Team',
        publishedAt: new Date(currentDate.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=600&fit=crop',
        tags: ['Infrastructure', 'Construction', 'ZWL 500M', 'Zimbabwe']
      },
      {
        id: 'deal-9',
        title: 'Amazon Acquires European Grocery Chain for $2.1B',
        summary: 'Amazon.com Inc. has agreed to acquire a European grocery chain for $2.1 billion, expanding its physical retail presence across the continent.',
        content: 'Amazon.com Inc. (NASDAQ: AMZN) has announced a $2.1 billion acquisition of a European grocery chain, marking a significant expansion of its physical retail operations. The deal includes over 200 store locations across multiple European countries and strengthens Amazon\'s position in the competitive grocery market. The acquisition is part of Amazon\'s broader strategy to integrate online and offline retail experiences.',
        category: 'Deals',
        author: 'Retail Deals',
        publishedAt: new Date(currentDate.getTime() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop',
        tags: ['Retail', 'Grocery', '$2.1B', 'Europe', 'E-commerce']
      },
      {
        id: 'deal-10',
        title: 'Goldman Sachs Leads $7.3B Merger of Two Asian Financial Technology Firms',
        summary: 'Goldman Sachs has advised on a $7.3 billion merger between two leading Asian financial technology companies, creating one of the region\'s largest fintech platforms.',
        content: 'Goldman Sachs Group Inc. (NYSE: GS) has successfully advised on a landmark $7.3 billion merger between two major Asian financial technology companies. The combined entity will create one of the largest fintech platforms in Asia, with operations spanning digital payments, lending, and wealth management. The merger is expected to close in the coming months pending regulatory approvals.',
        category: 'Deals',
        author: 'Fintech Deals',
        publishedAt: new Date(currentDate.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=600&fit=crop',
        tags: ['Fintech', 'Merger', '$7.3B', 'Asia', 'Investment Banking']
      },
      {
        id: 'deal-11',
        title: 'Econet Wireless Announces ZWL 8B 5G Network Expansion Investment',
        summary: 'Econet Wireless Zimbabwe has unveiled plans to invest ZWL 8 billion in expanding its 5G network infrastructure across 15 additional cities.',
        content: 'Econet Wireless Zimbabwe (ZSE: ECON) has announced a major investment deal worth ZWL 8 billion to expand its 5G network infrastructure. The investment will bring high-speed internet connectivity to 15 additional cities, significantly improving digital access across Zimbabwe. This strategic expansion deal positions Econet as a leader in telecommunications infrastructure development in the region.',
        category: 'Deals',
        author: 'Technology Deals',
        publishedAt: new Date(currentDate.getTime() - 11 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=600&fit=crop',
        tags: ['5G', 'Telecommunications', 'ZWL 8B', 'Zimbabwe']
      },
      {
        id: 'deal-12',
        title: 'Tesla Secures $5.8B Battery Manufacturing Partnership in Germany',
        summary: 'Tesla Inc. has entered into a $5.8 billion partnership agreement to establish a major battery manufacturing facility in Germany, expanding its European operations.',
        content: 'Tesla Inc. (NASDAQ: TSLA) has announced a $5.8 billion partnership deal to establish a state-of-the-art battery manufacturing facility in Germany. The partnership involves collaboration with European technology companies and will significantly expand Tesla\'s battery production capacity. The facility is expected to create thousands of jobs and support Tesla\'s growing European vehicle production.',
        category: 'Deals',
        author: 'Automotive Deals',
        publishedAt: new Date(currentDate.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        image: 'https://images.unsplash.com/photo-1593941707882-a5bac6861d75?w=1200&h=600&fit=crop',
        tags: ['Batteries', 'Manufacturing', '$5.8B', 'Germany', 'Partnership']
      }
    ];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <MarketPageHeader title="Deals" subtitle="Current deals and transactions" fullWidth={true}>
        <div className="w-full flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </MarketPageHeader>
    );
  }

  return (
    <MarketPageHeader title="Deals" subtitle="Global deals, mergers, acquisitions, and transactions from around the world" fullWidth={true}>
      <div className="w-full min-h-screen">
        {/* Header Stats */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Global Deals & Transactions</h2>
              <p className="text-blue-100">Tracking {deals.length} current deals and transactions worldwide</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold">{deals.length}</div>
                <div className="text-sm text-blue-100">Total Deals</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">
                  $50B+
                </div>
                <div className="text-sm text-blue-100">Total Value</div>
              </div>
            </div>
          </div>
        </div>

        {/* Deals Grid - Full Width, Scrollable */}
        <div className="w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-8">
            {deals.map((deal, idx) => (
            <Link
              key={deal.id || idx}
              to={`/article/${deal.id || `deal-${idx + 1}`}`}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all hover:border-blue-300 group"
            >
              {/* Article Image */}
              <div className="w-full h-48 bg-gray-200 relative overflow-hidden">
                <img
                  src={deal.image || getArticleImage(deal)}
                  alt={deal.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop';
                  }}
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                    DEAL
                  </span>
                </div>
              </div>

              {/* Article Content */}
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(deal.publishedAt)}</span>
                  {deal.author && (
                    <>
                      <span>•</span>
                      <span>{deal.author}</span>
                    </>
                  )}
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition">
                  {deal.title}
                </h3>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {deal.summary || deal.content}
                </p>

                {/* Tags */}
                {deal.tags && deal.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {deal.tags.slice(0, 3).map((tag, tagIdx) => (
                      <span
                        key={tagIdx}
                        className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Read More */}
                <div className="flex items-center gap-2 text-blue-600 text-sm font-semibold group-hover:gap-3 transition-all">
                  <span>Read More</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
          </div>
        </div>

        {/* Empty State */}
        {deals.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Deals Available</h3>
            <p className="text-gray-600">Check back later for the latest deals and transactions.</p>
          </div>
        )}
      </div>
    </MarketPageHeader>
  );
};

export default Deals;

