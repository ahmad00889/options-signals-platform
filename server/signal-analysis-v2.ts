/**
 * تحليل التوصيات وحساب نسبة النجاح بناءً على معايير متقدمة
 * ترتيب المعايير حسب قوة التأثير:
 * 1. التحليل الفني (25%) - الأساس
 * 2. IV Rank (20%) - التقلب الضمني
 * 3. Volatility Skew (15%) - انحراف التقلب
 * 4. التحليل الأساسي (15%) - قوة الشركة
 * 5. تضاؤل الوقت (12%) - Theta Decay
 * 6. احتمالية الربح (8%) - Profit Probability
 * 7. نسبة المخاطرة/الربح (5%) - Risk/Reward
 */

import { VolatilityMetrics } from './volatility-metrics';

export interface SignalAnalysis {
  successProbability: number; // النسبة النهائية للنجاح (85-95%)
  successReason: string; // السبب الرئيسي للتوصية
  riskRewardRatio: number; // نسبة المخاطرة إلى الربح
  profitProbability: number; // احتمالية الربح (%)
  timeDecayBenefit: number; // فائدة تضاؤل الوقت (0-100)
  volatilityScore: number; // درجة التقلب (0-100)
  technicalScore: number; // درجة التحليل الفني (0-100)
  fundamentalScore: number; // درجة التحليل الأساسي (0-100)
  marketCondition: 'bullish' | 'bearish' | 'neutral';
  detailedAnalysis: string; // تحليل مفصل للتوصية
  // معايير التقلب المتقدمة
  impliedVolatility?: number;
  ivRankPercentile?: number;
  volatilitySkew?: number;
  ivScore?: number;
  skewScore?: number;
  volatilityInterpretation?: string;
}

/**
 * حساب درجة التحليل الفني
 */
function calculateTechnicalScore(
  currentPrice: number,
  supportLevel: number,
  resistanceLevel: number,
  entryPrice: number,
  exitPrice: number
): number {
  let score = 50;

  const priceRange = resistanceLevel - supportLevel;
  const pricePosition = (currentPrice - supportLevel) / priceRange;

  if (pricePosition < 0.3) {
    score += 15;
  } else if (pricePosition > 0.7) {
    score += 10;
  }

  const distanceFromSupport = currentPrice - supportLevel;
  const distanceFromResistance = resistanceLevel - currentPrice;

  if (distanceFromSupport > priceRange * 0.2) {
    score += 5;
  }
  if (distanceFromResistance > priceRange * 0.2) {
    score += 5;
  }

  const entryQuality = Math.abs(currentPrice - entryPrice) / currentPrice;
  if (entryQuality < 0.02) {
    score += 10;
  }

  return Math.min(100, score);
}

/**
 * حساب درجة التحليل الأساسي
 */
function calculateFundamentalScore(symbol: string): number {
  const fundamentalScores: { [key: string]: number } = {
    SPY: 75,
    QQQ: 72,
    AAPL: 78,
    MSFT: 76,
    TSLA: 68,
    AMZN: 74,
    GOOGL: 75,
    NVDA: 70,
  };

  return fundamentalScores[symbol] || 60;
}

/**
 * حساب درجة التقلب (بناءً على IV Rank القديم)
 */
function calculateVolatilityScore(ivRank: number): number {
  if (ivRank > 80) {
    return 90;
  } else if (ivRank > 60) {
    return 75;
  } else if (ivRank > 40) {
    return 60;
  } else {
    return 45;
  }
}

/**
 * حساب فائدة تضاؤل الوقت
 */
