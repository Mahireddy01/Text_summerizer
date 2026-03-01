import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import LatestNews from './pages/LatestNews';
import ViewNews from './pages/ViewNews';
import SummarizeNews from './pages/SummarizeNews';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Landing page component
const Landing = () => {
  const { isAuthenticated } = useAuth();
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" />;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="mx-auto h-24 w-24 bg-primary-600 rounded-full flex items-center justify-center mb-6">
            <span className="text-white text-4xl font-bold">T</span>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Text Summarizer
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
            Your intelligent gateway to categorized news, real-time updates, and AI-powered summarization
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/login"
              className="px-8 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-all duration-200 transform hover:scale-105"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-8 py-3 bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 font-medium rounded-lg border-2 border-primary-600 dark:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-200 transform hover:scale-105"
            >
              Sign Up
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="glass-card p-8 rounded-2xl text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-3xl mx-auto mb-6">
              📰
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3">
              Latest News
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Real-time news from multiple sources categorized by Sports, Politics, Technology, and more
            </p>
          </div>
          
          <div className="glass-card p-8 rounded-2xl text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-3xl mx-auto mb-6">
              🤖
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3">
              AI Analysis
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Advanced sentiment analysis and intelligent summarization powered by machine learning
            </p>
          </div>
          
          <div className="glass-card p-8 rounded-2xl text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-xl flex items-center justify-center text-3xl mx-auto mb-6">
              👤
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3">
              Personalized
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Customizable news categories and personalized profile settings for your preferences
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dashboard component with main navigation
const Dashboard = ({ darkMode, setDarkMode }) => {
  return (
    <>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
      <main className="container mx-auto px-4 py-8">
        <Home />
      </main>
    </>
  );
};

// Protected route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/" />;
};

// Public route component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }
  
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <AuthProvider>
      <Router>
        <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
          <div className="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route 
                path="/login" 
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                } 
              />
              <Route 
                path="/signup" 
                element={
                  <PublicRoute>
                    <Signup />
                  </PublicRoute>
                } 
              />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard darkMode={darkMode} setDarkMode={setDarkMode} />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/latest-news" 
                element={
                  <ProtectedRoute>
                    <>
                      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
                      <main className="container mx-auto px-4 py-8">
                        <LatestNews />
                      </main>
                    </>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/view-news" 
                element={
                  <ProtectedRoute>
                    <>
                      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
                      <main className="container mx-auto px-4 py-8">
                        <ViewNews />
                      </main>
                    </>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/summarize" 
                element={
                  <ProtectedRoute>
                    <>
                      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
                      <main className="container mx-auto px-4 py-8">
                        <SummarizeNews />
                      </main>
                    </>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/favorites" 
                element={
                  <ProtectedRoute>
                    <>
                      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
                      <main className="container mx-auto px-4 py-8">
                        <Favorites />
                      </main>
                    </>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
