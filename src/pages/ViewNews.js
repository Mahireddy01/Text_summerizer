import React, { useState } from 'react';

const ViewNews = () => {
  const [selectedCategory, setSelectedCategory] = useState('sports');

  const newsCategories = {
    sports: {
      title: 'Sports News',
      icon: '⚽',
      color: 'from-orange-500 to-red-500',
      websites: [
        {
          name: 'ESPN',
          url: 'https://www.espn.com',
          description: 'The worldwide leader in sports',
          logo: '🏈'
        },
        {
          name: 'Cricbuzz',
          url: 'https://www.cricbuzz.com',
          description: 'Cricket news and live scores',
          logo: '🏏'
        },
        {
          name: 'BBC Sport',
          url: 'https://www.bbc.com/sport',
          description: 'Comprehensive sports coverage',
          logo: '⚽'
        },
        {
          name: 'Sky Sports',
          url: 'https://www.skysports.com',
          description: 'Premier sports news and analysis',
          logo: '📺'
        },
        {
          name: 'NBA.com',
          url: 'https://www.nba.com',
          description: 'Official NBA news and updates',
          logo: '🏀'
        },
        {
          name: 'FIFA.com',
          url: 'https://www.fifa.com',
          description: 'World football governing body',
          logo: '⚽'
        }
      ]
    },
    politics: {
      title: 'Politics News',
      icon: '🏛️',
      color: 'from-blue-500 to-indigo-500',
      websites: [
        {
          name: 'BBC News',
          url: 'https://www.bbc.com/news',
          description: 'Global news and analysis',
          logo: '📰'
        },
        {
          name: 'CNN',
          url: 'https://www.cnn.com',
          description: '24/7 news coverage',
          logo: '📡'
        },
        {
          name: 'Reuters',
          url: 'https://www.reuters.com',
          description: 'International news agency',
          logo: '🌍'
        },
        {
          name: 'The Guardian',
          url: 'https://www.theguardian.com',
          description: 'Independent journalism',
          logo: '📖'
        },
        {
          name: 'Politico',
          url: 'https://www.politico.com',
          description: 'Political news and analysis',
          logo: '🏛️'
        },
        {
          name: 'Al Jazeera',
          url: 'https://www.aljazeera.com',
          description: 'Middle East and global news',
          logo: '🌐'
        }
      ]
    },
    technology: {
      title: 'Technology News',
      icon: '💻',
      color: 'from-purple-500 to-pink-500',
      websites: [
        {
          name: 'TechCrunch',
          url: 'https://techcrunch.com',
          description: 'Startup and tech news',
          logo: '🚀'
        },
        {
          name: 'The Verge',
          url: 'https://www.theverge.com',
          description: 'Technology and culture',
          logo: '📱'
        },
        {
          name: 'Wired',
          url: 'https://www.wired.com',
          description: 'How technology is changing culture',
          logo: '🔌'
        },
        {
          name: 'Ars Technica',
          url: 'https://arstechnica.com',
          description: 'Technology news and analysis',
          logo: '⚙️'
        },
        {
          name: 'Hacker News',
          url: 'https://news.ycombinator.com',
          description: 'Tech community news',
          logo: '💻'
        },
        {
          name: 'MIT Technology Review',
          url: 'https://www.technologyreview.com',
          description: 'MIT\'s technology magazine',
          logo: '🎓'
        }
      ]
    },
    business: {
      title: 'Business News',
      icon: '💼',
      color: 'from-green-500 to-teal-500',
      websites: [
        {
          name: 'Bloomberg',
          url: 'https://www.bloomberg.com',
          description: 'Business and financial news',
          logo: '📊'
        },
        {
          name: 'Forbes',
          url: 'https://www.forbes.com',
          description: 'Business, investing, and leadership',
          logo: '💰'
        },
        {
          name: 'Wall Street Journal',
          url: 'https://www.wsj.com',
          description: 'Business and financial news',
          logo: '📈'
        },
        {
          name: 'Financial Times',
          url: 'https://www.ft.com',
          description: 'International business news',
          logo: '🌐'
        },
        {
          name: 'CNBC',
          url: 'https://www.cnbc.com',
          description: 'Business news and market data',
          logo: '📺'
        },
        {
          name: 'Harvard Business Review',
          url: 'https://hbr.org',
          description: 'Management and business insights',
          logo: '📚'
        }
      ]
    },
    entertainment: {
      title: 'Entertainment News',
      icon: '🎬',
      color: 'from-pink-500 to-rose-500',
      websites: [
        {
          name: 'Entertainment Weekly',
          url: 'https://ew.com',
          description: 'Entertainment news and reviews',
          logo: '🎭'
        },
        {
          name: 'Variety',
          url: 'https://variety.com',
          description: 'Entertainment industry news',
          logo: '🎪'
        },
        {
          name: 'Hollywood Reporter',
          url: 'https://www.hollywoodreporter.com',
          description: 'Film and television news',
          logo: '🎬'
        },
        {
          name: 'Billboard',
          url: 'https://www.billboard.com',
          description: 'Music industry news',
          logo: '🎵'
        },
        {
          name: 'Rolling Stone',
          url: 'https://www.rollingstone.com',
          description: 'Music, politics, and culture',
          logo: '🎸'
        },
        {
          name: 'TMZ',
          url: 'https://www.tmz.com',
          description: 'Celebrity news and gossip',
          logo: '⭐'
        }
      ]
    },
    health: {
      title: 'Health News',
      icon: '🏥',
      color: 'from-red-500 to-orange-500',
      websites: [
        {
          name: 'WebMD',
          url: 'https://www.webmd.com',
          description: 'Health information and news',
          logo: '⚕️'
        },
        {
          name: 'Mayo Clinic',
          url: 'https://www.mayoclinic.org',
          description: 'Medical research and health news',
          logo: '🏥'
        },
        {
          name: 'Healthline',
          url: 'https://www.healthline.com',
          description: 'Health and wellness information',
          logo: '🌿'
        },
        {
          name: 'Medical News Today',
          url: 'https://www.medicalnewstoday.com',
          description: 'Medical research and news',
          logo: '🔬'
        },
        {
          name: 'CDC',
          url: 'https://www.cdc.gov',
          description: 'Public health information',
          logo: '🏛️'
        },
        {
          name: 'WHO',
          url: 'https://www.who.int',
          description: 'World Health Organization',
          logo: '🌍'
        }
      ]
    }
  };

  const currentCategory = newsCategories[selectedCategory];

  const WebsiteCard = ({ website }) => (
    <a
      href={website.url}
      target="_blank"
      rel="noopener noreferrer"
      className="glass-card p-6 rounded-xl hover:shadow-2xl transition-all duration-300 news-card group"
    >
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
          {website.logo}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
            {website.name}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-3">
            {website.description}
          </p>
          <div className="flex items-center text-primary-600 dark:text-primary-400 font-medium">
            Visit Website
            <svg className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </div>
        </div>
      </div>
    </a>
  );

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
          View News Sources
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Browse top news websites organized by categories
        </p>
      </div>

      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {Object.keys(newsCategories).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`category-tab ${selectedCategory === category ? 'active' : ''}`}
            >
              <span className="mr-2">{newsCategories[category].icon}</span>
              {newsCategories[category].title}
            </button>
          ))}
        </div>
      </div>

      {currentCategory && (
        <div className="mb-8">
          <div className={`inline-flex items-center space-x-3 mb-6`}>
            <div className={`w-12 h-12 bg-gradient-to-r ${currentCategory.color} rounded-xl flex items-center justify-center text-2xl`}>
              {currentCategory.icon}
            </div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">
              {currentCategory.title}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {currentCategory.websites.map((website, index) => (
              <WebsiteCard key={index} website={website} />
            ))}
          </div>
        </div>
      )}

      <div className="glass-card p-8 rounded-2xl mt-12">
        <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
          How to Use This Feature
        </h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl">1️⃣</span>
            </div>
            <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Select Category</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Choose your preferred news category from the tabs above
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl">2️⃣</span>
            </div>
            <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Browse Sources</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Explore the curated list of reputable news websites
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-xl">3️⃣</span>
            </div>
            <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Visit Website</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Click any card to open the news site in a new tab
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewNews;
