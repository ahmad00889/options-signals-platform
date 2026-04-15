/**
 * Greeks Calculator - حساب معايير اليونانيات (Theta, Gamma, Vega, Rho)
 * باستخدام نموذج Black-Scholes
 */

// Normal distribution CDF
function normalCDF(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * x);
  const y =
    1.0 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

  return 0.5 * (1.0 + sign * y);
}

// Normal distribution PDF
function normalPDF(x: number): number {
  return Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
}

export interface GreeksMetrics {
  delta: number; // Delta (-1 to 1)
  gamma: number; // Gamma (سرعة تسارع الدلتا)
  theta: number; // Theta (تضاؤل القيمة يومياً)
  vega: number; // Vega (حساسية IV)
  rho: number; // Rho (حساسية أسعار الفائدة)
  thetaScore: number; // درجة Theta (0-100)
  gammaScore: number; // درجة Gamma (0-100)
  vegaScore: number; // درجة Vega (0-100)
  interpretation: string; // شرح تفسيري
}

export interface GreeksInput {
  spotPrice: number; // السعر الحالي
  strikePrice: number; // سعر التنفيذ
  timeToExpiration: number; // الوقت المتبقي (بالسنوات)
  riskFreeRate: number; // معدل الفائدة الخالي من المخاطر
  volatility: number; // التقلب (IV)
  optionType: 'call' | 'put'; // نوع الخيار
  daysToExpiration?: number; // الأيام المتبقية (بديل عن timeToExpiration)
}

/**
 * حساب معايير اليونانيات باستخدام Black-Scholes
 */
export function calculateGreeks(input: GreeksInput): GreeksMetrics {
  const S = input.spotPrice;
  const K = input.strikePrice;
  const T = input.daysToExpiration
    ? input.daysToExpiration / 365
    : input.timeToExpiration;
  const r = input.riskFreeRate;
  const sigma = input.volatility;
  const isCall = input.optionType === 'call';

  // حساب d1 و d2
  const d1 =
    (Math.log(S / K) + (r + (sigma * sigma) / 2) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);

  // Delta
  const delta = isCall
    ? normalCDF(d1)
    : normalCDF(d1) - 1;

  // Gamma
  const gamma = normalPDF(d1) / (S * sigma * Math.sqrt(T));

  // Theta (تضاؤل القيمة يومياً)
  let theta: number;
  if (isCall) {
    theta =
      (-S * normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) -
      r * K * Math.exp(-r * T) * normalCDF(d2);
  } else {
    theta =
      (-S * normalPDF(d1) * sigma) / (2 * Math.sqrt(T)) +
      r * K * Math.exp(-r * T) * normalCDF(-d2);
  }
  theta = theta / 365; // تحويل إلى قيمة يومية

  // Vega (حساسية IV)
  const vega = (S * normalPDF(d1) * Math.sqrt(T)) / 100; // لكل 1% تغير في IV

  // Rho (حساسية أسعار الفائدة)
  let rho: number;
  if (isCall) {
    rho = K * T * Math.exp(-r * T) * normalCDF(d2) / 100;
  } else {
    rho = -K * T * Math.exp(-r * T) * normalCDF(-d2) / 100;
  }

  // حساب الدرجات (0-100)
  const thetaScore = calculateThetaScore(theta, T);
  const gammaScore = calculateGammaScore(gamma, S);
  const vegaScore = calculateVegaScore(vega, sigma);

  // التفسير
  const interpretation = generateGreeksInterpretation({
    theta,
    gamma,
    vega,
    delta,
    isCall,
    daysToExpiration: input.daysToExpiration || Math.round(T * 365),
  });

  return {
    delta: Math.round(delta * 10000) / 10000,
    gamma: Math.round(gamma * 10000) / 10000,
    theta: Math.round(theta * 10000) / 10000,
    vega: Math.round(vega * 10000) / 10000,
    rho: Math.round(rho * 10000) / 10000,
    thetaScore,
    gammaScore,
    vegaScore,
    interpretation,
  };
}

/**
 * حساب درجة Theta (0-100)
 * Theta الموجب والعالي = درجة عالية (جيد للبائع)
 */
function calculateThetaScore(theta: number, timeToExpiration: number): number {
  // Theta الموجب أفضل للبائع
  if (theta > 0) {
    // كلما زاد theta، زادت الدرجة
    const score = Math.min(100, (Math.abs(theta) * 365 * 100) / 50);
    return Math.round(score);
  } else {
    // Theta السالب سيء
    return Math.max(0, 50 - Math.abs(theta) * 365 * 50);
  }
}

/**
 * حساب درجة Gamma (0-100)
 * Gamma المنخفض = درجة عالية (أكثر أماناً)
 * Gamma العالي = خطر (تغيرات سريعة في Delta)
 */
function calculateGammaScore(gamma: number, spotPrice: number): number {
  // Gamma المثالي: 0.01-0.05
  const idealGamma = 0.03;
  const diff = Math.abs(gamma - idealGamma);

  if (diff < 0.01) {
    return 95; // ممتاز
  } else if (diff < 0.02) {
    return 85; // جيد جداً
  } else if (diff < 0.05) {
    return 70; // جيد
  } else if (diff < 0.1) {
    return 50; // متوسط
  } else {
    return Math.max(20, 50 - diff * 100);
  }
}

