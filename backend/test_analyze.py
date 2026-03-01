# Test the analyze function directly
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import analyze_text, fallback_translate_category
from flask import Flask, request, jsonify

# Create a test Flask app
app = Flask(__name__)

# Test the translation function
print("Testing fallback translation:")
print(f"Technology -> es: {fallback_translate_category('Technology', 'es')}")
print(f"Sports -> es: {fallback_translate_category('Sports', 'es')}")
print(f"Politics -> es: {fallback_translate_category('Politics', 'es')}")

# Test with a mock request
class MockRequest:
    def __init__(self, json_data):
        self.json_data = json_data
    
    def get_json(self):
        return self.json_data

# Mock the Flask request
original_request = request
test_request = MockRequest({
    'text': 'This is a comprehensive test about technology and innovation in the modern world. Technology has transformed how we live and work. Innovation drives progress in many fields including healthcare, education, and entertainment. The digital revolution continues to shape our future.',
    'language': 'es'
})

# Temporarily replace the request
import flask
flask.request = test_request

try:
    # Call the analyze function
    with app.test_request_context():
        response, status_code = analyze_text()
        print(f"\nStatus code: {status_code}")
        print(f"Response: {response.get_json()}")
except Exception as e:
    print(f"Error: {e}")
finally:
    # Restore original request
    flask.request = original_request
