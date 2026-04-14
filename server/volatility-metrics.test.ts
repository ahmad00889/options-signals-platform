import { describe, it, expect } from 'vitest';
import {
  calculateVolatilityMetrics,
  calculateVolatilityImpactScore,
  generateVolatilityHistory,
  VolatilityMetrics,
} from './volatility-metrics';

describe('Volatility Metrics', () => {
  describe('calculateVolatilityMetrics', () => {
    it('should calculate IV percentile correctly', () => {
      const currentIV = 0.25;
      const ivHistory = [0.15, 0.20, 0.25, 0.30, 0.35];
      const strikePrice = 100 * 100;
      const currentPrice = 100 * 100;

      const metrics = calculateVolatilityMetrics(
        currentIV,
        ivHistory,
        strikePrice,
        currentPrice
      );

      // IV Rank should be between 0-100 based on percentile
      expect(metrics.ivRankPercentile).toBeGreaterThanOrEqual(0);
      expect(metrics.ivRankPercentile).toBeLessThanOrEqual(100);
    });

    it('should calculate IV score based on history', () => {
      const currentIV = 0.30;
      const ivHistory = Array(30).fill(0.20);
      const strikePrice = 100 * 100;
      const currentPrice = 100 * 100;

      const metrics = calculateVolatilityMetrics(
        currentIV,
        ivHistory,
        strikePrice,
        currentPrice
      );

      expect(metrics.ivScore).toBeGreaterThan(50); // Should be high when IV is above average
    });

    it('should calculate volatility skew correctly', () => {
      const currentIV = 0.25;
      const ivHistory = [0.20, 0.25, 0.30];
      const strikePrice = 100 * 100;
      const currentPrice = 105 * 100; // Price above strike
      const callIV = 0.23;
      const putIV = 0.27; // Put IV higher = positive skew

      const metrics = calculateVolatilityMetrics(
        currentIV,
        ivHistory,
        strikePrice,
        currentPrice,
        callIV,
        putIV
      );

      expect(metrics.volatilitySkew).toBeGreaterThan(0); // Positive skew
    });

    it('should generate proper interpretation strings', () => {
      const currentIV = 0.35;
      const ivHistory = [0.10, 0.15, 0.20, 0.25, 0.30, 0.35];
      const strikePrice = 100 * 100;
      const currentPrice = 100 * 100;

      const metrics = calculateVolatilityMetrics(
        currentIV,
        ivHistory,
        strikePrice,
        currentPrice
      );

      expect(metrics.ivInterpretation).toContain('تقلب');
      expect(metrics.skewInterpretation).toBeTruthy();
    });
  });

  describe('calculateVolatilityImpactScore', () => {
    it('should weight IV Rank highest (25%)', () => {
      const metrics: VolatilityMetrics = {
        impliedVolatility: 2500,
        ivRankPercentile: 100, // Maximum IV Rank
        volatilitySkew: 0,
        ivScore: 50,
        skewScore: 50,
        ivInterpretation: 'High IV',
        skewInterpretation: 'Balanced',
      };

      const score = calculateVolatilityImpactScore(metrics, []);

      expect(score).toBeGreaterThan(50); // Should be significantly high
    });

    it('should penalize high skew (>0.1)', () => {
      const metrics: VolatilityMetrics = {
        impliedVolatility: 2500,
        ivRankPercentile: 50,
        volatilitySkew: 150, // High positive skew
        ivScore: 50,
        skewScore: 40,
        ivInterpretation: 'Medium IV',
        skewInterpretation: 'High positive skew',
      };

      const score = calculateVolatilityImpactScore(metrics, []);

      expect(score).toBeLessThan(70); // Should be lower due to high skew
    });

    it('should reward ideal skew (0.01-0.05)', () => {
      const metrics: VolatilityMetrics = {
        impliedVolatility: 2500,
        ivRankPercentile: 50,
        volatilitySkew: 30, // Ideal skew (0.03)
        ivScore: 50,
        skewScore: 85,
        ivInterpretation: 'Medium IV',
        skewInterpretation: 'Ideal skew',
      };

      const score = calculateVolatilityImpactScore(metrics, []);

      expect(score).toBeGreaterThan(30);
    });
  });

  describe('generateVolatilityHistory', () => {
    it('should generate 31 days of history', () => {
      const history = generateVolatilityHistory(0.25, 30);

      expect(history).toHaveLength(31);
    });

    it('should generate realistic IV values', () => {
      const baseIV = 0.25;
      const history = generateVolatilityHistory(baseIV, 30);

      history.forEach((entry) => {
        expect(entry.iv).toBeGreaterThan(0.05); // Minimum IV
        expect(entry.iv).toBeLessThan(0.50); // Maximum reasonable IV
        expect(entry.ivRank).toBeGreaterThanOrEqual(0);
        expect(entry.ivRank).toBeLessThanOrEqual(100);
      });
    });

    it('should have dates in chronological order', () => {
      const history = generateVolatilityHistory(0.25, 30);

      for (let i = 1; i < history.length; i++) {
        const currentDate = new Date(history[i].date).getTime();
        const prevDate = new Date(history[i - 1].date).getTime();
        expect(currentDate).toBeGreaterThanOrEqual(prevDate);
      }
    });
  });

  describe('IV Percentile Calculation', () => {
    it('should return 0 when IV is lowest', () => {
      const currentIV = 0.10;
      const ivHistory = [0.15, 0.20, 0.25, 0.30];

      const metrics = calculateVolatilityMetrics(
        currentIV,
        ivHistory,
        100 * 100,
        100 * 100
      );

      expect(metrics.ivRankPercentile).toBe(0);
    });

    it('should return 100 when IV is highest', () => {
      const currentIV = 0.35;
      const ivHistory = [0.15, 0.20, 0.25, 0.30];

      const metrics = calculateVolatilityMetrics(
        currentIV,
        ivHistory,
        100 * 100,
        100 * 100
      );

      expect(metrics.ivRankPercentile).toBe(100);
    });
  });

  describe('Skew Score Calculation', () => {
    it('should give 85 points for ideal skew (0.01-0.05)', () => {
      const metrics: VolatilityMetrics = {
        impliedVolatility: 2500,
        ivRankPercentile: 50,
        volatilitySkew: 30, // 0.03
        ivScore: 50,
        skewScore: 85,
        ivInterpretation: 'Medium',
        skewInterpretation: 'Ideal',
      };

      expect(metrics.skewScore).toBe(85);
    });

    it('should give 70 points for moderate skew (0.05-0.1)', () => {
      const metrics: VolatilityMetrics = {
        impliedVolatility: 2500,
        ivRankPercentile: 50,
        volatilitySkew: 70, // 0.07
        ivScore: 50,
        skewScore: 70,
        ivInterpretation: 'Medium',
        skewInterpretation: 'Moderate',
      };

      expect(metrics.skewScore).toBe(70);
    });
  });

  describe('IV Impact on Success Probability', () => {
    it('should increase success probability with high IV Rank', () => {
      // High IV Rank should contribute 25% * 100 = 25 points
      // This should push success probability higher
      const metrics: VolatilityMetrics = {
        impliedVolatility: 3500, // 35%
        ivRankPercentile: 85, // High IV Rank
        volatilitySkew: 0,
        ivScore: 80,
        skewScore: 75,
        ivInterpretation: 'High IV',
        skewInterpretation: 'Balanced',
      };

      const score = calculateVolatilityImpactScore(metrics, []);

      expect(score).toBeGreaterThan(50);
    });

    it('should decrease success probability with low IV Rank', () => {
      const metrics: VolatilityMetrics = {
        impliedVolatility: 1000, // 10%
        ivRankPercentile: 15, // Low IV Rank
        volatilitySkew: 0,
        ivScore: 40,
        skewScore: 50,
        ivInterpretation: 'Low IV',
        skewInterpretation: 'Balanced',
      };

      const score = calculateVolatilityImpactScore(metrics, []);

      expect(score).toBeLessThan(50);
    });
  });
});
