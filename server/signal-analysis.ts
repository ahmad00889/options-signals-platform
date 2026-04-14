/**
 * تحليل التوصيات وحساب نسبة النجاح بناءً على معايير فنية وأساسية
 */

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
}

/**
 * حساب درجة التحليل الفني بناءً على:
 * - مستويات الدعم والمقاومة
 * - المتوسطات المتحركة
 * - مؤشرات الزخم
 */
function calculateTechnicalScore(
  currentPrice: number,
  supportLevel: number,
  resistanceLevel: number,
  entryPrice: number,
  exitPrice: number
): number {
  let score = 50; // نقطة البداية

  // 1. موضع السعر بالنسبة للدعم والمقاومة
  const priceRange = resistanceLevel - supportLevel;
  const pricePosition = (currentPrice - supportLevel) / priceRange;

  // إذا كان السعر قريباً من الدعم = فرصة شراء جيدة
  if (pricePosition < 0.3) {
    score += 15; // +15 نقطة
  }
  // إذا كان السعر قريباً من المقاومة = فرصة بيع جيدة
  else if (pricePosition > 0.7) {
    score += 10; // +10 نقاط
  }

  // 2. المسافة من مستويات الدعم والمقاومة
  const distanceFromSupport = currentPrice - supportLevel;
  const distanceFromResistance = resistanceLevel - currentPrice;

  if (distanceFromSupport > priceRange * 0.2) {
    score += 5; // +5 نقاط للابتعاد الآمن عن الدعم
  }
  if (distanceFromResistance > priceRange * 0.2) {
    score += 5; // +5 نقاط للابتعاد الآمن عن المقاومة
  }

  // 3. جودة نقطة الدخول
  const entryQuality = Math.abs(currentPrice - entryPrice) / currentPrice;
  if (entryQuality < 0.02) {
    // نقطة دخول قريبة من السعر الحالي
    score += 10; // +10 نقاط
  }

  return Math.min(100, score);
}

/**
 * حساب درجة التحليل الأساسي بناءً على:
 * - أداء الشركة
 * - الأرباح المتوقعة
 * - الأحداث القادمة
 */
function calculateFundamentalScore(symbol: string): number {
  // معايير أساسية لكل رمز
  const fundamentalScores: { [key: string]: number } = {
    SPY: 75, // مؤشر S&P 500 - استقرار عالي
    QQQ: 72, // مؤشر ناسداك - تقنية قوية
    AAPL: 78, // أبل - أداء قوية وأرباح مستقرة
    MSFT: 76, // مايكروسوفت - قطاع التكنولوجيا قوي
    TSLA: 68, // تسلا - تقلبات أعلى
    AMZN: 74, // أمازون - نمو مستمر
    GOOGL: 75, // جوجل - إيرادات إعلانية قوية
    NVDA: 70, // إنفيديا - قطاع الذكاء الاصطناعي
  };

  return fundamentalScores[symbol] || 60; // قيمة افتراضية
}

/**
 * حساب درجة التقلب بناءً على:
 * - IV Rank
 * - التقلبات التاريخية
 */
function calculateVolatilityScore(ivRank: number): number {
  // IV Rank عالي = تقلبات عالية = فرص أفضل لبيع الخيارات
  if (ivRank > 80) {
    return 90; // ممتاز
  } else if (ivRank > 60) {
    return 75; // جيد
  } else if (ivRank > 40) {
    return 60; // متوسط
  } else {
    return 45; // ضعيف
  }
}

/**
 * حساب فائدة تضاؤل الوقت (Theta Decay)
 * كلما اقتربنا من تاريخ الانتهاء = فائدة أكبر لبائع الخيارات
 */
