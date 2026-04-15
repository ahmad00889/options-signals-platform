/**
 * تحليل التوصيات مع معايير اليونانيات
 * الأوزان المحدثة:
 * 1. التحليل الفني: 25%
 * 2. Theta (تضاؤل الوقت): 20% ⭐ جديد
 * 3. IV Rank: 15%
 * 4. Gamma (الأمان): 12% ⭐ جديد
 * 5. التحليل الأساسي: 12%
 * 6. Vega (الحماية من IV): 10% ⭐ جديد
 * 7. احتمالية الربح: 4%
 * 8. نسبة المخاطرة/الربح: 2%
 */

import { GreeksMetrics, calculateGreeksImpactScore } from './greeks-calculator';

export interface SignalAnalysisWithGreeks {
  successProbability: number; // النسبة النهائية (0-100)
  technicalScore: number; // 25%
  thetaScore: number; // 20%
  ivRankScore: number; // 15%
  gammaScore: number; // 12%
  fundamentalScore: number; // 12%
  vegaScore: number; // 10%
  profitProbabilityScore: number; // 4%
  riskRewardScore: number; // 2%
  greeksImpactScore: number; // تأثير اليونانيات الإجمالي
  successReason: string; // شرح مفصل
  greeksInterpretation: string; // شرح اليونانيات
}

/**
 * حساب نسبة النجاح مع معايير اليونانيات
 */
export function analyzeSignalWithGreeks(
  technicalScore: number, // 0-100
  ivRankPercentile: number, // 0-100
  fundamentalScore: number, // 0-100
  profitProbability: number, // 0-100
  riskRewardRatio: number, // 1:X
  greeks: GreeksMetrics,
  volatilitySkew: number = 0 // -1 to 1
): SignalAnalysisWithGreeks {
  // الأوزان
  const weights = {
    technical: 0.25,
    theta: 0.2,
    ivRank: 0.15,
    gamma: 0.12,
    fundamental: 0.12,
    vega: 0.1,
    profitProbability: 0.04,
    riskReward: 0.02,
  };

  // حساب الدرجات الفردية
  const technicalScore_normalized = Math.min(100, technicalScore);
  const thetaScore_normalized = greeks.thetaScore;
  const ivRankScore_normalized = ivRankPercentile;
  const gammaScore_normalized = greeks.gammaScore;
  const fundamentalScore_normalized = Math.min(100, fundamentalScore);
  const vegaScore_normalized = greeks.vegaScore;
  const profitProbabilityScore_normalized = Math.min(100, profitProbability);
  const riskRewardScore_normalized = Math.min(100, Math.min(riskRewardRatio * 20, 100)); // تحويل النسبة إلى درجة

  // حساب النسبة المرجحة
  const successProbability = Math.round(
    technicalScore_normalized * weights.technical +
      thetaScore_normalized * weights.theta +
      ivRankScore_normalized * weights.ivRank +
      gammaScore_normalized * weights.gamma +
      fundamentalScore_normalized * weights.fundamental +
      vegaScore_normalized * weights.vega +
      profitProbabilityScore_normalized * weights.profitProbability +
      riskRewardScore_normalized * weights.riskReward
  );

  // حساب تأثير اليونانيات الإجمالي
  const greeksImpactScore = calculateGreeksImpactScore(greeks);

  // توليد سبب التوصية
  const successReason = generateSuccessReason({
    technicalScore: technicalScore_normalized,
    thetaScore: thetaScore_normalized,
    ivRankScore: ivRankScore_normalized,
    gammaScore: gammaScore_normalized,
    fundamentalScore: fundamentalScore_normalized,
    vegaScore: vegaScore_normalized,
    profitProbability: profitProbabilityScore_normalized,
    riskRewardRatio,
    greeks,
    successProbability,
  });

  return {
    successProbability: Math.max(10, Math.min(100, successProbability)),
    technicalScore: technicalScore_normalized,
    thetaScore: thetaScore_normalized,
    ivRankScore: ivRankScore_normalized,
    gammaScore: gammaScore_normalized,
    fundamentalScore: fundamentalScore_normalized,
    vegaScore: vegaScore_normalized,
    profitProbabilityScore: profitProbabilityScore_normalized,
    riskRewardScore: riskRewardScore_normalized,
    greeksImpactScore,
    successReason,
    greeksInterpretation: greeks.interpretation,
  };
}

interface ReasonInput {
  technicalScore: number;
  thetaScore: number;
  ivRankScore: number;
  gammaScore: number;
  fundamentalScore: number;
  vegaScore: number;
  profitProbability: number;
  riskRewardRatio: number;
  greeks: GreeksMetrics;
  successProbability: number;
}

/**
 * توليد شرح مفصل لسبب التوصية
 */
