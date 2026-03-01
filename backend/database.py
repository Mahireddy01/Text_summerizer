import sqlite3
import os
from datetime import datetime

class Database:
    def __init__(self, db_path='news_portal.db'):
        self.db_path = db_path
        self.init_database()
    
    def get_connection(self):
        """Get database connection"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn
    
    def init_database(self):
        """Initialize database with required tables"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                favourite_categories TEXT,  -- JSON array of categories
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # User sessions table (optional for future use)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                token TEXT NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Favorites table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS favorites (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                original_text TEXT NOT NULL,
                category TEXT NOT NULL,
                sentiment TEXT NOT NULL,
                sentiment_confidence REAL,
                sentiment_polarity REAL,
                sentiment_subjectivity REAL,
                summary TEXT NOT NULL,
                translated_summary TEXT,
                target_language TEXT DEFAULT 'en',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def create_user(self, name, username, email, password_hash, favourite_categories):
        """Create a new user"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                INSERT INTO users (name, username, email, password_hash, favourite_categories, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (name, username, email, password_hash, favourite_categories, datetime.now()))
            
            conn.commit()
            user_id = cursor.lastrowid
            conn.close()
            return user_id
        except sqlite3.IntegrityError as e:
            conn.close()
            raise ValueError("Username or email already exists")
        except Exception as e:
            conn.close()
            raise e
    
    def get_user_by_username(self, username):
        """Get user by username"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
        user = cursor.fetchone()
        conn.close()
        return user
    
    def get_user_by_email(self, email):
        """Get user by email"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
        user = cursor.fetchone()
        conn.close()
        return user
    
    def get_user_by_id(self, user_id):
        """Get user by ID"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        user = cursor.fetchone()
        conn.close()
        return user
    
    def update_user(self, user_id, name, email, favourite_categories):
        """Update user profile"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                UPDATE users 
                SET name = ?, email = ?, favourite_categories = ?, updated_at = ?
                WHERE id = ?
            ''', (name, email, favourite_categories, datetime.now(), user_id))
            
            conn.commit()
            conn.close()
            return True
        except sqlite3.IntegrityError as e:
            conn.close()
            raise ValueError("Email already exists")
        except Exception as e:
            conn.close()
            raise e
    
    def update_password(self, user_id, password_hash):
        """Update user password"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE users 
            SET password_hash = ?, updated_at = ?
            WHERE id = ?
        ''', (password_hash, datetime.now(), user_id))
        
        conn.commit()
        conn.close()
        return True
    
    def delete_user(self, user_id):
        """Delete user account"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM users WHERE id = ?', (user_id,))
        conn.commit()
        conn.close()
        return True
    
    def add_favorite(self, user_id, original_text, category, sentiment, sentiment_confidence, sentiment_polarity, sentiment_subjectivity, summary, translated_summary, target_language):
        """Add a favorite article for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO favorites (
                user_id, original_text, category, sentiment, sentiment_confidence, 
                sentiment_polarity, sentiment_subjectivity, summary, translated_summary, target_language
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, original_text, category, sentiment, sentiment_confidence, 
                sentiment_polarity, sentiment_subjectivity, summary, translated_summary, target_language))
        
        conn.commit()
        conn.close()
        return True
    
    def get_favorites(self, user_id):
        """Get all favorites for a user"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM favorites 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        ''', (user_id,))
        
        favorites = cursor.fetchall()
        conn.close()
        return favorites
    
    def delete_favorite(self, favorite_id, user_id):
        """Delete a specific favorite"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            DELETE FROM favorites 
            WHERE id = ? AND user_id = ?
        ''', (favorite_id, user_id))
        
        conn.commit()
        conn.close()
        return True

# Initialize database instance
db = Database()
