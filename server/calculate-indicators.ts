/**
 * حساب المؤشرات الثلاثة المتقدمة من البيانات الموجودة
 * 1. Put/Call Ratio (PCR) - نسبة الشراء إلى البيع
 * 2. Open Interest & Volume - الفائدة المفتوحة وحجم التداول
 * 3. Max Pain - نظرية الألم الأقصى
 */

export interface AdvancedIndicators {
  pcr: {
    ratio: number; // النسبة (مثل 1.2)
    interpretation: 'bullish' | 'bearish' | 'neutral';
    score: number; // 0-100
  };
  oi: {
    totalOpenInterest: number;
    score: number; // 0-100
    interpretation: 'strong' | 'moderate' | 'weak';
  };
  volume: {
    callVolume: number;
    putVolume: number;
    ratio: number;
    score: number; // 0-100
  };
  maxPain: {
    price: number;
    direction: 'up' | 'down' | 'neutral';
    percentage: number;
    score: number; // 0-100
  };
  combinedScore: number; // 0-100
}

/**
 * حساب Put/Call Ratio (PCR)
 * PCR = عدد عقود Put / عدد عقود Call
 * - PCR < 0.7: صعودي (bullish) - المزيد من Call
 * - PCR > 1.3: هبوطي (bearish) - المزيد من Put
 * - 0.7 - 1.3: محايد (neutral)
 */
export function calculatePCR(
  callVolume: number = 0,
  putVolume: number = 0
): AdvancedIndicators['pcr'] {
  const ratio = callVolume > 0 ? putVolume / callVolume : 1.0;
  
  let interpretation: 'bullish' | 'bearish' | 'neutral';
  let score: number;

  if (ratio < 0.7) {
    interpretation = 'bullish';
    score = Math.min(100, Math.round((0.7 - ratio) / 0.7 * 100));
  } else if (ratio > 1.3) {
    interpretation = 'bearish';
    score = Math.min(100, Math.round((ratio - 1.3) / 1.3 * 100));
  } else {
    interpretation = 'neutral';
    score = 50;
  }

  return {
    ratio: Math.round(ratio * 100) / 100,
    interpretation,
    score: Math.max(0, Math.min(100, score)),
  };
}

/**
 * حساب Open Interest & Volume Score
 * يقيس قوة الاتجاه من خلال الفائدة المفتوحة وحجم التداول
 */
export function calculateOIScore(
  totalOpenInterest: number = 0,
  callVolume: number = 0,
  putVolume: number = 0
): AdvancedIndicators['oi'] & AdvancedIndicators['volume'] {
  const totalVolume = callVolume + putVolume;
  
  // حساب نسبة OI/Volume
  const oiVolumeRatio = totalVolume > 0 ? totalOpenInterest / totalVolume : 0;
  
  // درجة الفائدة المفتوحة (كلما زادت OI، كلما كانت أقوى)
  let oiScore = 0;
  if (oiVolumeRatio > 2) {
    oiScore = 90;
  } else if (oiVolumeRatio > 1.5) {
    oiScore = 75;
  } else if (oiVolumeRatio > 1) {
    oiScore = 60;
  } else if (oiVolumeRatio > 0.5) {
    oiScore = 45;
  } else {
    oiScore = 30;
  }

  // درجة حجم التداول (كلما زاد الحجم، كلما كان أقوى)
  let volumeScore = 0;
  if (totalVolume > 10000) {
    volumeScore = 90;
  } else if (totalVolume > 5000) {
    volumeScore = 75;
  } else if (totalVolume > 1000) {
    volumeScore = 60;
  } else if (totalVolume > 100) {
    volumeScore = 45;
  } else {
    volumeScore = 30;
  }

  const interpretation = oiScore >= 80 ? 'strong' : oiScore >= 60 ? 'moderate' : 'weak';

  return {
    totalOpenInterest,
    score: Math.round((oiScore + volumeScore) / 2),
    interpretation,
    callVolume,
    putVolume,
    ratio: totalVolume > 0 ? callVolume / totalVolume : 0.5,
  };
}

