/**
 * تحليل البيانات الاقتصادية الكلية (Macroeconomic Data):
 * 1. بيانات التضخم والفائدة (CPI, PPI, Fed Rate)
 * 2. مؤشرات اتساع السوق (Market Breadth - TICK, TRIN, VIX)
 */

export interface EconomicEvent {
  date: Date;
  name: string;
  nameAr: string;
  importance: 'low' | 'medium' | 'high' | 'critical';
  forecast?: number;
  previous?: number;
  actual?: number;
  impact?: 'positive' | 'negative' | 'neutral';
  description: string;
}

export interface InflationData {
  cpi: number; // Consumer Price Index
  cpiYoY: number; // Year-over-Year change
  ppi: number; // Producer Price Index
  ppiYoY: number;
  nextCPIDate?: Date;
  nextPPIDate?: Date;
  inflationTrend: 'rising' | 'falling' | 'stable';
  score: number; // 0-100
  interpretation: string;
}

export interface FedRateData {
  currentRate: number; // Current Fed Funds Rate
  nextMeetingDate?: Date;
  expectedRate?: number;
  rateTrend: 'hiking' | 'holding' | 'cutting';
  lastDecision: string;
  score: number; // 0-100
  interpretation: string;
}

export interface MarketBreadthData {
  tick: number; // TICK index (-1000 to +1000)
  trin: number; // TRIN/Arms index (< 1 = bullish, > 1 = bearish)
  vix: number; // VIX (Volatility Index) 0-100+
  advanceDecline: number; // Advance/Decline ratio
  breadthScore: number; // 0-100
  marketSentiment: 'very_bullish' | 'bullish' | 'neutral' | 'bearish' | 'very_bearish';
  interpretation: string;
}

