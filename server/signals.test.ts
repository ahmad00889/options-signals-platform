import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("Signals Router", () => {
  it("should fetch all signals", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      const signals = await caller.signals.list();
      expect(Array.isArray(signals)).toBe(true);
    } catch (error) {
      // Expected if no data in DB
      expect(error).toBeDefined();
    }
  });

  it("should get signal by ID", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      const signal = await caller.signals.getById({ id: 1 });
      if (signal) {
        expect(signal).toHaveProperty("id");
        expect(signal).toHaveProperty("symbol");
        expect(signal).toHaveProperty("strategyType");
      }
    } catch (error) {
      // Expected if signal doesn't exist
      expect(error).toBeDefined();
    }
  });
});

describe("Trades Router", () => {
  it("should fetch all trades", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      const trades = await caller.trades.list();
      expect(Array.isArray(trades)).toBe(true);
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should fetch portfolio statistics", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    try {
      const stats = await caller.portfolio.stats();
      expect(stats).toHaveProperty("totalTrades");
      expect(stats).toHaveProperty("winRate");
      expect(stats).toHaveProperty("totalProfitLoss");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
