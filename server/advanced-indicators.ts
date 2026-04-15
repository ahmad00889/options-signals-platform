/**
 * Advanced Indicators Calculator
 * حساب المؤشرات المتقدمة الثلاثة:
 * 1. Put/Call Ratio (PCR) - نسبة الشراء إلى البيع
 * 2. Open Interest & Volume - الفائدة المفتوحة وحجم التداول
 * 3. Max Pain - نظرية الألم الأقصى
 */

export interface AdvancedIndicatorsInput {
  // Put/Call Ratio
  totalPutVolume: number; // إجمالي حجم تداول Put
  totalCallVolume: number; // إجمالي حجم تداول Call
  totalPutOpenInterest: number; // إجمالي الفائدة المفتوحة للـ Put
  totalCallOpenInterest: number; // إجمالي الفائدة المفتوحة للـ Call

  // Current price and strikes
  currentPrice: number; // السعر الحالي
  strikePrice: number; // سعر الإضراب
  expirationDate: Date; // تاريخ الانتهاء

  // Market data
  marketSentiment?: "bullish" | "bearish" | "neutral"; // معنويات السوق
  historicalVolatility?: number; // التقلب التاريخي
}

export interface AdvancedIndicatorsOutput {
  // Put/Call Ratio
  putCallRatio: number; // PCR (مثلاً 1.2)
  pcrInterpretation: "bullish" | "bearish" | "neutral"; // تفسير PCR
  pcrScore: number; // درجة من 0-100

  // Open Interest & Volume
  callOpenInterest: number;
  putOpenInterest: number;
  callVolume: number;
  putVolume: number;
  totalOpenInterest: number;
  oiVolumeRatio: number; // نسبة OI/Volume
  oiScore: number; // درجة من 0-100
  volumeScore: number; // درجة من 0-100

  // Max Pain
  maxPain: number; // سعر Max Pain
  maxPainDistance: number; // المسافة من السعر الحالي
  maxPainPercentage: number; // نسبة المسافة
  maxPainDirection: "up" | "down" | "neutral"; // الاتجاه
  maxPainScore: number; // درجة من 0-100

  // Combined score
  advancedIndicatorsScore: number; // درجة مركبة من 0-100
  advancedIndicatorsInterpretation: string; // تفسير شامل
}

/**
 * حساب Put/Call Ratio (PCR)
 * PCR = Total Put Volume / Total Call Volume
 *
 * التفسير:
 * - PCR < 0.7: Bullish (الشراء أقل من البيع = توقع صعود)
 * - PCR 0.7-1.3: Neutral (متوازن)
 * - PCR > 1.3: Bearish (الشراء أكثر من البيع = توقع هبوط)
 */
export function calculatePutCallRatio(
  totalPutVolume: number,
  totalCallVolume: number
): {
  ratio: number;
  interpretation: "bullish" | "bearish" | "neutral";
  score: number;
} {
  // تجنب القسمة على صفر
  if (totalCallVolume === 0) {
    return {
      ratio: totalPutVolume > 0 ? 999 : 1,
      interpretation: "neutral",
      score: 50,
    };
  }

  const ratio = totalPutVolume / totalCallVolume;

  // تحديد التفسير
  let interpretation: "bullish" | "bearish" | "neutral";
  let score: number;

  if (ratio < 0.7) {
    // Bullish: أقل شراء = توقع صعود
    interpretation = "bullish";
    // كلما انخفض PCR عن 0.7، كلما كانت الدرجة أعلى
    // PCR 0.7 = 50، PCR 0 = 100
    score = Math.min(100, Math.round(50 + ((0.7 - ratio) / 0.7) * 50));
  } else if (ratio > 1.3) {
    // Bearish: أكثر شراء = توقع هبوط
    interpretation = "bearish";
    // كلما ارتفع PCR عن 1.3، كلما كانت الدرجة أعلى
    // PCR 1.3 = 50، PCR 3+ = 100
    score = Math.min(100, Math.round(50 + Math.min(50, ((ratio - 1.3) / 1.3) * 50)));
  } else {
    // Neutral: متوازن
    interpretation = "neutral";
    score = 50;
  }

  return {
    ratio: Math.round(ratio * 1000) / 1000,
    interpretation,
    score,
  };
}

/**
 * حساب Open Interest & Volume Scores
 *
 * OI Score:
 * - OI عالي = ثقة عالية في السوق = درجة عالية
 * - OI منخفض = ثقة منخفضة = درجة منخفضة
 *
 * Volume Score:
 * - Volume عالي = نشاط عالي = درجة عالية
 * - Volume منخفض = نشاط منخفض = درجة منخفضة
 */