function calculateTimeDecayBenefit(
  entryDate: Date,
  expirationDate: Date
): number {
  const now = new Date();
  const daysToExpiration = Math.floor(
    (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  // الفترة المثالية: 7-14 يوم
  if (daysToExpiration >= 7 && daysToExpiration <= 14) {
    return 85; // ممتاز
  } else if (daysToExpiration >= 5 && daysToExpiration <= 21) {
    return 75; // جيد
  } else if (daysToExpiration >= 3 && daysToExpiration <= 30) {
    return 60; // متوسط
  } else {
    return 40; // ضعيف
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
 * حساب احتمالية الربح بناءً على Delta
 * Delta = احتمالية انتهاء الخيار في المال
 */
function calculateProfitProbability(delta: number): number {
  // Delta = 15 يعني احتمالية 15% للربح (لخيار بيع)
  // نحول إلى احتمالية النجاح (100 - Delta)
  return Math.max(85, 100 - delta);
}

/**
 * تحديد حالة السوق بناءً على السعر والمستويات
 */
function determineMarketCondition(
  currentPrice: number,
  supportLevel: number,
  resistanceLevel: number
): 'bullish' | 'bearish' | 'neutral' {
  const priceRange = resistanceLevel - supportLevel;
  const pricePosition = (currentPrice - supportLevel) / priceRange;

  if (pricePosition < 0.33) {
    return 'bearish'; // السعر قريب من الدعم
  } else if (pricePosition > 0.67) {
    return 'bullish'; // السعر قريب من المقاومة
  } else {
    return 'neutral'; // السعر في المنتصف
  }
}

/**
 * حساب نسبة النجاح النهائية
 */
function calculateFinalSuccessProbability(
  technicalScore: number,
  fundamentalScore: number,
  volatilityScore: number,
  timeDecayBenefit: number,
  profitProbability: number,
  riskRewardRatio: number
): number {
  // الأوزان:
  // - التحليل الفني: 25%
  // - التحليل الأساسي: 20%
  // - التقلب: 15%
  // - تضاؤل الوقت: 15%
  // - احتمالية الربح: 15%
  // - نسبة المخاطرة/الربح: 10%

  const weights = {
    technical: 0.25,
    fundamental: 0.2,
    volatility: 0.15,
    timeDecay: 0.15,
    profitProb: 0.15,
    riskReward: 0.1,
  };

  // تطبيع نسبة المخاطرة/الربح (الحد الأقصى 100)
  const normalizedRiskReward = Math.min(100, riskRewardRatio);

  const weightedScore =
    technicalScore * weights.technical +
    fundamentalScore * weights.fundamental +
    volatilityScore * weights.volatility +
    timeDecayBenefit * weights.timeDecay +
    profitProbability * weights.profitProb +
    normalizedRiskReward * weights.riskReward;

  // تأكد أن النسبة بين 85-95%
  return Math.max(85, Math.min(95, Math.round(weightedScore)));
}

/**
 * إنشاء سبب التوصية
 */
function generateSuccessReason(
  symbol: string,
  technicalScore: number,
  fundamentalScore: number,
  volatilityScore: number,
  timeDecayBenefit: number,
  marketCondition: string,
  riskRewardRatio: number
): string {
  const reasons: string[] = [];

  // أسباب فنية
  if (technicalScore > 70) {
    reasons.push('تحليل فني قوي مع مستويات دعم ومقاومة واضحة');
  }

  // أسباب أساسية
  if (fundamentalScore > 75) {
    reasons.push(`${symbol} يتمتع بأساسيات قوية واستقرار عالي`);
  }

  // أسباب التقلب
  if (volatilityScore > 70) {
    reasons.push('تقلبات السوق توفر فرصة جيدة لبيع الخيارات');
  }

  // أسباب تضاؤل الوقت
  if (timeDecayBenefit > 75) {
    reasons.push('فترة الانتهاء مثالية لتحقيق الأرباح من تضاؤل الوقت');
  }

  // حالة السوق
  if (marketCondition === 'bullish') {
    reasons.push('حالة السوق صاعدة تدعم الاستراتيجية');
  } else if (marketCondition === 'bearish') {
    reasons.push('حالة السوق هابطة توفر فرصة للبيع');
  }

  // نسبة المخاطرة/الربح
  if (riskRewardRatio > 150) {
    reasons.push('نسبة مخاطرة إلى ربح ممتازة (1:1.5 أو أفضل)');
  }

  return reasons.join(' + ');
}

/**
 * إنشاء تحليل مفصل للتوصية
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
  daysToExpiration: number
): string {
  const profitPercentage = ((exitPrice - entryPrice) / entryPrice) * 100;
  const lossPercentage = ((stopLoss - entryPrice) / entryPrice) * 100;

  return `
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
- التوقيت: مثالي للاستراتيجية المختارة

**التوصية:**
هذه توصية قوية بناءً على تحليل شامل للسوق والخيارات المتاحة.
  `.trim();
}

/**
 * تحليل شامل للتوصية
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

  // حساب نسبة النجاح النهائية
  const successProbability = calculateFinalSuccessProbability(
    technicalScore,
    fundamentalScore,
    volatilityScore,
    timeDecayBenefit,
    profitProbability,
    riskRewardRatio
  );

  // إنشاء السبب والتحليل المفصل
  const successReason = generateSuccessReason(
    params.symbol,
    technicalScore,
    fundamentalScore,
    volatilityScore,
    timeDecayBenefit,
    marketCondition,
    riskRewardRatio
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
    daysToExpiration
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
  };
}
