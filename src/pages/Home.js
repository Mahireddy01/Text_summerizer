import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      title: 'Latest News',
      description: 'Get real-time news updates categorized by Sports, Politics, Technology, Business, Entertainment, and Health.',
      icon: '📰',
      link: '/latest-news',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'View Sources',
      description: 'Browse top websites organized by categories and quickly navigate to your preferred sources.',
      icon: '🌐',
      link: '/view-news',
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Summarize Text',
      description: 'Input any article and get instant AI-powered classification and summarization.',
      icon: '🤖',
      link: '/summarize',
      color: 'from-green-500 to-teal-500'
    }
  ];

  const categories = [
    { name: 'Sports', icon: '⚽', color: 'bg-orange-500',websites: ['https://www.espn.com', 'https://www.sports.yahoo.com'] },
    { name: 'Politics', icon: '🏛️', color: 'bg-blue-500', websites: ['https://www.cnn.com/politics', 'https://www.politico.com'] },
    { name: 'Technology', icon: '💻', color: 'bg-purple-500', websites: ['https://techcrunch.com', 'https://www.theverge.com'] },
    { name: 'Business', icon: '💼', color: 'bg-green-500', websites: ['https://www.forbes.com', 'https://www.wsj.com'] },
    { name: 'Entertainment', icon: '🎬', color: 'bg-pink-500', websites: ['https://www.variety.com', 'https://www.hollywoodreporter.com'] },
    { name: 'Health', icon: '🏥', color: 'bg-red-500', websites: ['https://www.webmd.com', 'https://www.healthline.com'] }
  ];
 
  return (
    <div className="animate-fade-in">
      {/* Welcome Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
          Welcome back, {user?.name || 'User'}! 👋
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
          Your personalized  dashboard with AI-powered insights
        </p>
      </div>

      {/* Main Features */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        {features.map((feature, index) => (
          <Link
            key={index}
            to={feature.link}
            className="group glass-card p-8 rounded-2xl hover:shadow-2xl transition-all duration-300 news-card"
          >
            <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
              {feature.icon}
            </div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
              {feature.title}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              {feature.description}
            </p>
            <div className="mt-6 flex items-center text-primary-600 dark:text-primary-400 font-medium">
              Explore
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>

      {/* User's Favourite Categories */}
      {user?.favourite_categories && user.favourite_categories.length > 0 && (
        <div className="glass-card p-8 rounded-2xl mb-12">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
            Your Favourite Categories
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories
              .filter(cat => user.favourite_categories.includes(cat.name.toLowerCase()))
              .map((category, index) => (
                <div
                  key={index}
                  className="text-center p-4 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 cursor-pointer"
                >
                  <div className={`w-12 h-12 ${category.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                    {category.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {category.name}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* All Categories */}
      <div className="glass-card p-8 rounded-2xl mb-12">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
          All Categories
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category, index) => (
            <a
              key={index}
              href={category.websites?.[0] || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center p-4 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 cursor-pointer"
            >
              <div className={`w-12 h-12 ${category.color} rounded-full flex items-center justify-center mx-auto mb-2`}> 
                {category.icon}
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {category.name}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Features Overview */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
          Platform Features
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Real-time Updates</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Get the latest news as it happens</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">AI-Powered</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Smart classification and summarization</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Responsive Design</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Perfect on all devices</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v1m2 13a2 2 0 01-2-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Beautiful UI</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Modern and intuitive interface</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
