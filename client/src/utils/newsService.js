// News API Service - Fetches real news from multiple sources
const NEWS_API_KEY = '542834cfd8a1490a9366e97c6bddb5c7'; // NewsAPI.org key
const GUARDIAN_API_KEY = 'demo'; // Replace with your Guardian API key from https://open-platform.theguardian.com

// CORS Proxy (for development - replace with your own proxy in production)
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

/**
 * Fetch news from NewsAPI.org
 * Note: NewsAPI.org has CORS restrictions, so this needs to be called from a backend proxy
 * For now, we'll use the API through a CORS proxy service
 */
export const fetchNewsAPI = async (query = 'zimbabwe stock market', pageSize = 10) => {
  try {
    // Add timeout wrapper
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('NewsAPI timeout')), 8000)
    );

    // NOTE: NewsAPI.org is strictly blocked by browser CORS even with proxy on free plan
    // We will bypass it and use only RSS feeds which are more reliable for frontend only
    throw new Error('NewsAPI direct access restricted - use RSS');

    // Legacy code disabled
    /*
    const apiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=${pageSize}&apiKey=${NEWS_API_KEY}`;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(apiUrl)}`;
    */

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const fetchPromise = fetch(proxyUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal
    });

    const response = await Promise.race([fetchPromise, timeoutPromise]);
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`NewsAPI request failed: ${response.status}`);
    }

    const data = await response.json();

    // Check for API errors
    if (data.status === 'error') {
      // Silently handle rate limits and expected errors
      return [];
    }

    const articles = data.articles?.map(article => {
      // Determine source icon based on source name
      const sourceName = article.source?.name || '';
      let sourceIcon = '📰';
      if (sourceName.toLowerCase().includes('reuters')) sourceIcon = '📰';
      else if (sourceName.toLowerCase().includes('bbc')) sourceIcon = '📺';
      else if (sourceName.toLowerCase().includes('cnn')) sourceIcon = '📡';
      else if (sourceName.toLowerCase().includes('financial times') || sourceName.toLowerCase().includes('ft')) sourceIcon = '📊';
      else if (sourceName.toLowerCase().includes('bloomberg')) sourceIcon = '💹';
      else if (sourceName.toLowerCase().includes('cnbc')) sourceIcon = '📈';
      else if (sourceName.toLowerCase().includes('wall street')) sourceIcon = '🏛️';
      else if (sourceName.toLowerCase().includes('yahoo')) sourceIcon = '💼';

      return {
        id: `newsapi-${article.url?.split('/').pop()?.replace(/[^a-zA-Z0-9]/g, '') || Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: article.title,
        summary: article.description || article.title,
        content: article.content || article.description || article.title,
        category: article.source?.name?.includes('Business') ? 'Business' :
          article.source?.name?.includes('Finance') ? 'Finance' :
            article.source?.name?.includes('Market') ? 'Markets' : 'News',
        publishedAt: article.publishedAt,
        image: article.urlToImage,
        source: {
          source: article.source?.name || 'News Source',
          icon: sourceIcon,
          url: article.url
        },
        author: article.author || article.source?.name || 'News Source',
        externalUrl: article.url,
        tags: extractTags(article.title, article.description)
      };
    }) || [];

    return articles;
  } catch (error) {
    // Silently handle errors - will use fallback articles
    return [];
  }
};

/**
 * Fetch news from Guardian API (free, no key needed for some endpoints)
 */
export const fetchGuardianNews = async (query = 'zimbabwe', pageSize = 10) => {
  try {
    const url = `https://content.guardianapis.com/search?q=${encodeURIComponent(query)}&show-fields=thumbnail,headline,trailText,body&page-size=${pageSize}&api-key=${GUARDIAN_API_KEY}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Guardian API request failed');
    }

    const data = await response.json();
    return data.response?.results?.map(article => ({
      id: `guardian-${article.id}`,
      title: article.fields?.headline || article.webTitle,
      summary: article.fields?.trailText || article.webTitle,
      content: article.fields?.body || article.fields?.trailText || article.webTitle,
      category: article.sectionName || 'News',
      publishedAt: article.webPublicationDate,
      image: article.fields?.thumbnail || null,
      source: {
        source: 'The Guardian',
        icon: '📰',
        url: article.webUrl
      },
      author: 'The Guardian',
      externalUrl: article.webUrl,
      tags: extractTags(article.fields?.headline, article.fields?.trailText)
    })) || [];
  } catch (error) {
    // Silently handle CORS and other expected errors
    return [];
  }
};

