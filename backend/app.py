from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
import requests
from bs4 import BeautifulSoup
import json
import re
from datetime import datetime, timedelta
import time
import random
from urllib.parse import urljoin, urlparse
import nltk
from textblob import TextBlob
import ssl
import bcrypt
from database import db
from googletrans import Translator
# Simple translation dictionary for common categories (fallback)
CATEGORY_TRANSLATIONS = {
    'es': {
        'Sports': 'Deportes',
        'Politics': 'Política', 
        'Technology': 'Tecnología',
        'Business': 'Negocios',
        'Entertainment': 'Entretenimiento',
        'Health': 'Salud',
        'Science': 'Ciencia',
        'General': 'General'
    },
    'fr': {
        'Sports': 'Sports',
        'Politics': 'Politique',
        'Technology': 'Technologie', 
        'Business': 'Affaires',
        'Entertainment': 'Divertissement',
        'Health': 'Santé',
        'Science': 'Science',
        'General': 'Général'
    },
    'de': {
        'Sports': 'Sport',
        'Politics': 'Politik',
        'Technology': 'Technologie',
        'Business': 'Geschäft', 
        'Entertainment': 'Unterhaltung',
        'Health': 'Gesundheit',
        'Science': 'Wissenschaft',
        'General': 'Allgemein'
    },
    'hi': {
        'Sports': 'खेल',
        'Politics': 'राजनीति',
        'Technology': 'तकनीक',
        'Business': 'व्यवसाय',
        'Entertainment': 'मनोरंजन',
        'Health': 'स्वास्थ्य',
        'Science': 'विज्ञान',
        'General': 'सामान्य'
    }
}

def fallback_translate_category(category, target_language):
    """Fallback translation for categories using predefined dictionary"""
    if target_language in CATEGORY_TRANSLATIONS and category in CATEGORY_TRANSLATIONS[target_language]:
        return CATEGORY_TRANSLATIONS[target_language][category]
    return category

# Download NLTK data (only needed once)
try:
    ssl._create_default_https_context = ssl._create_unverified_context
    nltk.download('vader_lexicon', quiet=True)
    nltk.download('punkt', quiet=True)
except:
    pass

from nltk.sentiment.vader import SentimentIntensityAnalyzer

app = Flask(__name__)
CORS(app, supports_credentials=True, expose_headers=['Authorization'])

# Configure JWT
app.config['JWT_SECRET_KEY'] = 'your-secret-key-change-in-production'  # Change this in production!
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
app.config['JWT_ALGORITHM'] = 'HS256'
jwt = JWTManager(app)

@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    print(f"Token expired: {jwt_payload}")
    return jsonify({'status': 'error', 'message': 'Token has expired'}), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    print(f"Invalid token error: {error}")
    return jsonify({'status': 'error', 'message': 'Invalid token'}), 401

@jwt.unauthorized_loader
def missing_token_callback(error):
    print(f"Missing token error: {error}")
    return jsonify({'status': 'error', 'message': 'Authorization token is required'}), 401

@jwt.needs_fresh_token_loader
def token_not_fresh_callback(jwt_header, jwt_payload):
    return jsonify({'status': 'error', 'message': 'Fresh token required'}), 401

@jwt.revoked_token_loader
def revoked_token_callback(jwt_header, jwt_payload):
    return jsonify({'status': 'error', 'message': 'Token has been revoked'}), 401

