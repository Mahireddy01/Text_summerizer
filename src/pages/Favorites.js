import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Favorites = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to view favorites');
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:5000/api/favorites', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          setFavorites(data.favorites);
        } else {
          setError(data.message || 'Failed to fetch favorites');
        }
      } else {
        setError('Failed to fetch favorites');
      }
    } catch (err) {
      console.error('Error fetching favorites:', err);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFavorite = async (favoriteId) => {
    if (!window.confirm('Are you sure you want to remove this favorite?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/favorites/${favoriteId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          setFavorites(favorites.filter(fav => fav.id !== favoriteId));
        } else {
          setError(data.message || 'Failed to remove favorite');
        }
      } else {
        setError('Failed to remove favorite');
      }
    } catch (err) {
      console.error('Error removing favorite:', err);
      setError('Failed to connect to server');
    }
  };

  const getSentimentEmoji = (sentiment) => {
    const emojis = {
      'positive': '😊',
      'negative': '😟',
      'neutral': '😐'
    };
    return emojis[sentiment] || '😐';
  };

  const getSentimentColor = (sentiment) => {
    const colors = {
      'positive': 'from-green-500 to-emerald-500',
      'negative': 'from-red-500 to-rose-500',
      'neutral': 'from-gray-500 to-slate-500'
    };
    return colors[sentiment] || 'from-gray-500 to-slate-500';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Sports': '⚽',
      'Politics': '🏛️',
      'Technology': '💻',
      'Business': '💼',
      'Entertainment': '🎬',
      'Health': '🏥',
      'Science': '🔬',
      'General': '📰'
    };
    return icons[category] || '📰';
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Sports': 'from-orange-500 to-red-500',
      'Politics': 'from-blue-500 to-indigo-500',
      'Technology': 'from-purple-500 to-pink-500',
      'Business': 'from-green-500 to-teal-500',
      'Entertainment': 'from-pink-500 to-rose-500',
      'Health': 'from-red-500 to-orange-500',
      'Science': 'from-cyan-500 to-blue-500',
      'General': 'from-gray-500 to-gray-600'
    };
    return colors[category] || 'from-gray-500 to-gray-600';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (!user) {
    return (
      <div className="animate-fade-in">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-8 rounded-2xl text-center">
            <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
              My Favorites
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Please login to view your favorite news articles
            </p>
            <button
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold py-3 px-8 rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all duration-200"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-8 rounded-2xl text-center">
            <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              Loading Favorites...
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Please wait while we fetch your favorite articles
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
            My Favorites
          </h1>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Your saved news articles with analysis and translations
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-red-800 dark:text-red-200">{error}</span>
            </div>
          </div>
        )}

        {favorites.length === 0 ? (
          <div className="glass-card p-12 rounded-2xl text-center">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-3">
              No Favorites Yet
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md mx-auto">
              Start analyzing news articles and save your favorites to see them here. Your saved articles will include sentiment analysis, categories, and translations.
            </p>
            <button
              onClick={() => navigate('/summarize')}
              className="bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold py-3 px-8 rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all duration-200"
            >
              Analyze News
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {favorites.map((favorite) => (
              <div key={favorite.id} className="glass-card p-6 rounded-2xl hover:shadow-lg transition-shadow duration-200">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`inline-flex items-center space-x-2 p-3 rounded-lg bg-gradient-to-r ${getCategoryColor(favorite.category)}`}>
                      <span className="text-2xl">{getCategoryIcon(favorite.category)}</span>
                      <span className="text-lg font-bold text-white">{favorite.category}</span>
                    </div>
                    <div className={`inline-flex items-center space-x-2 p-3 rounded-lg bg-gradient-to-r ${getSentimentColor(favorite.sentiment.sentiment)}`}>
                      <span className="text-2xl">{getSentimentEmoji(favorite.sentiment.sentiment)}</span>
                      <span className="text-sm font-medium text-white capitalize">{favorite.sentiment.sentiment}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteFavorite(favorite.id)}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Remove from favorites"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Original Summary */}
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-xl">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Original Summary (English)</h4>
                      <button
                        onClick={() => copyToClipboard(favorite.summary)}
                        className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm flex items-center"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy
                      </button>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-3">
                      {favorite.summary}
                    </p>
                  </div>

                  {/* Translated Summary */}
                  {favorite.target_language !== 'en' && favorite.translated_summary && favorite.translated_summary !== favorite.summary && (
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border-2 border-primary-200 dark:border-primary-800">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                          Translated Summary ({favorite.target_language.toUpperCase()})
                        </h4>
                        <button
                          onClick={() => copyToClipboard(favorite.translated_summary)}
                          className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm flex items-center"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copy
                        </button>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-3">
                        {favorite.translated_summary}
                      </p>
                    </div>
                  )}

                  {/* Sentiment Details */}
                  <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl">
                    <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-3">Sentiment Analysis</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Sentiment</div>
                        <div className="font-semibold text-gray-800 dark:text-white capitalize">
                          {favorite.sentiment.sentiment}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Confidence</div>
                        <div className="font-semibold text-gray-800 dark:text-white">
                          {(favorite.sentiment.confidence * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Polarity</div>
                        <div className="font-semibold text-gray-800 dark:text-white">
                          {favorite.sentiment.polarity.toFixed(2)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Subjectivity</div>
                        <div className="font-semibold text-gray-800 dark:text-white">
                          {favorite.sentiment.subjectivity.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Saved on {formatDate(favorite.created_at)}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Language: {favorite.target_language.toUpperCase()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      {favorites.length > 0 && (
        <button
          onClick={() => navigate('/summarize')}
          className="fixed bottom-8 right-8 bg-gradient-to-r from-primary-600 to-primary-700 text-white p-4 rounded-full shadow-lg hover:from-primary-700 hover:to-primary-800 transition-all duration-200 transform hover:scale-110"
          title="Analyze New Article"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Favorites;