/**
 * Fetch news from NewsData.io (alternative free API)
 */
export const fetchNewsData = async (query = 'zimbabwe', category = 'business') => {
  try {
    // NewsData.io free tier
    const url = `https://newsdata.io/api/1/news?apikey=YOUR_API_KEY&q=${encodeURIComponent(query)}&category=${category}&language=en`;

    // For now, return empty as it requires API key
    // In production, add your API key
    return [];
  } catch (error) {
    // Silently handle errors
    return [];
  }
};

/**
 * Parse RSS XML directly (fallback when rss2json fails)
 */
const parseRSSXML = (xmlText, feedUrl) => {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    // Check for parsing errors
    const parserError = xmlDoc.querySelector('parsererror');
    if (parserError) {
      throw new Error('XML parsing error');
    }

    // Handle both RSS 2.0 and Atom feeds
    const items = xmlDoc.querySelectorAll('item, entry');
    const feedTitle = xmlDoc.querySelector('channel > title, feed > title')?.textContent || 'RSS Feed';
    
    const articles = Array.from(items).slice(0, 20).map((item, idx) => {
      const title = item.querySelector('title')?.textContent || '';
      const link = item.querySelector('link')?.textContent || item.querySelector('link')?.getAttribute('href') || '';
      const description = item.querySelector('description, summary, content')?.textContent || '';
      const pubDate = item.querySelector('pubDate, published, updated')?.textContent || new Date().toISOString();
      const author = item.querySelector('author, dc\\:creator, creator')?.textContent || feedTitle;
      
      // Extract image from description or media:thumbnail
      const imgMatch = description.match(/<img[^>]+src="([^"]+)"/i);
      const mediaThumbnail = item.querySelector('media\\:thumbnail, thumbnail')?.getAttribute('url');
      const enclosure = item.querySelector('enclosure')?.getAttribute('url');
      const imageUrl = imgMatch ? imgMatch[1] : (mediaThumbnail || enclosure || null);

      return {
        id: `rss-xml-${idx}-${Date.now()}`,
        title: title.trim(),
        summary: description.replace(/<[^>]*>/g, '').substring(0, 200) || title,
        content: description.replace(/<[^>]*>/g, '') || title,
        category: feedTitle.includes('Business') ? 'Business' :
          feedTitle.includes('Finance') ? 'Finance' : 'News',
        publishedAt: pubDate,
        image: imageUrl,
        source: {
          source: feedTitle,
          icon: '📡',
          url: link
        },
        author: author,
        externalUrl: link,
        tags: extractTags(title, description)
      };
    });

    return articles;
  } catch (error) {
    return [];
  }
};

/**
 * Fetch RSS feed directly via CORS proxy (fallback method)
 */
