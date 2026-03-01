import React, { useState, useEffect } from 'react';

const SummarizeNews = () => {
  const [inputText, setInputText] = useState('');
  const [summary, setSummary] = useState('');
  const [translatedSummary, setTranslatedSummary] = useState('');
  const [category, setCategory] = useState('');
  const [translatedCategory, setTranslatedCategory] = useState('');
  const [sentiment, setSentiment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [availableLanguages, setAvailableLanguages] = useState([]);
  const [targetLanguage, setTargetLanguage] = useState('en');

  const categories = ['Sports', 'Politics', 'Technology', 'Business', 'Entertainment', 'Health', 'Science', 'General'];

  const classifyNews = (text) => {
    const lowerText = text.toLowerCase();
    const categoryKeywords = {
      'Sports': ['game', 'player', 'team', 'match', 'score', 'win', 'lose', 'championship', 'league', 'football', 'basketball', 'tennis', 'cricket'],
      'Politics': ['government', 'election', 'president', 'policy', 'vote', 'political', 'parliament', 'congress', 'senate', 'minister'],
      'Technology': ['technology', 'software', 'computer', 'internet', 'app', 'digital', 'ai', 'artificial intelligence', 'machine learning', 'startup'],
      'Business': ['business', 'company', 'market', 'economy', 'financial', 'stock', 'investment', 'profit', 'revenue', 'ceo'],
      'Entertainment': ['movie', 'music', 'celebrity', 'film', 'actor', 'singer', 'concert', 'show', 'entertainment', 'hollywood'],
      'Health': ['health', 'medical', 'disease', 'treatment', 'doctor', 'hospital', 'medicine', 'vaccine', 'patient', 'therapy'],
      'Science': ['research', 'study', 'scientist', 'discovery', 'experiment', 'university', 'journal', 'findings', 'hypothesis']
    };

    let maxScore = 0;
    let detectedCategory = 'General';

    Object.entries(categoryKeywords).forEach(([cat, keywords]) => {
      const score = keywords.reduce((acc, keyword) => {
        return acc + (lowerText.includes(keyword) ? 1 : 0);
      }, 0);

      if (score > maxScore) {
        maxScore = score;
        detectedCategory = cat;
      }
    });

    return detectedCategory;
  };

  const generateSummary = (text) => {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const words = text.split(/\s+/);
    
    if (words.length <= 50) {
      return text;
    }

    const wordScores = {};
    words.forEach(word => {
      const cleanWord = word.toLowerCase().replace(/[^\w]/g, '');
      if (cleanWord.length > 3) {
        wordScores[cleanWord] = (wordScores[cleanWord] || 0) + 1;
      }
    });

    const sentenceScores = sentences.map(sentence => {
      const sentenceWords = sentence.toLowerCase().split(/\s+/);
      let score = 0;
      sentenceWords.forEach(word => {
        const cleanWord = word.replace(/[^\w]/g, '');
        if (wordScores[cleanWord]) {
          score += wordScores[cleanWord];
        }
      });
      return { sentence, score };
    });

    sentenceScores.sort((a, b) => b.score - a.score);
    
    const topSentences = sentenceScores.slice(0, Math.min(3, Math.ceil(sentences.length * 0.3)));
    return topSentences.map(item => item.sentence.trim()).join(' ');
  };

  // Fetch available languages on component mount
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/languages');
        if (response.ok) {
          const languages = await response.json();
          setAvailableLanguages(languages);
        }
      } catch (err) {
        console.error('Failed to fetch languages:', err);
        // Fallback languages if API fails
        setAvailableLanguages([
          { code: 'en', name: 'English', native_name: 'English' },
          { code: 'es', name: 'Spanish', native_name: 'Español' },
          { code: 'fr', name: 'French', native_name: 'Français' },
          { code: 'de', name: 'German', native_name: 'Deutsch' },
          { code: 'hi', name: 'Hindi', native_name: 'हिन्दी' },
          { code: 'zh', name: 'Chinese', native_name: '中文' },
          { code: 'ja', name: 'Japanese', native_name: '日本語' },
          { code: 'ar', name: 'Arabic', native_name: 'العربية' },
        ]);
      }
    };

    fetchLanguages();
  }, []);

  const handleAnalyze = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to analyze.');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');
    setTranslatedSummary('');
    setCategory('');
    setTranslatedCategory('');
    setSentiment(null);
    setShowResults(false);

    try {
      // Call Python backend API
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: inputText,
          language: targetLanguage 
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          setCategory(data.results.category);
          setTranslatedCategory(data.results.translated_category);
          setSummary(data.results.summary);
          setTranslatedSummary(data.results.translated_summary);
          setSentiment(data.results.sentiment);
          setShowResults(true);
        } else {
          setError(data.message || 'Analysis failed');
        }
      } else {
        throw new Error('Backend server not available');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Unable to connect to backend. Please ensure Python server is running on port 5000.');
      
      // Fallback to frontend-only analysis
      const detectedCategory = classifyNews(inputText);
      const generatedSummary = generateSummary(inputText);
      const fallbackSentiment = {
        sentiment: 'neutral',
        confidence: 0.5,
        polarity: 0.0,
        subjectivity: 0.5
      };

      setCategory(detectedCategory);
      setTranslatedCategory(detectedCategory);
      setSummary(generatedSummary);
      setTranslatedSummary(generatedSummary);
      setSentiment(fallbackSentiment);
      setShowResults(true);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (cat) => {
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
    return icons[cat] || '📰';
  };

  const getCategoryColor = (cat) => {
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
    return colors[cat] || 'from-gray-500 to-gray-600';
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

  const handleClear = () => {
    setInputText('');
    setSummary('');
    setTranslatedSummary('');
    setCategory('');
    setTranslatedCategory('');
    setSentiment(null);
    setError('');
    setShowResults(false);
  };

  const handleCloseModal = () => {
    setShowResults(false);
  };

  const handleAddToFavorites = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to save favorites');
        return;
      }

      const favoriteData = {
        original_text: inputText,
        category: category,
        sentiment: sentiment,
        summary: summary,
        translated_summary: translatedSummary,
        target_language: targetLanguage
      };

      const response = await fetch('http://localhost:5000/api/favorites', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(favoriteData),
      });

      const data = await response.json();
      if (response.ok && data.status === 'success') {
        alert('Article added to favorites successfully!');
      } else {
        alert(data.message || 'Failed to add to favorites');
      }
    } catch (err) {
      console.error('Error adding to favorites:', err);
      alert('Failed to connect to server');
    }
  };

  const wordCount = inputText.split(/\s+/).filter(word => word.length > 0).length;

  return (
    <div className="animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
          Summarize Text
        </h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Get AI-powered classification and summarization for any article
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="glass-card p-8 rounded-2xl">
          <div className="mb-6">
            <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-3">
             Article Text Summerizer
            </label>
            <div className="relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your news article here... (minimum 50 words recommended for best results)"
                className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all duration-200"
              />
              <div className="absolute bottom-4 right-4 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-2 py-1 rounded">
                {wordCount} words
              </div>
            </div>
          </div>

          {/* Language Selector */}
          <div className="mb-6">
            <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-3">
              Output Language
            </label>
            <div className="relative">
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 appearance-none cursor-pointer"
              >
                {availableLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.native_name} ({lang.name})
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Choose the language for the translated summary and category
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

          <div className="flex gap-4">
            <button
              onClick={handleAnalyze}
              disabled={loading || !inputText.trim() || inputText.split(/\s+/).filter(word => word.length > 0).length < 10}
              className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold py-4 px-8 rounded-xl hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center text-lg"
            >
              {loading ? (
                <>
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                  Analyzing...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Analyze Text
                </>
              )}
            </button>
            <button
              onClick={handleClear}
              disabled={loading}
              className="px-8 py-4 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-lg"
            >
              Clear
            </button>
          </div>

          {!inputText.trim() && (
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <span className="text-blue-800 dark:text-blue-200">Please paste at least 10 words to analyze the text.</span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-white">Fast Analysis</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Get instant results with advanced AI algorithms
            </p>
          </div>

          <div className="glass-card p-6 rounded-xl">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-white">Accurate</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              High precision classification and summarization
            </p>
          </div>

          <div className="glass-card p-6 rounded-xl">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-white">Smart Summary</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Extract key information from lengthy articles
            </p>
          </div>
        </div>
      </div>

      {/* Results Modal */}
      {showResults && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Analysis Results
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Sentiment Analysis */}
              {sentiment && (
                <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Sentiment Analysis
                  </h3>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className={`inline-flex items-center space-x-3 p-4 rounded-xl bg-gradient-to-r ${getSentimentColor(sentiment.sentiment)}`}>
                      <span className="text-3xl">{getSentimentEmoji(sentiment.sentiment)}</span>
                      <div className="text-white">
                        <div className="text-xl font-bold capitalize">{sentiment.sentiment}</div>
                        <div className="text-sm opacity-90">Confidence: {(sentiment.confidence * 100).toFixed(1)}%</div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-center">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Polarity</div>
                      <div className="font-semibold text-gray-800 dark:text-white">{sentiment.polarity}</div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-center">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Subjectivity</div>
                      <div className="font-semibold text-gray-800 dark:text-white">{sentiment.subjectivity}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Category Detection */}
              {category && (
                <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    Detected Category
                  </h3>
                  <div className="space-y-3">
                    <div className={`inline-flex items-center space-x-3 p-4 rounded-xl bg-gradient-to-r ${getCategoryColor(category)}`}>
                      <span className="text-3xl">{getCategoryIcon(category)}</span>
                      <div>
                        <div className="text-xl font-bold text-white">{category}</div>
                        {targetLanguage !== 'en' && translatedCategory && translatedCategory !== category && (
                          <div className="text-sm text-white/80">({translatedCategory})</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Summary */}
              {summary && (
                <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Generated Summary
                  </h3>
                  <div className="space-y-4">
                    {/* Original Summary */}
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl">
                      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Original (English)</h4>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
                        {summary}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {summary.split(/\s+/).length} words
                        </span>
                        <button
                          onClick={() => navigator.clipboard.writeText(summary)}
                          className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium text-sm flex items-center"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copy Original
                        </button>
                      </div>
                    </div>

                    {/* Translated Summary */}
                    {targetLanguage !== 'en' && translatedSummary && translatedSummary !== summary && (
                      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border-2 border-primary-200 dark:border-primary-800">
                        <h4 className="text-sm font-semibold text-primary-600 dark:text-primary-400 mb-2">
                          Translated ({availableLanguages.find(l => l.code === targetLanguage)?.native_name || targetLanguage})
                        </h4>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
                          {translatedSummary}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {translatedSummary.split(/\s+/).length} words
                          </span>
                          <button
                            onClick={() => navigator.clipboard.writeText(translatedSummary)}
                            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium text-sm flex items-center"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Copy Translation
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold py-3 px-6 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200"
                >
                  Close
                </button>
                <button
                  onClick={handleAddToFavorites}
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold py-3 px-6 rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all duration-200"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  Add to Favorites
                </button>
                <button
                  onClick={() => {
                    let allResults = `=== NEWS ANALYSIS RESULTS ===\n\n`;
                    
                    // Add sentiment analysis
                    if (sentiment) {
                      allResults += `SENTIMENT ANALYSIS:\n`;
                      allResults += `Sentiment: ${sentiment.sentiment}\n`;
                      allResults += `Confidence: ${(sentiment.confidence * 100).toFixed(1)}%\n`;
                      allResults += `Polarity: ${sentiment.polarity}\n`;
                      allResults += `Subjectivity: ${sentiment.subjectivity}\n\n`;
                    }
                    
                    // Add category
                    if (category) {
                      allResults += `CATEGORY:\n`;
                      allResults += `Original: ${category}\n`;
                      if (targetLanguage !== 'en' && translatedCategory && translatedCategory !== category) {
                        allResults += `Translated: ${translatedCategory}\n`;
                      }
                      allResults += '\n';
                    }
                    
                    // Add summary
                    if (summary) {
                      allResults += `SUMMARY:\n`;
                      allResults += `Original (English):\n${summary}\n\n`;
                      if (targetLanguage !== 'en' && translatedSummary && translatedSummary !== summary) {
                        allResults += `Translated (${availableLanguages.find(l => l.code === targetLanguage)?.native_name || targetLanguage}):\n${translatedSummary}\n\n`;
                      }
                    }
                    
                    navigator.clipboard.writeText(allResults);
                    alert('All results copied to clipboard!');
                  }}
                  className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold py-3 px-6 rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all duration-200"
                >
                  Copy All Results
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SummarizeNews;
