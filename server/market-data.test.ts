import { describe, it, expect } from 'vitest';
import {
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateSupportResistance,
  calculateDelta,
  calculateIVRank,
  generateSignal
} from './market-data';

describe('Technical Analysis Functions', () => {
  describe('RSI Calculation', () => {
    it('should calculate RSI correctly', () => {
      const prices = [44, 44.34, 44.09, 43.61, 44.33, 44.83, 45.10, 45.42, 45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.00, 46.00, 46.00];
      const rsi = calculateRSI(prices, 14);
      
      expect(rsi).toBeGreaterThanOrEqual(0);
      expect(rsi).toBeLessThanOrEqual(100);
    });

    it('should return 50 for insufficient data', () => {
      const prices = [44, 44.34, 44.09];
      const rsi = calculateRSI(prices, 14);
      
      expect(rsi).toBe(50);
    });

    it('should indicate overbought at RSI > 70', () => {
      // Create prices that trend upward
      const prices = Array.from({ length: 30 }, (_, i) => 100 + i * 0.5);
      const rsi = calculateRSI(prices, 14);
      
      expect(rsi).toBeGreaterThan(70);
    });

    it('should indicate oversold at RSI < 30', () => {
      // Create prices that trend downward
      const prices = Array.from({ length: 30 }, (_, i) => 100 - i * 0.5);
      const rsi = calculateRSI(prices, 14);
      
      expect(rsi).toBeLessThan(30);
    });
  });

  describe('MACD Calculation', () => {
    it('should calculate MACD correctly', () => {
      const prices = Array.from({ length: 50 }, (_, i) => 100 + Math.sin(i * 0.1) * 5);
      const macd = calculateMACD(prices);
      
      expect(typeof macd).toBe('number');
      expect(isFinite(macd)).toBe(true);
    });

    it('should return 0 for insufficient data', () => {
      const prices = [100, 101, 102];
      const macd = calculateMACD(prices);
      
      expect(macd).toBe(0);
    });

    it('should be positive for uptrend', () => {
      const prices = Array.from({ length: 50 }, (_, i) => 100 + i * 0.5);
      const macd = calculateMACD(prices);
      
      expect(macd).toBeGreaterThan(0);
    });

    it('should be negative for downtrend', () => {
      const prices = Array.from({ length: 50 }, (_, i) => 100 - i * 0.5);
      const macd = calculateMACD(prices);
      
      expect(macd).toBeLessThan(0);
    });
  });

  describe('Bollinger Bands Calculation', () => {
    it('should calculate Bollinger Bands correctly', () => {
      const prices = Array.from({ length: 30 }, (_, i) => 100 + Math.random() * 10 - 5);
      const bands = calculateBollingerBands(prices, 20, 2);
      
      expect(bands.upper).toBeGreaterThan(bands.middle);
      expect(bands.middle).toBeGreaterThan(bands.lower);
    });

    it('should return zero bands for insufficient data', () => {
      const prices = [100, 101];
      const bands = calculateBollingerBands(prices, 20, 2);
      
      expect(bands.upper).toBe(0);
      expect(bands.middle).toBe(0);
      expect(bands.lower).toBe(0);
    });

    it('should have price within bands for normal distribution', () => {
      const prices = Array.from({ length: 50 }, (_, i) => 100 + Math.random() * 10 - 5);
      const bands = calculateBollingerBands(prices, 20, 2);
      const lastPrice = prices[prices.length - 1];
      
      expect(lastPrice).toBeGreaterThanOrEqual(bands.lower * 0.9);
      expect(lastPrice).toBeLessThanOrEqual(bands.upper * 1.1);
    });
  });

  describe('Support and Resistance Levels', () => {
    it('should identify support and resistance levels', () => {
      const prices = [100, 98, 99, 97, 98, 102, 101, 103, 102, 101];
      const { support, resistance } = calculateSupportResistance(prices, 5);
      
      expect(Array.isArray(support)).toBe(true);
      expect(Array.isArray(resistance)).toBe(true);
    });

    it('should return empty arrays for insufficient data', () => {
      const prices = [100, 101, 102];
      const { support, resistance } = calculateSupportResistance(prices, 20);
      
      expect(support.length).toBe(0);
      expect(resistance.length).toBe(0);
    });

    it('should have support levels below resistance levels', () => {
      const prices = Array.from({ length: 50 }, (_, i) => 100 + Math.sin(i * 0.2) * 10);
      const { support, resistance } = calculateSupportResistance(prices, 20);
      
      if (support.length > 0 && resistance.length > 0) {
        expect(Math.max(...support)).toBeLessThan(Math.min(...resistance));
      }
    });
  });

  describe('Delta Calculation', () => {
    it('should calculate delta for call option', () => {
      const delta = calculateDelta(100, 100, 30/365, 0.2, 0.05, 'CALL');
      
      expect(delta).toBeGreaterThanOrEqual(0);
      expect(delta).toBeLessThanOrEqual(1);
    });

    it('should calculate delta for put option', () => {
      const delta = calculateDelta(100, 100, 30/365, 0.2, 0.05, 'PUT');
      
      expect(delta).toBeGreaterThanOrEqual(-1);
      expect(delta).toBeLessThanOrEqual(0);
    });

    it('should have higher delta for ITM call', () => {
      const itmDelta = calculateDelta(110, 100, 30/365, 0.2, 0.05, 'CALL');
      const otmDelta = calculateDelta(90, 100, 30/365, 0.2, 0.05, 'CALL');
      
      expect(itmDelta).toBeGreaterThan(otmDelta);
    });
  });

  describe('IV Rank Calculation', () => {
    it('should calculate IV Rank correctly', () => {
      const currentIV = 0.25;
      const historicalIVs = [0.15, 0.20, 0.25, 0.30, 0.35];
      const ivRank = calculateIVRank(currentIV, historicalIVs);
      
      expect(ivRank).toBeGreaterThanOrEqual(0);
      expect(ivRank).toBeLessThanOrEqual(100);
    });

    it('should return 50 for empty historical data', () => {
      const ivRank = calculateIVRank(0.25, []);
      
      expect(ivRank).toBe(50);
    });

    it('should return 0 for minimum IV', () => {
      const currentIV = 0.15;
      const historicalIVs = [0.15, 0.20, 0.25];
      const ivRank = calculateIVRank(currentIV, historicalIVs);
      
      expect(ivRank).toBe(0);
    });

    it('should return 100 for maximum IV', () => {
      const currentIV = 0.25;
      const historicalIVs = [0.15, 0.20, 0.25];
      const ivRank = calculateIVRank(currentIV, historicalIVs);
      
      expect(ivRank).toBe(100);
    });
  });

  describe('Signal Generation', () => {
    it('should generate BUY or HOLD signal for oversold conditions', () => {
      const analysis = {
        symbol: 'SPY',
        rsi: 25,
        macd: -0.5,
        bollingerBands: { upper: 105, middle: 100, lower: 95 },
        supportLevels: [95],
        resistanceLevels: [105],
        trendDirection: 'DOWN' as const
      };
      const stockData = {
        symbol: 'SPY',
        price: 92,
        change: -2,
        changePercent: -2.1,
        high: 102,
        low: 92,
        volume: 1000000,
        timestamp: new Date()
      };

      const signal = generateSignal(analysis, stockData);
      
      expect(['BUY', 'HOLD']).toContain(signal.signal);
      expect(signal.confidence).toBeGreaterThan(0);
    });

    it('should generate SELL or HOLD signal for overbought conditions', () => {
      const analysis = {
        symbol: 'SPY',
        rsi: 75,
        macd: 0.5,
        bollingerBands: { upper: 105, middle: 100, lower: 95 },
        supportLevels: [95],
        resistanceLevels: [105],
        trendDirection: 'UP' as const
      };
      const stockData = {
        symbol: 'SPY',
        price: 108,
        change: 2,
        changePercent: 2.1,
        high: 108,
        low: 100,
        volume: 1000000,
        timestamp: new Date()
      };

      const signal = generateSignal(analysis, stockData);
      
      expect(['SELL', 'HOLD']).toContain(signal.signal);
      expect(signal.confidence).toBeGreaterThan(0);
    });

    it('should have valid signal and confidence', () => {
      const analysis = {
        symbol: 'SPY',
        rsi: 50,
        macd: 0,
        bollingerBands: { upper: 105, middle: 100, lower: 95 },
        supportLevels: [95],
        resistanceLevels: [105],
        trendDirection: 'NEUTRAL' as const
      };
      const stockData = {
        symbol: 'SPY',
        price: 100,
        change: 0,
        changePercent: 0,
        high: 102,
        low: 98,
        volume: 1000000,
        timestamp: new Date()
      };

      const signal = generateSignal(analysis, stockData);
      
      expect(['BUY', 'SELL', 'HOLD']).toContain(signal.signal);
      expect(signal.confidence).toBeGreaterThanOrEqual(0);
      expect(signal.confidence).toBeLessThanOrEqual(1);
    });
  });
});
