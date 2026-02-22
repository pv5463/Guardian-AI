from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import math
from datetime import datetime
import asyncio

# Optional imports for OCR/CV features
try:
    import base64
    import io
    import numpy as np
    from PIL import Image
    import cv2
    import pytesseract
    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False
    print("Warning: OCR/CV libraries not available. Install with: pip install pillow opencv-python-headless pytesseract numpy")

app = FastAPI(title="Guardian AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket connection manager for real-time alerts
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

class UIAnalysisRequest(BaseModel):
    image_base64: str
    timestamp: Optional[str] = None

class URLCheckRequest(BaseModel):
    url: str
    context: Optional[str] = None

class UIAnalysisResponse(BaseModel):
    risk_score: float
    patterns_detected: List[Dict]
    text_extracted: str
    recommendations: List[str]

class URLCheckResponse(BaseModel):
    risk_score: float
    entropy: float
    is_phishing: bool
    reasons: List[str]
    domain_age_days: Optional[int] = None

def calculate_shannon_entropy(domain: str) -> float:
    """Calculate Shannon Entropy: H = -Σ(pi * log2(pi))"""
    if not domain:
        return 0.0
    
    freq = {}
    for char in domain:
        freq[char] = freq.get(char, 0) + 1
    
    entropy = 0.0
    length = len(domain)
    
    for count in freq.values():
        pi = count / length
        entropy -= pi * math.log2(pi)
    
    return entropy

def calculate_contrast_ratio(color1: tuple, color2: tuple) -> float:
    """Calculate WCAG contrast ratio between two RGB colors"""
    def relative_luminance(rgb):
        r, g, b = [x / 255.0 for x in rgb]
        r = r / 12.92 if r <= 0.03928 else ((r + 0.055) / 1.055) ** 2.4
        g = g / 12.92 if g <= 0.03928 else ((g + 0.055) / 1.055) ** 2.4
        b = b / 12.92 if b <= 0.03928 else ((b + 0.055) / 1.055) ** 2.4
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    
    l1 = relative_luminance(color1)
    l2 = relative_luminance(color2)
    
    lighter = max(l1, l2)
    darker = min(l1, l2)
    
    return (lighter + 0.05) / (darker + 0.05)

def detect_hidden_optout(image: np.ndarray, ocr_data: dict) -> Optional[Dict]:
    """Detect hidden opt-out buttons with low contrast"""
    n_boxes = len(ocr_data['text'])
    
    for i in range(n_boxes):
        text = ocr_data['text'][i].lower()
        
        # Look for opt-out keywords
        if any(keyword in text for keyword in ['cancel', 'no thanks', 'skip', 'decline', 'unsubscribe']):
            x, y, w, h = (ocr_data['left'][i], ocr_data['top'][i], 
                         ocr_data['width'][i], ocr_data['height'][i])
            
            if w > 0 and h > 0 and x >= 0 and y >= 0:
                # Extract button region
                button_region = image[y:y+h, x:x+w]
                
                if button_region.size == 0:
                    continue
                
                # Get average color of button
                button_color = tuple(cv2.mean(button_region)[:3])
                
                # Get surrounding background color
                padding = 10
                y1 = max(0, y - padding)
                y2 = min(image.shape[0], y + h + padding)
                x1 = max(0, x - padding)
                x2 = min(image.shape[1], x + w + padding)
                
                background_region = image[y1:y2, x1:x2]
                background_color = tuple(cv2.mean(background_region)[:3])
                
                # Calculate contrast ratio
                contrast = calculate_contrast_ratio(button_color, background_color)
                
                if contrast < 3.0:
                    return {
                        "pattern": "Hidden Opt-out",
                        "text": text,
                        "contrast_ratio": round(contrast, 2),
                        "location": {"x": x, "y": y, "width": w, "height": h},
                        "severity": "high"
                    }
    
    return None

def detect_confirm_shaming(text: str) -> Optional[Dict]:
    """Detect confirm-shaming patterns using keyword matching"""
    confirm_shaming_patterns = [
        "no, i prefer to pay more",
        "no, i don't want to save",
        "no thanks, i like wasting money",
        "no, i want to miss out",
        "no, i don't care about",
        "continue without"
    ]
    
    text_lower = text.lower()
    
    for pattern in confirm_shaming_patterns:
        if pattern in text_lower:
            return {
                "pattern": "Confirm Shaming",
                "text": text,
                "matched_phrase": pattern,
                "severity": "medium"
            }
    
    return None

def detect_fake_urgency(text: str) -> Optional[Dict]:
    """Detect fake urgency patterns"""
    urgency_keywords = [
        "act now", "limited time", "expires soon", "only", "left",
        "hurry", "last chance", "ending soon", "today only",
        "urgent", "immediate action required"
    ]
    
    text_lower = text.lower()
    matches = [kw for kw in urgency_keywords if kw in text_lower]
    
    if len(matches) >= 2:
        return {
            "pattern": "Fake Urgency",
            "text": text,
            "urgency_keywords": matches,
            "severity": "medium"
        }
    
    return None

@app.post("/analyze-ui", response_model=UIAnalysisResponse)
async def analyze_ui(request: UIAnalysisRequest):
    """
    Analyze UI screenshot for dark patterns
    Privacy: Image processed in memory and deleted immediately
    """
    if not OCR_AVAILABLE:
        raise HTTPException(
            status_code=503,
            detail="OCR features not available. Install required packages: pip install pillow opencv-python-headless pytesseract numpy"
        )
    
    try:
        # Decode base64 image
        image_data = base64.b64decode(request.image_base64)
        image = Image.open(io.BytesIO(image_data))
        
        # Convert to OpenCV format
        cv_image = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        
        # Perform OCR
        ocr_data = pytesseract.image_to_data(image, output_type=pytesseract.Output.DICT)
        full_text = " ".join([text for text in ocr_data['text'] if text.strip()])
        
        patterns_detected = []
        risk_score = 0.0
        
        # Detect hidden opt-out
        hidden_optout = detect_hidden_optout(cv_image, ocr_data)
        if hidden_optout:
            patterns_detected.append(hidden_optout)
            risk_score += 0.4
        
        # Detect confirm shaming
        confirm_shaming = detect_confirm_shaming(full_text)
        if confirm_shaming:
            patterns_detected.append(confirm_shaming)
            risk_score += 0.3
        
        # Detect fake urgency
        fake_urgency = detect_fake_urgency(full_text)
        if fake_urgency:
            patterns_detected.append(fake_urgency)
            risk_score += 0.25
        
        # Clear image from memory
        del image_data, image, cv_image
        
        risk_score = min(risk_score, 1.0)
        
        recommendations = []
        if risk_score > 0.7:
            recommendations.append("High risk detected - avoid interacting with this UI")
        if hidden_optout:
            recommendations.append("Hidden opt-out button detected - look carefully before proceeding")
        if confirm_shaming:
            recommendations.append("Manipulative language detected - make decisions without pressure")
        
        return UIAnalysisResponse(
            risk_score=risk_score,
            patterns_detected=patterns_detected,
            text_extracted=full_text[:500],
            recommendations=recommendations
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/check-url", response_model=URLCheckResponse)
async def check_url(request: URLCheckRequest):
    """
    Check URL for phishing indicators using entropy and pattern analysis
    """
    try:
        from urllib.parse import urlparse
        
        parsed = urlparse(request.url)
        domain = parsed.netloc.lower()
        
        # Calculate Shannon Entropy
        entropy = calculate_shannon_entropy(domain)
        
        risk_score = 0.0
        reasons = []
        
        # High entropy check
        if entropy > 4.2:
            risk_score += 0.35
            reasons.append(f"High entropy domain ({entropy:.2f}) - likely randomly generated")
        
        # Suspicious TLDs
        suspicious_tlds = ['.top', '.xyz', '.info', '.tk', '.ml', '.ga', '.cf', '.gq']
        if any(domain.endswith(tld) for tld in suspicious_tlds):
            risk_score += 0.25
            reasons.append("Suspicious top-level domain")
        
        # Excessive hyphens
        hyphen_count = domain.count('-')
        if hyphen_count > 3:
            risk_score += 0.2
            reasons.append(f"Excessive hyphens ({hyphen_count}) in domain")
        
        # IP address in URL
        if any(char.isdigit() for char in domain.split('.')[0]):
            risk_score += 0.15
            reasons.append("IP address or numeric domain detected")
        
        # Homograph attack (unicode lookalikes)
        if any(ord(char) > 127 for char in domain):
            risk_score += 0.4
            reasons.append("Unicode characters detected - possible homograph attack")
        
        # Brand impersonation keywords
        brand_keywords = ['paypal', 'amazon', 'google', 'microsoft', 'apple', 'bank', 'secure', 'verify', 'account']
        if any(keyword in domain for keyword in brand_keywords) and entropy > 3.5:
            risk_score += 0.3
            reasons.append("Brand impersonation detected")
        
        risk_score = min(risk_score, 1.0)
        is_phishing = risk_score >= 0.5
        
        return URLCheckResponse(
            risk_score=risk_score,
            entropy=entropy,
            is_phishing=is_phishing,
            reasons=reasons if reasons else ["URL appears safe"],
            domain_age_days=None  # Would require WHOIS lookup
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"URL check failed: {str(e)}")

@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time threat alerts"""
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.post("/broadcast-alert")
async def broadcast_alert(alert: dict):
    """Broadcast global threat alert to all connected clients"""
    await manager.broadcast({
        "type": "global_threat",
        "timestamp": datetime.now().isoformat(),
        "alert": alert
    })
    return {"status": "broadcasted"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "Guardian AI Backend"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
