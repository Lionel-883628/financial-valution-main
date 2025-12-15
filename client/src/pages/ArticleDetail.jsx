import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, Share2, Building2 } from 'lucide-react';
import MarketPageHeader from '../components/MarketPageHeader';

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load article from localStorage or generate
    const storedArticles = JSON.parse(localStorage.getItem('articles') || '[]');
    let foundArticle = storedArticles.find(a => a.id === id);

    if (!foundArticle) {
      // Generate article if not found
      foundArticle = generateArticleById(id);
      
      // Save generated article to localStorage for future use
      if (foundArticle) {
        const updatedArticles = [...storedArticles, foundArticle];
        localStorage.setItem('articles', JSON.stringify(updatedArticles));
      }
    }

    if (foundArticle) {
      setArticle(foundArticle);
      
      // Load related articles - show 7 articles
      const related = storedArticles
        .filter(a => a.id !== id)
        .slice(0, 7);
      setRelatedArticles(related);
    }

    setIsLoading(false);
  }, [id]);

  const generateArticleById = (articleId) => {
    // Generate article based on ID
    const articles = [
      {
        id: 'news-1',
        title: 'Zimbabwe Stock Market Shows Strong Growth Amid Economic Recovery',
        summary: 'The Zimbabwe Stock Exchange continues to demonstrate resilience with several companies posting positive returns.',
        content: `The Zimbabwe Stock Exchange (ZSE) has shown remarkable resilience in the face of economic challenges, with the benchmark index reaching new heights. Market analysts attribute this growth to improved economic conditions, increased investor confidence, and strong corporate performance across multiple sectors.

Several key companies have reported exceptional quarterly results, driving overall market sentiment positive. The construction sector, led by companies like Masimba Holdings, has been particularly strong, with infrastructure development projects contributing significantly to economic activity.

Financial services companies have also shown robust performance, with banks reporting healthy loan portfolios and improved asset quality. The telecommunications sector continues to expand, with Econet Wireless leading the way in network infrastructure development.

Market experts predict continued growth in the coming quarters, citing favorable government policies, infrastructure investments, and improving business confidence. However, they also caution about potential headwinds from global economic conditions and currency volatility.

Investors are advised to maintain a diversified portfolio and stay informed about market developments. The ZSE remains one of the most dynamic stock exchanges in the region, offering opportunities for both local and international investors.`,
        category: 'Markets',
        publishedAt: new Date(Date.now() - 6 * 60000).toISOString(),
        image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop',
        source: { source: 'Twitter', icon: '🐦', url: 'https://twitter.com' },
        author: 'Market Analyst',
        externalUrl: 'https://www.reuters.com/markets',
        tags: ['ZSE', 'Stock Market', 'Zimbabwe', 'Economic Recovery']
      },
      {
        id: 'news-2',
        title: 'Masimba Holdings Secures Major Infrastructure Contract Worth ZWL 500M',
        summary: 'Construction giant Masimba Holdings has been awarded a significant infrastructure development contract.',
        content: `Masimba Holdings Limited, one of Zimbabwe's leading construction companies, has secured a major infrastructure development contract valued at ZWL 500 million. The contract represents one of the largest single-project awards in the company's history and is expected to significantly boost revenue over the next 18 months.

The project involves the construction of critical transportation infrastructure, including road networks and bridge development. This contract aligns with the government's infrastructure development agenda and is expected to create numerous employment opportunities in the construction sector.

Masimba Holdings has a proven track record in delivering large-scale infrastructure projects on time and within budget. The company's strong project management capabilities and technical expertise have positioned it as a preferred contractor for major infrastructure developments.

The contract is expected to commence in Q2 2024, with completion scheduled for late 2025. This project will further strengthen Masimba Holdings' position in the construction sector and contribute to the company's long-term growth strategy.

Market analysts have responded positively to the news, with the company's stock price showing upward momentum. The contract is seen as a validation of the company's competitive position and its ability to secure major projects in a competitive market.`,
        category: 'Corporate',
        publishedAt: new Date(Date.now() - 14 * 60000).toISOString(),
        image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=600&fit=crop',
        source: { source: 'LinkedIn', icon: '💼', url: 'https://linkedin.com' },
        author: 'Business Reporter',
        externalUrl: 'https://www.bloomberg.com/news',
        tags: ['Masimba Holdings', 'Infrastructure', 'Construction', 'ZWL 500M']
      }
    ];

    return articles.find(a => a.id === articleId) || articles[0];
  };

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!article) {
    return (
      <MarketPageHeader title="Article Not Found">
        <div className="w-full text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Article Not Found</h2>
          <Link to="/" className="text-blue-600 hover:underline">Back to Home</Link>
        </div>
      </MarketPageHeader>
    );
  }

  return (
    <MarketPageHeader>
      <div className="w-full">
        {/* Article Content */}
        <main className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to News</span>
        </button>

        {/* Article Header */}
        <article>
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                {article.category || 'News'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(article.publishedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
              {article.source && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    {article.source.icon} {article.source.source}
                  </span>
                </>
              )}
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">
              {article.title}
            </h1>
            {article.author && (
              <p className="text-gray-600 mb-6">
                By <span className="font-semibold">{article.author}</span>
              </p>
            )}
          </div>

          {/* Article Image */}
          {article.image && (
            <div className="w-full h-96 bg-gray-200 rounded-lg overflow-hidden mb-8">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop';
                }}
              />
            </div>
          )}

          {/* Article Content */}
          <div className="prose prose-lg max-w-none mb-8">
            <p className="text-xl text-gray-700 leading-relaxed mb-6 font-medium">
              {article.summary}
            </p>
            <div className="text-gray-800 leading-relaxed whitespace-pre-line">
              {article.content || article.summary}
            </div>
          </div>

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {article.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* External Link */}
          {article.externalUrl && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-blue-900 mb-1">Read Full Article</p>
                  <p className="text-xs text-blue-700">{article.externalUrl}</p>
                </div>
                <a
                  href={article.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <span>Visit Source</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          )}

          {/* Share Buttons */}
          <div className="border-t border-gray-200 pt-6 mb-12">
            <p className="text-sm font-semibold text-gray-700 mb-4">Share this article</p>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm">
                Twitter
              </button>
              <button className="px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-900 transition text-sm">
                LinkedIn
              </button>
              <button className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition text-sm">
                Copy Link
              </button>
            </div>
          </div>
        </article>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="border-t border-gray-200 pt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">More Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedArticles.map((related) => (
                <Link
                  key={related.id}
                  to={`/article/${related.id}`}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition"
                >
                  {related.image && (
                    <div className="w-full h-40 bg-gray-200">
                      <img
                        src={related.image}
                        alt={related.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="text-xs text-gray-500 mb-2">
                      {getTimeAgo(related.publishedAt)}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {related.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {related.summary}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
      </div>
    </MarketPageHeader>
  );
};

export default ArticleDetail;