class NewsScraper:
    def __init__(self):
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        
    def clean_text(self, text):
        """Clean and normalize text"""
        if not text:
            return ""
        text = re.sub(r'\s+', ' ', text)
        text = text.strip()
        return text
    
    def get_image_url(self, img_tag, base_url):
        """Extract and normalize image URL"""
        if not img_tag:
            return None
        
        src = img_tag.get('src') or img_tag.get('data-src') or img_tag.get('srcset')
        if not src:
            return None
        
        if src.startswith('http'):
            return src
        elif src.startswith('//'):
            return 'https:' + src
        else:
            return urljoin(base_url, src)
    
    def scrape_bbc_news(self, category='general'):
        """Scrape news from BBC"""
        try:
            if category == 'general':
                url = 'https://www.bbc.com/news'
            elif category == 'sports':
                url = 'https://www.bbc.com/sport'
            elif category == 'technology':
                url = 'https://www.bbc.com/news/technology'
            elif category == 'business':
                url = 'https://www.bbc.com/news/business'
            else:
                url = 'https://www.bbc.com/news'
            
            response = requests.get(url, headers=self.headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            articles = []
            
            # BBC news cards
            news_cards = soup.find_all(['div'], {'class': re.compile(r'gs-c-promo')})[:10]
            
            for card in news_cards:
                try:
                    title_elem = card.find(['h3', 'h2'], {'class': re.compile(r'gs-c-promo-heading')})
                    if not title_elem:
                        continue
                    
                    title = self.clean_text(title_elem.get_text())
                    
                    # Get link
                    link_elem = card.find('a', {'class': re.compile(r'gs-c-promo-heading')})
                    if link_elem:
                        link = urljoin('https://www.bbc.com', link_elem.get('href', ''))
                    else:
                        continue
                    
                    # Get description
                    desc_elem = card.find('p', {'class': re.compile(r'gs-c-promo-summary')})
                    description = self.clean_text(desc_elem.get_text()) if desc_elem else ""
                    
                    # Get image
                    img_elem = card.find('img')
                    image_url = self.get_image_url(img_elem, 'https://www.bbc.com')
                    
                    # Get time
                    time_elem = card.find(['time', 'span'], {'class': re.compile(r'timestamp|date')})
                    published_at = time_elem.get('datetime') if time_elem else datetime.now().isoformat()
                    
                    articles.append({
                        'title': title,
                        'description': description,
                        'url': link,
                        'urlToImage': image_url,
                        'source': {'name': 'BBC News'},
                        'publishedAt': published_at
                    })
                    
                except Exception as e:
                    continue
            
            return articles[:6]  # Return top 6 articles
            
        except Exception as e:
            print(f"Error scraping BBC: {e}")
            return []
    
    def scrape_cnn_news(self, category='general'):
        """Scrape news from CNN"""
        try:
            if category == 'general':
                url = 'https://www.cnn.com'
            elif category == 'politics':
                url = 'https://www.cnn.com/politics'
            elif category == 'technology':
                url = 'https://www.cnn.com/tech'
            elif category == 'business':
                url = 'https://www.cnn.com/business'
            else:
                url = 'https://www.cnn.com'
            
            response = requests.get(url, headers=self.headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            articles = []
            
            # CNN news containers
            news_items = soup.find_all(['div'], {'class': re.compile(r'container__item|card')})[:10]
            
            for item in news_items:
                try:
                    # Try multiple selectors for title
                    title_elem = (item.find('h3') or item.find('h2') or 
                                item.find(['span', 'a'], {'class': re.compile(r'title|headline')}))
                    
                    if not title_elem:
                        continue
                    
                    title = self.clean_text(title_elem.get_text())
                    
                    # Get link
                    link_elem = item.find('a')
                    if link_elem and link_elem.get('href'):
                        link = urljoin('https://www.cnn.com', link_elem.get('href'))
                    else:
                        continue
                    
                    # Get description
                    desc_elem = item.find('p')
                    description = self.clean_text(desc_elem.get_text()) if desc_elem else ""
                    
                    # Get image
                    img_elem = item.find('img')
                    image_url = self.get_image_url(img_elem, 'https://www.cnn.com')
                    
                    articles.append({
                        'title': title,
                        'description': description,
                        'url': link,
                        'urlToImage': image_url,
                        'source': {'name': 'CNN'},
                        'publishedAt': datetime.now().isoformat()
                    })
                    
                except Exception as e:
                    continue
            
            return articles[:6]
            
        except Exception as e:
            print(f"Error scraping CNN: {e}")
            return []
    
    def scrape_reuters_news(self, category='general'):
        """Scrape news from Reuters"""
        try:
            if category == 'general':
                url = 'https://www.reuters.com'
            elif category == 'business':
                url = 'https://www.reuters.com/business'
            elif category == 'technology':
                url = 'https://www.reuters.com/technology'
            elif category == 'politics':
                url = 'https://www.reuters.com/world'
            else:
                url = 'https://www.reuters.com'
            
            response = requests.get(url, headers=self.headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            articles = []
            
            # Reuters news items
            news_items = soup.find_all(['article', 'div'], {'class': re.compile(r'story|card|item')})[:10]
            
            for item in news_items:
                try:
                    title_elem = (item.find('h2') or item.find('h3') or 
                                item.find(['a', 'span'], {'class': re.compile(r'title|headline')}))
                    
                    if not title_elem:
                        continue
                    
                    title = self.clean_text(title_elem.get_text())
                    
                    # Get link
                    link_elem = item.find('a')
                    if link_elem and link_elem.get('href'):
                        link = urljoin('https://www.reuters.com', link_elem.get('href'))
                    else:
                        continue
                    
                    # Get description
                    desc_elem = item.find('p')
                    description = self.clean_text(desc_elem.get_text()) if desc_elem else ""
                    
                    # Get image
                    img_elem = item.find('img')
                    image_url = self.get_image_url(img_elem, 'https://www.reuters.com')
                    
                    articles.append({
                        'title': title,
                        'description': description,
                        'url': link,
                        'urlToImage': image_url,
                        'source': {'name': 'Reuters'},
                        'publishedAt': datetime.now().isoformat()
                    })
                    
                except Exception as e:
                    continue
            
            return articles[:6]
            
        except Exception as e:
            print(f"Error scraping Reuters: {e}")
            return []
    
    def scrape_techcrunch_news(self):
        """Scrape news from TechCrunch"""
        try:
            url = 'https://techcrunch.com'
            response = requests.get(url, headers=self.headers, timeout=10)
            soup = BeautifulSoup(response.content, 'html.parser')
            
            articles = []
            
            # TechCrunch posts
            posts = soup.find_all(['article', 'div'], {'class': re.compile(r'post|card|story')})[:10]
            
            for post in posts:
                try:
                    title_elem = (post.find('h2') or post.find('h3') or 
                                post.find(['a'], {'class': re.compile(r'title|headline')}))
                    
                    if not title_elem:
                        continue
                    
                    title = self.clean_text(title_elem.get_text())
                    
                    # Get link
                    link_elem = post.find('a')
                    if link_elem and link_elem.get('href'):
                        link = urljoin('https://techcrunch.com', link_elem.get('href'))
                    else:
                        continue
                    
                    # Get description
                    desc_elem = post.find('p', {'class': re.compile(r'excerpt|summary')})
                    description = self.clean_text(desc_elem.get_text()) if desc_elem else ""
                    
                    # Get image
                    img_elem = post.find('img')
                    image_url = self.get_image_url(img_elem, 'https://techcrunch.com')
                    
                    articles.append({
                        'title': title,
                        'description': description,
                        'url': link,
                        'urlToImage': image_url,
                        'source': {'name': 'TechCrunch'},
                        'publishedAt': datetime.now().isoformat()
                    })
                    
                except Exception as e:
                    continue
            
            return articles[:6]
            
        except Exception as e:
            print(f"Error scraping TechCrunch: {e}")
            return []
    
    def get_news_by_category(self, category='general'):
        """Get news from multiple sources based on category"""
        all_articles = []
        
        # Map categories to sources
        if category == 'technology':
            sources = [self.scrape_techcrunch_news, self.scrape_bbc_news, self.scrape_cnn_news]
            args = ['technology', 'technology', 'technology']
        elif category == 'business':
            sources = [self.scrape_reuters_news, self.scrape_bbc_news, self.scrape_cnn_news]
            args = ['business', 'business', 'business']
        elif category == 'politics':
            sources = [self.scrape_cnn_news, self.scrape_reuters_news, self.scrape_bbc_news]
            args = ['politics', 'politics', 'general']
        elif category == 'sports':
            sources = [self.scrape_bbc_news]
            args = ['sports']
        else:
            sources = [self.scrape_bbc_news, self.scrape_cnn_news, self.scrape_reuters_news]
            args = ['general', 'general', 'general']
        
        # Scrape from multiple sources
        for source, arg in zip(sources, args):
            try:
                articles = source(arg)
                all_articles.extend(articles)
                time.sleep(1)  # Be respectful to servers
            except Exception as e:
                print(f"Error with source: {e}")
                continue
        
        # Remove duplicates based on title similarity
        unique_articles = []
        seen_titles = set()
        
        for article in all_articles:
            title_lower = article['title'].lower()
            if title_lower not in seen_titles and len(title_lower) > 10:
                seen_titles.add(title_lower)
                unique_articles.append(article)
        
        # Shuffle and return top articles
        random.shuffle(unique_articles)
        return unique_articles[:12]

class SentimentAnalyzer:
    def __init__(self):
        try:
            self.vader = SentimentIntensityAnalyzer()
        except:
            self.vader = None
    
    def analyze_sentiment(self, text):
        """Analyze sentiment using both VADER and TextBlob"""
        if not text or len(text.strip()) < 3:
            return {
                'sentiment': 'neutral',
                'confidence': 0.0,
                'polarity': 0.0,
                'subjectivity': 0.0,
                'scores': {'pos': 0.0, 'neg': 0.0, 'neu': 1.0, 'compound': 0.0}
            }
        
        # VADER Analysis
        vader_scores = {'pos': 0.0, 'neg': 0.0, 'neu': 1.0, 'compound': 0.0}
        if self.vader:
            try:
                vader_scores = self.vader.polarity_scores(text)
            except:
                pass
        
        # TextBlob Analysis
        polarity = 0.0
        subjectivity = 0.0
        try:
            blob = TextBlob(text)
            polarity = blob.sentiment.polarity
            subjectivity = blob.sentiment.subjectivity
        except:
            pass
        
        # Combine results
        compound_score = vader_scores.get('compound', 0)
        
        # Determine sentiment
        if compound_score >= 0.05:
            sentiment = 'positive'
            confidence = min(compound_score, 1.0)
        elif compound_score <= -0.05:
            sentiment = 'negative'
            confidence = min(abs(compound_score), 1.0)
        else:
            sentiment = 'neutral'
            confidence = 1.0 - abs(compound_score)
        
        return {
            'sentiment': sentiment,
            'confidence': round(confidence, 3),
            'polarity': round(polarity, 3),
            'subjectivity': round(subjectivity, 3),
            'scores': vader_scores
        }
    
    def get_sentiment_emoji(self, sentiment):
        """Get emoji for sentiment"""
        emojis = {
            'positive': '😊',
            'negative': '😟',
            'neutral': '😐'
        }
        return emojis.get(sentiment, '😐')
    
    def get_sentiment_color(self, sentiment):
        """Get color for sentiment"""
        colors = {
            'positive': '#10b981',  # green
            'negative': '#ef4444',  # red
            'neutral': '#6b7280'    # gray
        }
        return colors.get(sentiment, '#6b7280')

# Initialize analyzers
scraper = NewsScraper()
sentiment_analyzer = SentimentAnalyzer()

# Authentication endpoints
@app.route('/api/auth/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'username', 'email', 'password']
        for field in required_fields:
            if not data.get(field) or len(data[field].strip()) < 3:
                return jsonify({
                    'status': 'error',
                    'message': f'{field} is required and must be at least 3 characters long'
                }), 400
        
        name = data['name'].strip()
        username = data['username'].strip().lower()
        email = data['email'].strip().lower()
        password = data['password']
        favourite_categories = json.dumps(data.get('favourite_categories', []))
        
        # Validate email format
        if not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email):
            return jsonify({
                'status': 'error',
                'message': 'Invalid email format'
            }), 400
        
        # Check if user already exists
        if db.get_user_by_username(username):
            return jsonify({
                'status': 'error',
                'message': 'Username already exists'
            }), 400
        
        if db.get_user_by_email(email):
            return jsonify({
                'status': 'error',
                'message': 'Email already exists'
            }), 400
        
        # Hash password
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Create user
        user_id = db.create_user(name, username, email, password_hash, favourite_categories)
        
        # Create access token
        access_token = create_access_token(identity=str(user_id))
        print(f"Token created for user {user_id}: {access_token[:50]}...")
        
        return jsonify({
            'status': 'success',
            'message': 'User registered successfully',
            'data': {
                'user_id': user_id,
                'access_token': access_token,
                'user': {
                    'id': user_id,
                    'name': name,
                    'username': username,
                    'email': email,
                    'favourite_categories': json.loads(favourite_categories)
                }
            }
        })
        
    except ValueError as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': 'Registration failed. Please try again.'
        }), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()
        
        username = data.get('username', '').strip().lower()
        password = data.get('password', '')
        
        if not username or not password:
            return jsonify({
                'status': 'error',
                'message': 'Username and password are required'
            }), 400
        
        # Get user
        user = db.get_user_by_username(username)
        if not user:
            return jsonify({
                'status': 'error',
                'message': 'Invalid username or password'
            }), 401
        
        # Verify password
        if not bcrypt.checkpw(password.encode('utf-8'), user['password_hash'].encode('utf-8')):
            return jsonify({
                'status': 'error',
                'message': 'Invalid username or password'
            }), 401
        
        # Create access token
        access_token = create_access_token(identity=str(user['id']))
        print(f"Token created for user {user['id']}: {access_token[:50]}...")
        
        return jsonify({
            'status': 'success',
            'message': 'Login successful',
            'data': {
                'access_token': access_token,
                'user': {
                    'id': user['id'],
                    'name': user['name'],
                    'username': user['username'],
                    'email': user['email'],
                    'favourite_categories': json.loads(user['favourite_categories']) if user['favourite_categories'] else []
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': 'Login failed. Please try again.'
        }), 500

@app.route('/api/auth/profile', methods=['GET'])
def get_profile():
    """Get user profile - temporarily without JWT validation for testing"""
    try:
        # For now, let's get the user from a simple token validation
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                'status': 'error',
                'message': 'Authorization token required'
            }), 401
        
        token = auth_header.split(' ')[1]
        
        # Try to decode the token manually
        try:
            import jwt as pyjwt
            decoded = pyjwt.decode(token, app.config['JWT_SECRET_KEY'], algorithms=[app.config['JWT_ALGORITHM']])
            user_id = decoded['sub']
            
            print(f"Manual JWT decode successful for user: {user_id}")
            
            # Convert string user_id back to integer for database query
            try:
                user_id = int(user_id)
            except ValueError:
                return jsonify({
                    'status': 'error',
                    'message': 'Invalid user ID in token'
                }), 401
            
            user = db.get_user_by_id(user_id)
            
            if not user:
                return jsonify({
                    'status': 'error',
                    'message': 'User not found'
                }), 404
            
            return jsonify({
                'status': 'success',
                'data': {
                    'user': {
                        'id': user['id'],
                        'name': user['name'],
                        'username': user['username'],
                        'email': user['email'],
                        'favourite_categories': json.loads(user['favourite_categories']) if user['favourite_categories'] else [],
                        'created_at': user['created_at'],
                        'updated_at': user['updated_at']
                    }
                }
            })
            
        except Exception as decode_error:
            print(f"Manual JWT decode failed: {str(decode_error)}")
            return jsonify({
                'status': 'error',
                'message': f'Token validation failed: {str(decode_error)}'
            }), 401
        
    except Exception as e:
        print(f"Profile endpoint error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Failed to get profile'
        }), 500

