import { PhishingInterceptor } from './PhishingInterceptor';

export interface SecurityConfig {
  scanInterval: number; // milliseconds
  apiEndpoint: string;
  enableDarkPatternScanning: boolean;
  enablePhishingProtection: boolean;
  riskThreshold: number;
}

export interface ThreatAlert {
  type: 'phishing' | 'dark_pattern' | 'global_threat';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  data?: any;
}

export class BackgroundSecurityService {
  private config: SecurityConfig;
  private phishingInterceptor: PhishingInterceptor;
  private wsConnection: WebSocket | null = null;
  private alertCallbacks: ((alert: ThreatAlert) => void)[] = [];
  private isRunning: boolean = false;

  constructor(config: SecurityConfig) {
    this.config = config;
    this.phishingInterceptor = new PhishingInterceptor();
  }

  async initialize() {
    await this.phishingInterceptor.initialize();
    this.connectWebSocket();
  }

  /**
   * Connect to backend WebSocket for real-time alerts
   */
  private connectWebSocket() {
    const wsUrl = this.config.apiEndpoint.replace('http', 'ws') + '/ws/alerts';
    
    try {
      this.wsConnection = new WebSocket(wsUrl);
      
      this.wsConnection.onopen = () => {
        console.log('[Guardian] WebSocket connected');
      };
      
      this.wsConnection.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'global_threat') {
          this.handleGlobalThreat(data.alert);
        }
      };
      
      this.wsConnection.onerror = (error) => {
        console.error('[Guardian] WebSocket error:', error);
      };
      
      this.wsConnection.onclose = () => {
        console.log('[Guardian] WebSocket disconnected, reconnecting...');
        setTimeout(() => this.connectWebSocket(), 5000);
      };
    } catch (error) {
      console.error('[Guardian] Failed to connect WebSocket:', error);
    }
  }

  /**
   * Handle global threat alerts from backend
   */
  private handleGlobalThreat(alert: any) {
    const threatAlert: ThreatAlert = {
      type: 'global_threat',
      severity: 'high',
      message: alert.message || 'Global scam campaign detected',
      timestamp: new Date(alert.timestamp),
      data: alert
    };
    
    this.notifyAlert(threatAlert);
  }

  /**
   * Start background security monitoring
   */
  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('[Guardian] Background security service started');
    
    // Note: Actual background service implementation would require
    // native modules for Android (WorkManager) and iOS (Background Tasks)
    // This is a simplified version for demonstration
  }

  /**
   * Stop background monitoring
   */
  stop() {
    this.isRunning = false;
    
    if (this.wsConnection) {
      this.wsConnection.close();
      this.wsConnection = null;
    }
    
    console.log('[Guardian] Background security service stopped');
  }

  /**
   * Analyze UI screenshot for dark patterns
   */
  async analyzeUIScreenshot(imageBase64: string): Promise<any> {
    if (!this.config.enableDarkPatternScanning) return null;
    
    try {
      const response = await fetch(`${this.config.apiEndpoint}/analyze-ui`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_base64: imageBase64,
          timestamp: new Date().toISOString()
        })
      });
      
      const result = await response.json();
      
      if (result.risk_score >= this.config.riskThreshold) {
        this.notifyAlert({
          type: 'dark_pattern',
          severity: result.risk_score >= 0.85 ? 'critical' : 'high',
          message: `Dark pattern detected: ${result.patterns_detected.map((p: any) => p.pattern).join(', ')}`,
          timestamp: new Date(),
          data: result
        });
      }
      
      return result;
    } catch (error) {
      console.error('[Guardian] UI analysis failed:', error);
      return null;
    }
  }

  /**
   * Check URL for phishing
   */
  async checkURL(url: string): Promise<any> {
    if (!this.config.enablePhishingProtection) return null;
    
    try {
      // First check locally
      const localResult = await this.phishingInterceptor.analyzeUrl(url);
      
      // Then check with backend for advanced analysis
      const response = await fetch(`${this.config.apiEndpoint}/check-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      const backendResult = await response.json();
      
      // Combine results
      const combinedScore = Math.max(localResult.riskScore, backendResult.risk_score);
      
      if (combinedScore >= this.config.riskThreshold) {
        this.notifyAlert({
          type: 'phishing',
          severity: combinedScore >= 0.85 ? 'critical' : 'high',
          message: `Phishing attempt blocked: ${url}`,
          timestamp: new Date(),
          data: { local: localResult, backend: backendResult }
        });
      }
      
      return {
        ...backendResult,
        combinedScore,
        localAnalysis: localResult
      };
    } catch (error) {
      console.error('[Guardian] URL check failed:', error);
      return null;
    }
  }

  /**
   * Register callback for threat alerts
   */
  onAlert(callback: (alert: ThreatAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  /**
   * Notify all registered callbacks
   */
  private notifyAlert(alert: ThreatAlert) {
    this.alertCallbacks.forEach(callback => {
      try {
        callback(alert);
      } catch (error) {
        console.error('[Guardian] Alert callback error:', error);
      }
    });
  }

  /**
   * Get current threat level (0.0 - 1.0)
   */
  getCurrentThreatLevel(): number {
    // This would be calculated based on recent threats
    // For now, return a baseline
    return 0.1;
  }
}