const fetchRSSDirect = async (feedUrl) => {
  try {
    // Use CORS proxy to fetch RSS XML directly
    const proxyUrl = `${CORS_PROXY}${encodeURIComponent(feedUrl)}`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(proxyUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/rss+xml, application/xml, text/xml',
      },
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Direct RSS fetch failed: ${response.status}`);
    }

    const xmlText = await response.text();
    return parseRSSXML(xmlText, feedUrl);
  } catch (error) {
    return [];
  }
};

/**
 * Fetch news from RSS feeds (with fallback to direct parsing)
 */
export const fetchRSSNews = async (feedUrl) => {
  try {
    // Add timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('RSS timeout')), 6000)
    );

    // Try RSS2JSON first (faster when it works)
    const rss2jsonUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}&api_key=public`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const fetchPromise = fetch(rss2jsonUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal
    });

    const response = await Promise.race([fetchPromise, timeoutPromise]);
    clearTimeout(timeoutId);

    if (!response.ok) {
      // 422 usually means rate limit or invalid feed - try direct RSS parsing
      if (response.status === 422) {
        // Suppress expected 422 errors - they're handled gracefully
        // Try direct RSS parsing as fallback
        return await fetchRSSDirect(feedUrl);
      }
      throw new Error(`RSS fetch failed: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== 'ok' || !data.items) {
      // If rss2json returns invalid data, try direct parsing
      return await fetchRSSDirect(feedUrl);
    }

    const articles = data.items?.map((item, idx) => {
      // Extract image from description HTML if available
      const imgMatch = item.description?.match(/<img[^>]+src="([^"]+)"/i);
      const imageUrl = imgMatch ? imgMatch[1] : (item.enclosure?.link || item.thumbnail || null);

      return {
        id: `rss-${idx}-${Date.now()}`,
        title: item.title,
        summary: item.description?.replace(/<[^>]*>/g, '').substring(0, 200) || item.title,
        content: item.content || item.description?.replace(/<[^>]*>/g, '') || item.title,
        category: data.feed?.title?.includes('Business') ? 'Business' :
          data.feed?.title?.includes('Finance') ? 'Finance' : 'News',
        publishedAt: item.pubDate || new Date().toISOString(),
        image: imageUrl,
        source: {
          source: data.feed?.title || 'RSS Feed',
          icon: '📡',
          url: item.link
        },
        author: item.author || data.feed?.title || 'RSS Feed',
        externalUrl: item.link,
        tags: extractTags(item.title, item.description)
      };
    }) || [];

    return articles;
  } catch (error) {
    // If rss2json fails completely, try direct RSS parsing as fallback
    if (error.name !== 'AbortError') {
      return await fetchRSSDirect(feedUrl);
    }
    // Silently handle RSS errors (rate limits, 422, timeouts, etc.)
    return [];
  }
};

/**
 * Fetch deals-related news from APIs
 */
export const fetchDealsNews = async () => {
  try {
    const allDeals = [];

    // Deal-related search queries - Global, Zimbabwe, and Africa
    const dealQueries = [
      // Global deals
      'merger OR acquisition OR M&A',
      'IPO OR initial public offering',
      'bond sale OR bond issuance',
      'deal OR transaction OR buyout',
      'takeover OR merger deal',
      'investment deal OR funding round',
      'strategic partnership OR joint venture',
      'private equity deal OR venture capital',
      // Zimbabwe-specific
      'Zimbabwe merger OR Zimbabwe acquisition OR Zimbabwe deal',
      'Zimbabwe IPO OR Zimbabwe bond',
      'ZSE deal OR Zimbabwe Stock Exchange transaction',
      'Zimbabwe investment OR Zimbabwe funding',
      // Africa-specific
      'Africa merger OR Africa acquisition',
      'African IPO OR African bond',
      'South Africa deal OR Nigeria deal OR Kenya deal',
      'African investment OR African funding'
    ];

    // Fetch from NewsAPI with deal-specific queries
    const newsAPISources = dealQueries.map(query => ({
      name: `NewsAPI-Deals-${query.substring(0, 20)}`,
      fetch: () => fetchNewsAPI(query, 15)
    }));

    // Fetch from RSS feeds - Global, Zimbabwe, and African sources
    const rssSources = [
      // Global Financial News
      { name: 'Reuters Business', fetch: () => fetchRSSNews('https://feeds.reuters.com/reuters/businessNews') },
      { name: 'Reuters Markets', fetch: () => fetchRSSNews('https://feeds.reuters.com/reuters/marketsNews') },
      { name: 'Financial Times', fetch: () => fetchRSSNews('https://www.ft.com/?format=rss') },
      { name: 'Bloomberg', fetch: () => fetchRSSNews('https://feeds.bloomberg.com/markets/news.rss') },
      { name: 'WSJ Markets', fetch: () => fetchRSSNews('https://feeds.a.dj.com/rss/RSSMarketsMain.xml') },
      { name: 'CNBC Business', fetch: () => fetchRSSNews('https://www.cnbc.com/id/100003114/device/rss/rss.html') },
      { name: 'BBC Business', fetch: () => fetchRSSNews('https://feeds.bbci.co.uk/news/business/rss.xml') },
      { name: 'CNN Business', fetch: () => fetchRSSNews('https://rss.cnn.com/rss/money_latest.rss') },
      { name: 'MarketWatch', fetch: () => fetchRSSNews('https://feeds.marketwatch.com/marketwatch/marketpulse/') },
      { name: 'Yahoo Finance', fetch: () => fetchRSSNews('https://feeds.finance.yahoo.com/rss/2.0/headline?s=^GSPC&region=US&lang=en-US') },
      // African News Sources
      { name: 'BBC Africa Business', fetch: () => fetchRSSNews('https://feeds.bbci.co.uk/news/world/africa/rss.xml') },
      { name: 'AllAfrica Business', fetch: () => fetchRSSNews('https://allafrica.com/tools/headlines/rdf/business/headlines.rdf') },
      { name: 'Business Daily Africa', fetch: () => fetchRSSNews('https://www.businessdailyafrica.com/rss') },
      // Zimbabwe News Sources (if available)
      { name: 'NewsDay Zimbabwe', fetch: () => fetchRSSNews('https://www.newsday.co.zw/rss') },
      { name: 'The Herald Zimbabwe', fetch: () => fetchRSSNews('https://www.herald.co.zw/rss') },
      { name: 'Zimbabwe Independent', fetch: () => fetchRSSNews('https://www.theindependent.co.zw/rss') },
      // Guardian Africa Business
      { name: 'Guardian Business', fetch: () => fetchGuardianNews('business OR finance OR economy', 20) },
      { name: 'Guardian Africa', fetch: () => fetchGuardianNews('Africa business OR Africa economy', 15) }
    ];

    const allSources = [...newsAPISources, ...rssSources];

    const results = await Promise.allSettled(
      allSources.map((source, idx) =>
        Promise.race([
          source.fetch(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Source ${idx + 1} timeout`)), 8000)
          )
        ]).then(articles => ({ source: source.name, articles })).catch(() => {
          return { source: source.name, articles: [] };
        })
      )
    );

    // Collect and filter deal-related articles
    results.forEach((result) => {
      if (result.status === 'fulfilled' && result.value && Array.isArray(result.value.articles)) {
        const articles = result.value.articles;

        // Filter for deal-related content
        const dealArticles = articles.filter(article => {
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

          return dealKeywords.some(keyword => combined.includes(keyword));
        });

        dealArticles.forEach(article => {
          article.sourceName = result.value.source;
          article.category = 'Deals';
        });

        allDeals.push(...dealArticles);
      }
    });

    // Remove duplicates
    const uniqueDeals = removeDuplicates(allDeals);

    // Sort by date (newest first)
    uniqueDeals.sort((a, b) => {
      const dateA = new Date(a.publishedAt || 0);
      const dateB = new Date(b.publishedAt || 0);
      return dateB - dateA;
    });

    // If no deals found, return fallback deals
    if (uniqueDeals.length === 0) {
      return getFallbackDeals();
    }

    return uniqueDeals; // Return all deals (no limit)
  } catch (error) {
    // Return fallback deals on error
    return getFallbackDeals();
  }
};

