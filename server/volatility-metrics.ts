/**
 * معايير التقلب المتقدمة (Advanced Volatility Metrics)
 * يتم حساب معايير التقلب الضمني (IV) وترتيبها وانحرافها
 */

export interface VolatilityMetrics {
  impliedVolatility: number; // IV كنسبة مئوية * 100 (e.g., 2500 = 25%)
  ivRankPercentile: number; // IV Percentile (0-100)
  volatilitySkew: number; // Volatility Skew * 100 (يمكن أن يكون سالب)
  ivScore: number; // درجة التقلب الضمني (0-100)
  skewScore: number; // درجة انحراف التقلب (0-100)
  ivInterpretation: string; // تفسير مستوى التقلب
  skewInterpretation: string; // تفسير انحراف التقلب
}

export interface VolatilityHistoryEntry {
  date: string; // ISO date string
  iv: number; // IV value
  ivRank: number; // IV Rank value
}

/**
 * حساب معايير التقلب بناءً على البيانات التاريخية
 */
export function calculateVolatilityMetrics(
  currentIV: number,
  ivHistory: number[],
  strikePrice: number,
  currentPrice: number,
  callIV?: number,
  putIV?: number
): VolatilityMetrics {
  // 1. حساب IV Percentile (ترتيب التقلب)
  const ivRankPercentile = calculateIVPercentile(currentIV, ivHistory);

  // 2. حساب Volatility Skew
  const volatilitySkew = calculateVolatilitySkew(
    currentPrice,
    strikePrice,
    callIV,
    putIV
  );

  // 3. حساب IV Score (درجة التقلب الضمني)
  const ivScore = calculateIVScore(currentIV, ivHistory, ivRankPercentile);

  // 4. حساب Skew Score (درجة انحراف التقلب)
  const skewScore = calculateSkewScore(volatilitySkew);

  // 5. تفسير المستويات
  const ivInterpretation = interpretIVLevel(currentIV, ivRankPercentile);
  const skewInterpretation = interpretSkewLevel(volatilitySkew);

  return {
    impliedVolatility: Math.round(currentIV * 100), // تحويل إلى نسبة مئوية * 100
    ivRankPercentile,
    volatilitySkew: Math.round(volatilitySkew * 100),
    ivScore,
    skewScore,
    ivInterpretation,
    skewInterpretation,
  };
}

/**
 * حساب IV Percentile
 * يوضح موضع التقلب الحالي مقارنة بالتاريخ
 * 0% = أقل تقلب، 100% = أعلى تقلب
 */
function calculateIVPercentile(currentIV: number, ivHistory: number[]): number {
  if (ivHistory.length === 0) return 50; // قيمة افتراضية

  const sortedHistory = [...ivHistory].sort((a, b) => a - b);
  const lowerCount = sortedHistory.filter((iv) => iv < currentIV).length;
  const percentile = (lowerCount / ivHistory.length) * 100;

  return Math.round(Math.max(0, Math.min(100, percentile)));
}

/**
 * حساب Volatility Skew
 * يوضح الفرق بين تقلب الخيارات الصاعدة والهابطة
 * Positive Skew = خيارات البيع أغلى (سوق هابط)
 * Negative Skew = خيارات الشراء أغلى (سوق صاعد)
 */
function calculateVolatilitySkew(
  currentPrice: number,
  strikePrice: number,
  callIV?: number,
  putIV?: number
): number {
  // إذا لم تكن البيانات متاحة، نحسب Skew بناءً على موضع السعر
  if (!callIV || !putIV) {
    // Skew افتراضي بناءً على moneyness
    const moneyness = currentPrice / strikePrice;
    if (moneyness > 1.05) {
      // السعر أعلى من السعر الحالي (OTM puts)
      return 0.02; // Positive skew (خيارات البيع أغلى)
    } else if (moneyness < 0.95) {
      // السعر أقل من السعر الحالي (OTM calls)
      return -0.02; // Negative skew (خيارات الشراء أغلى)
    } else {
      return 0; // لا يوجد skew
    }
  }

  // Skew = (Put IV - Call IV) / Average IV
  const avgIV = (callIV + putIV) / 2;
  return (putIV - callIV) / avgIV;
}

/**
 * حساب IV Score
 * درجة من 0-100 توضح جودة التقلب للترادة
 */
function calculateIVScore(
  currentIV: number,
  ivHistory: number[],
  ivRankPercentile: number
): number {
  if (ivHistory.length === 0) return 50;

  const avgIV = ivHistory.reduce((a, b) => a + b, 0) / ivHistory.length;
  const stdDev = Math.sqrt(
    ivHistory.reduce((sum, iv) => sum + Math.pow(iv - avgIV, 2), 0) /
      ivHistory.length
  );

  // النقاط الأساسية
  let score = 50;

  // +25 نقطة إذا كان التقلب أعلى من المتوسط
  if (currentIV > avgIV) {
    const percentAboveAvg = ((currentIV - avgIV) / avgIV) * 100;
    score += Math.min(25, percentAboveAvg / 2);
  }

  // +15 نقطة إذا كان IV Rank عالي (> 60)
  if (ivRankPercentile > 60) {
    score += 15;
  }

  // +10 نقاط إذا كان التقلب مستقراً (منخفض الانحراف المعياري)
  if (stdDev < avgIV * 0.1) {
    score += 10;
  }

  return Math.round(Math.max(0, Math.min(100, score)));
}

