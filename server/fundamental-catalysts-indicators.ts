/**
 * مؤشرات البيانات الأساسية والأحداث المحفزة:
 * 1. Earnings Dates - تواريخ إعلانات الأرباح
 * 2. Historical Earnings Surprises - المفاجآت التاريخية للأرباح
 * 3. Catalysts - الأحداث الخاصة والمحفزات
 */

export interface EarningsEvent {
  date: Date;
  quarter: string; // Q1, Q2, Q3, Q4
  year: number;
  estimatedEPS: number;
  actualEPS?: number;
  surprise?: number; // النسبة المئوية للمفاجأة
  priceChangePercent?: number; // تغير السعر بعد الإعلان
}

export interface Catalyst {
  date: Date;
  type: 'fda_approval' | 'product_launch' | 'merger' | 'earnings' | 'conference' | 'other';
  title: string;
  description: string;
  impact: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
  probability: number; // 0-100
}

export interface FundamentalCatalystsIndicators {
  earningsData: {
    nextEarningsDate?: Date;
    daysUntilEarnings?: number;
    earningsRisk: 'very_high' | 'high' | 'moderate' | 'low' | 'none';
    ivCrushRisk: number; // 0-100
    lastFourEarnings: EarningsEvent[];
    averageSurprise: number; // المتوسط التاريخي للمفاجآت
    surpriseVolatility: number; // تقلب المفاجآت
    score: number; // 0-100
    interpretation: string;
  };
  catalysts: {
    upcomingCatalysts: Catalyst[];
    nextCatalyst?: Catalyst;
    catalystScore: number; // 0-100
    overallCatalystImpact: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
    interpretation: string;
  };
  fundamentalScore: number; // 0-100
  overallFundamentalSignal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
}

/**
 * حساب بيانات الأرباح والمفاجآت التاريخية
 */
export function calculateEarningsData(
  nextEarningsDate?: Date,
  lastFourEarnings: EarningsEvent[] = [],
  currentDate: Date = new Date()
): FundamentalCatalystsIndicators['earningsData'] {
  // حساب الأيام المتبقية حتى الأرباح
  let daysUntilEarnings: number | undefined;
  let earningsRisk: 'very_high' | 'high' | 'moderate' | 'low' | 'none' = 'none';

  if (nextEarningsDate) {
    const timeDiff = nextEarningsDate.getTime() - currentDate.getTime();
    daysUntilEarnings = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    // تحديد مستوى المخاطرة
    if (daysUntilEarnings <= 0) {
      earningsRisk = 'very_high'; // الأرباح اليوم أو غداً
    } else if (daysUntilEarnings <= 3) {
      earningsRisk = 'very_high';
    } else if (daysUntilEarnings <= 7) {
      earningsRisk = 'high';
    } else if (daysUntilEarnings <= 14) {
      earningsRisk = 'moderate';
    } else if (daysUntilEarnings <= 30) {
      earningsRisk = 'low';
    } else {
      earningsRisk = 'none';
    }
  }

  // حساب متوسط المفاجآت والتقلب
  let averageSurprise = 0;
  let surpriseVolatility = 0;
  let maxSurprise = 0;
  let minSurprise = 0;

  if (lastFourEarnings.length > 0) {
    const surprises = lastFourEarnings
      .filter(e => e.surprise !== undefined)
      .map(e => e.surprise || 0);

    if (surprises.length > 0) {
      averageSurprise = surprises.reduce((a, b) => a + b, 0) / surprises.length;
      maxSurprise = Math.max(...surprises);
      minSurprise = Math.min(...surprises);
      surpriseVolatility = Math.abs(maxSurprise - minSurprise);
    }
  }

  // حساب مخاطر IV Crush
  let ivCrushRisk = 0;
  if (earningsRisk === 'very_high') {
    ivCrushRisk = 95;
  } else if (earningsRisk === 'high') {
    ivCrushRisk = 85;
  } else if (earningsRisk === 'moderate') {
    ivCrushRisk = 60;
  } else if (earningsRisk === 'low') {
    ivCrushRisk = 30;
  }

  // حساب الدرجة
  let score: number;
  let interpretation: string;

  if (earningsRisk === 'very_high') {
    score = 20;
    interpretation = '⚠️ خطر جداً - الأرباح قريبة جداً، مخاطر عالية جداً';
  } else if (earningsRisk === 'high') {
    score = 40;
    interpretation = '⚠️ خطر مرتفع - الأرباح قريبة، احذر من IV Crush';
  } else if (earningsRisk === 'moderate') {
    score = 60;
    interpretation = '⚠️ خطر معتدل - الأرباح خلال أسبوعين تقريباً';
  } else if (earningsRisk === 'low') {
    score = 75;
    interpretation = '✅ خطر منخفض - الأرباح بعيدة نسبياً';
  } else {
    score = 85;
    interpretation = '✅ آمن - لا توجد أرباح قريبة';
  }

  return {
    nextEarningsDate,
    daysUntilEarnings,
    earningsRisk,
    ivCrushRisk,
    lastFourEarnings,
    averageSurprise: Math.round(averageSurprise * 100) / 100,
    surpriseVolatility: Math.round(surpriseVolatility * 100) / 100,
    score,
    interpretation,
  };
}