export function calculateOpenInterestAndVolume(
  callOpenInterest: number,
  putOpenInterest: number,
  callVolume: number,
  putVolume: number
): {
  totalOpenInterest: number;
  oiVolumeRatio: number;
  oiScore: number;
  volumeScore: number;
} {
  const totalOpenInterest = callOpenInterest + putOpenInterest;
  const totalVolume = callVolume + putVolume;

  // حساب نسبة OI/Volume
  // نسبة عالية = ثقة عالية (OI مرتفع نسبة للـ Volume)
  const oiVolumeRatio =
    totalVolume > 0 ? Math.round((totalOpenInterest / totalVolume) * 100) : 0;

  // OI Score: بناءً على إجمالي OI
  // نستخدم معايير نموذجية:
  // - OI > 100,000 = 100 نقطة
  // - OI > 50,000 = 80 نقطة
  // - OI > 10,000 = 60 نقطة
  // - OI < 10,000 = 40 نقطة
  let oiScore = 40;
  if (totalOpenInterest > 100000) {
    oiScore = 100;
  } else if (totalOpenInterest > 50000) {
    oiScore = 80;
  } else if (totalOpenInterest > 10000) {
    oiScore = 60;
  }

  // Volume Score: بناءً على إجمالي Volume
  // - Volume > 100,000 = 100 نقطة
  // - Volume > 50,000 = 80 نقطة
  // - Volume > 10,000 = 60 نقطة
  // - Volume < 10,000 = 40 نقطة
  let volumeScore = 40;
  if (totalVolume > 100000) {
    volumeScore = 100;
  } else if (totalVolume > 50000) {
    volumeScore = 80;
  } else if (totalVolume > 10000) {
    volumeScore = 60;
  }

  return {
    totalOpenInterest,
    oiVolumeRatio,
    oiScore,
    volumeScore,
  };
}

/**
 * حساب Max Pain
 *
 * Max Pain هو السعر الذي يسبب أقصى خسارة للمستثمرين عند انتهاء الصلاحية
 * يُحسب بناءً على:
 * 1. توزيع الفائدة المفتوحة على مختلف الأسعار
 * 2. السعر الذي يؤدي لأقصى خسارة للـ Call و Put معاً
 *
 * في هذا التطبيق، سنستخدم نموذج مبسط:
 * - Max Pain يميل إلى أن يكون بالقرب من أكبر تركيز OI
 * - نحسبه بناءً على نسبة Call/Put OI
 */
export function calculateMaxPain(
  currentPrice: number,
  strikePrice: number,
  callOpenInterest: number,
  putOpenInterest: number,
  daysToExpiration: number
): {
  maxPain: number;
  maxPainDistance: number;
  maxPainPercentage: number;
  maxPainDirection: "up" | "down" | "neutral";
  maxPainScore: number;
} {
  // نسبة Call/Put OI
  const oiRatio = callOpenInterest > 0 ? putOpenInterest / callOpenInterest : 1;

  // حساب Max Pain بناءً على OI Ratio
  // إذا كان هناك أكثر Put OI = Max Pain يميل للهبوط
  // إذا كان هناك أكثر Call OI = Max Pain يميل للصعود
  let maxPain = strikePrice;

  if (oiRatio > 1.2) {
    // أكثر Put OI = توقع هبوط
    // Max Pain يميل للهبوط بنسبة تصل إلى 3% من السعر الحالي
    const downwardPressure =
      ((currentPrice * (oiRatio - 1) * 0.03) / 1.2);
    maxPain = Math.round(strikePrice - downwardPressure);
  } else if (oiRatio < 0.8) {
    // أكثر Call OI = توقع صعود
    // Max Pain يميل للصعود بنسبة تصل إلى 3% من السعر الحالي
    const upwardPressure =
      ((currentPrice * (1 - oiRatio) * 0.03) / 0.8);
    maxPain = Math.round(strikePrice + upwardPressure);
  }

  // حساب المسافة والنسبة
  const maxPainDistance = maxPain - currentPrice;
  const maxPainPercentage = Math.round(
    (maxPainDistance / currentPrice) * 10000
  ); // * 100 للنسبة المئوية

  // تحديد الاتجاه
  let maxPainDirection: "up" | "down" | "neutral";
  if (Math.abs(maxPainDistance) < currentPrice * 0.005) {
    // أقل من 0.5% = محايد
    maxPainDirection = "neutral";
  } else if (maxPainDistance > 0) {
    maxPainDirection = "up";
  } else {
    maxPainDirection = "down";
  }

  // حساب Max Pain Score
  // درجة عالية إذا كان Max Pain قريب من السعر الحالي (أقل عدم يقين)
  // درجة منخفضة إذا كان بعيد (عدم يقين أكثر)
  const distancePercentage = Math.abs(maxPainPercentage) / 100; // تحويل إلى نسبة مئوية
  let maxPainScore = Math.max(0, 100 - distancePercentage * 50); // كل 2% بعد = -1 نقطة

  // تعديل بناءً على DTE (Days To Expiration)
  // كلما اقتربنا من الانتهاء، كلما زادت أهمية Max Pain
  if (daysToExpiration < 7) {
    maxPainScore = Math.min(100, maxPainScore * 1.2);
  } else if (daysToExpiration > 30) {
    maxPainScore = Math.max(0, maxPainScore * 0.8);
  }

  return {
    maxPain,
    maxPainDistance,
    maxPainPercentage,
    maxPainDirection,
    maxPainScore: Math.round(maxPainScore),
  };
}

