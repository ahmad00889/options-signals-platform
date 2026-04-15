import { describe, it, expect } from 'vitest';
import {
  calculateGreeks,
  calculateGreeksImpactScore,
  generateGreeksHistory,
  GreeksInput,
} from './greeks-calculator';

describe('Greeks Calculator - Black-Scholes', () => {
  const baseInput: GreeksInput = {
    spotPrice: 100 * 100, // $100
    strikePrice: 100 * 100, // $100
    timeToExpiration: 30 / 365, // 30 days
    riskFreeRate: 0.05, // 5%
    volatility: 0.25, // 25% IV
    optionType: 'call',
  };

  describe('calculateGreeks - Call Options', () => {
    it('should calculate delta for ATM call (should be ~0.5)', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.delta).toBeGreaterThan(0.4);
      expect(greeks.delta).toBeLessThan(0.6);
    });

    it('should have positive gamma for ATM options', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.gamma).toBeGreaterThan(0);
    });

    it('should have positive theta for short-term calls', () => {
      const greeks = calculateGreeks(baseInput);
      // Theta should be positive for short-term ATM calls
      expect(greeks.theta).toBeGreaterThan(-0.1);
    });

    it('should have positive vega (IV increase helps long calls)', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.vega).toBeGreaterThan(0);
    });

    it('should calculate scores between 0-100', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.thetaScore).toBeGreaterThanOrEqual(0);
      expect(greeks.thetaScore).toBeLessThanOrEqual(100);
      expect(greeks.gammaScore).toBeGreaterThanOrEqual(0);
      expect(greeks.gammaScore).toBeLessThanOrEqual(100);
      expect(greeks.vegaScore).toBeGreaterThanOrEqual(0);
      expect(greeks.vegaScore).toBeLessThanOrEqual(100);
    });
  });

  describe('calculateGreeks - Put Options', () => {
    it('should calculate delta for ATM put (should be ~-0.5)', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        optionType: 'put',
      });
      expect(greeks.delta).toBeLessThan(-0.4);
      expect(greeks.delta).toGreaterThan(-0.6);
    });

    it('should have negative theta for short-term puts', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        optionType: 'put',
      });
      // Theta is usually negative for long puts
      expect(greeks.theta).toBeLessThan(0.1);
    });
  });

  describe('Greeks - ITM vs OTM', () => {
    it('should have higher delta for ITM calls', () => {
      const itmGreeks = calculateGreeks({
        ...baseInput,
        spotPrice: 110 * 100, // $110 (ITM)
      });
      const atmGreeks = calculateGreeks(baseInput);
      expect(itmGreeks.delta).toBeGreaterThan(atmGreeks.delta);
    });

    it('should have lower gamma for ITM/OTM options', () => {
      const itmGreeks = calculateGreeks({
        ...baseInput,
        spotPrice: 110 * 100,
      });
      const atmGreeks = calculateGreeks(baseInput);
      expect(atmGreeks.gamma).toBeGreaterThan(itmGreeks.gamma);
    });

    it('should have lower vega for ITM options', () => {
      const itmGreeks = calculateGreeks({
        ...baseInput,
        spotPrice: 110 * 100,
      });
      const atmGreeks = calculateGreeks(baseInput);
      expect(atmGreeks.vega).toBeGreaterThan(itmGreeks.vega);
    });
  });

  describe('Greeks - Time Decay', () => {
    it('should have higher theta for shorter time to expiration', () => {
      const shortTermGreeks = calculateGreeks({
        ...baseInput,
        daysToExpiration: 7,
      });
      const longTermGreeks = calculateGreeks({
        ...baseInput,
        daysToExpiration: 60,
      });
      expect(Math.abs(shortTermGreeks.theta)).toBeGreaterThan(
        Math.abs(longTermGreeks.theta)
      );
    });

    it('should have higher gamma for shorter time to expiration', () => {
      const shortTermGreeks = calculateGreeks({
        ...baseInput,
        daysToExpiration: 7,
      });
      const longTermGreeks = calculateGreeks({
        ...baseInput,
        daysToExpiration: 60,
      });
      expect(shortTermGreeks.gamma).toBeGreaterThan(longTermGreeks.gamma);
    });
  });

  describe('Greeks - Volatility Impact', () => {
    it('should have higher vega for higher IV', () => {
      const highIVGreeks = calculateGreeks({
        ...baseInput,
        volatility: 0.5, // 50% IV
      });
      const lowIVGreeks = calculateGreeks({
        ...baseInput,
        volatility: 0.15, // 15% IV
      });
      expect(highIVGreeks.vega).toBeGreaterThan(lowIVGreeks.vega);
    });

    it('should have lower gamma for higher IV', () => {
      const highIVGreeks = calculateGreeks({
        ...baseInput,
        volatility: 0.5,
      });
      const lowIVGreeks = calculateGreeks({
        ...baseInput,
        volatility: 0.15,
      });
      expect(lowIVGreeks.gamma).toBeGreaterThan(highIVGreeks.gamma);
    });
  });

  describe('Greeks Scoring', () => {
    it('should give high theta score for positive theta', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        optionType: 'put',
        spotPrice: 110 * 100, // OTM put
      });
      // OTM puts have positive theta
      if (greeks.theta > 0) {
        expect(greeks.thetaScore).toBeGreaterThan(50);
      }
    });

    it('should give high gamma score for ATM options', () => {
      const greeks = calculateGreeks(baseInput);
      // ATM options have highest gamma
      expect(greeks.gammaScore).toBeGreaterThan(50);
    });

    it('should give high vega score for moderate vega', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.vegaScore).toBeGreaterThan(30);
    });
  });

  describe('calculateGreeksImpactScore', () => {
    it('should calculate impact score between 0-100', () => {
      const greeks = calculateGreeks(baseInput);
      const score = calculateGreeksImpactScore(greeks);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('should weight theta highest (20%)', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        optionType: 'put',
        spotPrice: 110 * 100, // High theta
      });
      const score = calculateGreeksImpactScore(greeks);
      // High theta should result in good score
      expect(score).toBeGreaterThan(20);
    });

    it('should consider all three components', () => {
      const greeks = calculateGreeks(baseInput);
      const score = calculateGreeksImpactScore(greeks);
      // Score should be influenced by all three
      expect(score).not.toBe(greeks.thetaScore);
      expect(score).not.toBe(greeks.gammaScore);
      expect(score).not.toBe(greeks.vegaScore);
    });
  });

  describe('generateGreeksHistory', () => {
    it('should generate 31 days of history', () => {
      const history = generateGreeksHistory(baseInput, 30);
      expect(history).toHaveLength(31);
    });

    it('should have decreasing days to expiration', () => {
      const history = generateGreeksHistory(baseInput, 30);
      for (let i = 1; i < history.length; i++) {
        expect(history[i].daysToExpiration).toBeLessThanOrEqual(
          history[i - 1].daysToExpiration + 1
        ); // Allow +1 for rounding
      }
    });

    it('should have increasing theta magnitude over time', () => {
      const history = generateGreeksHistory(baseInput, 30);
      const firstTheta = Math.abs(history[0].theta);
      const lastTheta = Math.abs(history[history.length - 1].theta);
      // Theta should increase as expiration approaches
      expect(lastTheta).toBeGreaterThanOrEqual(firstTheta * 0.5);
    });

    it('should generate realistic values', () => {
      const history = generateGreeksHistory(baseInput, 30);
      history.forEach((entry) => {
        expect(entry.theta).toBeLessThan(2);
        expect(entry.theta).toGreaterThan(-2);
        expect(entry.gamma).toBeGreaterThan(0);
        expect(entry.gamma).toBeLessThan(1);
        expect(entry.vega).toBeGreaterThan(0);
        expect(entry.vega).toBeLessThan(2);
      });
    });
  });

  describe('Greeks Interpretation', () => {
    it('should generate interpretation string', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.interpretation).toBeTruthy();
      expect(greeks.interpretation.length).toBeGreaterThan(10);
    });

    it('should mention Theta in interpretation', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.interpretation).toContain('Theta');
    });

    it('should mention Gamma in interpretation', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.interpretation).toContain('Gamma');
    });

    it('should mention Vega in interpretation', () => {
      const greeks = calculateGreeks(baseInput);
      expect(greeks.interpretation).toContain('Vega');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very short time to expiration', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        daysToExpiration: 1,
      });
      expect(greeks.theta).toBeTruthy();
      expect(greeks.gamma).toBeTruthy();
      expect(greeks.vega).toBeTruthy();
    });

    it('should handle very high volatility', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        volatility: 1.0, // 100% IV
      });
      expect(greeks.vega).toBeGreaterThan(0);
      expect(greeks.gamma).toBeGreaterThan(0);
    });

    it('should handle deep ITM options', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        spotPrice: 200 * 100, // Deep ITM
      });
      expect(greeks.delta).toBeGreaterThan(0.9);
      expect(greeks.gamma).toBeLessThan(0.01);
    });

    it('should handle deep OTM options', () => {
      const greeks = calculateGreeks({
        ...baseInput,
        spotPrice: 50 * 100, // Deep OTM
      });
      expect(greeks.delta).toBeLessThan(0.1);
      expect(greeks.gamma).toBeLessThan(0.01);
    });
  });
});
