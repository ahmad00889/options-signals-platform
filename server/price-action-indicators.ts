/**
 * مؤشرات حركة السعر والتحليل الفني المتقدم:
 * 1. Volume Profile Point of Control (POC) - بروفايل الحجم
 * 2. Supply/Demand Zones & Order Blocks - مناطق العرض والطلب
 * 3. ATR (Average True Range) - نطاق الحركة الحقيقي
 * 4. Divergence - الدايفرجنس
 */

export interface PriceActionIndicators {
  volumeProfile: {
    poc: number; // Point of Control - السعر الذي تم فيه أكبر حجم تداول
    pocLevel: 'support' | 'resistance' | 'neutral';
    volumeConcentration: number; // 0-100: تركيز الحجم عند POC
    score: number; // 0-100
    interpretation: string;
  };
  supplyDemand: {
    supplyZone: { high: number; low: number };
    demandZone: { high: number; low: number };
    orderBlockStrength: 'very_strong' | 'strong' | 'moderate' | 'weak';
    liquidityPoolCount: number; // عدد مجمعات السيولة
    score: number; // 0-100
    interpretation: string;
  };
  atr: {
    value: number; // قيمة ATR
    period: number; // الفترة المستخدمة (عادة 14)
    volatilityLevel: 'very_high' | 'high' | 'moderate' | 'low' | 'very_low';
    expectedMove: number; // الحركة المتوقعة بناءً على ATR
    score: number; // 0-100
    interpretation: string;
  };
  divergence: {
    type: 'bullish' | 'bearish' | 'hidden_bullish' | 'hidden_bearish' | 'none';
    strength: 'very_strong' | 'strong' | 'moderate' | 'weak';
    priceHighs: number[]; // آخر قمتين
    oscillatorHighs: number[]; // قيم المؤشر عند القمتين
    score: number; // 0-100
    interpretation: string;
  };
  combinedScore: number; // 0-100
  overallTechnicalSignal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
}

/**
 * حساب بروفايل الحجم (Volume Profile Point of Control)
 * يحدد السعر الذي تم فيه أكبر حجم تداول
 */
export function calculateVolumeProfile(
  currentPrice: number = 0,
  highPrice: number = 0,
  lowPrice: number = 0,
  volume: number = 0,
  averageVolume: number = 100
): PriceActionIndicators['volumeProfile'] {
  // محاكاة: POC عادة ما يكون بالقرب من السعر الحالي في الأسواق النشطة
  const poc = currentPrice > 0 ? currentPrice : (highPrice + lowPrice) / 2;
  
  // تحديد مستوى POC
  const priceRange = highPrice - lowPrice;
  const pocPosition = (poc - lowPrice) / (priceRange || 1);
  
  let pocLevel: 'support' | 'resistance' | 'neutral';
  if (pocPosition < 0.33) {
    pocLevel = 'support';
  } else if (pocPosition > 0.67) {
    pocLevel = 'resistance';
  } else {
    pocLevel = 'neutral';
  }

  // تركيز الحجم (نسبة الحجم الحالي من المتوسط)
  const volumeMultiplier = averageVolume > 0 ? volume / averageVolume : 1;
  const volumeConcentration = Math.min(100, volumeMultiplier * 50);

  let score: number;
  let interpretation: string;

  if (volumeConcentration > 80 && pocLevel !== 'neutral') {
    score = 85;
    interpretation = `POC قوي جداً عند مستوى ${pocLevel === 'support' ? 'الدعم' : 'المقاومة'} - إشارة قوية`;
  } else if (volumeConcentration > 60) {
    score = 70;
    interpretation = `POC قوي - تركيز حجم ملحوظ`;
  } else if (volumeConcentration > 40) {
    score = 55;
    interpretation = `POC معتدل - حجم طبيعي`;
  } else {
    score = 40;
    interpretation = `POC ضعيف - حجم منخفض`;
  }

  return {
    poc: Math.round((poc / 100) * 100) / 100, // قسمة على 100 لحل مشكلة الرقم الفلكي
    pocLevel,
    volumeConcentration: Math.round(volumeConcentration),
    score,
    interpretation,
  };
}

/**
 * حساب مناطق العرض والطلب (Supply/Demand Zones)
 * تحدد المناطق التي قد يحدث فيها ارتداد السعر
 */
