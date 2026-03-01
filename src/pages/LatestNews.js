import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LatestNews = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [error, setError] = useState(null);

  const categories = [
    { value: 'general', label: 'General', icon: '📰', websites: ['https://www.nytimes.com', 'https://www.bbc.com'] },
    { value: 'sports', label: 'Sports', icon: '⚽', websites: ['https://www.espn.com', 'https://www.sports.yahoo.com'] },
    { value: 'politics', label: 'Politics', icon: '🏛️', websites: ['https://www.cnn.com/politics', 'https://www.politico.com'] },
    { value: 'technology', label: 'Technology', icon: '💻', websites: ['https://techcrunch.com', 'https://www.theverge.com'] },
    { value: 'business', label: 'Business', icon: '💼', websites: ['https://www.forbes.com', 'https://www.wsj.com'] },
    { value: 'entertainment', label: 'Entertainment', icon: '🎬', websites: ['https://www.variety.com', 'https://www.hollywoodreporter.com'] },
    { value: 'health', label: 'Health', icon: '🏥', websites: ['https://www.webmd.com', 'https://www.healthline.com'] }
  ];

  const API_BASE_URL = 'http://localhost:5000/api';

  const fetchNews = async (category) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`${API_BASE_URL}/news/${category}`);
      setArticles(response.data.articles || []);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError('Failed to fetch news. Please make sure the backend server is running on port 5000.');
      
      // Fallback mock data for demonstration
      setArticles(getMockNews(category));
    } finally {
      setLoading(false);
    }
  };

  const getMockNews = (category) => {
    const mockData = {
      general: [
        {
          title: "Breaking: Major Global Event Unfolds",
          description: "Latest developments in international affairs are capturing global attention as leaders respond to emerging situations.",
          url: "https://example.com/news1",
          urlToImage: "https://picsum.photos/seed/news1/400/250.jpg",
          source: { name: "Global News" },
          publishedAt: new Date().toISOString()
        },
        {
          title: "Economic Markets Show Mixed Signals",
          description: "Financial analysts are divided on recent market trends as investors navigate uncertain economic conditions.",
          url: "https://example.com/news2",
          urlToImage: "https://picsum.photos/seed/news2/400/250.jpg",
          source: { name: "Financial Times" },
          publishedAt: new Date().toISOString()
        }
      ],
      sports: [
        {
          title: "Championship Finals: Thrilling Match Ahead",
          description: "Teams prepare for what promises to be an epic showdown in the championship finals this weekend.",
          url: "https://example.com/sports1",
          urlToImage: "https://picsum.photos/seed/sports1/400/250.jpg",
          source: { name: "Sports Central" },
          publishedAt: new Date().toISOString()
        }
      ],
      technology: [
        {
          title: "Revolutionary AI Breakthrough Announced",
          description: "Scientists reveal groundbreaking artificial intelligence technology that could transform multiple industries.",
          url: "https://example.com/tech1",
          urlToImage: "https://picsum.photos/seed/tech1/400/250.jpg",
          source: { name: "Tech News" },
          publishedAt: new Date().toISOString()
        }
      ]
    };

    return mockData[category] || mockData.general;
  };

  useEffect(() => {
    fetchNews(selectedCategory);
  }, [selectedCategory]);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const NewsCard = ({ article }) => (
    <div className="glass-card rounded-xl overflow-hidden news-card group">
      {article.urlToImage && (
        <div className="relative h-48 overflow-hidden">
          <img 
            src={article.urlToImage} 
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              e.target.src = `https://picsum.photos/seed/${article.title}/400/250.jpg`;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )}
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
            {article.source?.name || 'Unknown Source'}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {formatDate(article.publishedAt)}
          </span>
        </div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-3 line-clamp-2">
          {article.title}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
          {article.description}
        </p>
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 font-medium hover:text-primary-700 dark:hover:text-primary-300 transition-colors duration-200"
        >
          Read More
          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  );

  const SkeletonCard = () => (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="skeleton h-48" />
      <div className="p-6">
        <div className="skeleton h-4 w-24 mb-3" />
        <div className="skeleton h-6 w-full mb-2" />
        <div className="skeleton h-6 w-3/4 mb-4" />
        <div className="skeleton h-4 w-full mb-2" />
        <div className="skeleton h-4 w-5/6 mb-4" />
        <div className="skeleton h-4 w-24" />
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
          Latest News
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Stay updated with the latest news from around the world
        </p>
      </div>

      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <a
              key={category.value}
              href={category.websites?.[0] || '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setSelectedCategory(category.value)}
              className={`category-tab ${selectedCategory === category.value ? 'active' : ''}`}
            >
              <span className="mr-2">{category.icon}</span>
              {category.label}
            </a>
          ))}
        </div>

        {/* websites for current category */}
        <div className="mt-4 flex flex-wrap gap-3">
          {categories
            .find((cat) => cat.value === selectedCategory)
            ?.websites?.map((site) => (
              <a
                key={site}
                href={site}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 dark:text-primary-400 underline hover:text-primary-700 dark:hover:text-primary-300"
              >
                {new URL(site).hostname.replace('www.', '')}
              </a>
            ))}
        </div>
      </div>

      {error && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-yellow-800 dark:text-yellow-200">{error}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article, index) => (
            <NewsCard key={index} article={article} />
          ))}
        </div>
      )}

      {!loading && articles.length === 0 && !error && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
            No articles found
          </h3>
          <p className="text-gray-500 dark:text-gray-500">
            Try selecting a different category or check back later.
          </p>
        </div>
      )}
    </div>
  );
};

export default LatestNews;
