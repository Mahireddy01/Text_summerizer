# Text Summarizer 📰

A responsive web application that allows users to view latest news by categories, navigate to external news websites, and get AI-powered news classification and summarization.

## 🚀 Quick Start

### Option 1: Full Stack (Recommended)
1. **Start the Python Backend**
   ```bash
   cd backend
   python -m venv venv
   # On Windows: venv\Scripts\activate
   # On Mac/Linux: source venv/bin/activate
   pip install -r requirements.txt
   python app.py
   ```

2. **Start the React Frontend**
   ```bash
   # In a new terminal
   npm install
   npm start
   ```

3. **Open your browser**
   Navigate to `http://localhost:3000`

### Option 2: Frontend Only (Mock Data)
```bash
npm install
npm start
```

## 🐍 Python Backend Features

The Python backend provides real-time news scraping from multiple sources:

- **BBC News**: General, Sports, Technology, Business
- **CNN**: General, Politics, Technology, Business  
- **Reuters**: General, Business, Technology, Politics
- **TechCrunch**: Technology and startup news

**Key Features:**
- Intelligent content extraction with BeautifulSoup
- Duplicate removal and content cleaning
- Rate limiting and respectful scraping
- Error handling with fallback sources
- REST API with CORS support

**Backend API:**
- `GET /api/news/<category>` - Fetch news by category
- `GET /api/categories` - Get available categories
- `GET /api/health` - Health check

### 🌐 View News Sources
- Curated list of top news websites organized by categories
- Direct links to reputable news sources
- Clean, organized interface for easy navigation
- Categories include Sports, Politics, Technology, Business, Entertainment, and Health

### 🤖 Summarize News
- AI-powered text classification using keyword-based algorithms
- Automatic summarization using extractive text summarization
- Real-time analysis with instant results
- Copy-to-clipboard functionality for summaries

### 🎨 UI/UX Features
- Modern, responsive design with Tailwind CSS
- Dark/Light mode toggle with smooth transitions
- Glassmorphism effects and gradient backgrounds
- Mobile-friendly interface with touch support
- Loading states and error handling
- Smooth animations and micro-interactions

## 🛠️ Tech Stack

- **Frontend**: React 18
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Build Tool**: Create React App

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd News
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### News API Integration

The app uses NewsAPI for fetching real-time news. To use the live API:

1. **Get a free API key** from [NewsAPI.org](https://newsapi.org/)
2. **Replace the placeholder** in `src/pages/LatestNews.js`:
   ```javascript
   const API_KEY = 'YOUR_NEWSAPI_KEY'; // Replace with your actual API key
   ```

### Optional: HuggingFace API for Advanced Summarization

For enhanced summarization capabilities:

1. **Get an API key** from [HuggingFace](https://huggingface.co/)
2. **Uncomment and modify** the API call in `src/pages/SummarizeNews.js`:
   ```javascript
   const response = await fetch('https://api-inference.huggingface.co/models/facebook/bart-large-cnn', {
     method: 'POST',
     headers: {
       'Authorization': 'Bearer YOUR_HUGGINGFACE_API_KEY',
       'Content-Type': 'application/json',
     },
     body: JSON.stringify({ inputs: inputText }),
   });
   ```

## 📁 Project Structure

```
News/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   └── Navbar.js          # Navigation component
│   ├── pages/
│   │   ├── Home.js            # Landing page
│   │   ├── LatestNews.js      # News feed with API integration
│   │   ├── ViewNews.js        # News sources directory
│   │   └── SummarizeNews.js   # Text analysis and summarization
│   ├── App.js                 # Main app component with routing
│   ├── index.css              # Global styles and Tailwind imports
│   └── index.js               # App entry point
├── package.json               # Dependencies and scripts
├── tailwind.config.js         # Tailwind configuration
└── postcss.config.js          # PostCSS configuration
```

## 🎯 How to Use

### 1. Latest News
- Click on "Latest News" in the navigation
- Select a category from the tabs
- Browse news cards and click "Read More" to view full articles
- News is fetched in real-time from NewsAPI (with fallback to mock data)

### 2. View News Sources
- Navigate to "View News"
- Choose a category to see relevant news websites
- Click any website card to open it in a new tab

### 3. Summarize News
- Go to "Summarize" section
- Paste your news article in the text area
- Click "Analyze Text" to get:
  - Automatic category classification
  - Concise summary (2-3 sentences)
- Copy the summary using the "Copy Summary" button

## 🌟 Key Features Explained

### News Classification Algorithm
The app uses a sophisticated keyword-based classification system:
- Analyzes text for category-specific keywords
- Scores each category based on keyword frequency
- Returns the highest-scoring category

### Text Summarization
Implements extractive summarization:
- Calculates word frequency scores
- Scores sentences based on important words
- Selects top-scoring sentences for summary
- Limits to 3 sentences or 30% of original text

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Breakpoints for tablet and desktop views
- Touch-friendly interface elements
- Optimized for all screen sizes

## 🔒 API Keys and Security

**Important**: This is a frontend-only application, so API keys are exposed in the client-side code. For production use:

1. **Use environment variables** for API keys
2. **Implement rate limiting** on your backend
3. **Consider using a proxy server** to hide API keys
4. **Monitor API usage** to avoid exceeding limits

## 🚀 Deployment

### Netlify
1. Connect your GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `build`
4. Add environment variables for API keys

### Vercel
1. Import your GitHub repository
2. Vercel will automatically detect the Create React App setup
3. Add environment variables in the dashboard

### GitHub Pages
```bash
npm install --save gh-pages
```

Add to `package.json`:
```json
{
  "homepage": "https://yourusername.github.io/repository-name",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🆘 Troubleshooting

### Common Issues

1. **API Key Errors**
   - Ensure you've replaced the placeholder API key
   - Check if your NewsAPI subscription is active
   - Verify API key permissions and rate limits

2. **Build Errors**
   - Run `npm install` to ensure all dependencies are installed
   - Clear node_modules and reinstall if needed
   - Check Node.js version compatibility

3. **Styling Issues**
   - Ensure Tailwind CSS is properly configured
   - Check PostCSS configuration
   - Verify all CSS imports in index.css

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the troubleshooting section above
- Review the code comments for additional context

---

**Built with ❤️ using React and Tailwind CSS**