/**
 * حساب تأثير الأحداث المحفزة (Catalysts)
 */
export function calculateCatalysts(
  upcomingCatalysts: Catalyst[] = [],
  currentDate: Date = new Date()
): FundamentalCatalystsIndicators['catalysts'] {
  // ترتيب الأحداث حسب التاريخ
  const sortedCatalysts = [...upcomingCatalysts]
    .filter(c => c.date >= currentDate)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const nextCatalyst = sortedCatalysts.length > 0 ? sortedCatalysts[0] : undefined;

  // حساب درجة الأحداث المحفزة
  let catalystScore = 0;
  let overallCatalystImpact: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative' = 'neutral';

  if (sortedCatalysts.length > 0) {
    // حساب المتوسط المرجح للتأثير
    let totalImpact = 0;
    let totalProbability = 0;

    sortedCatalysts.slice(0, 3).forEach(catalyst => {
      const impactValue = 
        catalyst.impact === 'very_positive' ? 100 :
        catalyst.impact === 'positive' ? 75 :
        catalyst.impact === 'neutral' ? 50 :
        catalyst.impact === 'negative' ? 25 :
        0;

      totalImpact += impactValue * (catalyst.probability / 100);
      totalProbability += catalyst.probability / 100;
    });

    catalystScore = totalProbability > 0 ? Math.round(totalImpact / totalProbability) : 50;

    // تحديد التأثير الكلي
    if (catalystScore >= 80) {
      overallCatalystImpact = 'very_positive';
    } else if (catalystScore >= 65) {
      overallCatalystImpact = 'positive';
    } else if (catalystScore >= 35) {
      overallCatalystImpact = 'neutral';
    } else if (catalystScore >= 20) {
      overallCatalystImpact = 'negative';
    } else {
      overallCatalystImpact = 'very_negative';
    }
  }

  let interpretation: string;
  if (sortedCatalysts.length === 0) {
    interpretation = '📅 لا توجد أحداث محفزة قريبة';
  } else if (nextCatalyst) {
    const daysUntilCatalyst = Math.ceil(
      (nextCatalyst.date.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    interpretation = `📌 ${nextCatalyst.title} خلال ${daysUntilCatalyst} يوم`;
  } else {
    interpretation = '📅 أحداث محفزة متعددة قريبة';
  }

  return {
    upcomingCatalysts: sortedCatalysts,
    nextCatalyst,
    catalystScore,
    overallCatalystImpact,
    interpretation,
  };
}

/**
 * دالة شاملة لحساب جميع مؤشرات البيانات الأساسية والأحداث المحفزة
 */
export function calculateAllFundamentalCatalystsIndicators(
  nextEarningsDate?: Date,
  lastFourEarnings: EarningsEvent[] = [],
  upcomingCatalysts: Catalyst[] = [],
  currentDate: Date = new Date()
): FundamentalCatalystsIndicators {
  const earningsData = calculateEarningsData(nextEarningsDate, lastFourEarnings, currentDate);
  const catalysts = calculateCatalysts(upcomingCatalysts, currentDate);

  // حساب الدرجة المركبة
  // الأوزان:
  // Earnings Data: 50%
  // Catalysts: 50%
  const fundamentalScore = Math.round(
    earningsData.score * 0.50 + 
    catalysts.catalystScore * 0.50
  );

  // تحديد الإشارة الأساسية الكلية
  let overallFundamentalSignal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  
  if (fundamentalScore >= 80) {
    overallFundamentalSignal = 'strong_buy';
  } else if (fundamentalScore >= 60) {
    overallFundamentalSignal = 'buy';
  } else if (fundamentalScore >= 40) {
    overallFundamentalSignal = 'hold';
  } else if (fundamentalScore >= 20) {
    overallFundamentalSignal = 'sell';
  } else {
    overallFundamentalSignal = 'strong_sell';
  }

  return {
    earningsData,
    catalysts,
    fundamentalScore,
    overallFundamentalSignal,
  };
}

/**
 * دالة مساعدة لإنشاء حدث أرباح
 */
export function createEarningsEvent(
  date: Date,
  quarter: string,
  year: number,
  estimatedEPS: number,
  actualEPS?: number,
  priceChangePercent?: number
): EarningsEvent {
  let surprise: number | undefined;
  if (actualEPS !== undefined && estimatedEPS !== 0) {
    surprise = ((actualEPS - estimatedEPS) / Math.abs(estimatedEPS)) * 100;
  }

  return {
    date,
    quarter,
    year,
    estimatedEPS,
    actualEPS,
    surprise,
    priceChangePercent,
  };
}

/**
 * دالة مساعدة لإنشاء حدث محفز
 */
export function createCatalyst(
  date: Date,
  type: Catalyst['type'],
  title: string,
  description: string,
  impact: Catalyst['impact'],
  probability: number = 50
): Catalyst {
  return {
    date,
    type,
    title,
    description,
    impact,
    probability: Math.max(0, Math.min(100, probability)),
  };
}

/**
 * أمثلة على الأحداث المحفزة الشهيرة
 */
export const COMMON_CATALYSTS = {
  FDA_APPROVAL: 'fda_approval',
  PRODUCT_LAUNCH: 'product_launch',
  MERGER: 'merger',
  EARNINGS: 'earnings',
  CONFERENCE: 'conference',
  OTHER: 'other',
} as const;

/**
 * أمثلة على أنواع الأحداث المحفزة
 */
export const CATALYST_EXAMPLES = {
  APPLE_EVENT: {
    title: 'Apple Event',
    description: 'إطلاق منتجات جديدة من Apple',
    type: 'product_launch',
    impact: 'positive',
  },
  FDA_DRUG_APPROVAL: {
    title: 'FDA Drug Approval',
    description: 'موافقة هيئة الغذاء والدواء على دواء جديد',
    type: 'fda_approval',
    impact: 'very_positive',
  },
  MERGER_ANNOUNCEMENT: {
    title: 'Merger Announcement',
    description: 'إعلان عن اندماج أو استحواذ',
    type: 'merger',
    impact: 'positive',
  },
  EARNINGS_CALL: {
    title: 'Earnings Call',
    description: 'مكالمة الأرباح الربع سنوية',
    type: 'earnings',
    impact: 'neutral',
  },
  CONFERENCE: {
    title: 'Tech Conference',
    description: 'مؤتمر تكنولوجي كبير',
    type: 'conference',
    impact: 'positive',
  },
} as const;