@app.route('/api/auth/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update user profile"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        favourite_categories = json.dumps(data.get('favourite_categories', []))
        
        # Validate email format if provided
        if email and not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email):
            return jsonify({
                'status': 'error',
                'message': 'Invalid email format'
            }), 400
        
        # Update user
        db.update_user(user_id, name, email, favourite_categories)
        
        # Get updated user
        user = db.get_user_by_id(user_id)
        
        return jsonify({
            'status': 'success',
            'message': 'Profile updated successfully',
            'data': {
                'user': {
                    'id': user['id'],
                    'name': user['name'],
                    'username': user['username'],
                    'email': user['email'],
                    'favourite_categories': json.loads(user['favourite_categories']) if user['favourite_categories'] else [],
                    'updated_at': user['updated_at']
                }
            }
        })
        
    except ValueError as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 400
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': 'Failed to update profile'
        }), 500

@app.route('/api/auth/change-password', methods=['POST'])
@jwt_required()
def change_password():
    """Change user password"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        current_password = data.get('current_password', '')
        new_password = data.get('new_password', '')
        
        if not current_password or not new_password:
            return jsonify({
                'status': 'error',
                'message': 'Current password and new password are required'
            }), 400
        
        if len(new_password) < 6:
            return jsonify({
                'status': 'error',
                'message': 'New password must be at least 6 characters long'
            }), 400
        
        # Get user
        user = db.get_user_by_id(user_id)
        if not user:
            return jsonify({
                'status': 'error',
                'message': 'User not found'
            }), 404
        
        # Verify current password
        if not bcrypt.checkpw(current_password.encode('utf-8'), user['password_hash'].encode('utf-8')):
            return jsonify({
                'status': 'error',
                'message': 'Current password is incorrect'
            }), 401
        
        # Hash new password
        new_password_hash = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        # Update password
        db.update_password(user_id, new_password_hash)
        
        return jsonify({
            'status': 'success',
            'message': 'Password changed successfully'
        })
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': 'Failed to change password'
        }), 500

@app.route('/api/test-auth', methods=['GET'])
@jwt_required()
def test_auth():
    """Test JWT authentication"""
    try:
        current_user_id = get_jwt_identity()
        print(f"Test auth - JWT identity retrieved: {current_user_id}")
        return jsonify({
            'status': 'success',
            'message': 'Authentication working',
            'user_id': current_user_id
        })
    except Exception as e:
        print(f"Test auth error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/api/debug-token', methods=['POST'])
def debug_token():
    """Debug token without JWT validation"""
    try:
        data = request.get_json()
        token = data.get('token', '')
        
        if not token:
            return jsonify({
                'status': 'error',
                'message': 'No token provided'
            }), 400
        
        # Try to decode the token manually
        try:
            import jwt as pyjwt
            decoded = pyjwt.decode(token, app.config['JWT_SECRET_KEY'], algorithms=[app.config['JWT_ALGORITHM']])
            return jsonify({
                'status': 'success',
                'message': 'Token decoded successfully',
                'decoded': decoded
            })
        except Exception as decode_error:
            return jsonify({
                'status': 'error',
                'message': f'Token decode error: {str(decode_error)}'
            }), 400
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/api/news/<category>')
def get_news(category):
    """API endpoint to get news by category"""
    try:
        articles = scraper.get_news_by_category(category)
        return jsonify({
            'status': 'success',
            'articles': articles,
            'total': len(articles)
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e),
            'articles': []
        }), 500

@app.route('/api/languages')
def get_languages():
    """Get available languages for translation"""
    languages = [
        {'code': 'en', 'name': 'English', 'native_name': 'English'},
        {'code': 'es', 'name': 'Spanish', 'native_name': 'Español'},
        {'code': 'fr', 'name': 'French', 'native_name': 'Français'},
        {'code': 'de', 'name': 'German', 'native_name': 'Deutsch'},
        {'code': 'it', 'name': 'Italian', 'native_name': 'Italiano'},
        {'code': 'pt', 'name': 'Portuguese', 'native_name': 'Português'},
        {'code': 'ru', 'name': 'Russian', 'native_name': 'Русский'},
        {'code': 'ja', 'name': 'Japanese', 'native_name': '日本語'},
        {'code': 'ko', 'name': 'Korean', 'native_name': '한국어'},
        {'code': 'zh', 'name': 'Chinese', 'native_name': '中文'},
        {'code': 'ar', 'name': 'Arabic', 'native_name': 'العربية'},
        {'code': 'hi', 'name': 'Hindi', 'native_name': 'हिन्दी'},
        {'code': 'bn', 'name': 'Bengali', 'native_name': 'বাংলা'},
        {'code': 'ta', 'name': 'Tamil', 'native_name': 'தமிழ்'},
        {'code': 'te', 'name': 'Telugu', 'native_name': 'తెలుగు'},
        {'code': 'mr', 'name': 'Marathi', 'native_name': 'मराठी'},
        {'code': 'gu', 'name': 'Gujarati', 'native_name': 'ગુજરાતી'},
        {'code': 'kn', 'name': 'Kannada', 'native_name': 'ಕನ್ನಡ'},
        {'code': 'ml', 'name': 'Malayalam', 'native_name': 'മലയാളം'},
        {'code': 'pa', 'name': 'Punjabi', 'native_name': 'ਪੰਜਾਬੀ'},
        {'code': 'ur', 'name': 'Urdu', 'native_name': 'اردو'},
        {'code': 'th', 'name': 'Thai', 'native_name': 'ไทย'},
        {'code': 'vi', 'name': 'Vietnamese', 'native_name': 'Tiếng Việt'},
        {'code': 'nl', 'name': 'Dutch', 'native_name': 'Nederlands'},
        {'code': 'sv', 'name': 'Swedish', 'native_name': 'Svenska'},
        {'code': 'no', 'name': 'Norwegian', 'native_name': 'Norsk'},
        {'code': 'da', 'name': 'Danish', 'native_name': 'Dansk'},
        {'code': 'fi', 'name': 'Finnish', 'native_name': 'Suomi'},
        {'code': 'pl', 'name': 'Polish', 'native_name': 'Polski'},
        {'code': 'tr', 'name': 'Turkish', 'native_name': 'Türkçe'},
        {'code': 'el', 'name': 'Greek', 'native_name': 'Ελληνικά'},
        {'code': 'he', 'name': 'Hebrew', 'native_name': 'עברית'},
        {'code': 'cs', 'name': 'Czech', 'native_name': 'Čeština'},
        {'code': 'hu', 'name': 'Hungarian', 'native_name': 'Magyar'},
        {'code': 'ro', 'name': 'Romanian', 'native_name': 'Română'},
        {'code': 'uk', 'name': 'Ukrainian', 'native_name': 'Українська'},
        {'code': 'id', 'name': 'Indonesian', 'native_name': 'Bahasa Indonesia'},
        {'code': 'ms', 'name': 'Malay', 'native_name': 'Bahasa Melayu'},
        {'code': 'tl', 'name': 'Filipino', 'native_name': 'Filipino'},
        {'code': 'sw', 'name': 'Swahili', 'native_name': 'Kiswahili'}
    ]
    return jsonify(languages)

@app.route('/api/categories')
def get_categories():
    """Get available categories"""
    categories = [
        {'value': 'general', 'label': 'General', 'icon': '📰'},
        {'value': 'sports', 'label': 'Sports', 'icon': '⚽'},
        {'value': 'politics', 'label': 'Politics', 'icon': '🏛️'},
        {'value': 'technology', 'label': 'Technology', 'icon': '💻'},
        {'value': 'business', 'label': 'Business', 'icon': '💼'},
        {'value': 'entertainment', 'label': 'Entertainment', 'icon': '🎬'},
        {'value': 'health', 'label': 'Health', 'icon': '🏥'}
    ]
    return jsonify(categories)

@app.route('/api/analyze', methods=['POST'])
def analyze_text():
    """API endpoint to analyze text for classification, summarization, and sentiment"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        target_language = data.get('language', 'en')  # Default to English
        print(f"Received request - text: {text[:50]}..., language: {target_language}")
        
        if not text or len(text.strip()) < 10:
            return jsonify({
                'status': 'error',
                'message': 'Text too short for analysis. Please provide at least 10 characters.',
                'results': {}
            }), 400
        
        # Classification
        category = classify_news(text)
        
        # Summarization
        summary = generate_summary(text)
        
        # Sentiment Analysis
        sentiment = sentiment_analyzer.analyze_sentiment(text)
        
        # Translation if target language is not English
        translated_summary = summary
        translated_category = category
        if target_language != 'en':
            print(f"Attempting translation for language: {target_language}, category: {category}")
            try:
                translator = Translator()
                translator.raise_Exception = True
                
                # Translate summary with retry logic
                if summary:
                    try:
                        summary_translation = translator.translate(summary, dest=target_language)
                        translated_summary = summary_translation.text
                        print(f"Translation successful: {summary[:50]}... -> {translated_summary[:50]}...")
                    except Exception as e:
                        print(f"Summary translation failed: {e}")
                        # Try a simpler translation
                        try:
                            fallback_translator = Translator(service_urls=['translate.googleapis.com'])
                            summary_translation = fallback_translator.translate(summary, dest=target_language)
                            translated_summary = summary_translation.text
                        except Exception as e2:
                            print(f"Fallback translation also failed: {e2}")
                            translated_summary = summary
                
                # Translate category - use fallback dictionary first, then try API
                if category:
                    # Try fallback dictionary first
                    fallback_translation = fallback_translate_category(category, target_language)
                    print(f"Fallback translation result: {fallback_translation}")
                    if fallback_translation != category:
                        translated_category = fallback_translation
                        print(f"Used fallback translation: {category} -> {translated_category}")
                    else:
                        # Try API if no fallback available
                        try:
                            category_translation = translator.translate(category, dest=target_language)
                            translated_category = category_translation.text
                            print(f"Category translation successful: {category} -> {translated_category}")
                        except Exception as e:
                            print(f"Category translation failed: {e}")
                            translated_category = category
                    
            except Exception as e:
                print(f"Translation initialization error: {e}")
                # Fall back to original text if translation fails
                translated_summary = summary
                translated_category = category
                # At least try to translate category with fallback
                if category:
                    translated_category = fallback_translate_category(category, target_language)
                    print(f"Emergency fallback: {category} -> {translated_category}")
        
        return jsonify({
            'status': 'success',
            'results': {
                'category': category,
                'translated_category': translated_category,
                'summary': summary,
                'translated_summary': translated_summary,
                'sentiment': sentiment,
                'target_language': target_language,
                'word_count': len(text.split()),
                'char_count': len(text)
            }
        })
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e),
            'results': {}
        }), 500

