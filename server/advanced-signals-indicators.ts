/**
 * المؤشرات المتقدمة الثلاثة الجديدة:
 * 1. Unusual Options Activity (UOA) - نشاط الخيارات غير المعتاد
 * 2. Dark Pool Prints - صفقات الغرف المظلمة
 * 3. Insider Trading - تداولات المطلعين
 */

export interface AdvancedSignalsIndicators {
  uoa: {
    activityLevel: 'very_high' | 'high' | 'moderate' | 'low';
    callPutRatio: number;
    volumeMultiplier: number; // كم مرة أعلى من المتوسط
    score: number; // 0-100
    interpretation: string;
  };
  darkPool: {
    printCount: number; // عدد الطباعات
    volumePercentage: number; // نسبة من إجمالي الحجم
    direction: 'bullish' | 'bearish' | 'neutral';
    score: number; // 0-100
    interpretation: string;
  };
  insiderTrading: {
    transactionCount: number; // عدد المعاملات
    netBuySell: number; // صافي الشراء/البيع
    sentiment: 'very_bullish' | 'bullish' | 'neutral' | 'bearish' | 'very_bearish';
    score: number; // 0-100
    interpretation: string;
  };
  combinedScore: number; // 0-100
  overallSignal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
}

/**
 * حساب نشاط الخيارات غير المعتاد (UOA)
 * يقيس ما إذا كان هناك نشاط غير عادي في تداول الخيارات
 */
export function calculateUOA(
  callVolume: number = 0,
  putVolume: number = 0,
  averageCallVolume: number = 100,
  averagePutVolume: number = 100
): AdvancedSignalsIndicators['uoa'] {
  // حساب نسبة Call/Put
  const callPutRatio = callVolume > 0 ? putVolume / callVolume : 1.0;
  
  // حساب مضاعف الحجم (كم مرة أعلى من المتوسط)
  const callMultiplier = averageCallVolume > 0 ? callVolume / averageCallVolume : 1;
  const putMultiplier = averagePutVolume > 0 ? putVolume / averagePutVolume : 1;
  const avgMultiplier = (callMultiplier + putMultiplier) / 2;
  
  let activityLevel: 'very_high' | 'high' | 'moderate' | 'low';
  let score: number;
  let interpretation: string;

  if (avgMultiplier > 5) {
    activityLevel = 'very_high';
    score = 95;
    interpretation = 'نشاط استثنائي جداً - قد يشير إلى معلومات داخلية';
  } else if (avgMultiplier > 3) {
    activityLevel = 'high';
    score = 80;
    interpretation = 'نشاط مرتفع جداً - انتباه مطلوب';
  } else if (avgMultiplier > 1.5) {
    activityLevel = 'moderate';
    score = 60;
    interpretation = 'نشاط معتدل أعلى من المتوسط';
  } else {
    activityLevel = 'low';
    score = 40;
    interpretation = 'نشاط عادي';
  }

  return {
    activityLevel,
    callPutRatio: Math.round(callPutRatio * 100) / 100,
    volumeMultiplier: Math.round(avgMultiplier * 100) / 100,
    score,
    interpretation,
  };
}

/**
 * حساب صفقات الغرف المظلمة (Dark Pool Prints)
 * تشير إلى صفقات كبيرة تتم خارج البورصات الرسمية
 */
export function calculateDarkPoolPrints(
  darkPoolVolume: number = 0,
  totalVolume: number = 100,
  priceMovement: number = 0 // النسبة المئوية لحركة السعر
): AdvancedSignalsIndicators['darkPool'] {
  // حساب نسبة الغرف المظلمة من إجمالي الحجم
  const darkPoolPercentage = totalVolume > 0 ? (darkPoolVolume / totalVolume) * 100 : 0;
  
  // عدد الطباعات (محاكاة: كل 1000 وحدة = طبعة واحدة)
  const printCount = Math.floor(darkPoolVolume / 1000);
  
  // تحديد الاتجاه بناءً على حركة السعر
  let direction: 'bullish' | 'bearish' | 'neutral';
  if (priceMovement > 0.5) {
    direction = 'bullish';
  } else if (priceMovement < -0.5) {
    direction = 'bearish';
  } else {
    direction = 'neutral';
  }

  // حساب الدرجة
  let score: number;
  let interpretation: string;

  if (darkPoolPercentage > 20) {
    score = 85;
    interpretation = 'نشاط غرف مظلمة مرتفع جداً - قد يشير إلى صفقات مؤسسية كبيرة';
  } else if (darkPoolPercentage > 10) {
    score = 70;
    interpretation = 'نشاط غرف مظلمة مرتفع - اهتمام مؤسسي ملحوظ';
  } else if (darkPoolPercentage > 5) {
    score = 55;
    interpretation = 'نشاط غرف مظلمة معتدل';
  } else {
    score = 40;
    interpretation = 'نشاط غرف مظلمة منخفض';
  }

  return {
    printCount,
    volumePercentage: Math.round(darkPoolPercentage * 100) / 100,
    direction,
    score,
    interpretation,
  };
}

