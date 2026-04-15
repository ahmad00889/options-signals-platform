import { describe, it, expect } from "vitest";
import {
  calculatePutCallRatio,
  calculateOpenInterestAndVolume,
  calculateMaxPain,
  calculateAdvancedIndicatorsScore,
  calculateAllAdvancedIndicators,
} from "./advanced-indicators";

describe("Advanced Indicators - Put/Call Ratio (PCR)", () => {
  it("should calculate bullish PCR (< 0.7)", () => {
    const result = calculatePutCallRatio(30000, 50000); // PCR = 0.6
    expect(result.ratio).toBe(0.6);
    expect(result.interpretation).toBe("bullish");
    expect(result.score).toBeGreaterThan(50);
  });

  it("should calculate bearish PCR (> 1.3)", () => {
    const result = calculatePutCallRatio(70000, 50000); // PCR = 1.4
    expect(result.ratio).toBe(1.4);
    expect(result.interpretation).toBe("bearish");
    expect(result.score).toBeGreaterThan(50);
  });

  it("should calculate neutral PCR (0.7-1.3)", () => {
    const result = calculatePutCallRatio(50000, 50000); // PCR = 1.0
    expect(result.ratio).toBe(1);
    expect(result.interpretation).toBe("neutral");
    expect(result.score).toBe(50);
  });

  it("should handle zero call volume", () => {
    const result = calculatePutCallRatio(50000, 0);
    expect(result.ratio).toBe(999);
    expect(result.interpretation).toBe("neutral");
    expect(result.score).toBe(50);
  });

  it("should handle zero put volume", () => {
    const result = calculatePutCallRatio(0, 50000);
    expect(result.ratio).toBe(0);
    expect(result.interpretation).toBe("bullish");
    expect(result.score).toBeGreaterThan(50);
  });

  it("should calculate PCR score correctly", () => {
    // Very bullish: PCR = 0.3
    const veryBullish = calculatePutCallRatio(15000, 50000);
    expect(veryBullish.score).toBeGreaterThanOrEqual(75);

    // Very bearish: PCR = 2.0
    const veryBearish = calculatePutCallRatio(100000, 50000);
    expect(veryBearish.score).toBeGreaterThan(50);
  });
});

describe("Advanced Indicators - Open Interest & Volume", () => {
  it("should calculate total open interest correctly", () => {
    const result = calculateOpenInterestAndVolume(50000, 40000, 100000, 80000);
    expect(result.totalOpenInterest).toBe(90000);
  });

  it("should calculate OI/Volume ratio correctly", () => {
    const result = calculateOpenInterestAndVolume(50000, 40000, 100000, 80000);
    // OI = 90000, Volume = 180000, Ratio = 50
    expect(result.oiVolumeRatio).toBe(50);
  });

  it("should score high OI (> 100,000) as 100", () => {
    const result = calculateOpenInterestAndVolume(60000, 50000, 100000, 80000);
    expect(result.oiScore).toBe(100);
  });

  it("should score medium OI (50,000-100,000) as 80", () => {
    const result = calculateOpenInterestAndVolume(30000, 25000, 100000, 80000);
    expect(result.oiScore).toBe(80);
  });

  it("should score low OI (10,000-50,000) as 60", () => {
    const result = calculateOpenInterestAndVolume(8000, 7000, 100000, 80000);
    expect(result.oiScore).toBe(60);
  });

  it("should score very low OI (< 10,000) as 40", () => {
    const result = calculateOpenInterestAndVolume(3000, 2000, 100000, 80000);
    expect(result.oiScore).toBe(40);
  });

  it("should score high volume (> 100,000) as 100", () => {
    const result = calculateOpenInterestAndVolume(50000, 40000, 60000, 50000);
    expect(result.volumeScore).toBe(100);
  });

  it("should score medium volume (50,000-100,000) as 80", () => {
    const result = calculateOpenInterestAndVolume(50000, 40000, 30000, 25000);
    expect(result.volumeScore).toBe(80);
  });

  it("should score low volume (10,000-50,000) as 60", () => {
    const result = calculateOpenInterestAndVolume(50000, 40000, 8000, 7000);
    expect(result.volumeScore).toBe(60);
  });

  it("should score very low volume (< 10,000) as 40", () => {
    const result = calculateOpenInterestAndVolume(50000, 40000, 3000, 2000);
    expect(result.volumeScore).toBe(40);
  });

  it("should handle zero volume", () => {
    const result = calculateOpenInterestAndVolume(50000, 40000, 0, 0);
    expect(result.oiVolumeRatio).toBe(0);
  });
});

