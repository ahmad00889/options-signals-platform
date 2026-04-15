import { describe, it, expect } from "vitest";
import {
  analyzeSignalWithAdvancedIndicators,
  getStrengthLabel,
} from "./signal-analysis-advanced";
import { calculateAllAdvancedIndicators } from "./advanced-indicators";

describe("Enhanced Signal Analysis - Advanced Indicators Integration", () => {
  // إنشاء مؤشرات متقدمة نموذجية
  const createAdvancedIndicators = () => {
    return calculateAllAdvancedIndicators({
      totalPutVolume: 50000,
      totalCallVolume: 50000,
      totalPutOpenInterest: 50000,
      totalCallOpenInterest: 50000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });
  };

  const createGreeks = () => ({
    theta: 0.05,
    gamma: 0.015,
    vega: 0.2,
    thetaScore: 85,
    gammaScore: 80,
    vegaScore: 75,
  });

  it("should calculate success probability with advanced indicators", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    const result = analyzeSignalWithAdvancedIndicators(
      80, // technical score
      75, // iv rank
      70, // fundamental score
      80, // profit probability
      1.5, // risk/reward ratio
      advancedIndicators,
      greeks
    );

    expect(result.successProbability).toBeGreaterThan(0);
    expect(result.successProbability).toBeLessThanOrEqual(100);
  });

  it("should include all required scores", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    const result = analyzeSignalWithAdvancedIndicators(
      80,
      75,
      70,
      80,
      1.5,
      advancedIndicators,
      greeks
    );

    expect(result.technicalScore).toBe(80);
    expect(result.pcrScore).toBeDefined();
    expect(result.oiScore).toBeDefined();
    expect(result.maxPainScore).toBeDefined();
    expect(result.thetaScore).toBeDefined();
    expect(result.gammaScore).toBeDefined();
    expect(result.vegaScore).toBeDefined();
  });

  it("should determine overall strength correctly", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    // Very strong signal
    const veryStrong = analyzeSignalWithAdvancedIndicators(
      95,
      90,
      85,
      90,
      2.5,
      advancedIndicators,
      greeks
    );
    expect(veryStrong.overallStrength).toMatch(/very_strong|strong/);
    expect(veryStrong.successProbability).toBeGreaterThanOrEqual(80);

    // Strong signal
    const strong = analyzeSignalWithAdvancedIndicators(
      85,
      80,
      75,
      80,
      2,
      advancedIndicators,
      greeks
    );
    expect(strong.overallStrength).toMatch(/strong|very_strong|moderate/);
    expect(strong.successProbability).toBeGreaterThanOrEqual(70);

    // Moderate signal
    const moderate = analyzeSignalWithAdvancedIndicators(
      75,
      70,
      65,
      70,
      1.5,
      advancedIndicators,
      greeks
    );
    expect(moderate.overallStrength).toMatch(/moderate|strong/);
    expect(moderate.successProbability).toBeGreaterThanOrEqual(65);

    // Weak signal
    const weak = analyzeSignalWithAdvancedIndicators(
      60,
      50,
      50,
      50,
      1,
      advancedIndicators,
      greeks
    );
    expect(weak.overallStrength).toMatch(/weak|moderate/);
    expect(weak.successProbability).toBeLessThan(75);
  });

  it("should calculate confidence level based on indicator agreement", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    // All indicators agree (high confidence)
    const highConfidence = analyzeSignalWithAdvancedIndicators(
      80,
      80,
      80,
      80,
      1.5,
      advancedIndicators,
      greeks
    );
    expect(highConfidence.confidenceLevel).toBeGreaterThan(60);

    // Indicators disagree (low confidence)
    const lowConfidence = analyzeSignalWithAdvancedIndicators(
      95,
      40,
      95,
      40,
      1.5,
      advancedIndicators,
      greeks
    );
    expect(lowConfidence.confidenceLevel).toBeLessThan(highConfidence.confidenceLevel);
  });

  it("should generate success reason text", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    const result = analyzeSignalWithAdvancedIndicators(
      85,
      80,
      75,
      80,
      2,
      advancedIndicators,
      greeks
    );

    expect(result.successReason).toBeDefined();
    expect(result.successReason.length).toBeGreaterThan(0);
    expect(result.successReason).toContain("|");
  });

  it("should generate advanced indicators interpretation", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    const result = analyzeSignalWithAdvancedIndicators(
      80,
      75,
      70,
      80,
      1.5,
      advancedIndicators,
      greeks
    );

    expect(result.advancedIndicatorsInterpretation).toBeDefined();
    expect(result.advancedIndicatorsInterpretation.length).toBeGreaterThan(0);
  });

  it("should generate greeks interpretation", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    const result = analyzeSignalWithAdvancedIndicators(
      80,
      75,
      70,
      80,
      1.5,
      advancedIndicators,
      greeks
    );

    expect(result.greeksInterpretation).toBeDefined();
    expect(result.greeksInterpretation.length).toBeGreaterThan(0);
  });

  it("should weight PCR score correctly (15%)", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    // High PCR score should increase success probability
    const highPCR = analyzeSignalWithAdvancedIndicators(
      70,
      70,
      70,
      70,
      1.5,
      { ...advancedIndicators, pcrScore: 95 },
      greeks
    );

    const lowPCR = analyzeSignalWithAdvancedIndicators(
      70,
      70,
      70,
      70,
      1.5,
      { ...advancedIndicators, pcrScore: 20 },
      greeks
    );

    expect(highPCR.successProbability).toBeGreaterThan(
      lowPCR.successProbability
    );
  });

  it("should weight OI score correctly (10%)", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    // High OI score should increase success probability
    const highOI = analyzeSignalWithAdvancedIndicators(
      70,
      70,
      70,
      70,
      1.5,
      { ...advancedIndicators, oiScore: 95 },
      greeks
    );

    const lowOI = analyzeSignalWithAdvancedIndicators(
      70,
      70,
      70,
      70,
      1.5,
      { ...advancedIndicators, oiScore: 30 },
      greeks
    );

    expect(highOI.successProbability).toBeGreaterThan(lowOI.successProbability);
  });

  it("should weight Max Pain score correctly (10%)", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    // High Max Pain score should increase success probability
    const highMaxPain = analyzeSignalWithAdvancedIndicators(
      70,
      70,
      70,
      70,
      1.5,
      { ...advancedIndicators, maxPainScore: 95 },
      greeks
    );

    const lowMaxPain = analyzeSignalWithAdvancedIndicators(
      70,
      70,
      70,
      70,
      1.5,
      { ...advancedIndicators, maxPainScore: 30 },
      greeks
    );

    expect(highMaxPain.successProbability).toBeGreaterThan(
      lowMaxPain.successProbability
    );
  });

  it("should handle bullish scenario correctly", () => {
    const bullishIndicators = calculateAllAdvancedIndicators({
      totalPutVolume: 30000,
      totalCallVolume: 50000,
      totalPutOpenInterest: 40000,
      totalCallOpenInterest: 80000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    const greeks = createGreeks();

    const result = analyzeSignalWithAdvancedIndicators(
      85,
      80,
      75,
      80,
      2,
      bullishIndicators,
      greeks
    );

    expect(result.successReason).toContain("📈");
    expect(result.pcrScore).toBeGreaterThan(50);
  });

  it("should handle bearish scenario correctly", () => {
    const bearishIndicators = calculateAllAdvancedIndicators({
      totalPutVolume: 70000,
      totalCallVolume: 50000,
      totalPutOpenInterest: 80000,
      totalCallOpenInterest: 40000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    const greeks = createGreeks();

    const result = analyzeSignalWithAdvancedIndicators(
      85,
      80,
      75,
      80,
      2,
      bearishIndicators,
      greeks
    );

    expect(result.successReason).toContain("📉");
    expect(result.pcrScore).toBeGreaterThan(50);
  });

  it("should handle missing greeks gracefully", () => {
    const advancedIndicators = createAdvancedIndicators();

    const result = analyzeSignalWithAdvancedIndicators(
      80,
      75,
      70,
      80,
      1.5,
      advancedIndicators
      // No greeks provided
    );

    expect(result.successProbability).toBeGreaterThan(0);
    expect(result.thetaScore).toBeDefined();
    expect(result.gammaScore).toBeDefined();
  });

  it("should ensure success probability is between 0 and 100", () => {
    const advancedIndicators = createAdvancedIndicators();
    const greeks = createGreeks();

    // Try with extreme values
    const extreme = analyzeSignalWithAdvancedIndicators(
      200, // Invalid: > 100
      -50, // Invalid: < 0
      150, // Invalid: > 100
      200, // Invalid: > 100
      5, // Valid
      advancedIndicators,
      greeks
    );

    expect(extreme.successProbability).toBeGreaterThanOrEqual(0);
    expect(extreme.successProbability).toBeLessThanOrEqual(100);
  });
});

describe("Strength Label Helper", () => {
  it("should return correct label for very_strong", () => {
    expect(getStrengthLabel("very_strong")).toBe("قوية جداً 💪");
  });

  it("should return correct label for strong", () => {
    expect(getStrengthLabel("strong")).toBe("قوية ✅");
  });

  it("should return correct label for moderate", () => {
    expect(getStrengthLabel("moderate")).toBe("متوسطة ⚠️");
  });

  it("should return correct label for weak", () => {
    expect(getStrengthLabel("weak")).toBe("ضعيفة ❌");
  });
});