/**
 * حساب Max Pain
 * نظرية الألم الأقصى - السعر الذي يسبب أقصى خسارة للمتداولين عند انتهاء الصلاحية
 * يتم حسابه بناءً على السعر الحالي والمستويات الحالية
 */
export function calculateMaxPain(
  currentPrice: number = 0,
  supportLevel: number = 0,
  resistanceLevel: number = 0
): AdvancedIndicators['maxPain'] {
  // Max Pain عادة يكون بين Support و Resistance
  // نستخدم نقطة وسط مرجحة بناءً على السعر الحالي
  
  const range = resistanceLevel - supportLevel;
  const midpoint = (supportLevel + resistanceLevel) / 2;
  
  // إذا كان السعر الحالي أقرب إلى Support، Max Pain سيكون أقرب إلى Support
  // إذا كان السعر الحالي أقرب إلى Resistance، Max Pain سيكون أقرب إلى Resistance
  const distanceFromSupport = currentPrice - supportLevel;
  const weight = range > 0 ? distanceFromSupport / range : 0.5;
  
  let maxPainPrice = supportLevel + range * weight;
  
  // إذا لم تكن لدينا مستويات دعم/مقاومة، استخدم السعر الحالي
  if (supportLevel === 0 || resistanceLevel === 0) {
    maxPainPrice = currentPrice;
  }

  // حساب المسافة والنسبة
  const distance = maxPainPrice - currentPrice;
  const percentage = currentPrice > 0 ? Math.round((distance / currentPrice) * 10000) : 0;
  
  // تحديد الاتجاه
  let direction: 'up' | 'down' | 'neutral';
  if (distance > currentPrice * 0.02) {
    direction = 'up';
  } else if (distance < -currentPrice * 0.02) {
    direction = 'down';
  } else {
    direction = 'neutral';
  }

  // حساب Score بناءً على قوة الاتجاه
  const absPercentage = Math.abs(percentage);
  let score = 50;
  if (absPercentage > 500) {
    score = 85;
  } else if (absPercentage > 300) {
    score = 75;
  } else if (absPercentage > 100) {
    score = 65;
  } else if (absPercentage > 50) {
    score = 55;
  } else {
    score = 50;
  }

  return {
    price: Math.round((maxPainPrice / 100) * 100) / 100, // قسمة على 100 لحل مشكلة الرقم الفلكي
    direction,
    percentage: Math.round(percentage / 100), // قسمة على 100
    score,
  };
}

/**
 * حساب درجة المؤشرات المتقدمة المركبة
 * تجميع درجات PCR و OI و Max Pain
 */
export function calculateCombinedScore(
  pcr: AdvancedIndicators['pcr'],
  oi: AdvancedIndicators['oi'],
  volume: AdvancedIndicators['volume'],
  maxPain: AdvancedIndicators['maxPain']
): number {
  // الأوزان:
  // PCR: 35%
  // OI: 10%
  // Volume: 20%
  // Max Pain: 10%
  // الاحتياطي: 25% (للمؤشرات الأخرى الموجودة)
  
  const weights = {
    pcr: 0.35,
    oi: 0.10,
    volume: 0.20,
    maxPain: 0.10,
  };

  const combined =
    pcr.score * weights.pcr +
    oi.score * weights.oi +
    volume.score * weights.volume +
    maxPain.score * weights.maxPain;

  return Math.round(combined);
}

/**
 * دالة شاملة لحساب جميع المؤشرات المتقدمة
 */
export function calculateAllAdvancedIndicators(
  currentPrice: number = 0,
  callVolume: number = 0,
  putVolume: number = 0,
  totalOpenInterest: number = 0,
  supportLevel: number = 0,
  resistanceLevel: number = 0
): AdvancedIndicators {
  const pcr = calculatePCR(callVolume, putVolume);
  const oi = calculateOIScore(totalOpenInterest, callVolume, putVolume);
  const volume = oi; // نفس النتيجة
  const maxPain = calculateMaxPain(currentPrice, supportLevel, resistanceLevel);
  
  const combinedScore = calculateCombinedScore(pcr, oi, volume, maxPain);

  return {
    pcr,
    oi,
    volume,
    maxPain,
    combinedScore,
  };
}