export interface EconomicCalendar {
  upcomingEvents: EconomicEvent[];
  criticalEventsNext24h: EconomicEvent[];
  criticalEventsNext7d: EconomicEvent[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
}

export interface MacroeconomicData {
  inflation: InflationData;
  fedRate: FedRateData;
  marketBreadth: MarketBreadthData;
  economicCalendar: EconomicCalendar;
  macroScore: number; // 0-100
  overallMacroSignal: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
  tradingRecommendation: string;
}

/**
 * تحليل بيانات التضخم (CPI و PPI)
 */
export function analyzeInflationData(
  cpi: number = 3.2,
  cpiYoY: number = 3.5,
  ppi: number = 2.8,
  ppiYoY: number = 2.1,
  nextCPIDate?: Date,
  nextPPIDate?: Date
): InflationData {
  // تحديد اتجاه التضخم
  let inflationTrend: 'rising' | 'falling' | 'stable';
  if (cpiYoY > 4.0) {
    inflationTrend = 'rising';
  } else if (cpiYoY < 2.0) {
    inflationTrend = 'falling';
  } else {
    inflationTrend = 'stable';
  }

  // حساب الدرجة
  // الهدف المثالي للتضخم: 2-3%
  let score = 50;
  const cpiDiff = Math.abs(cpiYoY - 2.5);
  
  if (cpiDiff < 0.5) {
    score = 85; // ممتاز
  } else if (cpiDiff < 1.0) {
    score = 70; // جيد
  } else if (cpiDiff < 2.0) {
    score = 50; // معتدل
  } else if (cpiDiff < 3.0) {
    score = 30; // سيء
  } else {
    score = 10; // سيء جداً
  }

  let interpretation: string;
  if (inflationTrend === 'rising') {
    if (cpiYoY > 5.0) {
      interpretation = '🔴 تضخم مرتفع جداً - احذر من ارتفاع الفائدة';
    } else {
      interpretation = '🟠 تضخم صاعد - قد يؤدي لقرارات فيدرالية صارمة';
    }
  } else if (inflationTrend === 'falling') {
    if (cpiYoY < 1.5) {
      interpretation = '🟢 تضخم منخفض - بيئة مواتية للنمو';
    } else {
      interpretation = '🟢 تضخم هابط - اتجاه إيجابي';
    }
  } else {
    interpretation = '⚪ تضخم مستقر - ظروف عادية';
  }

  return {
    cpi,
    cpiYoY,
    ppi,
    ppiYoY,
    nextCPIDate,
    nextPPIDate,
    inflationTrend,
    score,
    interpretation,
  };
}

/**
 * تحليل قرارات الفائدة الفيدرالية
 */
export function analyzeFedRateData(
  currentRate: number = 4.75,
  nextMeetingDate?: Date,
  expectedRate?: number,
  lastDecision: string = 'Hold'
): FedRateData {
  // تحديد اتجاه الفائدة
  let rateTrend: 'hiking' | 'holding' | 'cutting';
  if (expectedRate && expectedRate > currentRate) {
    rateTrend = 'hiking';
  } else if (expectedRate && expectedRate < currentRate) {
    rateTrend = 'cutting';
  } else {
    rateTrend = 'holding';
  }

  // حساب الدرجة
  // الفائدة المثالية: 3-4%
  let score = 50;
  
  if (currentRate >= 3.0 && currentRate <= 4.5) {
    score = 75; // جيد
  } else if (currentRate > 4.5 && currentRate <= 5.5) {
    score = 50; // معتدل
  } else if (currentRate > 5.5) {
    score = 25; // مرتفع جداً
  } else if (currentRate < 3.0) {
    score = 40; // منخفض جداً
  }

  let interpretation: string;
  if (rateTrend === 'hiking') {
    interpretation = '🔴 الفائدة صاعدة - بيئة صعبة للأسهم';
  } else if (rateTrend === 'cutting') {
    interpretation = '🟢 الفائدة هابطة - بيئة مواتية للأسهم';
  } else {
    if (currentRate > 5.0) {
      interpretation = '🟠 الفائدة عالية - ضغط على الأسهم';
    } else {
      interpretation = '⚪ الفائدة مستقرة - ظروف عادية';
    }
  }

  return {
    currentRate,
    nextMeetingDate,
    expectedRate,
    rateTrend,
    lastDecision,
    score,
    interpretation,
  };
}

/**
 * تحليل مؤشرات اتساع السوق
 */
export function analyzeMarketBreadth(
  tick: number = 500,
  trin: number = 0.8,
  vix: number = 18,
  advanceDecline: number = 1.2
): MarketBreadthData {
  // تحديد معنويات السوق
  let marketSentiment: 'very_bullish' | 'bullish' | 'neutral' | 'bearish' | 'very_bearish';
  
  const tickScore = Math.min(100, Math.max(0, (tick + 1000) / 20)); // -1000 to +1000 → 0-100
  const trinScore = Math.min(100, Math.max(0, (2 - trin) * 50)); // < 1 = bullish, > 1 = bearish
  const vixScore = Math.min(100, Math.max(0, 100 - vix)); // Lower VIX = bullish
  const adScore = Math.min(100, Math.max(0, advanceDecline * 50)); // > 1 = bullish

  const averageScore = (tickScore + trinScore + vixScore + adScore) / 4;

  if (averageScore >= 80) {
    marketSentiment = 'very_bullish';
  } else if (averageScore >= 60) {
    marketSentiment = 'bullish';
  } else if (averageScore >= 40) {
    marketSentiment = 'neutral';
  } else if (averageScore >= 20) {
    marketSentiment = 'bearish';
  } else {
    marketSentiment = 'very_bearish';
  }

  let interpretation: string;
  if (marketSentiment === 'very_bullish') {
    interpretation = '🟢 السوق قوي جداً - سيولة تدخل بقوة';
  } else if (marketSentiment === 'bullish') {
    interpretation = '🟢 السوق قوي - معنويات إيجابية';
  } else if (marketSentiment === 'neutral') {
    interpretation = '⚪ السوق محايد - توازن القوى';
  } else if (marketSentiment === 'bearish') {
    interpretation = '🔴 السوق ضعيف - سيولة تخرج';
  } else {
    interpretation = '🔴 السوق ضعيف جداً - ذعر في السوق';
  }

  return {
    tick,
    trin,
    vix,
    advanceDecline,
    breadthScore: Math.round(averageScore),
    marketSentiment,
    interpretation,
  };
}

/**
 * إنشاء تقويم اقتصادي
 */
export function createEconomicCalendar(
  upcomingEvents: EconomicEvent[] = []
): EconomicCalendar {
  const now = new Date();
  const next24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const next7d = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const criticalEventsNext24h = upcomingEvents.filter(
    e => e.date > now && e.date <= next24h && e.importance === 'critical'
  );

  const criticalEventsNext7d = upcomingEvents.filter(
    e => e.date > now && e.date <= next7d && (e.importance === 'critical' || e.importance === 'high')
  );

  // تحديد مستوى المخاطرة
  let riskLevel: 'low' | 'medium' | 'high' | 'critical';
  if (criticalEventsNext24h.length > 0) {
    riskLevel = 'critical';
  } else if (criticalEventsNext7d.length > 2) {
    riskLevel = 'high';
  } else if (criticalEventsNext7d.length > 0) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'low';
  }

