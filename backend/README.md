# Text Summarizer Backend 🐍

A Python Flask backend that scrapes news from multiple sources and provides a REST API for the frontend.

## 🚀 Features

- **Multi-source News Scraping**: Fetches news from BBC, CNN, Reuters, and TechCrunch
- **Category-based Filtering**: Supports General, Sports, Politics, Technology, Business, Entertainment, and Health
- **Intelligent Content Extraction**: Uses BeautifulSoup for clean content extraction
- **Duplicate Removal**: Removes duplicate articles based on title similarity
- **Error Handling**: Graceful fallbacks and error responses
- **CORS Support**: Cross-origin requests enabled for frontend integration

## 🛠️ Tech Stack

- **Framework**: Flask 2.3.3
- **Web Scraping**: BeautifulSoup4, lxml
- **HTTP Requests**: requests
- **CORS**: Flask-CORS

## 📦 Installation

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   
   # On Windows
   venv\Scripts\activate
   
   # On Mac/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server**
   ```bash
   python app.py
   ```

The server will start on `http://localhost:5000`

## 📡 API Endpoints

### GET /api/news/<category>
Fetch news articles by category.

**Parameters:**
- `category`: One of `general`, `sports`, `politics`, `technology`, `business`, `entertainment`, `health`

**Response:**
```json
{
  "status": "success",
  "articles": [
    {
      "title": "Article Title",
      "description": "Article description",
      "url": "https://example.com/article",
      "urlToImage": "https://example.com/image.jpg",
      "source": {
        "name": "BBC News"
      },
      "publishedAt": "2024-01-01T12:00:00Z"
    }
  ],
  "total": 12
}
```

### GET /api/categories
Get available news categories.

**Response:**
```json
[
  {
    "value": "general",
    "label": "General",
    "icon": "📰"
  },
  ...
]
```

### GET /api/health
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T12:00:00Z"
}
```

## 🌐 News Sources

### Supported Sources

1. **BBC News** (bbc.com)
   - General, Sports, Technology, Business categories
   - High-quality content with images

2. **CNN** (cnn.com)
   - General, Politics, Technology, Business categories
   - US-focused news coverage

3. **Reuters** (reuters.com)
   - General, Business, Technology, Politics categories
   - International news agency

4. **TechCrunch** (techcrunch.com)
   - Technology and startup news
   - Tech-focused content

### Category Mapping

| Category | Sources |
|----------|---------|
| General | BBC, CNN, Reuters |
| Sports | BBC Sport |
| Politics | CNN, Reuters, BBC |
| Technology | TechCrunch, BBC, CNN |
| Business | Reuters, BBC, CNN |
| Entertainment | BBC, CNN (fallback to general) |
| Health | BBC, CNN (fallback to general) |

## 🔧 Configuration

### Custom Headers
The scraper uses realistic browser headers to avoid being blocked:

```python
headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
}
```

### Rate Limiting
- 1-second delay between requests to different sources
- Respectful scraping to avoid overwhelming servers
- Error handling for timeouts and connection issues

## 🛡️ Error Handling

### Common Issues and Solutions

1. **Connection Timeout**
   - Default timeout: 10 seconds
   - Automatic retry with fallback sources

2. **Parsing Errors**
   - Robust selectors that adapt to website changes
   - Multiple fallback selectors for each element

3. **Missing Elements**
   - Graceful handling of missing titles, images, descriptions
   - Default values for required fields

4. **Rate Limiting**
   - Built-in delays between requests
   - User-Agent rotation (can be extended)

## 🔄 Integration with Frontend

The frontend is configured to use this backend:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';

// Fetch news
const response = await axios.get(`${API_BASE_URL}/news/${category}`);
setArticles(response.data.articles);
```

## 🚀 Deployment

### Local Development
```bash
python app.py
```

### Production (with Gunicorn)
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Docker (optional)
```dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 5000

CMD ["python", "app.py"]
```

## 📝 Notes

- **Legal Compliance**: This scraper respects robots.txt and implements rate limiting
- **Data Freshness**: News is fetched in real-time when requested
- **Fallback Strategy**: If a source fails, other sources are used
- **Performance**: Optimized for speed with concurrent requests where possible

## 🔍 Debugging

Enable debug mode for detailed logging:
```python
app.run(debug=True, host='0.0.0.0', port=5000)
```

Common debug information:
- Source response status codes
- Parsing errors and selectors
- Request timing and performance

## 📄 License

This backend is part of the Text Summarizer project and follows the same license terms.
