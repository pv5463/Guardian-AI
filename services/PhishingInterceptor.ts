import * as SQLite from 'expo-sqlite';

export interface ThreatResult {
  url: string;
  riskScore: number;
  reason: string;
  isBlacklisted: boolean;
  entropy: number;
}

export class PhishingInterceptor {
  private db: SQLite.SQLiteDatabase | null = null;

  async initialize() {
    this.db = await SQLite.openDatabaseAsync('guardian.db');
    
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS blacklist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        domain TEXT UNIQUE NOT NULL,
        added_at INTEGER DEFAULT (strftime('%s', 'now'))
      );
    `);

    // Seed with common phishing patterns
    const seedDomains = [
      'secure-verify-bank.top',
      'paypal-security-alert.xyz',
      'amazon-account-locked.info'
    ];

    for (const domain of seedDomains) {
      await this.db.runAsync(
        'INSERT OR IGNORE INTO blacklist (domain) VALUES (?)',
        [domain]
      );
    }
  }

  /**
   * Calculate Shannon Entropy of a domain
   * Higher entropy = more random/suspicious
   */
  private calculateEntropy(domain: string): number {
    const freq: { [key: string]: number } = {};
    
    for (const char of domain) {
      freq[char] = (freq[char] || 0) + 1;
    }

    let entropy = 0;
    const len = domain.length;

    for (const count of Object.values(freq)) {
      const p = count / len;
      entropy -= p * Math.log2(p);
    }

    return entropy;
  }

  /**
   * Extract domain from URL
   */
  private extractDomain(url: string): string {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.toLowerCase();
    } catch {
      return url.toLowerCase();
    }
  }

  /**
   * Check if domain is in local blacklist
   */
  private async isBlacklisted(domain: string): Promise<boolean> {
    if (!this.db) return false;

    const result = await this.db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM blacklist WHERE domain = ?',
      [domain]
    );

    return (result?.count ?? 0) > 0;
  }

  /**
   * Analyze URL and return risk score (0.0 - 1.0)
   */
  async analyzeUrl(url: string): Promise<ThreatResult> {
    const domain = this.extractDomain(url);
    const entropy = this.calculateEntropy(domain);
    const isBlacklisted = await this.isBlacklisted(domain);

    let riskScore = 0.0;
    let reason = 'Safe';

    // Blacklist check (instant threat)
    if (isBlacklisted) {
      riskScore = 1.0;
      reason = 'Domain is blacklisted';
    } 
    // High entropy check (randomized domains)
    else if (entropy > 4.2) {
      riskScore = 0.8;
      reason = 'High entropy domain (likely randomly generated)';
    }
    // Suspicious TLDs
    else if (/\.(top|xyz|info|tk|ml|ga|cf|gq)$/.test(domain)) {
      riskScore = Math.max(riskScore, 0.6);
      reason = 'Suspicious top-level domain';
    }
    // Homograph attack detection (unicode lookalikes)
    else if (/[а-яА-Я]/.test(domain) || /[α-ωΑ-Ω]/.test(domain)) {
      riskScore = 0.9;
      reason = 'Potential homograph attack detected';
    }
    // Excessive hyphens/numbers
    else if ((domain.match(/-/g) || []).length > 3 || (domain.match(/\d/g) || []).length > 5) {
      riskScore = 0.5;
      reason = 'Unusual domain structure';
    }

    return {
      url,
      riskScore,
      reason,
      isBlacklisted,
      entropy
    };
  }

  /**
   * Add domain to blacklist
   */
  async addToBlacklist(domain: string): Promise<void> {
    if (!this.db) return;
    
    await this.db.runAsync(
      'INSERT OR IGNORE INTO blacklist (domain) VALUES (?)',
      [domain]
    );
  }
}
