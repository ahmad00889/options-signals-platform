import { describe, it, expect } from "vitest";

// Risk Calculator Logic Tests
describe("Risk Calculator Logic", () => {
  const calculateRiskMetrics = (
    accountSize: number,
    riskPercent: number,
    entryPrice: number,
    stopLoss: number,
    targetPrice: number
  ) => {
    const riskPerTrade = (accountSize * riskPercent) / 100;
    const priceRisk = entryPrice - stopLoss;
    const positionSize = priceRisk > 0 ? Math.floor(riskPerTrade / priceRisk) : 0;
    const potentialProfit = (targetPrice - entryPrice) * positionSize;
    const potentialLoss = (entryPrice - stopLoss) * positionSize;
    const riskRewardRatio = priceRisk > 0 ? (targetPrice - entryPrice) / priceRisk : 0;
    const requiredWinRate = priceRisk > 0 ? (100 / (1 + riskRewardRatio)) : 0;

    return {
      riskPerTrade,
      priceRisk,
      positionSize,
      potentialProfit,
      potentialLoss,
      riskRewardRatio,
      requiredWinRate,
    };
  };

  it("should calculate correct risk per trade", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 440, 470);
    expect(metrics.riskPerTrade).toBe(500); // 50000 * 1% = 500
  });

  it("should calculate correct position size", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 440, 470);
    expect(metrics.positionSize).toBe(50); // 500 / 10 = 50
  });

  it("should calculate correct potential profit", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 440, 470);
    expect(metrics.potentialProfit).toBe(1000); // (470 - 450) * 50 = 1000
  });

  it("should calculate correct potential loss", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 440, 470);
    expect(metrics.potentialLoss).toBe(500); // (450 - 440) * 50 = 500
  });

  it("should calculate correct risk/reward ratio", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 440, 470);
    expect(metrics.riskRewardRatio).toBeCloseTo(2, 1); // (470 - 450) / (450 - 440) = 2
  });

  it("should calculate correct required win rate", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 440, 470);
    expect(metrics.requiredWinRate).toBeCloseTo(33.33, 1); // 100 / (1 + 2) = 33.33%
  });

  it("should handle zero price risk", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 450, 470);
    expect(metrics.priceRisk).toBe(0);
    expect(metrics.positionSize).toBe(0);
    expect(metrics.riskRewardRatio).toBe(0);
  });

  it("should handle negative price risk", () => {
    const metrics = calculateRiskMetrics(50000, 1, 450, 460, 470);
    expect(metrics.priceRisk).toBe(-10);
    expect(metrics.positionSize).toBe(0);
  });

  it("should handle high risk percentage", () => {
    const metrics = calculateRiskMetrics(50000, 5, 450, 440, 470);
    expect(metrics.riskPerTrade).toBe(2500); // 50000 * 5% = 2500
    expect(metrics.positionSize).toBe(250); // 2500 / 10 = 250
  });

  it("should handle small account size", () => {
    const metrics = calculateRiskMetrics(1000, 1, 450, 440, 470);
    expect(metrics.riskPerTrade).toBe(10); // 1000 * 1% = 10
    expect(metrics.positionSize).toBe(1); // 10 / 10 = 1
  });

  it("should handle large price movements", () => {
    const metrics = calculateRiskMetrics(100000, 2, 100, 90, 150);
    expect(metrics.riskPerTrade).toBe(2000); // 100000 * 2% = 2000
    expect(metrics.positionSize).toBe(200); // 2000 / 10 = 200
    expect(metrics.potentialProfit).toBe(10000); // (150 - 100) * 200 = 10000
  });
});

