"""
Quick test script to verify backend is working
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"✅ Health check: {response.json()}")
        return True
    except Exception as e:
        print(f"❌ Health check failed: {e}")
        return False

def test_url_check():
    """Test URL checking"""
    print("\nTesting URL check endpoint...")
    
    test_urls = [
        ("https://google.com", "Safe URL"),
        ("https://secure-verify-bank.top/login", "Phishing URL"),
        ("https://paypal-security-alert.xyz", "Suspicious TLD"),
    ]
    
    for url, description in test_urls:
        try:
            response = requests.post(
                f"{BASE_URL}/check-url",
                json={"url": url}
            )
            result = response.json()
            risk = result.get("risk_score", 0)
            
            if risk >= 0.5:
                print(f"⚠️  {description}: {url}")
                print(f"   Risk: {risk*100:.0f}% - {result.get('reasons', [])}")
            else:
                print(f"✅ {description}: {url}")
                print(f"   Risk: {risk*100:.0f}%")
        except Exception as e:
            print(f"❌ Failed to check {url}: {e}")

def test_ui_analysis():
    """Test UI analysis (if OCR available)"""
    print("\nTesting UI analysis endpoint...")
    
    test_text = "Act now! Limited time offer. No, I prefer to pay more."
    
    try:
        response = requests.post(
            f"{BASE_URL}/analyze-ui",
            json={
                "image_base64": "",
                "text_content": test_text,
                "timestamp": "2024-01-01T00:00:00Z"
            }
        )
        
        if response.status_code == 503:
            print("⚠️  OCR features not available (Tesseract not installed)")
        else:
            result = response.json()
            risk = result.get("risk_score", 0)
            patterns = result.get("patterns_detected", [])
            
            print(f"Risk Score: {risk*100:.0f}%")
            if patterns:
                print(f"Patterns Detected: {[p['pattern'] for p in patterns]}")
            else:
                print("No patterns detected")
    except Exception as e:
        print(f"❌ UI analysis failed: {e}")

if __name__ == "__main__":
    print("=" * 50)
    print("Guardian AI Backend Test Suite")
    print("=" * 50)
    print()
    
    if test_health():
        test_url_check()
        test_ui_analysis()
        
        print("\n" + "=" * 50)
        print("✅ Backend is working!")
        print("=" * 50)
    else:
        print("\n" + "=" * 50)
        print("❌ Backend is not running!")
        print("Start it with: python main.py")
        print("=" * 50)