/**
 * حساب درجة Vega (0-100)
 * Vega المعتدل = درجة عالية (حماية من تغيرات IV)
 */
function calculateVegaScore(vega: number, volatility: number): number {
  // Vega المثالي: 0.05-0.15
  const idealVega = 0.10;
  const diff = Math.abs(vega - idealVega);

  if (diff < 0.02) {
    return 95; // ممتاز
  } else if (diff < 0.05) {
    return 85; // جيد جداً
  } else if (diff < 0.1) {
    return 70; // جيد
  } else if (diff < 0.2) {
    return 50; // متوسط
  } else {
    return Math.max(20, 50 - diff * 50);
  }
}

interface InterpretationInput {
  theta: number;
  gamma: number;
  vega: number;
  delta: number;
  isCall: boolean;
  daysToExpiration: number;
}

/**
 * توليد شرح تفسيري لمعايير اليونانيات
 */
function generateGreeksInterpretation(input: InterpretationInput): string {
  const parts: string[] = [];

  // Theta
  if (input.theta > 0) {
    parts.push(
      `✅ Theta موجب (${input.theta.toFixed(4)}): تتحسن الصفقة يومياً بمرور الوقت - مثالي للبائع`
    );
  } else {
    parts.push(
      `⚠️ Theta سالب (${input.theta.toFixed(4)}): تتدهور الصفقة يومياً - مثالي للمشتري`
    );
  }

  // Gamma
  if (input.gamma < 0.02) {
    parts.push(`✅ Gamma منخفض (${input.gamma.toFixed(4)}): Delta مستقر - أقل خطورة`);
  } else if (input.gamma < 0.05) {
    parts.push(`✅ Gamma معتدل (${input.gamma.toFixed(4)}): Delta متوازن`);
  } else {
    parts.push(
      `⚠️ Gamma عالي (${input.gamma.toFixed(4)}): Delta متقلب - احذر من الانفجارات السعرية`
    );
  }

  // Vega
  if (input.vega < 0.05) {
    parts.push(`✅ Vega منخفض (${input.vega.toFixed(4)}): محمي من تغيرات IV`);
  } else if (input.vega < 0.15) {
    parts.push(`✅ Vega معتدل (${input.vega.toFixed(4)}): حساس لتغيرات IV`);
  } else {
    parts.push(
      `⚠️ Vega عالي (${input.vega.toFixed(4)}): احذر قبل إعلانات الأرباح (Earnings)`
    );
  }

  // Days to expiration
  if (input.daysToExpiration < 7) {
    parts.push(`⏰ أيام قليلة متبقية (${input.daysToExpiration}): تسارع تضاؤل الوقت`);
  } else if (input.daysToExpiration < 30) {
    parts.push(`⏰ أسبوعين تقريباً (${input.daysToExpiration}): تضاؤل معتدل`);
  } else {
    parts.push(`⏰ وقت كافي (${input.daysToExpiration} يوم): تضاؤل بطيء`);
  }

  return parts.join('\n');
}

/**
 * حساب تأثير اليونانيات على نسبة النجاح الإجمالية
 * الأوزان:
 * - Theta: 20% (الأهم للبائع)
 * - Gamma: 15% (الأمان)
 * - Vega: 15% (الحماية من IV)
 */
export function calculateGreeksImpactScore(
  greeks: GreeksMetrics,
  historicalGreeks: GreeksMetrics[] = []
): number {
  const thetaWeight = 0.2; // 20%
  const gammaWeight = 0.15; // 15%
  const vegaWeight = 0.15; // 15%

  const score =
    (greeks.thetaScore * thetaWeight +
      greeks.gammaScore * gammaWeight +
      greeks.vegaScore * vegaWeight) /
    (thetaWeight + gammaWeight + vegaWeight);

  return Math.round(score);
}

/**
 * توليد سجل تاريخي لمعايير اليونانيات
 */
export interface GreeksHistoryEntry {
  date: Date;
  theta: number;
  gamma: number;
  vega: number;
  rho: number;
  daysToExpiration: number;
}

export function generateGreeksHistory(
  input: GreeksInput,
  days: number = 30
): GreeksHistoryEntry[] {
  const history: GreeksHistoryEntry[] = [];
  const startDaysToExpiration = input.daysToExpiration || Math.round(input.timeToExpiration * 365);

  for (let i = 0; i <= days; i++) {
    const currentDaysToExpiration = Math.max(1, startDaysToExpiration - i);
    const greeks = calculateGreeks({
      ...input,
      daysToExpiration: currentDaysToExpiration,
    });

    history.push({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      theta: greeks.theta,
      gamma: greeks.gamma,
      vega: greeks.vega,
      rho: greeks.rho,
      daysToExpiration: currentDaysToExpiration,
    });
  }

  return history.reverse();
}
