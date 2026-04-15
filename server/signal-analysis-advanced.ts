/**
 * تحليل التوصيات مع المؤشرات المتقدمة
 * دمج المؤشرات الثلاثة الجديدة مع نسبة النجاح الحالية
 *
 * الأوزان النهائية:
 * 1. التحليل الفني: 20%
 * 2. Theta (تضاؤل الوقت): 15%
 * 3. PCR Score: 15% ⭐ جديد
 * 4. IV Rank: 12%
 * 5. OI Score: 10% ⭐ جديد
 * 6. Max Pain Score: 10% ⭐ جديد
 * 7. Gamma (الأمان): 8%
 * 8. التحليل الأساسي: 5%
 * 9. Vega (الحماية من IV): 3%
 * 10. احتمالية الربح + نسبة المخاطرة: 2%
 */

import { AdvancedIndicatorsOutput } from "./advanced-indicators";
import { GreeksMetrics } from "./greeks-calculator";

export interface EnhancedSignalAnalysis {
  successProbability: number; // النسبة النهائية (0-100)
  
  // الدرجات الفردية
  technicalScore: number; // 20%
  thetaScore: number; // 15%
  pcrScore: number; // 15% - جديد
  ivRankScore: number; // 12%
  oiScore: number; // 10% - جديد
  maxPainScore: number; // 10% - جديد
  gammaScore: number; // 8%
  fundamentalScore: number; // 5%
  vegaScore: number; // 3%
  profitProbabilityScore: number; // 1%
  riskRewardScore: number; // 1%

  // تفاسير
  successReason: string; // شرح مفصل لسبب التوصية
  advancedIndicatorsInterpretation: string; // شرح المؤشرات المتقدمة
  greeksInterpretation: string; // شرح اليونانيات
  
  // معلومات إضافية
  overallStrength: "very_strong" | "strong" | "moderate" | "weak"; // قوة التوصية
  confidenceLevel: number; // 0-100 مستوى الثقة
}

/**
 * دمج المؤشرات المتقدمة مع نسبة النجاح
 */
export function analyzeSignalWithAdvancedIndicators(
  // المؤشرات الأساسية
  technicalScore: number, // 0-100
  ivRankPercentile: number, // 0-100
  fundamentalScore: number, // 0-100
  profitProbability: number, // 0-100
  riskRewardRatio: number, // 1:X
  
  // المؤشرات المتقدمة
  advancedIndicators: AdvancedIndicatorsOutput,
  
  // اليونانيات
  greeks?: {
    theta: number;
    gamma: number;
    vega: number;
    thetaScore: number;
    gammaScore: number;
    vegaScore: number;
  }
): EnhancedSignalAnalysis {
  // الأوزان الجديدة
  const weights = {
    technical: 0.2,
    theta: 0.15,
    pcr: 0.15,
    ivRank: 0.12,
    oi: 0.1,
    maxPain: 0.1,
    gamma: 0.08,
    fundamental: 0.05,
    vega: 0.03,
    profitProbability: 0.01,
    riskReward: 0.01,
  };

  // حساب درجات اليونانيات (إذا لم تُعطَ)
  const thetaScore = greeks?.thetaScore || calculateThetaScore(greeks?.theta || 0);
  const gammaScore = greeks?.gammaScore || calculateGammaScore(greeks?.gamma || 0);
  const vegaScore = greeks?.vegaScore || calculateVegaScore(greeks?.vega || 0);

  // حساب درجات إضافية
  const profitProbabilityScore = Math.min(100, profitProbability);
  const riskRewardScore = calculateRiskRewardScore(riskRewardRatio);

  // حساب النسبة النهائية
  const successProbability = Math.round(
    technicalScore * weights.technical +
    thetaScore * weights.theta +
    advancedIndicators.pcrScore * weights.pcr +
    ivRankPercentile * weights.ivRank +
    advancedIndicators.oiScore * weights.oi +
    advancedIndicators.maxPainScore * weights.maxPain +
    gammaScore * weights.gamma +
    fundamentalScore * weights.fundamental +
    vegaScore * weights.vega +
    profitProbabilityScore * weights.profitProbability +
    riskRewardScore * weights.riskReward
  );

  // تحديد قوة التوصية
  let overallStrength: "very_strong" | "strong" | "moderate" | "weak";
  if (successProbability >= 90) {
    overallStrength = "very_strong";
  } else if (successProbability >= 80) {
    overallStrength = "strong";
  } else if (successProbability >= 70) {
    overallStrength = "moderate";
  } else {
    overallStrength = "weak";
  }

  // حساب مستوى الثقة (بناءً على اتفاق المؤشرات)
  const confidenceLevel = calculateConfidenceLevel(
    technicalScore,
    advancedIndicators.pcrScore,
    advancedIndicators.oiScore,
    advancedIndicators.maxPainScore,
    ivRankPercentile
  );

  // بناء الشرح المفصل
  const successReason = buildSuccessReason(
    technicalScore,
    advancedIndicators,
    greeks,
    riskRewardRatio
  );

  // بناء شرح اليونانيات
  const greeksInterpretation = buildGreeksInterpretation(greeks);

  return {
    successProbability: Math.max(0, Math.min(100, successProbability)),
    
    // الدرجات الفردية
    technicalScore,
    thetaScore,
    pcrScore: advancedIndicators.pcrScore,
    ivRankScore: ivRankPercentile,
    oiScore: advancedIndicators.oiScore,
    maxPainScore: advancedIndicators.maxPainScore,
    gammaScore,
    fundamentalScore,
    vegaScore,
    profitProbabilityScore,
    riskRewardScore,

    // التفاسير
    successReason,
    advancedIndicatorsInterpretation:
      advancedIndicators.advancedIndicatorsInterpretation,
    greeksInterpretation,
    
    // معلومات إضافية
    overallStrength,
    confidenceLevel,
  };
}

