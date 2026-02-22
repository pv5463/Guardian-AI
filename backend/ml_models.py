"""
Machine Learning models for phishing detection and NLP analysis
Note: This is a simplified implementation. In production, you would:
1. Train models on real phishing datasets
2. Use XGBoost or Random Forest with proper feature engineering
3. Deploy models using TensorFlow Lite for on-device inference
"""

import numpy as np
from typing import Dict, List
import re

class PhishingMLModel:
    """
    Simplified ML model for phishing detection
    In production: Replace with trained XGBoost/Random Forest model
    """
    
    def __init__(self):
        self.feature_weights = {
            'entropy': 0.25,
            'suspicious_tld': 0.20,
            'domain_length': 0.15,
            'special_chars': 0.15,
            'brand_keywords': 0.25
        }
    
    def extract_features(self, url: str) -> Dict[str, float]:
        """Extract features from URL for ML model"""
        from urllib.parse import urlparse
        import math
        
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        
        # Feature 1: Shannon Entropy
        freq = {}
        for char in domain:
            freq[char] = freq.get(char, 0) + 1
        
        entropy = 0.0
        for count in freq.values():
            pi = count / len(domain)
            entropy -= pi * math.log2(pi)
        
        # Feature 2: Suspicious TLD
        suspicious_tlds = ['.top', '.xyz', '.info', '.tk', '.ml', '.ga']
        has_suspicious_tld = float(any(domain.endswith(tld) for tld in suspicious_tlds))
        
        # Feature 3: Domain length (normalized)
        domain_length = min(len(domain) / 50.0, 1.0)
        
        # Feature 4: Special characters ratio
        special_chars = len(re.findall(r'[^a-zA-Z0-9.]', domain))
        special_ratio = min(special_chars / len(domain), 1.0)
        
        # Feature 5: Brand keywords
        brand_keywords = ['paypal', 'amazon', 'google', 'bank', 'secure', 'verify']
        has_brand = float(any(kw in domain for kw in brand_keywords))
        
        return {
            'entropy': min(entropy / 5.0, 1.0),
            'suspicious_tld': has_suspicious_tld,
            'domain_length': domain_length,
            'special_chars': special_ratio,
            'brand_keywords': has_brand
        }
    
    def predict(self, url: str) -> float:
        """Predict phishing probability (0.0 - 1.0)"""
        features = self.extract_features(url)
        
        # Weighted sum
        score = sum(features[k] * self.feature_weights[k] for k in features)
        
        return min(score, 1.0)


class NLPEngine:
    """
    NLP engine for text classification
    In production: Use fine-tuned BERT-small or DistilBERT
    """
    
    def __init__(self):
        self.patterns = {
            'confirm_shaming': [
                r"no,?\s+i\s+(prefer|want|like)\s+to\s+(pay\s+more|waste|miss)",
                r"no\s+thanks,?\s+i\s+(don't|dont)\s+(want|need|care)",
                r"continue\s+without",
            ],
            'fake_urgency': [
                r"(act|buy|order)\s+now",
                r"limited\s+time",
                r"(expires?|ending)\s+soon",
                r"only\s+\d+\s+left",
                r"last\s+chance",
                r"urgent",
                r"immediate\s+action",
            ],
            'deceptive_optout': [
                r"no,?\s+i\s+don't\s+want\s+to\s+save",
                r"skip\s+this\s+offer",
                r"maybe\s+later",
            ]
        }
    
    def classify_text(self, text: str) -> Dict[str, any]:
        """Classify text for dark pattern detection"""
        text_lower = text.lower()
        
        results = {
            'classifications': [],
            'confidence': 0.0,
            'sentiment': 'neutral'
        }
        
        for pattern_type, patterns in self.patterns.items():
            for pattern in patterns:
                if re.search(pattern, text_lower):
                    results['classifications'].append({
                        'type': pattern_type,
                        'confidence': 0.85,
                        'matched_pattern': pattern
                    })
        
        if results['classifications']:
            results['confidence'] = max(c['confidence'] for c in results['classifications'])
            results['sentiment'] = 'manipulative'
        
        return results
    
    def analyze_urgency(self, text: str) -> float:
        """Analyze urgency level in text (0.0 - 1.0)"""
        urgency_keywords = [
            'urgent', 'immediate', 'now', 'hurry', 'quick',
            'limited', 'expires', 'ending', 'last', 'final'
        ]
        
        text_lower = text.lower()
        matches = sum(1 for kw in urgency_keywords if kw in text_lower)
        
        # Normalize to 0-1 scale
        urgency_score = min(matches / 3.0, 1.0)
        
        return urgency_score
