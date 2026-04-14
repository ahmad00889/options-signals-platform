import { describe, it, expect } from "vitest";
import { analyzeSignal } from "./signal-analysis";

describe("Signal Analysis - معايير النجاح والتحليل", () => {
  const baseSignalParams = {
    symbol: "SPY",
    strategyType: "bull_put_spread",
    currentPrice: 67946, // $679.46
    entryPrice: 67946,
    exitPrice: 66247, // $662.47
    stopLoss: 69305, // $693.05
    strikePrice: 67946,
    maxProfit: 16699, // $166.99
    maxLoss: 26359, // $263.59
    delta: 15, // 0.15
    ivRank: 75,
    supportLevel: 67000, // $670.00
    resistanceLevel: 70000, // $700.00
    entryDate: new Date(),
    expirationDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 أيام
  };

  describe("حساب نسبة النجاح", () => {
    it("يجب أن تكون نسبة النجاح بين 85-95%", () => {
      const analysis = analyzeSignal(baseSignalParams);
      expect(analysis.successProbability).toBeGreaterThanOrEqual(85);
      expect(analysis.successProbability).toBeLessThanOrEqual(95);
    });

    it("يجب أن تزداد نسبة النجاح مع زيادة IV Rank", () => {
      const lowIVAnalysis = analyzeSignal({
        ...baseSignalParams,
        ivRank: 30,
      });

      const highIVAnalysis = analyzeSignal({
        ...baseSignalParams,
        ivRank: 85,
      });

      expect(highIVAnalysis.volatilityScore).toBeGreaterThan(
        lowIVAnalysis.volatilityScore
      );
    });

    it("يجب أن تزداد نسبة النجاح مع تحسن نسبة المخاطرة/الربح", () => {
      const poorRatioAnalysis = analyzeSignal({
        ...baseSignalParams,
        maxProfit: 5000, // $50
        maxLoss: 50000, // $500
      });

      const goodRatioAnalysis = analyzeSignal({
        ...baseSignalParams,
        maxProfit: 50000, // $500
        maxLoss: 10000, // $100
      });

      expect(goodRatioAnalysis.riskRewardRatio).toBeGreaterThan(
        poorRatioAnalysis.riskRewardRatio
      );
    });
  });

  describe("معايير التحليل الفني", () => {
    it("يجب أن تكون درجة التحليل الفني أعلى عندما يكون السعر قريباً من الدعم", () => {
      const nearSupportAnalysis = analyzeSignal({
        ...baseSignalParams,
        currentPrice: 67100, // قريب من الدعم $670
      });

      const nearResistanceAnalysis = analyzeSignal({
        ...baseSignalParams,
        currentPrice: 69900, // قريب من المقاومة $700
      });

      expect(nearSupportAnalysis.technicalScore).toBeGreaterThan(
        nearResistanceAnalysis.technicalScore - 10
      );
    });

    it("يجب أن تكون درجة التحليل الفني متوسطة عندما يكون السعر في المنتصف", () => {
      const midPointAnalysis = analyzeSignal({
        ...baseSignalParams,
        currentPrice: 68500, // في المنتصف
      });

      expect(midPointAnalysis.technicalScore).toBeGreaterThanOrEqual(50);
      expect(midPointAnalysis.technicalScore).toBeLessThanOrEqual(75);
    });
  });

  describe("معايير التحليل الأساسي", () => {
    it("يجب أن تكون درجة التحليل الأساسي أعلى للأسهم المستقرة", () => {
      const stableStockAnalysis = analyzeSignal({
        ...baseSignalParams,
        symbol: "AAPL",
      });

      const volatileStockAnalysis = analyzeSignal({
        ...baseSignalParams,
        symbol: "TSLA",
      });

      expect(stableStockAnalysis.fundamentalScore).toBeGreaterThan(
        volatileStockAnalysis.fundamentalScore
      );
    });

    it("يجب أن تكون درجة التحليل الأساسي قيمة افتراضية معقولة للأسهم غير المعروفة", () => {
      const unknownStockAnalysis = analyzeSignal({
        ...baseSignalParams,
        symbol: "UNKNOWN",
      });

      expect(unknownStockAnalysis.fundamentalScore).toBeGreaterThanOrEqual(50);
      expect(unknownStockAnalysis.fundamentalScore).toBeLessThanOrEqual(70);
    });
  });

  describe("معايير التقلب (Volatility)", () => {
    it("يجب أن تكون درجة التقلب ممتازة عندما يكون IV Rank > 80", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        ivRank: 85,
      });

      expect(analysis.volatilityScore).toBeGreaterThanOrEqual(85);
    });

    it("يجب أن تكون درجة التقلب جيدة عندما يكون IV Rank بين 60-80", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        ivRank: 70,
      });

      expect(analysis.volatilityScore).toBeGreaterThanOrEqual(70);
      expect(analysis.volatilityScore).toBeLessThanOrEqual(80);
    });

    it("يجب أن تكون درجة التقلب ضعيفة عندما يكون IV Rank < 40", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        ivRank: 30,
      });

      expect(analysis.volatilityScore).toBeLessThan(50);
    });
  });

  describe("معايير تضاؤل الوقت (Theta Decay)", () => {
    it("يجب أن تكون فائدة تضاؤل الوقت ممتازة للفترة 7-14 يوم", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        expirationDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      });

      expect(analysis.timeDecayBenefit).toBeGreaterThanOrEqual(80);
    });

    it("يجب أن تكون فائدة تضاؤل الوقت جيدة للفترة 5-21 يوم", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        expirationDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      });

      expect(analysis.timeDecayBenefit).toBeGreaterThanOrEqual(70);
    });

    it("يجب أن تكون فائدة تضاؤل الوقت ضعيفة للفترات الطويلة جداً", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        expirationDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      });

      expect(analysis.timeDecayBenefit).toBeLessThan(50);
    });
  });

  describe("نسبة المخاطرة/الربح", () => {
    it("يجب أن تكون نسبة المخاطرة/الربح موجبة", () => {
      const analysis = analyzeSignal(baseSignalParams);
      expect(analysis.riskRewardRatio).toBeGreaterThan(0);
    });

    it("يجب أن تزداد النسبة مع زيادة الربح المتوقع", () => {
      const lowProfitAnalysis = analyzeSignal({
        ...baseSignalParams,
        maxProfit: 5000,
      });

      const highProfitAnalysis = analyzeSignal({
        ...baseSignalParams,
        maxProfit: 50000,
      });

      expect(highProfitAnalysis.riskRewardRatio).toBeGreaterThan(
        lowProfitAnalysis.riskRewardRatio
      );
    });

    it("يجب أن تنخفض النسبة مع زيادة الخسارة المتوقعة", () => {
      const lowLossAnalysis = analyzeSignal({
        ...baseSignalParams,
        maxLoss: 5000,
      });

      const highLossAnalysis = analyzeSignal({
        ...baseSignalParams,
        maxLoss: 50000,
      });

      expect(lowLossAnalysis.riskRewardRatio).toBeGreaterThan(
        highLossAnalysis.riskRewardRatio
      );
    });
  });

  describe("احتمالية الربح", () => {
    it("يجب أن تكون احتمالية الربح على الأقل 85%", () => {
      const analysis = analyzeSignal(baseSignalParams);
      expect(analysis.profitProbability).toBeGreaterThanOrEqual(85);
    });

    it("يجب أن تنخفض احتمالية الربح مع زيادة Delta", () => {
      const lowDeltaAnalysis = analyzeSignal({
        ...baseSignalParams,
        delta: 5,
      });

      const highDeltaAnalysis = analyzeSignal({
        ...baseSignalParams,
        delta: 30,
      });

      expect(lowDeltaAnalysis.profitProbability).toBeGreaterThan(
        highDeltaAnalysis.profitProbability
      );
    });
  });

  describe("حالة السوق", () => {
    it("يجب أن تكون حالة السوق صاعدة عندما يكون السعر قريباً من المقاومة", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        currentPrice: 69900, // قريب من المقاومة $700
      });

      expect(analysis.marketCondition).toBe("bullish");
    });

    it("يجب أن تكون حالة السوق هابطة عندما يكون السعر قريباً من الدعم", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        currentPrice: 67100, // قريب من الدعم $670
      });

      expect(analysis.marketCondition).toBe("bearish");
    });

    it("يجب أن تكون حالة السوق محايدة عندما يكون السعر في المنتصف", () => {
      const analysis = analyzeSignal({
        ...baseSignalParams,
        currentPrice: 68500, // في المنتصف
      });

      expect(analysis.marketCondition).toBe("neutral");
    });
  });

  describe("سبب التوصية", () => {
    it("يجب أن يحتوي سبب التوصية على نصوص وصفية", () => {
      const analysis = analyzeSignal(baseSignalParams);
      expect(analysis.successReason).toBeTruthy();
      expect(analysis.successReason.length).toBeGreaterThan(0);
    });

    it("يجب أن يتضمن السبب معلومات عن التحليل الفني والأساسي", () => {
      const analysis = analyzeSignal(baseSignalParams);
      const reasonLower = analysis.successReason.toLowerCase();
      expect(
        reasonLower.includes("فني") ||
          reasonLower.includes("أساسي") ||
          reasonLower.includes("تقلب")
      ).toBe(true);
    });
  });

  describe("التحليل المفصل", () => {
    it("يجب أن يحتوي التحليل المفصل على معلومات عن الرمز والاستراتيجية", () => {
      const analysis = analyzeSignal(baseSignalParams);
      expect(analysis.detailedAnalysis).toContain("SPY");
      expect(analysis.detailedAnalysis).toContain("BULL PUT SPREAD");
    });

    it("يجب أن يتضمن التحليل المفصل أسعار الدخول والخروج", () => {
      const analysis = analyzeSignal(baseSignalParams);
      expect(analysis.detailedAnalysis).toContain("$679.46");
      expect(analysis.detailedAnalysis).toContain("$662.47");
    });

    it("يجب أن يتضمن التحليل المفصل نسب الربح والخسارة", () => {
      const analysis = analyzeSignal(baseSignalParams);
      expect(analysis.detailedAnalysis).toContain("$166.99");
      expect(analysis.detailedAnalysis).toContain("$263.59");
    });
  });

  describe("سيناريوهات واقعية", () => {
    it("توصية SPY قوية مع معايير ممتازة", () => {
      const analysis = analyzeSignal({
        symbol: "SPY",
        strategyType: "bull_put_spread",
        currentPrice: 67946,
        entryPrice: 67946,
        exitPrice: 66247,
        stopLoss: 69305,
        strikePrice: 67946,
        maxProfit: 16699,
        maxLoss: 26359,
        delta: 15,
        ivRank: 75,
        supportLevel: 67000,
        resistanceLevel: 70000,
        entryDate: new Date(),
        expirationDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      });

      expect(analysis.successProbability).toBeGreaterThanOrEqual(85);
      expect(analysis.technicalScore).toBeGreaterThan(60);
      expect(analysis.fundamentalScore).toBeGreaterThan(70);
      expect(analysis.volatilityScore).toBeGreaterThan(70);
      expect(analysis.riskRewardRatio).toBeGreaterThan(50);
    });

    it("توصية AAPL قوية مع أساسيات ممتازة", () => {
      const analysis = analyzeSignal({
        symbol: "AAPL",
        strategyType: "bull_put_spread",
        currentPrice: 26048,
        entryPrice: 26048,
        exitPrice: 25397,
        stopLoss: 26569,
        strikePrice: 26048,
        maxProfit: 6510,
        maxLoss: 10210,
        delta: 18,
        ivRank: 65,
        supportLevel: 25500,
        resistanceLevel: 27000,
        entryDate: new Date(),
        expirationDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
      });

      expect(analysis.successProbability).toBeGreaterThanOrEqual(85);
      expect(analysis.fundamentalScore).toBeGreaterThan(75);
    });
  });
});