describe("Advanced Indicators - Max Pain", () => {
  it("should calculate max pain with bullish pressure (more Call OI)", () => {
    const result = calculateMaxPain(
      50000, // current price = $500
      50000, // strike price = $500
      80000, // high call OI
      30000, // low put OI
      14 // days to expiration
    );
    expect(result.maxPainDirection).toBe("up");
    expect(result.maxPain).toBeGreaterThan(50000);
  });

  it("should calculate max pain with bearish pressure (more Put OI)", () => {
    const result = calculateMaxPain(
      50000, // current price = $500
      50000, // strike price = $500
      30000, // low call OI
      80000, // high put OI
      14 // days to expiration
    );
    expect(result.maxPainDirection).toBe("down");
    expect(result.maxPain).toBeLessThan(50000);
  });

  it("should calculate max pain as neutral when balanced", () => {
    const result = calculateMaxPain(
      50000, // current price = $500
      50000, // strike price = $500
      50000, // balanced call OI
      50000, // balanced put OI
      14 // days to expiration
    );
    expect(result.maxPainDirection).toBe("neutral");
  });

  it("should calculate max pain distance correctly", () => {
    const result = calculateMaxPain(
      50000, // current price = $500
      50000, // strike price = $500
      80000, // high call OI
      30000, // low put OI
      14 // days to expiration
    );
    expect(result.maxPainDistance).toBeDefined();
    expect(typeof result.maxPainDistance).toBe("number");
  });

  it("should boost max pain score for short DTE (< 7 days)", () => {
    const shortDTE = calculateMaxPain(
      50000,
      50000,
      50000,
      50000,
      3 // very short DTE
    );
    const longDTE = calculateMaxPain(
      50000,
      50000,
      50000,
      50000,
      45 // long DTE
    );
    expect(shortDTE.maxPainScore).toBeGreaterThan(longDTE.maxPainScore);
  });

  it("should reduce max pain score for long DTE (> 30 days)", () => {
    const shortDTE = calculateMaxPain(
      50000,
      50000,
      50000,
      50000,
      14 // medium DTE
    );
    const longDTE = calculateMaxPain(
      50000,
      50000,
      50000,
      50000,
      45 // long DTE
    );
    expect(shortDTE.maxPainScore).toBeGreaterThan(longDTE.maxPainScore);
  });
});

describe("Advanced Indicators - Combined Score", () => {
  it("should calculate combined score correctly", () => {
    const score = calculateAdvancedIndicatorsScore(80, 85, 75, 70);
    // (80 * 0.35) + (85 * 0.3) + (75 * 0.2) + (70 * 0.15)
    // = 28 + 25.5 + 15 + 10.5 = 79
    expect(score).toBe(79);
  });

  it("should weight PCR score highest (35%)", () => {
    const highPCR = calculateAdvancedIndicatorsScore(100, 50, 50, 50);
    const lowPCR = calculateAdvancedIndicatorsScore(0, 50, 50, 50);
    expect(highPCR).toBeGreaterThan(lowPCR);
  });

  it("should weight OI score second (30%)", () => {
    const highOI = calculateAdvancedIndicatorsScore(50, 100, 50, 50);
    const lowOI = calculateAdvancedIndicatorsScore(50, 0, 50, 50);
    expect(highOI).toBeGreaterThan(lowOI);
  });

  it("should weight Volume score third (20%)", () => {
    const highVolume = calculateAdvancedIndicatorsScore(50, 50, 100, 50);
    const lowVolume = calculateAdvancedIndicatorsScore(50, 50, 0, 50);
    expect(highVolume).toBeGreaterThan(lowVolume);
  });

  it("should weight Max Pain score lowest (15%)", () => {
    const highMaxPain = calculateAdvancedIndicatorsScore(50, 50, 50, 100);
    const lowMaxPain = calculateAdvancedIndicatorsScore(50, 50, 50, 0);
    expect(highMaxPain).toBeGreaterThan(lowMaxPain);
  });
});