/**
 * حساب Advanced Indicators Score الكلي
 *
 * الأوزان:
 * - PCR Score: 35% (الأهم - يحدد الاتجاه)
 * - OI Score: 30% (يحدد الثقة)
 * - Volume Score: 20% (يحدد النشاط)
 * - Max Pain Score: 15% (يحدد المستوى المتوقع)
 */
export function calculateAdvancedIndicatorsScore(
  pcrScore: number,
  oiScore: number,
  volumeScore: number,
  maxPainScore: number
): number {
  const combinedScore =
    pcrScore * 0.35 + oiScore * 0.3 + volumeScore * 0.2 + maxPainScore * 0.15;
  return Math.round(combinedScore);
}

/**
 * دالة شاملة لحساب جميع المؤشرات المتقدمة
 */
export function calculateAllAdvancedIndicators(
  input: AdvancedIndicatorsInput
): AdvancedIndicatorsOutput {
  // حساب PCR
  const pcr = calculatePutCallRatio(
    input.totalPutVolume,
    input.totalCallVolume
  );

  // حساب OI & Volume
  const oi = calculateOpenInterestAndVolume(
    input.totalCallOpenInterest,
    input.totalPutOpenInterest,
    input.totalCallVolume,
    input.totalPutVolume
  );

  // حساب Max Pain
  const daysToExpiration = Math.ceil(
    (input.expirationDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );
  const maxPain = calculateMaxPain(
    input.currentPrice,
    input.strikePrice,
    input.totalCallOpenInterest,
    input.totalPutOpenInterest,
    daysToExpiration
  );

  // حساب Advanced Indicators Score
  const advancedIndicatorsScore = calculateAdvancedIndicatorsScore(
    pcr.score,
    oi.oiScore,
    oi.volumeScore,
    maxPain.maxPainScore
  );

  // تفسير شامل
  const interpretations: string[] = [];

  // تفسير PCR
  if (pcr.interpretation === "bullish") {
    interpretations.push(
      `📈 نسبة الشراء/البيع تشير إلى توقع صعود (PCR: ${pcr.ratio})`
    );
  } else if (pcr.interpretation === "bearish") {
    interpretations.push(
      `📉 نسبة الشراء/البيع تشير إلى توقع هبوط (PCR: ${pcr.ratio})`
    );
  } else {
    interpretations.push(
      `➡️ نسبة الشراء/البيع محايدة (PCR: ${pcr.ratio})`
    );
  }

  // تفسير OI & Volume
  if (oi.oiScore >= 80) {
    interpretations.push(
      `💪 الفائدة المفتوحة عالية جداً - ثقة عالية في السوق`
    );
  } else if (oi.oiScore >= 60) {
    interpretations.push(`✅ الفائدة المفتوحة جيدة - ثقة معقولة`);
  } else {
    interpretations.push(`⚠️ الفائدة المفتوحة منخفضة - ثقة منخفضة`);
  }

  if (oi.volumeScore >= 80) {
    interpretations.push(`🔥 حجم التداول عالي جداً - نشاط عالي`);
  } else if (oi.volumeScore >= 60) {
    interpretations.push(`✅ حجم التداول جيد - نشاط معقول`);
  } else {
    interpretations.push(`⚠️ حجم التداول منخفض - نشاط منخفض`);
  }

  // تفسير Max Pain
  if (maxPain.maxPainDirection === "up") {
    interpretations.push(
      `📈 Max Pain يشير للصعود بـ ${Math.abs(
        maxPain.maxPainPercentage / 100
      ).toFixed(2)}%`
    );
  } else if (maxPain.maxPainDirection === "down") {
    interpretations.push(
      `📉 Max Pain يشير للهبوط بـ ${Math.abs(
        maxPain.maxPainPercentage / 100
      ).toFixed(2)}%`
    );
  } else {
    interpretations.push(`➡️ Max Pain محايد - قريب من السعر الحالي`);
  }

  const advancedIndicatorsInterpretation = interpretations.join(" | ");

  return {
    // PCR
    putCallRatio: pcr.ratio,
    pcrInterpretation: pcr.interpretation,
    pcrScore: pcr.score,

    // OI & Volume
    callOpenInterest: input.totalCallOpenInterest,
    putOpenInterest: input.totalPutOpenInterest,
    callVolume: input.totalCallVolume,
    putVolume: input.totalPutVolume,
    totalOpenInterest: oi.totalOpenInterest,
    oiVolumeRatio: oi.oiVolumeRatio,
    oiScore: oi.oiScore,
    volumeScore: oi.volumeScore,

    // Max Pain
    maxPain: maxPain.maxPain,
    maxPainDistance: maxPain.maxPainDistance,
    maxPainPercentage: maxPain.maxPainPercentage,
    maxPainDirection: maxPain.maxPainDirection,
    maxPainScore: maxPain.maxPainScore,

    // Combined
    advancedIndicatorsScore,
    advancedIndicatorsInterpretation,
  };
}
