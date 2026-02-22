# Guardian AI Backend

FastAPI backend for real-time security analysis with OCR, ML, and WebSocket support.

## Features

- **Dark Pattern Detection**: OCR-based UI analysis with contrast ratio checking
- **Phishing Detection**: Shannon Entropy + ML-based URL analysis
- **NLP Engine**: Text classification for confirm-shaming and fake urgency
- **Real-time Alerts**: WebSocket support for global threat broadcasting
- **Privacy-First**: All image processing in memory, immediate deletion

## Installation

```bash
# Install Python dependencies
pip install -r requirements.txt

# Install Tesseract OCR
# Ubuntu/Debian: sudo apt-get install tesseract-ocr
# macOS: brew install tesseract
# Windows: Download from https://github.com/UB-Mannheim/tesseract/wiki

# Setup PostgreSQL (optional, for threat logging)
# Update DATABASE_URL in database.py
```

## Running

```bash
# Development
python main.py

# Production
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Endpoints

### POST /analyze-ui
Analyze UI screenshot for dark patterns.

**Request:**
```json
{
  "image_base64": "base64_encoded_image",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

**Response:**
```json
{
  "risk_score": 0.7,
  "patterns_detected": [
    {
      "pattern": "Hidden Opt-out",
      "text": "cancel",
      "contrast_ratio": 2.1,
      "severity": "high"
    }
  ],
  "text_extracted": "Full OCR text...",
  "recommendations": ["Avoid interacting with this UI"]
}
```

### POST /check-url
Check URL for phishing indicators.

**Request:**
```json
{
  "url": "https://secure-verify-bank.top/login"
}
```

**Response:**
```json
{
  "risk_score": 0.85,
  "entropy": 4.5,
  "is_phishing": true,
  "reasons": ["High entropy domain", "Suspicious TLD"],
  "domain_age_days": null
}
```

### WebSocket /ws/alerts
Real-time threat alerts.

**Message Format:**
```json
{
  "type": "global_threat",
  "timestamp": "2024-01-01T00:00:00Z",
  "alert": {
    "message": "Global phishing campaign detected",
    "campaign_name": "PayPal Scam 2024"
  }
}
```

## Privacy Guarantees

1. All OCR processing happens in memory
2. Images are deleted immediately after analysis
3. No image data is stored or logged
4. Only threat metadata is retained for security reports

## ML Models

Current implementation uses rule-based detection. For production:

1. Train XGBoost/Random Forest on phishing datasets
2. Fine-tune BERT-small for NLP classification
3. Deploy models using TensorFlow Lite for on-device inference
4. Use ONNX Runtime for cross-platform compatibility

## Testing

```bash
# Test dark pattern detection
curl -X POST http://localhost:8000/analyze-ui \
  -H "Content-Type: application/json" \
  -d '{"image_base64": "..."}'

# Test phishing detection
curl -X POST http://localhost:8000/check-url \
  -H "Content-Type: application/json" \
  -d '{"url": "https://secure-verify-bank.top"}'
```
