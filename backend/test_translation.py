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
    }
}

def fallback_translate_category(category, target_language):
    """Fallback translation for categories using predefined dictionary"""
    if target_language in CATEGORY_TRANSLATIONS and category in CATEGORY_TRANSLATIONS[target_language]:
        return CATEGORY_TRANSLATIONS[target_language][category]
    return category

# Test the function
print(f"Technology -> es: {fallback_translate_category('Technology', 'es')}")
print(f"Sports -> es: {fallback_translate_category('Sports', 'es')}")
print(f"Politics -> es: {fallback_translate_category('Politics', 'es')}")
