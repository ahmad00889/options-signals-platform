import axios from 'axios';

/**
 * خدمة جلب بيانات السوق الحقيقية من Yahoo Finance
 */

interface StockData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
  timestamp: Date;
}

interface OptionData {
  symbol: string;
  strikePrice: number;
  delta: number;
  gamma: number;
  vega: number;
  theta: number;
  impliedVolatility: number;
  bid: number;
  ask: number;
  lastPrice: number;
  volume: number;
  openInterest: number;
  expirationDate: string;
  optionType: 'CALL' | 'PUT';
}

interface TechnicalAnalysis {
  symbol: string;
  rsi: number;
  macd: number;
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  };
  supportLevels: number[];
  resistanceLevels: number[];
  trendDirection: 'UP' | 'DOWN' | 'NEUTRAL';
}

/**
 * جلب سعر السهم الحالي
 */
export async function getStockPrice(symbol: string): Promise<StockData | null> {
  try {
    // استخدام Yahoo Finance API
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1y`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const result = response.data.chart.result[0];
    const quote = result.meta;
    const regularMarketPrice = quote.regularMarketPrice;
    const previousClose = quote.previousClose;
    const change = regularMarketPrice - previousClose;
    const changePercent = (change / previousClose) * 100;

    // جلب البيانات التاريخية لحساب High و Low
    const timestamps = result.timestamp;
    const closes = result.indicators.quote[0].close;
    const highs = result.indicators.quote[0].high;
    const lows = result.indicators.quote[0].low;
    const volumes = result.indicators.quote[0].volume;

    const dayHigh = Math.max(...highs.filter((h: number) => h !== null));
    const dayLow = Math.min(...lows.filter((l: number) => l !== null));
    const dayVolume = volumes[volumes.length - 1] || 0;

    return {
      symbol,
      price: regularMarketPrice,
      change,
      changePercent,
      high: dayHigh,
      low: dayLow,
      volume: dayVolume,
      timestamp: new Date()
    };
  } catch (error) {
    console.error(`Error fetching stock price for ${symbol}:`, error);
    return null;
  }
}

/**
 * حساب مستويات الدعم والمقاومة
 */
export function calculateSupportResistance(
  prices: number[],
  period: number = 20
): { support: number[]; resistance: number[] } {
  if (prices.length < period) {
    return { support: [], resistance: [] };
  }

  const support: number[] = [];
  const resistance: number[] = [];

  // حساب أقل نقطة (Support)
  for (let i = period; i < prices.length; i++) {
    const window = prices.slice(i - period, i);
    const min = Math.min(...window);
    const max = Math.max(...window);
    
    if (min === prices[i - 1]) {
      support.push(min);
    }
    if (max === prices[i - 1]) {
      resistance.push(max);
    }
  }

  // إزالة التكرارات والترتيب
  const uniqueSupport = Array.from(new Set(support)).sort((a, b) => a - b);
  const uniqueResistance = Array.from(new Set(resistance)).sort((a, b) => b - a);

  return {
    support: uniqueSupport.slice(0, 3),
    resistance: uniqueResistance.slice(0, 3)
  };
}

/**
 * حساب مؤشر RSI (Relative Strength Index)
 */
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = prices.length - period; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));

  return rsi;
}

/**
 * حساب MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(prices: number[]): number {
  if (prices.length < 26) return 0;

  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  const macd = ema12 - ema26;

  return macd;
}

/**
 * حساب EMA (Exponential Moving Average)
 */
function calculateEMA(prices: number[], period: number): number {
  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b) / period;

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }

  return ema;
}

/**
 * حساب Bollinger Bands
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: number; middle: number; lower: number } {
  if (prices.length < period) {
    return { upper: 0, middle: 0, lower: 0 };
  }

  const recentPrices = prices.slice(-period);
  const middle = recentPrices.reduce((a, b) => a + b) / period;

  const variance =
    recentPrices.reduce((sum, price) => sum + Math.pow(price - middle, 2), 0) /
    period;
  const standardDeviation = Math.sqrt(variance);

  return {
    upper: middle + stdDev * standardDeviation,
    middle,
    lower: middle - stdDev * standardDeviation
  };
}

/**
 * تحليل فني شامل
 */
export async function performTechnicalAnalysis(
  symbol: string,
  prices: number[]
): Promise<TechnicalAnalysis | null> {
  try {
    const rsi = calculateRSI(prices);
    const macd = calculateMACD(prices);
    const bollingerBands = calculateBollingerBands(prices);
    const { support, resistance } = calculateSupportResistance(prices);

    // تحديد اتجاه الاتجاه
    const recentPrice = prices[prices.length - 1];
    const previousPrice = prices[prices.length - 20] || prices[0];
    const trendDirection =
      recentPrice > previousPrice ? 'UP' : recentPrice < previousPrice ? 'DOWN' : 'NEUTRAL';

    return {
      symbol,
      rsi,
      macd,
      bollingerBands,
      supportLevels: support,
      resistanceLevels: resistance,
      trendDirection
    };
  } catch (error) {
    console.error(`Error performing technical analysis for ${symbol}:`, error);
    return null;
  }
}

/**
 * حساب Delta للخيار (تقريبي)
 * Delta = معدل التغير في سعر الخيار بالنسبة لسعر السهم
 */
export function calculateDelta(
  stockPrice: number,
  strikePrice: number,
  timeToExpiration: number,
  volatility: number,
  riskFreeRate: number = 0.05,
  optionType: 'CALL' | 'PUT' = 'CALL'
): number {
  // استخدام تقريب بسيط بدلاً من Black-Scholes الكامل
  const moneyness = stockPrice / strikePrice;
  const timeValue = Math.sqrt(timeToExpiration);
  
  let delta = 0;
  
  if (optionType === 'CALL') {
    delta = Math.min(1, Math.max(0, (moneyness - 0.95) / (0.1 * volatility * timeValue)));
  } else {
    delta = Math.max(-1, Math.min(0, (moneyness - 1.05) / (0.1 * volatility * timeValue)));
  }

  return delta;
}

/**
 * حساب IV Rank (Implied Volatility Rank)
 * يقيس مستوى التقلبات الضمنية بالنسبة للفترة التاريخية
 */
export function calculateIVRank(
  currentIV: number,
  historicalIVs: number[]
): number {
  if (historicalIVs.length === 0) return 50;

  const minIV = Math.min(...historicalIVs);
  const maxIV = Math.max(...historicalIVs);

  if (maxIV === minIV) return 50;

  const ivRank = ((currentIV - minIV) / (maxIV - minIV)) * 100;
  return Math.min(100, Math.max(0, ivRank));
}

/**
 * توليد توصية بناءً على التحليل الفني
 */
export function generateSignal(
  analysis: TechnicalAnalysis,
  stockData: StockData,
  successRateThreshold: number = 0.85
): { signal: 'BUY' | 'SELL' | 'HOLD'; confidence: number; reason: string } {
  let buySignals = 0;
  let sellSignals = 0;
  let reasons: string[] = [];

  // تحليل RSI
  if (analysis.rsi < 30) {
    buySignals++;
    reasons.push('RSI منخفض جداً (فرصة شراء)');
  } else if (analysis.rsi > 70) {
    sellSignals++;
    reasons.push('RSI مرتفع جداً (فرصة بيع)');
  }

  // تحليل MACD
  if (analysis.macd > 0) {
    buySignals++;
    reasons.push('MACD موجب (اتجاه صعودي)');
  } else {
    sellSignals++;
    reasons.push('MACD سالب (اتجاه هبوطي)');
  }

  // تحليل Bollinger Bands
  if (stockData.price < analysis.bollingerBands.lower) {
    buySignals++;
    reasons.push('السعر أقل من Bollinger Bands السفلى');
  } else if (stockData.price > analysis.bollingerBands.upper) {
    sellSignals++;
    reasons.push('السعر أعلى من Bollinger Bands العليا');
  }

  // تحليل الاتجاه
  if (analysis.trendDirection === 'UP') {
    buySignals++;
    reasons.push('الاتجاه صعودي');
  } else if (analysis.trendDirection === 'DOWN') {
    sellSignals++;
    reasons.push('الاتجاه هبوطي');
  }

  // تحديد الإشارة والثقة
  const totalSignals = buySignals + sellSignals;
  let signal: 'BUY' | 'SELL' | 'HOLD' = 'HOLD';
  let confidence = 0;

  if (buySignals > sellSignals) {
    signal = 'BUY';
    confidence = buySignals / totalSignals;
  } else if (sellSignals > buySignals) {
    signal = 'SELL';
    confidence = sellSignals / totalSignals;
  } else {
    confidence = 0.5;
  }

  return {
    signal,
    confidence,
    reason: reasons.join(' | ')
  };
}