describe("Advanced Indicators - All Indicators Combined", () => {
  it("should calculate all indicators for bullish scenario", () => {
    const input = {
      totalPutVolume: 30000,
      totalCallVolume: 50000,
      totalPutOpenInterest: 40000,
      totalCallOpenInterest: 80000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
    };

    const result = calculateAllAdvancedIndicators(input);

    // PCR should be bullish
    expect(result.pcrInterpretation).toBe("bullish");
    expect(result.pcrScore).toBeGreaterThan(50);

    // OI should be high
    expect(result.oiScore).toBeGreaterThan(60);

    // All fields should be present
    expect(result.putCallRatio).toBeDefined();
    expect(result.callOpenInterest).toBe(80000);
    expect(result.putOpenInterest).toBe(40000);
    expect(result.maxPain).toBeDefined();
    expect(result.advancedIndicatorsScore).toBeDefined();
    expect(result.advancedIndicatorsInterpretation).toBeDefined();
  });

  it("should calculate all indicators for bearish scenario", () => {
    const input = {
      totalPutVolume: 70000,
      totalCallVolume: 50000,
      totalPutOpenInterest: 80000,
      totalCallOpenInterest: 40000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
    };

    const result = calculateAllAdvancedIndicators(input);

    // PCR should be bearish
    expect(result.pcrInterpretation).toBe("bearish");
    expect(result.pcrScore).toBeGreaterThan(50);

    // Max Pain should point downward
    expect(result.maxPainDirection).toBe("down");

    // All fields should be present
    expect(result.advancedIndicatorsScore).toBeDefined();
    expect(result.advancedIndicatorsInterpretation).toContain("📉");
  });

  it("should generate interpretation text", () => {
    const input = {
      totalPutVolume: 50000,
      totalCallVolume: 50000,
      totalPutOpenInterest: 50000,
      totalCallOpenInterest: 50000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    };

    const result = calculateAllAdvancedIndicators(input);

    expect(result.advancedIndicatorsInterpretation).toBeDefined();
    expect(result.advancedIndicatorsInterpretation.length).toBeGreaterThan(0);
    expect(result.advancedIndicatorsInterpretation).toContain("|");
  });

  it("should handle real-world scenario (SPY)", () => {
    const input = {
      totalPutVolume: 250000,
      totalCallVolume: 300000,
      totalPutOpenInterest: 450000,
      totalCallOpenInterest: 520000,
      currentPrice: 67900, // SPY at $679
      strikePrice: 68000,
      expirationDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days
    };

    const result = calculateAllAdvancedIndicators(input);

    expect(result.advancedIndicatorsScore).toBeGreaterThan(0);
    expect(result.advancedIndicatorsScore).toBeLessThanOrEqual(100);
    expect(result.pcrInterpretation).toBeDefined();
    expect(result.maxPainDirection).toBeDefined();
  });

  it("should handle extreme bullish scenario", () => {
    const input = {
      totalPutVolume: 10000,
      totalCallVolume: 100000,
      totalPutOpenInterest: 20000,
      totalCallOpenInterest: 200000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    };

    const result = calculateAllAdvancedIndicators(input);

    expect(result.pcrInterpretation).toBe("bullish");
    expect(result.pcrScore).toBeGreaterThan(80);
    expect(result.advancedIndicatorsScore).toBeGreaterThan(70);
  });

  it("should handle extreme bearish scenario", () => {
    const input = {
      totalPutVolume: 100000,
      totalCallVolume: 10000,
      totalPutOpenInterest: 200000,
      totalCallOpenInterest: 20000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    };

    const result = calculateAllAdvancedIndicators(input);

    expect(result.pcrInterpretation).toBe("bearish");
    expect(result.pcrScore).toBeGreaterThan(80);
    expect(result.maxPainDirection).toBe("down");
  });

  it("should handle neutral scenario", () => {
    const input = {
      totalPutVolume: 50000,
      totalCallVolume: 50000,
      totalPutOpenInterest: 50000,
      totalCallOpenInterest: 50000,
      currentPrice: 50000,
      strikePrice: 50000,
      expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    };

    const result = calculateAllAdvancedIndicators(input);

    expect(result.pcrInterpretation).toBe("neutral");
    expect(result.pcrScore).toBe(50);
    expect(result.maxPainDirection).toBe("neutral");
    // Score should be around 50-75 depending on OI and Volume
    expect(result.advancedIndicatorsScore).toBeGreaterThan(40);
    expect(result.advancedIndicatorsScore).toBeLessThan(80);
  });
});
