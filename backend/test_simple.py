# Simple test of the translation logic
from app import fallback_translate_category, classify_news, generate_summary
from googletrans import Translator

# Test text
text = "This is a comprehensive test about technology and innovation in the modern world. Technology has transformed how we live and work. Innovation drives progress in many fields including healthcare, education, and entertainment. The digital revolution continues to shape our future."
target_language = 'es'

print("=== Testing Translation Logic ===")

# Test classification
category = classify_news(text)
print(f"Category: {category}")

# Test summary
summary = generate_summary(text)
print(f"Summary: {summary}")

# Test fallback translation
translated_category = fallback_translate_category(category, target_language)
print(f"Translated Category (Fallback): {translated_category}")

# Test Google Translate (if available)
try:
    translator = Translator()
    category_translation = translator.translate(category, dest=target_language)
    print(f"Translated Category (Google): {category_translation.text}")
    
    summary_translation = translator.translate(summary, dest=target_language)
    print(f"Translated Summary (Google): {summary_translation.text}")
except Exception as e:
    print(f"Google Translate failed: {e}")

print("\n=== Test Complete ===")