def classify_news(text):
    """Classify news into categories"""
    # Simple keyword-based classification
    lower_text = text.lower()
    category_keywords = {
        'Sports': ['game', 'player', 'team', 'match', 'score', 'win', 'lose', 'championship', 'league', 'football', 'basketball', 'tennis', 'cricket'],
        'Politics': ['government', 'election', 'president', 'policy', 'vote', 'political', 'parliament', 'congress', 'senate', 'minister'],
        'Technology': ['technology', 'software', 'computer', 'internet', 'app', 'digital', 'ai', 'artificial intelligence', 'machine learning', 'startup'],
        'Business': ['business', 'company', 'market', 'economy', 'financial', 'stock', 'investment', 'profit', 'revenue', 'ceo'],
        'Entertainment': ['movie', 'music', 'celebrity', 'film', 'actor', 'singer', 'concert', 'show', 'entertainment', 'hollywood'],
        'Health': ['health', 'medical', 'disease', 'treatment', 'doctor', 'hospital', 'medicine', 'vaccine', 'patient', 'therapy'],
        'Science': ['research', 'study', 'scientist', 'discovery', 'experiment', 'university', 'journal', 'findings', 'hypothesis']
    }

    max_score = 0
    detected_category = 'General'

    for cat, keywords in category_keywords.items():
        score = sum(1 for keyword in keywords if keyword in lower_text)
        if score > max_score:
            max_score = score
            detected_category = cat

    return detected_category