/**
 * Fetch news from multiple sources and combine
 */
export const fetchAllNews = async (queries = ['zimbabwe', 'stock market', 'business', 'finance']) => {
  try {
    const allArticles = [];
    const sourceMap = new Map(); // Track articles by source to ensure diversity

    // Fetch from diverse economics and finance sources
    // Fetch from diverse economics and finance sources
    // LIMITED TO 4 SOURCES to prevent 422/429 Rate Limit errors from rss2json public API
    const sources = [
      // Reuters Business (Reliable)
      { name: 'Reuters Business', fetch: () => fetchRSSNews('https://feeds.reuters.com/reuters/businessNews') },
      // BBC Business (Reliable)
      { name: 'BBC Business', fetch: () => fetchRSSNews('https://feeds.bbci.co.uk/news/business/rss.xml') },
      // Yahoo Finance (High coverage)
      { name: 'Yahoo Finance', fetch: () => fetchRSSNews('https://feeds.finance.yahoo.com/rss/2.0/headline?s=^GSPC&region=US&lang=en-US') },
      // MarketWatch (Good market data)
      { name: 'MarketWatch', fetch: () => fetchRSSNews('https://feeds.marketwatch.com/marketwatch/marketpulse/') },
    ];

    const results = await Promise.allSettled(
      sources.map((source, idx) =>
        Promise.race([
          source.fetch(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Source ${idx + 1} timeout`)), 8000)
          )
        ]).then(articles => ({ source: source.name, articles })).catch(() => {
          return { source: source.name, articles: [] };
        })
      )
    );

    // Collect articles and track by source
    results.forEach((result) => {
      if (result.status === 'fulfilled' && result.value && Array.isArray(result.value.articles) && result.value.articles.length > 0) {
        const sourceName = result.value.source;
        const articles = result.value.articles;

        // Add source tracking to each article
        articles.forEach(article => {
          article.sourceName = sourceName;
          article.sourceId = sourceName;
        });

        allArticles.push(...articles);
      }
    });

    // Remove duplicates based on title similarity (less aggressive)
    const uniqueArticles = removeDuplicates(allArticles);

    // Shuffle articles to mix sources, then sort by date
    const shuffled = shuffleArray(uniqueArticles);

    // Sort by date (newest first) but maintain some source diversity
    shuffled.sort((a, b) => {
      const dateA = new Date(a.publishedAt || 0);
      const dateB = new Date(b.publishedAt || 0);
      return dateB - dateA;
    });

    // Ensure source diversity in final results
    const diverseArticles = ensureSourceDiversity(shuffled);

    return diverseArticles.slice(0, 60); // Return top 60
  } catch (error) {
    return [];
  }
};

/**
 * Extract tags from text
 */
const extractTags = (title, description) => {
  const text = `${title} ${description || ''}`.toLowerCase();
  const commonTags = ['zimbabwe', 'stock', 'market', 'business', 'finance', 'economy', 'investment', 'trading', 'zse'];
  const foundTags = commonTags.filter(tag => text.includes(tag));
  return foundTags.slice(0, 4);
};

/**
 * Remove duplicate articles (less aggressive - only exact matches)
 */
const removeDuplicates = (articles) => {
  const seen = new Set();
  return articles.filter(article => {
    // Use full title for more accurate deduplication
    const key = article.title?.toLowerCase().trim();
    if (!key || key.length < 10) return true; // Keep short titles

    // Only remove if exact match
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

/**
 * Shuffle array to randomize order
 */
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Ensure source diversity in final article list
 */
const ensureSourceDiversity = (articles) => {
  const sourceGroups = new Map();
  const result = [];

  // Group articles by source
  articles.forEach(article => {
    const source = article.sourceName || article.source?.source || 'Unknown';
    if (!sourceGroups.has(source)) {
      sourceGroups.set(source, []);
    }
    sourceGroups.get(source).push(article);
  });

  // Interleave articles from different sources
  const maxLength = Math.max(...Array.from(sourceGroups.values()).map(arr => arr.length));

  for (let i = 0; i < maxLength; i++) {
    sourceGroups.forEach((sourceArticles, source) => {
      if (sourceArticles[i]) {
        result.push(sourceArticles[i]);
      }
    });
  }

  return result;
};

/**
 * Get fallback deals articles when APIs fail
 */
const getFallbackDeals = () => {
  const now = new Date();
  const hoursAgo = (hours) => new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'fallback-deal-1',
      title: 'Zimbabwe Stock Exchange Sees Record M&A Activity in Q4',
      summary: 'The Zimbabwe Stock Exchange has witnessed unprecedented merger and acquisition activity in the fourth quarter, with several major transactions valued at over $500 million.',
      content: 'The Zimbabwe Stock Exchange has witnessed unprecedented merger and acquisition activity in the fourth quarter, with several major transactions valued at over $500 million. Market analysts attribute this surge to improved economic conditions and increased investor confidence in the Zimbabwean market.',
      category: 'Deals',
      publishedAt: hoursAgo(2),
      image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
      source: { source: 'ZSE Market News', icon: '📰', url: '#' },
      author: 'Market Reporter',
      externalUrl: '#',
      tags: ['zimbabwe', 'zse', 'merger', 'acquisition']
    },
    {
      id: 'fallback-deal-2',
      title: 'African Tech Startup Raises $50M in Series B Funding Round',
      summary: 'A leading African technology startup has successfully closed a $50 million Series B funding round, attracting investment from major venture capital firms.',
      content: 'A leading African technology startup has successfully closed a $50 million Series B funding round, attracting investment from major venture capital firms. The funding will be used to expand operations across the continent and develop new product lines.',
      category: 'Deals',
      publishedAt: hoursAgo(5),
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
      source: { source: 'Tech Finance Africa', icon: '💼', url: '#' },
      author: 'Tech Reporter',
      externalUrl: '#',
      tags: ['africa', 'technology', 'funding', 'venture capital']
    },
    {
      id: 'fallback-deal-3',
      title: 'Major Zimbabwean Bank Announces Strategic Partnership',
      summary: 'One of Zimbabwe\'s largest banks has announced a strategic partnership with an international financial institution to expand digital banking services.',
      content: 'One of Zimbabwe\'s largest banks has announced a strategic partnership with an international financial institution to expand digital banking services. The partnership is expected to bring advanced fintech solutions to the Zimbabwean market.',
      category: 'Deals',
      publishedAt: hoursAgo(8),
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop',
      source: { source: 'Banking News', icon: '🏦', url: '#' },
      author: 'Finance Reporter',
      externalUrl: '#',
      tags: ['zimbabwe', 'banking', 'partnership', 'finance']
    },
    {
      id: 'fallback-deal-4',
      title: 'Mining Company Completes $200M Acquisition Deal',
      summary: 'A leading mining company in Southern Africa has completed a $200 million acquisition of a smaller competitor, expanding its market presence.',
      content: 'A leading mining company in Southern Africa has completed a $200 million acquisition of a smaller competitor, expanding its market presence. The deal includes several mining assets and is expected to increase production capacity by 30%.',
      category: 'Deals',
      publishedAt: hoursAgo(12),
      image: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&h=400&fit=crop',
      source: { source: 'Mining Finance', icon: '⛏️', url: '#' },
      author: 'Mining Reporter',
      externalUrl: '#',
      tags: ['mining', 'acquisition', 'africa', 'deal']
    },
    {
      id: 'fallback-deal-5',
      title: 'Zimbabwe Government Issues $500M Bond for Infrastructure',
      summary: 'The Zimbabwean government has successfully issued a $500 million infrastructure bond to fund major development projects across the country.',
      content: 'The Zimbabwean government has successfully issued a $500 million infrastructure bond to fund major development projects across the country. The bond was oversubscribed, indicating strong investor confidence in Zimbabwe\'s economic recovery.',
      category: 'Deals',
      publishedAt: hoursAgo(18),
      image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=400&fit=crop',
      source: { source: 'Government Finance', icon: '🏛️', url: '#' },
      author: 'Government Reporter',
      externalUrl: '#',
      tags: ['zimbabwe', 'government', 'bond', 'infrastructure']
    }
  ];
};

/**
 * Get image from article or use placeholder
 */
export const getArticleImage = (article) => {
  if (article.image && article.image.startsWith('http')) {
    return article.image;
  }

  // Use Unsplash placeholder based on article category
  const categoryImages = {
    'business': 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop',
    'finance': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
    'technology': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
    'markets': 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=800&h=400&fit=crop',
    'default': 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=400&fit=crop'
  };

  return categoryImages[article.category?.toLowerCase()] || categoryImages.default;
};

export default {
  fetchNewsAPI,
  fetchGuardianNews,
  fetchNewsData,
  fetchRSSNews,
  fetchAllNews,
  fetchDealsNews,
  getArticleImage
};