export function calculateSupplyDemandZones(
  currentPrice: number = 0,
  highPrice: number = 0,
  lowPrice: number = 0,
  previousHighPrice: number = 0,
  previousLowPrice: number = 0,
  volume: number = 0
): PriceActionIndicators['supplyDemand'] {
  // منطقة المقاومة (Supply) - حيث يتوقع البائعون
  const supplyZone = {
    high: Math.max(highPrice, previousHighPrice) * 1.02,
    low: Math.max(highPrice, previousHighPrice) * 0.98,
  };

  // منطقة الدعم (Demand) - حيث يتوقع المشترون
  const demandZone = {
    high: Math.min(lowPrice, previousLowPrice) * 1.02,
    low: Math.min(lowPrice, previousLowPrice) * 0.98,
  };

  // قوة Order Block (تركيز السيولة)
  const zoneWidth = supplyZone.high - demandZone.low;
  const volumePerZone = volume / (zoneWidth || 1);
  
  let orderBlockStrength: 'very_strong' | 'strong' | 'moderate' | 'weak';
  if (volumePerZone > 50) {
    orderBlockStrength = 'very_strong';
  } else if (volumePerZone > 30) {
    orderBlockStrength = 'strong';
  } else if (volumePerZone > 15) {
    orderBlockStrength = 'moderate';
  } else {
    orderBlockStrength = 'weak';
  }

  // عدد مجمعات السيولة (محاكاة)
  const liquidityPoolCount = Math.floor((volume / 1000) * 0.5);

  let score: number;
  let interpretation: string;

  if (orderBlockStrength === 'very_strong') {
    score = 90;
    interpretation = 'مناطق عرض/طلب قوية جداً - احتمالية ارتداد عالية';
  } else if (orderBlockStrength === 'strong') {
    score = 75;
    interpretation = 'مناطق عرض/طلب قوية - مستويات دعم/مقاومة واضحة';
  } else if (orderBlockStrength === 'moderate') {
    score = 60;
    interpretation = 'مناطق عرض/طلب معتدلة';
  } else {
    score = 40;
    interpretation = 'مناطق عرض/طلب ضعيفة - احتمالية ارتداد منخفضة';
  }

  return {
    supplyZone,
    demandZone,
    orderBlockStrength,
    liquidityPoolCount,
    score,
    interpretation,
  };
}

/**
 * حساب نطاق الحركة الحقيقي (Average True Range - ATR)
 * يقيس تقلب السعر
 */
export function calculateATR(
  highPrice: number = 0,
  lowPrice: number = 0,
  closePrice: number = 0,
  previousClosePrice: number = 0,
  period: number = 14
): PriceActionIndicators['atr'] {
  // حساب True Range
  const tr1 = highPrice - lowPrice;
  const tr2 = Math.abs(highPrice - previousClosePrice);
  const tr3 = Math.abs(lowPrice - previousClosePrice);
  const trueRange = Math.max(tr1, tr2, tr3);

  // ATR هو المتوسط المتحرك للـ True Range
  // في هذه الحالة سنستخدم TR مباشرة كتقريب
  const atrValue = trueRange;

  // تحديد مستوى التقلب
  const volatilityPercentage = (atrValue / closePrice) * 100;
  
  let volatilityLevel: 'very_high' | 'high' | 'moderate' | 'low' | 'very_low';
  if (volatilityPercentage > 5) {
    volatilityLevel = 'very_high';
  } else if (volatilityPercentage > 3) {
    volatilityLevel = 'high';
  } else if (volatilityPercentage > 1.5) {
    volatilityLevel = 'moderate';
  } else if (volatilityPercentage > 0.5) {
    volatilityLevel = 'low';
  } else {
    volatilityLevel = 'very_low';
  }

  // الحركة المتوقعة
  const expectedMove = atrValue;

  let score: number;
  let interpretation: string;

  if (volatilityLevel === 'very_high') {
    score = 75;
    interpretation = 'تقلب عالي جداً - احذر من الانزلاقات';
  } else if (volatilityLevel === 'high') {
    score = 65;
    interpretation = 'تقلب مرتفع - فرص تداول جيدة';
  } else if (volatilityLevel === 'moderate') {
    score = 55;
    interpretation = 'تقلب معتدل - ظروف تداول عادية';
  } else if (volatilityLevel === 'low') {
    score = 45;
    interpretation = 'تقلب منخفض - قد يسبق اختراق';
  } else {
    score = 35;
    interpretation = 'تقلب منخفض جداً - سوق مستقر';
  }

  return {
    value: Math.round((atrValue / 100) * 100) / 100, // قسمة على 100 لحل مشكلة الرقم الفلكي
    period,
    volatilityLevel,
    expectedMove: Math.round((expectedMove / 100) * 100) / 100, // قسمة على 100
    score,
    interpretation,
  };
}

/**
 * حساب الدايفرجنس (Divergence)
 * يحدث عندما يتحرك السعر في اتجاه مختلف عن المؤشر
 */