/**
 * حساب درجة Theta
 */
function calculateThetaScore(theta: number): number {
  // Theta موجب = جيد (تضاؤل الوقت يعمل لصالحنا)
  // كل 0.01 theta = 1 نقطة (max 100)
  const score = Math.min(100, Math.abs(theta) * 100);
  return theta > 0 ? score : Math.max(0, 50 - score / 2);
}

/**
 * حساب درجة Gamma
 */
function calculateGammaScore(gamma: number): number {
  // Gamma منخفض = آمن (Delta لا يتغير بسرعة)
  // Gamma عالي = خطر (Delta يتغير بسرعة)
  // نريد Gamma منخفض = درجة عالية
  if (gamma < 0.01) return 100;
  if (gamma < 0.02) return 80;
  if (gamma < 0.05) return 60;
  if (gamma < 0.1) return 40;
  return 20;
}

/**
 * حساب درجة Vega
 */
function calculateVegaScore(vega: number): number {
  // Vega موجب = حماية من ارتفاع IV
  // Vega سالب = عرضة لارتفاع IV
  // نريد Vega موجب = درجة عالية
  const score = Math.min(100, Math.abs(vega) * 100);
  return vega > 0 ? score : Math.max(0, 50 - score / 2);
}

/**
 * حساب درجة نسبة المخاطرة/الربح
 */
function calculateRiskRewardScore(ratio: number): number {
  // نسبة جيدة = 1:2 أو أفضل
  // 1:2 = 100 نقطة
  // 1:1 = 50 نقطة
  // أقل من 1:1 = منخفض
  if (ratio >= 2) return 100;
  if (ratio >= 1.5) return 80;
  if (ratio >= 1) return 60;
  if (ratio >= 0.5) return 30;
  return 10;
}

/**
 * حساب مستوى الثقة (اتفاق المؤشرات)
 */
function calculateConfidenceLevel(
  technicalScore: number,
  pcrScore: number,
  oiScore: number,
  maxPainScore: number,
  ivRankScore: number
): number {
  // إذا اتفقت جميع المؤشرات = ثقة عالية
  // إذا اختلفت = ثقة منخفضة
  
  const scores = [technicalScore, pcrScore, oiScore, maxPainScore, ivRankScore];
  const average = scores.reduce((a, b) => a + b) / scores.length;
  
  // حساب الانحراف المعياري
  const variance =
    scores.reduce((sum, score) => sum + Math.pow(score - average, 2), 0) /
    scores.length;
  const stdDev = Math.sqrt(variance);
  
  // كلما كان الانحراف المعياري أقل، كلما كانت الثقة أعلى
  // stdDev = 0 = 100 ثقة
  // stdDev = 50 = 0 ثقة
  const confidence = Math.max(0, 100 - stdDev * 2);
  
  return Math.round(confidence);
}