/**
 * حساب تداولات المطلعين (Insider Trading)
 * تشير إلى شراء أو بيع من قبل المديرين والموظفين الرئيسيين
 */
export function calculateInsiderTrading(
  insiderBuyCount: number = 0,
  insiderSellCount: number = 0,
  insiderBuyVolume: number = 0,
  insiderSellVolume: number = 0
): AdvancedSignalsIndicators['insiderTrading'] {
  // حساب صافي الشراء/البيع
  const netBuySell = insiderBuyCount - insiderSellCount;
  const netVolume = insiderBuyVolume - insiderSellVolume;
  
  // تحديد المشاعر
  let sentiment: 'very_bullish' | 'bullish' | 'neutral' | 'bearish' | 'very_bearish';
  let score: number;
  let interpretation: string;

  if (netBuySell > 5 && netVolume > 100000) {
    sentiment = 'very_bullish';
    score = 95;
    interpretation = 'المطلعون يشترون بقوة - إشارة صعودية قوية جداً';
  } else if (netBuySell > 2 && netVolume > 50000) {
    sentiment = 'bullish';
    score = 75;
    interpretation = 'المطلعون يشترون - إشارة صعودية';
  } else if (netBuySell > -2 && netBuySell < 2) {
    sentiment = 'neutral';
    score = 50;
    interpretation = 'توازن بين شراء وبيع المطلعين';
  } else if (netBuySell < -2 && netVolume < -50000) {
    sentiment = 'bearish';
    score = 25;
    interpretation = 'المطلعون يبيعون - إشارة هبوطية';
  } else {
    sentiment = 'very_bearish';
    score = 5;
    interpretation = 'المطلعون يبيعون بقوة - إشارة هبوطية قوية جداً';
  }

  return {
    transactionCount: insiderBuyCount + insiderSellCount,
    netBuySell,
    sentiment,
    score,
    interpretation,
  };
}

/**
 * دالة شاملة لحساب جميع المؤشرات المتقدمة الجديدة
 */
export function calculateAllAdvancedSignalsIndicators(
  callVolume: number = 0,
  putVolume: number = 0,
  averageCallVolume: number = 100,
  averagePutVolume: number = 100,
  darkPoolVolume: number = 0,
  totalVolume: number = 100,
  priceMovement: number = 0,
  insiderBuyCount: number = 0,
  insiderSellCount: number = 0,
  insiderBuyVolume: number = 0,
  insiderSellVolume: number = 0
): AdvancedSignalsIndicators {
  const uoa = calculateUOA(callVolume, putVolume, averageCallVolume, averagePutVolume);
  const darkPool = calculateDarkPoolPrints(darkPoolVolume, totalVolume, priceMovement);
  const insiderTrading = calculateInsiderTrading(
    insiderBuyCount,
    insiderSellCount,
    insiderBuyVolume,
    insiderSellVolume
  );

  // حساب الدرجة المركبة
  // الأوزان:
  // UOA: 30%
  // Dark Pool: 25%
  // Insider Trading: 45%
  const combinedScore = Math.round(
    uoa.score * 0.3 + darkPool.score * 0.25 + insiderTrading.score * 0.45
  );

  // تحديد الإشارة الكلية
  let overallSignal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  if (combinedScore >= 80) {
    overallSignal = 'strong_buy';
  } else if (combinedScore >= 60) {
    overallSignal = 'buy';
  } else if (combinedScore >= 40) {
    overallSignal = 'hold';
  } else if (combinedScore >= 20) {
    overallSignal = 'sell';
  } else {
    overallSignal = 'strong_sell';
  }

  return {
    uoa,
    darkPool,
    insiderTrading,
    combinedScore,
    overallSignal,
  };
}