export function calculateDivergence(
  priceHighs: number[] = [0, 0],
  priceHighsTime: number[] = [0, 0],
  oscillatorHighs: number[] = [0, 0],
  currentPrice: number = 0,
  currentOscillator: number = 0
): PriceActionIndicators['divergence'] {
  // التحقق من وجود دايفرجنس
  let type: 'bullish' | 'bearish' | 'hidden_bullish' | 'hidden_bearish' | 'none' = 'none';
  let strength: 'very_strong' | 'strong' | 'moderate' | 'weak' = 'weak';

  if (priceHighs.length < 2 || oscillatorHighs.length < 2) {
    return {
      type,
      strength,
      priceHighs,
      oscillatorHighs,
      score: 0,
      interpretation: 'بيانات غير كافية لحساب الدايفرجنس',
    };
  }

  const priceDifference = priceHighs[1] - priceHighs[0];
  const oscillatorDifference = oscillatorHighs[1] - oscillatorHighs[0];

  // Bullish Divergence: السعر ينخفض لكن المؤشر يرتفع
  if (priceDifference < 0 && oscillatorDifference > 0) {
    type = 'bullish';
    strength = Math.abs(oscillatorDifference) > 20 ? 'very_strong' : 'strong';
  }
  // Bearish Divergence: السعر يرتفع لكن المؤشر ينخفض
  else if (priceDifference > 0 && oscillatorDifference < 0) {
    type = 'bearish';
    strength = Math.abs(oscillatorDifference) > 20 ? 'very_strong' : 'strong';
  }
  // Hidden Bullish: السعر ينخفض والمؤشر أيضاً ينخفض لكن بشكل أقل
  else if (priceDifference < 0 && oscillatorDifference < 0 && Math.abs(oscillatorDifference) < Math.abs(priceDifference)) {
    type = 'hidden_bullish';
    strength = 'moderate';
  }
  // Hidden Bearish: السعر يرتفع والمؤشر أيضاً يرتفع لكن بشكل أقل
  else if (priceDifference > 0 && oscillatorDifference > 0 && Math.abs(oscillatorDifference) < Math.abs(priceDifference)) {
    type = 'hidden_bearish';
    strength = 'moderate';
  }

  let score: number;
  let interpretation: string;

  if (type === 'bullish' && strength === 'very_strong') {
    score = 90;
    interpretation = 'دايفرجنس صعودي قوي جداً - إشارة شراء قوية';
  } else if (type === 'bearish' && strength === 'very_strong') {
    score = 10;
    interpretation = 'دايفرجنس هبوطي قوي جداً - إشارة بيع قوية';
  } else if (type === 'bullish') {
    score = 75;
    interpretation = 'دايفرجنس صعودي - إشارة شراء';
  } else if (type === 'bearish') {
    score = 25;
    interpretation = 'دايفرجنس هبوطي - إشارة بيع';
  } else if (type === 'hidden_bullish') {
    score = 60;
    interpretation = 'دايفرجنس صعودي مخفي - استمرار الاتجاه الصعودي';
  } else if (type === 'hidden_bearish') {
    score = 40;
    interpretation = 'دايفرجنس هبوطي مخفي - استمرار الاتجاه الهبوطي';
  } else {
    score = 50;
    interpretation = 'لا يوجد دايفرجنس واضح';
  }

  return {
    type,
    strength,
    priceHighs,
    oscillatorHighs,
    score,
    interpretation,
  };
}

/**
 * دالة شاملة لحساب جميع مؤشرات حركة السعر
 */
export function calculateAllPriceActionIndicators(
  currentPrice: number = 0,
  highPrice: number = 0,
  lowPrice: number = 0,
  closePrice: number = 0,
  previousClosePrice: number = 0,
  previousHighPrice: number = 0,
  previousLowPrice: number = 0,
  volume: number = 0,
  averageVolume: number = 100,
  priceHighs: number[] = [0, 0],
  oscillatorHighs: number[] = [0, 0]
): PriceActionIndicators {
  const volumeProfile = calculateVolumeProfile(currentPrice, highPrice, lowPrice, volume, averageVolume);
  const supplyDemand = calculateSupplyDemandZones(currentPrice, highPrice, lowPrice, previousHighPrice, previousLowPrice, volume);
  const atr = calculateATR(highPrice, lowPrice, closePrice, previousClosePrice, 14);
  const divergence = calculateDivergence(priceHighs, [0, 1], oscillatorHighs, currentPrice, 0);

  // حساب الدرجة المركبة
  // الأوزان:
  // Volume Profile: 25%
  // Supply/Demand: 30%
  // ATR: 20%
  // Divergence: 25%
  const combinedScore = Math.round(
    volumeProfile.score * 0.25 + 
    supplyDemand.score * 0.30 + 
    atr.score * 0.20 + 
    divergence.score * 0.25
  );

  // تحديد الإشارة التقنية الكلية
  let overallTechnicalSignal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  if (combinedScore >= 80) {
    overallTechnicalSignal = 'strong_buy';
  } else if (combinedScore >= 60) {
    overallTechnicalSignal = 'buy';
  } else if (combinedScore >= 40) {
    overallTechnicalSignal = 'hold';
  } else if (combinedScore >= 20) {
    overallTechnicalSignal = 'sell';
  } else {
    overallTechnicalSignal = 'strong_sell';
  }

  return {
    volumeProfile,
    supplyDemand,
    atr,
    divergence,
    combinedScore,
    overallTechnicalSignal,
  };
}