  let recommendation: string;
  if (riskLevel === 'critical') {
    recommendation = '⚠️ تجنب التوصيات قبل الأحداث الحرجة - قد تحدث تقلبات كبيرة';
  } else if (riskLevel === 'high') {
    recommendation = '⚠️ كن حذراً - أحداث اقتصادية مهمة قادمة';
  } else if (riskLevel === 'medium') {
    recommendation = '📌 راقب الأجندة الاقتصادية';
  } else {
    recommendation = '✅ بيئة آمنة للتداول';
  }

  return {
    upcomingEvents,
    criticalEventsNext24h,
    criticalEventsNext7d,
    riskLevel,
    recommendation,
  };
}

/**
 * دالة شاملة لحساب جميع مؤشرات البيانات الاقتصادية الكلية
 */
export function calculateAllMacroeconomicData(
  cpi: number = 3.2,
  cpiYoY: number = 3.5,
  ppi: number = 2.8,
  ppiYoY: number = 2.1,
  currentRate: number = 4.75,
  tick: number = 500,
  trin: number = 0.8,
  vix: number = 18,
  advanceDecline: number = 1.2,
  upcomingEvents: EconomicEvent[] = []
): MacroeconomicData {
  const inflation = analyzeInflationData(cpi, cpiYoY, ppi, ppiYoY);
  const fedRate = analyzeFedRateData(currentRate);
  const marketBreadth = analyzeMarketBreadth(tick, trin, vix, advanceDecline);
  const economicCalendar = createEconomicCalendar(upcomingEvents);

  // حساب الدرجة المركبة
  // الأوزان:
  // التضخم: 25%
  // الفائدة: 25%
  // اتساع السوق: 35%
  // الأجندة الاقتصادية: 15%
  const calendarScore = economicCalendar.riskLevel === 'critical' ? 20 :
                        economicCalendar.riskLevel === 'high' ? 40 :
                        economicCalendar.riskLevel === 'medium' ? 60 :
                        80;

  const macroScore = Math.round(
    inflation.score * 0.25 +
    fedRate.score * 0.25 +
    marketBreadth.breadthScore * 0.35 +
    calendarScore * 0.15
  );

  // تحديد الإشارة الكلية
  let overallMacroSignal: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
  if (macroScore >= 80) {
    overallMacroSignal = 'strong_bullish';
  } else if (macroScore >= 60) {
    overallMacroSignal = 'bullish';
  } else if (macroScore >= 40) {
    overallMacroSignal = 'neutral';
  } else if (macroScore >= 20) {
    overallMacroSignal = 'bearish';
  } else {
    overallMacroSignal = 'strong_bearish';
  }

  // توصية التداول
  let tradingRecommendation: string;
  if (economicCalendar.riskLevel === 'critical') {
    tradingRecommendation = '🛑 توقف التوصيات - أحداث حرجة قادمة';
  } else if (overallMacroSignal === 'strong_bearish') {
    tradingRecommendation = '🔴 بيئة سلبية جداً - تجنب الشراء';
  } else if (overallMacroSignal === 'bearish') {
    tradingRecommendation = '🔴 بيئة سلبية - كن حذراً';
  } else if (overallMacroSignal === 'neutral') {
    tradingRecommendation = '⚪ بيئة محايدة - اتبع الإشارات التقنية';
  } else if (overallMacroSignal === 'bullish') {
    tradingRecommendation = '🟢 بيئة إيجابية - شروط جيدة للشراء';
  } else {
    tradingRecommendation = '🟢 بيئة إيجابية جداً - ظروف ممتازة';
  }

  return {
    inflation,
    fedRate,
    marketBreadth,
    economicCalendar,
    macroScore,
    overallMacroSignal,
    tradingRecommendation,
  };
}

/**
 * أمثلة على الأحداث الاقتصادية
 */
export const EXAMPLE_ECONOMIC_EVENTS: EconomicEvent[] = [
  {
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    name: 'CPI Release',
    nameAr: 'إعلان مؤشر أسعار المستهلك',
    importance: 'critical',
    forecast: 3.2,
    previous: 3.1,
    description: 'Consumer Price Index - Inflation data',
  },
  {
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    name: 'Fed Meeting',
    nameAr: 'اجتماع الاحتياطي الفيدرالي',
    importance: 'critical',
    description: 'Federal Reserve Interest Rate Decision',
  },
  {
    date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    name: 'PPI Release',
    nameAr: 'إعلان مؤشر أسعار المنتج',
    importance: 'high',
    forecast: 2.8,
    previous: 2.5,
    description: 'Producer Price Index',
  },
  {
    date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    name: 'Jobs Report',
    nameAr: 'تقرير التوظيف',
    importance: 'high',
    description: 'Non-Farm Payroll Employment',
  },
];