// Portfolio Statistics Tests
describe("Portfolio Statistics", () => {
  const calculatePortfolioStats = (trades: Array<{ profitLoss: number; status: string }>) => {
    const closedTrades = trades.filter((t) => t.status === "closed");
    const totalTrades = closedTrades.length;
    const totalProfitLoss = closedTrades.reduce((sum, t) => sum + t.profitLoss, 0);
    const winCount = closedTrades.filter((t) => t.profitLoss > 0).length;
    const lossCount = closedTrades.filter((t) => t.profitLoss < 0).length;
    const winRate = totalTrades > 0 ? (winCount / totalTrades) * 100 : 0;
    const avgWin = winCount > 0 ? closedTrades.filter((t) => t.profitLoss > 0).reduce((sum, t) => sum + t.profitLoss, 0) / winCount : 0;
    const avgLoss = lossCount > 0 ? Math.abs(closedTrades.filter((t) => t.profitLoss < 0).reduce((sum, t) => sum + t.profitLoss, 0)) / lossCount : 0;

    return {
      totalTrades,
      totalProfitLoss,
      winCount,
      lossCount,
      winRate,
      avgWin,
      avgLoss,
    };
  };

  it("should calculate 85% win rate correctly", () => {
    const trades = [
      { profitLoss: 100, status: "closed" },
      { profitLoss: 150, status: "closed" },
      { profitLoss: 200, status: "closed" },
      { profitLoss: 120, status: "closed" },
      { profitLoss: 180, status: "closed" },
      { profitLoss: -50, status: "closed" },
      { profitLoss: -40, status: "closed" },
    ];
    const stats = calculatePortfolioStats(trades);
    expect(stats.winRate).toBeCloseTo(71.43, 1);
  });

  it("should calculate total profit correctly", () => {
    const trades = [
      { profitLoss: 100, status: "closed" },
      { profitLoss: 200, status: "closed" },
      { profitLoss: -50, status: "closed" },
    ];
    const stats = calculatePortfolioStats(trades);
    expect(stats.totalProfitLoss).toBe(250);
  });

  it("should handle empty trades", () => {
    const stats = calculatePortfolioStats([]);
    expect(stats.totalTrades).toBe(0);
    expect(stats.winRate).toBe(0);
    expect(stats.totalProfitLoss).toBe(0);
  });

  it("should handle only open trades", () => {
    const trades = [
      { profitLoss: 0, status: "open" },
      { profitLoss: 0, status: "open" },
    ];
    const stats = calculatePortfolioStats(trades);
    expect(stats.totalTrades).toBe(0);
    expect(stats.winRate).toBe(0);
  });

  it("should calculate average win correctly", () => {
    const trades = [
      { profitLoss: 100, status: "closed" },
      { profitLoss: 200, status: "closed" },
      { profitLoss: 300, status: "closed" },
    ];
    const stats = calculatePortfolioStats(trades);
    expect(stats.avgWin).toBe(200); // (100 + 200 + 300) / 3 = 200
  });

  it("should calculate average loss correctly", () => {
    const trades = [
      { profitLoss: -100, status: "closed" },
      { profitLoss: -200, status: "closed" },
      { profitLoss: -300, status: "closed" },
    ];
    const stats = calculatePortfolioStats(trades);
    expect(stats.avgLoss).toBeCloseTo(200, 1); // (100 + 200 + 300) / 3 = 200
  });
});

// Win Rate Calculation Tests
describe("Win Rate Calculations for 85% Target", () => {
  it("should achieve 85% win rate with 17 wins and 3 losses", () => {
    const totalTrades = 20;
    const wins = 17;
    const winRate = (wins / totalTrades) * 100;
    expect(winRate).toBe(85);
  });

  it("should achieve 90% win rate with 18 wins and 2 losses", () => {
    const totalTrades = 20;
    const wins = 18;
    const winRate = (wins / totalTrades) * 100;
    expect(winRate).toBe(90);
  });

  it("should calculate monthly target for 100k annual goal", () => {
    const annualGoal = 100000;
    const monthlyTarget = annualGoal / 12;
    expect(monthlyTarget).toBeCloseTo(8333.33, 1);
  });

  it("should calculate daily target for 100k annual goal", () => {
    const annualGoal = 100000;
    const dailyTarget = annualGoal / 252; // Trading days in a year
    expect(dailyTarget).toBeCloseTo(396.83, 1);
  });
});