function generateSuccessReason(input: ReasonInput): string {
  const reasons: string[] = [];

  // التحليل الفني
  if (input.technicalScore >= 80) {
    reasons.push('📊 التحليل الفني قوي جداً: السعر في موضع مثالي');
  } else if (input.technicalScore >= 60) {
    reasons.push('📊 التحليل الفني جيد: السعر قريب من المستويات المهمة');
  }

  // Theta (الأهم للبائع)
  if (input.thetaScore >= 80) {
    reasons.push('⏰ Theta ممتاز: تحسن يومي في الصفقة - مثالي للبائع');
  } else if (input.thetaScore >= 60) {
    reasons.push('⏰ Theta جيد: تحسن معتدل بمرور الوقت');
  }

  // IV Rank
  if (input.ivRankScore >= 70) {
    reasons.push('🔥 IV مرتفع: علاوة جيدة متاحة للبائع');
  } else if (input.ivRankScore >= 40) {
    reasons.push('🔥 IV معتدل: علاوة معقولة متاحة');
  }

  // Gamma (الأمان)
  if (input.gammaScore >= 80) {
    reasons.push('🛡️ Gamma آمن: Delta مستقر - أقل خطورة من الانفجارات السعرية');
  } else if (input.gammaScore >= 60) {
    reasons.push('🛡️ Gamma معتدل: Delta متوازن');
  }

  // Vega (الحماية من IV)
  if (input.vegaScore >= 70) {
    reasons.push('🔒 Vega محمي: محمي من تغيرات التقلب المفاجئة');
  } else if (input.vegaScore >= 50) {
    reasons.push('🔒 Vega متوازن: حساسية معتدلة لتغيرات IV');
  }

  // التحليل الأساسي
  if (input.fundamentalScore >= 70) {
    reasons.push('💪 الأساسيات قوية: الشركة في وضع جيد');
  }

  // احتمالية الربح
  if (input.profitProbability >= 80) {
    reasons.push(`✅ احتمالية الربح عالية جداً: ${input.profitProbability}%`);
  } else if (input.profitProbability >= 70) {
    reasons.push(`✅ احتمالية الربح جيدة: ${input.profitProbability}%`);
  }

  // نسبة المخاطرة/الربح
  if (input.riskRewardRatio >= 2) {
    reasons.push(`💰 نسبة المخاطرة/الربح ممتازة: 1:${input.riskRewardRatio.toFixed(2)}`);
  } else if (input.riskRewardRatio >= 1.5) {
    reasons.push(`💰 نسبة المخاطرة/الربح جيدة: 1:${input.riskRewardRatio.toFixed(2)}`);
  }

  // الخلاصة
  if (input.successProbability >= 85) {
    reasons.push(
      `\n🎯 الخلاصة: توصية قوية جداً بنسبة نجاح ${input.successProbability}% - جميع المعايير تشير للنجاح`
    );
  } else if (input.successProbability >= 75) {
    reasons.push(
      `\n🎯 الخلاصة: توصية قوية بنسبة نجاح ${input.successProbability}% - معظم المعايير إيجابية`
    );
  } else if (input.successProbability >= 65) {
    reasons.push(
      `\n🎯 الخلاصة: توصية معقولة بنسبة نجاح ${input.successProbability}% - بعض المعايير قوية`
    );
  }

  return reasons.join('\n');
}

/**
 * ترتيب المعايير حسب قوة التأثير
 */
export function getRankedCriteria(analysis: SignalAnalysisWithGreeks): Array<{
  name: string;
  score: number;
  weight: number;
  impact: string;
}> {
  return [
    {
      name: 'التحليل الفني',
      score: analysis.technicalScore,
      weight: 0.25,
      impact: 'قوي جداً',
    },
    {
      name: 'Theta (تضاؤل الوقت)',
      score: analysis.thetaScore,
      weight: 0.2,
      impact: 'قوي',
    },
    {
      name: 'IV Rank',
      score: analysis.ivRankScore,
      weight: 0.15,
      impact: 'قوي',
    },
    {
      name: 'Gamma (الأمان)',
      score: analysis.gammaScore,
      weight: 0.12,
      impact: 'متوسط',
    },
    {
      name: 'التحليل الأساسي',
      score: analysis.fundamentalScore,
      weight: 0.12,
      impact: 'متوسط',
    },
    {
      name: 'Vega (الحماية من IV)',
      score: analysis.vegaScore,
      weight: 0.1,
      impact: 'متوسط',
    },
    {
      name: 'احتمالية الربح',
      score: analysis.profitProbabilityScore,
      weight: 0.04,
      impact: 'خفيف',
    },
    {
      name: 'نسبة المخاطرة/الربح',
      score: analysis.riskRewardScore,
      weight: 0.02,
      impact: 'خفيف',
    },
  ].sort((a, b) => b.weight - a.weight);
}