/**
 * حساب Skew Score
 * درجة من 0-100 توضح جودة انحراف التقلب للترادة
 */
function calculateSkewScore(volatilitySkew: number): number {
  // النقاط الأساسية
  let score = 50;

  // Skew بين 0.01 و 0.05 أو -0.01 و -0.05 هو مثالي
  const absSkew = Math.abs(volatilitySkew);

  if (absSkew >= 0.01 && absSkew <= 0.05) {
    // Skew معتدل = ممتاز
    score = 85;
  } else if (absSkew > 0.05 && absSkew <= 0.1) {
    // Skew عالي = جيد
    score = 70;
  } else if (absSkew > 0.1) {
    // Skew عالي جداً = ضعيف
    score = 40;
  } else if (absSkew < 0.01) {
    // لا يوجد skew = متوسط
    score = 60;
  }

  return Math.round(score);
}

/**
 * تفسير مستوى التقلب الضمني
 */
function interpretIVLevel(currentIV: number, ivRankPercentile: number): string {
  if (currentIV > 0.3 || ivRankPercentile > 80) {
    return "📈 تقلب عالي جداً - فرصة ممتازة لبيع الخيارات بعلاوة عالية";
  } else if (currentIV > 0.2 || ivRankPercentile > 60) {
    return "📊 تقلب عالي - فرصة جيدة لبيع الخيارات";
  } else if (currentIV > 0.15 || ivRankPercentile > 40) {
    return "📉 تقلب متوسط - ظروف عادية للترادة";
  } else {
    return "📍 تقلب منخفض - قد تكون العلاوات محدودة";
  }
}

/**
 * تفسير انحراف التقلب
 */
function interpretSkewLevel(volatilitySkew: number): string {
  const absSkew = Math.abs(volatilitySkew);

  if (volatilitySkew > 0.05) {
    return "🔴 Skew موجب عالي - خيارات البيع مكلفة (توقعات هابطة)";
  } else if (volatilitySkew > 0.01) {
    return "🟡 Skew موجب معتدل - توازن مع ميل هابط خفيف";
  } else if (volatilitySkew > -0.01) {
    return "🟢 Skew متوازن - لا يوجد انحراف واضح";
  } else if (volatilitySkew > -0.05) {
    return "🟡 Skew سالب معتدل - توازن مع ميل صاعد خفيف";
  } else {
    return "🟢 Skew سالب عالي - خيارات الشراء مكلفة (توقعات صاعدة)";
  }
}

/**
 * حساب وزن معايير التقلب في نسبة النجاح النهائية
 * ترتيب المعايير حسب قوة التأثير:
 * 1. IV Rank (25%) - الأهم
 * 2. Volatility Skew (20%)
 * 3. IV Level (15%)
 * 4. IV Stability (10%)
 * 5. Skew Consistency (5%)
 */
export function calculateVolatilityImpactScore(
  metrics: VolatilityMetrics,
  historicalSkew: number[]
): number {
  // 1. IV Rank Impact (25%)
  const ivRankImpact = (metrics.ivRankPercentile / 100) * 25;

  // 2. Volatility Skew Impact (20%)
  // Skew معتدل (0.01-0.05 أو -0.01 إلى -0.05) هو الأفضل
  const absSkew = Math.abs(metrics.volatilitySkew / 100);
  let skewImpact = 0;
  if (absSkew >= 0.01 && absSkew <= 0.05) {
    skewImpact = 20; // ممتاز
  } else if (absSkew > 0.05 && absSkew <= 0.1) {
    skewImpact = 15; // جيد
  } else if (absSkew > 0.1) {
    skewImpact = 5; // ضعيف
  } else {
    skewImpact = 10; // متوسط
  }

  // 3. IV Level Impact (15%)
  // IV عالي أفضل من IV منخفض
  const ivLevel = Math.min(metrics.impliedVolatility / 3000, 1) * 15; // تطبيع إلى 15

  // 4. IV Stability Impact (10%)
  // استقرار التقلب يعني انحراف معياري منخفض
  const ivStability = (metrics.ivScore / 100) * 10;

  // 5. Skew Consistency Impact (5%)
  // اتساق انحراف التقلب
  const skewConsistency = (metrics.skewScore / 100) * 5;

  const totalImpact = ivRankImpact + skewImpact + ivLevel + ivStability + skewConsistency;

  return Math.round(Math.max(0, Math.min(100, totalImpact)));
}

/**
 * دالة مساعدة لتوليد سجل التقلب التاريخي
 */
export function generateVolatilityHistory(
  baseIV: number,
  days: number = 30
): VolatilityHistoryEntry[] {
  const history: VolatilityHistoryEntry[] = [];
  const today = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    // محاكاة تقلب متغير بشكل واقعي
    const variation = (Math.random() - 0.5) * 0.1 * baseIV;
    const iv = Math.max(0.05, baseIV + variation);
    const ivRank = 30 + Math.random() * 40; // IV Rank عشوائي بين 30-70

    history.push({
      date: date.toISOString().split("T")[0],
      iv: Math.round(iv * 10000) / 10000,
      ivRank: Math.round(ivRank),
    });
  }

  return history;
}