def generate_summary(text):
    """Generate summary of text"""
    import re
    
    sentences = re.findall(r'[^.!?]+[.!?]+', text) or [text]
    words = text.split()
    
    if len(words) <= 50:
        return text

    word_scores = {}
    for word in words:
        clean_word = word.lower().replace('[^\\w]', '')
        if len(clean_word) > 3:
            word_scores[clean_word] = word_scores.get(clean_word, 0) + 1

    sentence_scores = []
    for sentence in sentences:
        sentence_words = sentence.lower().split()
        score = sum(word_scores.get(word.replace('[^\\w]', ''), 0) for word in sentence_words)
        sentence_scores.append({'sentence': sentence.strip(), 'score': score})

    sentence_scores.sort(key=lambda x: x['score'], reverse=True)
    
    top_sentences = sentence_scores[:min(3, max(1, len(sentences) // 3))]
    return ' '.join(item['sentence'] for item in top_sentences)

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

# Favorites endpoints
@app.route('/api/favorites', methods=['POST'])
@jwt_required()
def add_favorite():
    """Add a favorite article"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        original_text = data.get('original_text', '')
        category = data.get('category', '')
        sentiment = data.get('sentiment', {})
        summary = data.get('summary', '')
        translated_summary = data.get('translated_summary', '')
        target_language = data.get('target_language', 'en')
        
        if not all([original_text, category, summary]):
            return jsonify({
                'status': 'error',
                'message': 'Missing required fields'
            }), 400
        
        # Add to database
        db.add_favorite(
            user_id=user_id,
            original_text=original_text,
            category=category,
            sentiment=sentiment.get('sentiment', 'neutral'),
            sentiment_confidence=sentiment.get('confidence', 0.5),
            sentiment_polarity=sentiment.get('polarity', 0.0),
            sentiment_subjectivity=sentiment.get('subjectivity', 0.5),
            summary=summary,
            translated_summary=translated_summary,
            target_language=target_language
        )
        
        return jsonify({
            'status': 'success',
            'message': 'Article added to favorites'
        })
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/api/favorites', methods=['GET'])
@jwt_required()
def get_favorites():
    """Get user's favorite articles"""
    try:
        user_id = get_jwt_identity()
        favorites = db.get_favorites(user_id)
        
        # Convert to list of dicts
        favorites_list = []
        for fav in favorites:
            favorites_list.append({
                'id': fav['id'],
                'original_text': fav['original_text'],
                'category': fav['category'],
                'sentiment': {
                    'sentiment': fav['sentiment'],
                    'confidence': fav['sentiment_confidence'],
                    'polarity': fav['sentiment_polarity'],
                    'subjectivity': fav['sentiment_subjectivity']
                },
                'summary': fav['summary'],
                'translated_summary': fav['translated_summary'],
                'target_language': fav['target_language'],
                'created_at': fav['created_at']
            })
        
        return jsonify({
            'status': 'success',
            'favorites': favorites_list
        })
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e),
            'favorites': []
        }), 500

@app.route('/api/favorites/<int:favorite_id>', methods=['DELETE'])
@jwt_required()
def delete_favorite(favorite_id):
    """Delete a favorite article"""
    try:
        user_id = get_jwt_identity()
        
        success = db.delete_favorite(favorite_id, user_id)
        
        if success:
            return jsonify({
                'status': 'success',
                'message': 'Favorite removed successfully'
            })
        else:
            return jsonify({
                'status': 'error',
                'message': 'Favorite not found'
            }), 404
            
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    print("Starting Text Summarizer Backend...")
    print("Server will be available at: http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