/**
 * بناء شرح مفصل لسبب التوصية
 */
function buildSuccessReason(
  technicalScore: number,
  advancedIndicators: AdvancedIndicatorsOutput,
  greeks: any,
  riskRewardRatio: number
): string {
  const reasons: string[] = [];

  // التحليل الفني
  if (technicalScore >= 80) {
    reasons.push("📊 التحليل الفني قوي جداً");
  } else if (technicalScore >= 60) {
    reasons.push("📊 التحليل الفني جيد");
  }

  // PCR
  if (advancedIndicators.pcrInterpretation === "bullish") {
    reasons.push(`📈 نسبة الشراء/البيع تشير لصعود (PCR: ${advancedIndicators.putCallRatio})`);
  } else if (advancedIndicators.pcrInterpretation === "bearish") {
    reasons.push(`📉 نسبة الشراء/البيع تشير لهبوط (PCR: ${advancedIndicators.putCallRatio})`);
  }

  // OI & Volume
  if (advancedIndicators.oiScore >= 80) {
    reasons.push("💪 الفائدة المفتوحة عالية - ثقة عالية");
  } else if (advancedIndicators.oiScore >= 60) {
    reasons.push("✅ الفائدة المفتوحة جيدة");
  }

  // Max Pain
  if (advancedIndicators.maxPainDirection === "up") {
    reasons.push(
      `🎯 Max Pain يشير للصعود (${advancedIndicators.maxPainPercentage / 100}%)`
    );
  } else if (advancedIndicators.maxPainDirection === "down") {
    reasons.push(
      `🎯 Max Pain يشير للهبوط (${advancedIndicators.maxPainPercentage / 100}%)`
    );
  }

  // نسبة المخاطرة/الربح
  if (riskRewardRatio >= 2) {
    reasons.push(`💰 نسبة مخاطرة/ربح ممتازة (1:${riskRewardRatio.toFixed(1)})`);
  } else if (riskRewardRatio >= 1.5) {
    reasons.push(`💰 نسبة مخاطرة/ربح جيدة (1:${riskRewardRatio.toFixed(1)})`);
  }

  // اليونانيات
  if (greeks?.thetaScore >= 80) {
    reasons.push("⏰ تضاؤل الوقت يعمل لصالحنا");
  }

  if (greeks?.gammaScore >= 80) {
    reasons.push("🛡️ الدلتا آمنة - لن تتغير بسرعة");
  }

  return reasons.join(" | ");
}

/**
 * بناء شرح اليونانيات
 */
function buildGreeksInterpretation(greeks: any): string {
  if (!greeks) return "لا توجد بيانات يونانيات";

  const parts: string[] = [];

  if (greeks.theta > 0) {
    parts.push(`✅ Theta موجب: تضاؤل الوقت يعمل لصالحنا`);
  } else {
    parts.push(`⚠️ Theta سالب: تضاؤل الوقت يعمل ضدنا`);
  }

  if (greeks.gamma < 0.02) {
    parts.push(`✅ Gamma منخفض: الدلتا آمنة`);
  } else {
    parts.push(`⚠️ Gamma عالي: الدلتا قد تتغير بسرعة`);
  }

  if (greeks.vega > 0) {
    parts.push(`✅ Vega موجب: محمية من ارتفاع IV`);
  } else {
    parts.push(`⚠️ Vega سالب: عرضة لارتفاع IV`);
  }

  return parts.join(" | ");
}

/**
 * دالة مساعدة لتحويل النسبة إلى نص
 */
export function getStrengthLabel(
  strength: "very_strong" | "strong" | "moderate" | "weak"
): string {
  switch (strength) {
    case "very_strong":
      return "قوية جداً 💪";
    case "strong":
      return "قوية ✅";
    case "moderate":
      return "متوسطة ⚠️";
    case "weak":
      return "ضعيفة ❌";
  }
}