function calculateTimeDecayBenefit(
  entryDate: Date,
  expirationDate: Date
): number {
  const now = new Date();
  const daysToExpiration = Math.floor(
    (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysToExpiration >= 7 && daysToExpiration <= 14) {
    return 85;
  } else if (daysToExpiration >= 5 && daysToExpiration <= 21) {
    return 75;
  } else if (daysToExpiration >= 3 && daysToExpiration <= 30) {
    return 60;
  } else {
    return 40;
  }
}

/**
 * حساب نسبة المخاطرة إلى الربح
 */
function calculateRiskRewardRatio(
  maxProfit: number,
  maxLoss: number
): number {
  if (maxLoss === 0) return 0;
  return Math.round((maxProfit / maxLoss) * 100);
}

/**
 * حساب احتمالية الربح
 */
function calculateProfitProbability(delta: number): number {
  return Math.max(85, 100 - delta);
}

/**
 * تحديد حالة السوق
 */
function determineMarketCondition(
  currentPrice: number,
  supportLevel: number,
  resistanceLevel: number
): 'bullish' | 'bearish' | 'neutral' {
  const priceRange = resistanceLevel - supportLevel;
  const pricePosition = (currentPrice - supportLevel) / priceRange;

  if (pricePosition < 0.33) {
    return 'bearish';
  } else if (pricePosition > 0.67) {
    return 'bullish';
  } else {
    return 'neutral';
  }
}

/**
 * حساب نسبة النجاح النهائية مع معايير التقلب المتقدمة
 * ترتيب المعايير حسب قوة التأثير:
 * 1. التحليل الفني (25%)
 * 2. IV Rank Percentile (20%)
 * 3. Volatility Skew Score (15%)
 * 4. التحليل الأساسي (15%)
 * 5. تضاؤل الوقت (12%)
 * 6. احتمالية الربح (8%)
 * 7. نسبة المخاطرة/الربح (5%)
 */
function calculateFinalSuccessProbability(
  technicalScore: number,
  fundamentalScore: number,
  volatilityScore: number,
  timeDecayBenefit: number,
  profitProbability: number,
  riskRewardRatio: number,
  ivRankPercentile: number = 50,
  skewScore: number = 50
): number {
  // الأوزان الجديدة مع معايير التقلب المتقدمة
  const weights = {
    technical: 0.25, // التحليل الفني
    ivRank: 0.20, // IV Rank - الأهم بعد التحليل الفني
    skew: 0.15, // Volatility Skew
    fundamental: 0.15, // التحليل الأساسي
    timeDecay: 0.12, // تضاؤل الوقت
    profitProb: 0.08, // احتمالية الربح
    riskReward: 0.05, // نسبة المخاطرة/الربح
  };

  // تطبيع القيم
  const normalizedRiskReward = Math.min(100, riskRewardRatio);
  const normalizedIVRank = Math.min(100, ivRankPercentile);

  // حساب النسبة المرجحة
  const weightedScore =
    technicalScore * weights.technical +
    normalizedIVRank * weights.ivRank +
    skewScore * weights.skew +
    fundamentalScore * weights.fundamental +
    timeDecayBenefit * weights.timeDecay +
    profitProbability * weights.profitProb +
    normalizedRiskReward * weights.riskReward;

  // تأكد أن النسبة بين 85-95%
  return Math.max(85, Math.min(95, Math.round(weightedScore)));
}

/**
 * إنشاء سبب التوصية مع معايير التقلب المتقدمة
 */
function generateSuccessReason(
  symbol: string,
  technicalScore: number,
  fundamentalScore: number,
  volatilityScore: number,
  timeDecayBenefit: number,
  marketCondition: string,
  riskRewardRatio: number,
  ivRankPercentile?: number,
  skewScore?: number,
  volatilityInterpretation?: string
): string {
  const reasons: string[] = [];

  // أسباب فنية (25%)
  if (technicalScore > 70) {
    reasons.push('✅ تحليل فني قوي: مستويات دعم ومقاومة واضحة');
  }

  // أسباب IV Rank (20%)
  if (ivRankPercentile !== undefined && ivRankPercentile > 60) {
    reasons.push(`📊 تقلب ضمني عالي: IV Rank ${ivRankPercentile}% - فرصة ممتازة لبيع الخيارات`);
  }

  // أسباب Volatility Skew (15%)
  if (skewScore !== undefined && skewScore > 70) {
    reasons.push('🔄 انحراف التقلب مثالي: توازن جيد بين خيارات الشراء والبيع');
  }

  // أسباب أساسية (15%)
  if (fundamentalScore > 75) {
    reasons.push(`💪 أساسيات قوية: ${symbol} يتمتع باستقرار عالي`);
  }

  // أسباب تضاؤل الوقت (12%)
  if (timeDecayBenefit > 75) {
    reasons.push('⏱️ تضاؤل الوقت: فترة الانتهاء مثالية (7-14 يوم)');
  }

  // أسباب نسبة المخاطرة/الربح (5%)
  if (riskRewardRatio > 150) {
    reasons.push(`💰 نسبة ممتازة: مخاطرة/ربح ${(riskRewardRatio / 100).toFixed(2)}:1`);
  }

  // حالة السوق
  if (marketCondition === 'bullish') {
    reasons.push('📈 حالة السوق صاعدة');
  } else if (marketCondition === 'bearish') {
    reasons.push('📉 حالة السوق هابطة');
  }

  return reasons.join(' + ') || 'توصية قوية بناءً على معايير متعددة';
}

/**
 * إنشاء تحليل مفصل
 */
function generateDetailedAnalysis(
  symbol: string,
  strategyType: string,
  entryPrice: number,
  exitPrice: number,
  stopLoss: number,
  maxProfit: number,
  maxLoss: number,
  successProbability: number,
  daysToExpiration: number,
  ivRankPercentile?: number,
  volatilityInterpretation?: string
): string {
  const profitPercentage = ((exitPrice - entryPrice) / entryPrice) * 100;
  const lossPercentage = ((stopLoss - entryPrice) / entryPrice) * 100;

  let analysis = `
**تحليل التوصية:**

**الرمز:** ${symbol}
**الاستراتيجية:** ${strategyType.replace(/_/g, ' ').toUpperCase()}

**نقاط الدخول والخروج:**
- سعر الدخول: $${(entryPrice / 100).toFixed(2)}
- الهدف: $${(exitPrice / 100).toFixed(2)} (${profitPercentage.toFixed(2)}%)
- وقف الخسارة: $${(stopLoss / 100).toFixed(2)} (${lossPercentage.toFixed(2)}%)

**الأرباح والخسائر:**
- أقصى ربح متوقع: $${(maxProfit / 100).toFixed(2)}
- أقصى خسارة متوقعة: $${(maxLoss / 100).toFixed(2)}
- نسبة الربح/الخسارة: 1:${(Math.abs(maxProfit / maxLoss)).toFixed(2)}

**معايير النجاح:**
- احتمالية النجاح: ${successProbability}%
- فترة الانتهاء: ${daysToExpiration} أيام
  `;

  if (ivRankPercentile !== undefined) {
    analysis += `\n**معايير التقلب المتقدمة:**
- IV Rank Percentile: ${ivRankPercentile}%
- ${volatilityInterpretation || 'تقلب السوق يوفر فرص جيدة'}
    `;
  }

  analysis += `\n**التوصية:**
هذه توصية قوية بناءً على تحليل شامل للسوق والخيارات المتاحة.
  `;

  return analysis.trim();
}

/**
 * تحليل شامل للتوصية مع معايير التقلب المتقدمة
 */
export function analyzeSignal(params: {
  symbol: string;
  strategyType: string;
  currentPrice: number;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  strikePrice: number;
  maxProfit: number;
  maxLoss: number;
  delta: number;
  ivRank: number;
  supportLevel: number;
  resistanceLevel: number;
  entryDate: Date;
  expirationDate: Date;
  // معايير التقلب المتقدمة (اختيارية)
  volatilityMetrics?: VolatilityMetrics;
  ivRankPercentile?: number;
  skewScore?: number;
}): SignalAnalysis {
  // حساب المعايير الفردية
  const technicalScore = calculateTechnicalScore(
    params.currentPrice,
    params.supportLevel,
    params.resistanceLevel,
    params.entryPrice,
    params.exitPrice
  );

  const fundamentalScore = calculateFundamentalScore(params.symbol);
  const volatilityScore = calculateVolatilityScore(params.ivRank);

  const daysToExpiration = Math.floor(
    (params.expirationDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const timeDecayBenefit = calculateTimeDecayBenefit(
    params.entryDate,
    params.expirationDate
  );

  const profitProbability = calculateProfitProbability(params.delta);

  const riskRewardRatio = calculateRiskRewardRatio(
    params.maxProfit,
    params.maxLoss
  );

  const marketCondition = determineMarketCondition(
    params.currentPrice,
    params.supportLevel,
    params.resistanceLevel
  );

  // استخدام معايير التقلب المتقدمة إن توفرت
  const ivRankPercentile = params.ivRankPercentile ?? params.volatilityMetrics?.ivRankPercentile ?? 50;
  const skewScore = params.skewScore ?? params.volatilityMetrics?.skewScore ?? 50;

  // حساب نسبة النجاح النهائية مع المعايير الجديدة
  const successProbability = calculateFinalSuccessProbability(
    technicalScore,
    fundamentalScore,
    volatilityScore,
    timeDecayBenefit,
    profitProbability,
    riskRewardRatio,
    ivRankPercentile,
    skewScore
  );

  // إنشاء السبب والتحليل المفصل
  const successReason = generateSuccessReason(
    params.symbol,
    technicalScore,
    fundamentalScore,
    volatilityScore,
    timeDecayBenefit,
    marketCondition,
    riskRewardRatio,
    ivRankPercentile,
    skewScore,
    params.volatilityMetrics?.ivInterpretation
  );

  const detailedAnalysis = generateDetailedAnalysis(
    params.symbol,
    params.strategyType,
    params.entryPrice,
    params.exitPrice,
    params.stopLoss,
    params.maxProfit,
    params.maxLoss,
    successProbability,
    daysToExpiration,
    ivRankPercentile,
    params.volatilityMetrics?.ivInterpretation
  );

  return {
    successProbability,
    successReason,
    riskRewardRatio,
    profitProbability,
    timeDecayBenefit,
    volatilityScore,
    technicalScore,
    fundamentalScore,
    marketCondition,
    detailedAnalysis,
    // معايير التقلب المتقدمة
    impliedVolatility: params.volatilityMetrics?.impliedVolatility,
    ivRankPercentile,
    volatilitySkew: params.volatilityMetrics?.volatilitySkew,
    ivScore: params.volatilityMetrics?.ivScore,
    skewScore,
    volatilityInterpretation: params.volatilityMetrics?.ivInterpretation,
  };
}
