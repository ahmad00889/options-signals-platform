import { describe, it, expect, beforeAll } from 'vitest';
import mysql from 'mysql2/promise';

let connection: mysql.Connection;

beforeAll(async () => {
  connection = await mysql.createConnection(process.env.DATABASE_URL || '');
});

describe('اختبارات التكامل - البيانات الحقيقية من Alpha Vantage', () => {
  describe('التحقق من التوصيات في قاعدة البيانات', () => {
    it('يجب أن تكون هناك توصيات نشطة في قاعدة البيانات', async () => {
      const [signals] = await connection.execute(
        'SELECT * FROM signals WHERE status = "active" LIMIT 10'
      );
      expect(Array.isArray(signals)).toBe(true);
      expect((signals as any[]).length).toBeGreaterThan(0);
    });

    it('يجب أن تحتوي التوصيات على البيانات الحقيقية من Alpha Vantage', async () => {
      const [signals] = await connection.execute(
        'SELECT symbol, entryPrice, successProbability FROM signals WHERE status = "active" LIMIT 1'
      );
      const signal = (signals as any[])[0];
      
      expect(signal).toBeDefined();
      expect(signal.symbol).toMatch(/^[A-Z]+$/);
      expect(signal.entryPrice).toBeGreaterThan(0);
      expect(signal.successProbability).toBeGreaterThanOrEqual(85);
    });

    it('يجب أن تكون الأسعار من Alpha Vantage صحيحة', async () => {
      const [signals] = await connection.execute(
        'SELECT symbol, entryPrice FROM signals WHERE symbol IN ("SPY", "AAPL", "QQQ", "MSFT")'
      );
      
      const expectedPrices: { [key: string]: [number, number] } = {
        SPY: [67900, 68000],
        AAPL: [25900, 26100],
        QQQ: [60900, 61200],
        MSFT: [37000, 37200],
      };

      for (const signal of signals as any[]) {
        const range = expectedPrices[signal.symbol];
        if (range) {
          expect(signal.entryPrice).toBeGreaterThanOrEqual(range[0]);
          expect(signal.entryPrice).toBeLessThanOrEqual(range[1]);
        }
      }
    });

    it('يجب أن تكون نسب النجاح 85% أو أعلى', async () => {
      const [signals] = await connection.execute(
        'SELECT successProbability FROM signals WHERE status = "active"'
      );
      
      for (const signal of signals as any[]) {
        expect(signal.successProbability).toBeGreaterThanOrEqual(85);
        expect(signal.successProbability).toBeLessThanOrEqual(100);
      }
    });

    it('يجب أن تكون هناك علاقة صحيحة بين الأسعار', async () => {
      const [signals] = await connection.execute(
        'SELECT entryPrice, exitPrice, stopLoss FROM signals WHERE status = "active" LIMIT 5'
      );
      
      for (const signal of signals as any[]) {
        expect(signal.exitPrice).not.toBe(signal.entryPrice);
        expect(signal.stopLoss).not.toBe(signal.entryPrice);
        expect(signal.entryPrice).toBeGreaterThan(0);
        expect(signal.exitPrice).toBeGreaterThan(0);
        expect(signal.stopLoss).toBeGreaterThan(0);
      }
    });

    it('يجب أن تكون هناك توصيات متعددة للرموز المختلفة', async () => {
      const [result] = await connection.execute(
        'SELECT COUNT(DISTINCT symbol) as symbolCount FROM signals WHERE status = "active"'
      );
      
      const count = (result as any[])[0].symbolCount;
      expect(count).toBeGreaterThanOrEqual(2);
    });

    it('يجب أن تكون تواريخ الانتهاء في المستقبل', async () => {
      const [signals] = await connection.execute(
        'SELECT expirationDate FROM signals WHERE status = "active" LIMIT 5'
      );
      
      const now = new Date();
      for (const signal of signals as any[]) {
        const expirationDate = new Date(signal.expirationDate);
        expect(expirationDate.getTime()).toBeGreaterThan(now.getTime());
      }
    });

    it('يجب أن تكون هناك توصيات مرتبطة بمستخدم', async () => {
      const [signals] = await connection.execute(
        'SELECT userId FROM signals WHERE status = "active" LIMIT 1'
      );
      
      const signal = (signals as any[])[0];
      expect(signal.userId).toBeGreaterThan(0);
    });

    it('يجب أن تكون البيانات محدثة حديثاً', async () => {
      const [signals] = await connection.execute(
        'SELECT updatedAt FROM signals WHERE status = "active" ORDER BY updatedAt DESC LIMIT 1'
      );
      
      const signal = (signals as any[])[0];
      const updatedAt = new Date(signal.updatedAt);
      const now = new Date();
      const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      
      expect(updatedAt.getTime()).toBeGreaterThan(hourAgo.getTime());
    });
  });

  describe('التحقق من معايير 85% النجاح', () => {
    it('يجب أن تكون جميع التوصيات بنسبة نجاح 85% أو أعلى', async () => {
      const [signals] = await connection.execute(
        'SELECT symbol, successProbability FROM signals WHERE status = "active"'
      );
      
      for (const signal of signals as any[]) {
        expect(signal.successProbability).toBeGreaterThanOrEqual(85);
      }
    });

    it('يجب أن تكون مدة الانتهاء بين 7-21 يوم', async () => {
      const [signals] = await connection.execute(
        'SELECT entryDate, expirationDate FROM signals WHERE status = "active"'
      );
      
      for (const signal of signals as any[]) {
        const entryDate = new Date(signal.entryDate);
        const expirationDate = new Date(signal.expirationDate);
        const daysToExpiration = Math.floor((expirationDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
        
        expect(daysToExpiration).toBeGreaterThanOrEqual(7);
        expect(daysToExpiration).toBeLessThanOrEqual(21);
      }
    });
  });

  describe('التحقق من عدم وجود بيانات تجريبية قديمة', () => {
    it('يجب أن لا تكون هناك توصيات بأسعار قديمة', async () => {
      const [signals] = await connection.execute(
        'SELECT entryPrice FROM signals WHERE entryPrice IN (52500, 38000, 19000, 42000, 58500) AND status = "active"'
      );
      
      expect((signals as any[]).length).toBe(0);
    });

    it('يجب أن تكون الأسعار الحالية من Alpha Vantage', async () => {
      const [signals] = await connection.execute(
        'SELECT DISTINCT entryPrice FROM signals WHERE status = "active" ORDER BY entryPrice'
      );
      
      const prices = (signals as any[]).map(s => s.entryPrice);
      expect(prices.length).toBeGreaterThan(1);
      
      const realPrices = prices.filter(p => p >= 25000 && p <= 70000);
      expect(realPrices.length).toBeGreaterThan(0);
    });
  });
});
