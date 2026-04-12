import axios from 'axios';

export interface HistoricalData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  adjClose: number;
}

export interface StockAnalysis {
  symbol: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  high52Week: number;
  low52Week: number;
  marketCap: number;
  pe: number;
  dividend: number;
  lastUpdate: Date;
}

/**
 * جلب البيانات التاريخية من Yahoo Finance
 * يجلب آخر 6 أشهر من البيانات اليومية
 */
export async function fetchHistoricalData(symbol: string, months: number = 6): Promise<HistoricalData[]> {
  try {
    const endDate = Math.floor(Date.now() / 1000);
    const startDate = Math.floor(Date.now() / 1000) - (months * 30 * 24 * 60 * 60);

    const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=financialData,quoteType`;
    
    // استخدام endpoint بديل للبيانات التاريخية
    const historicalUrl = `https://query1.finance.yahoo.com/v7/finance/download/${symbol}?period1=${startDate}&period2=${endDate}&interval=1d&events=history`;
    
    const response = await axios.get(historicalUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    // معالجة CSV data
    const lines = response.data.split('\n');
    const data: HistoricalData[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;

      const [date, open, high, low, close, adjClose, volume] = lines[i].split(',');
      
      data.push({
        date,
        open: parseFloat(open),
        high: parseFloat(high),
        low: parseFloat(low),
        close: parseFloat(close),
        adjClose: parseFloat(adjClose),
        volume: parseInt(volume)
      });
    }

    return data;
  } catch (error) {
    console.error(`Error fetching historical data for ${symbol}:`, error);
    return [];
  }
}

/**
 * جلب البيانات الحالية للسهم
 */
export async function fetchCurrentStockData(symbol: string): Promise<StockAnalysis | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=price,financialData,quoteType`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const data = response.data.quoteSummary.result[0];
    const price = data.price;
    const financial = data.financialData;

    return {
      symbol,
      currentPrice: price.regularMarketPrice.raw,
      priceChange: price.regularMarketChange.raw,
      priceChangePercent: price.regularMarketChangePercent.raw,
      high52Week: price.fiftyTwoWeekHigh.raw,
      low52Week: price.fiftyTwoWeekLow.raw,
      marketCap: financial.marketCap?.raw || 0,
      pe: financial.trailingPE?.raw || 0,
      dividend: price.trailingAnnualDividendRate?.raw || 0,
      lastUpdate: new Date()
    };
  } catch (error) {
    console.error(`Error fetching current data for ${symbol}:`, error);
    return null;
  }
}

/**
 * حساب المتوسط المتحرك
 */
export function calculateMovingAverage(data: HistoricalData[], period: number): number[] {
  const ma: number[] = [];
  
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += data[j].close;
    }
    ma.push(sum / period);
  }
  
  return ma;
}

/**
 * حساب RSI (Relative Strength Index)
 */
export function calculateRSI(data: HistoricalData[], period: number = 14): number[] {
  const rsi: number[] = [];
  const changes: number[] = [];

  // حساب التغييرات
  for (let i = 1; i < data.length; i++) {
    changes.push(data[i].close - data[i - 1].close);
  }

  // حساب المكاسب والخسائر
  let gains = 0, losses = 0;
  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) gains += changes[i];
    else losses += Math.abs(changes[i]);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period; i < changes.length; i++) {
    const change = changes[i];
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) + Math.abs(change)) / period;
    }

    const rs = avgGain / avgLoss;
    const rsiValue = 100 - (100 / (1 + rs));
    rsi.push(rsiValue);
  }

  return rsi;
}

/**
 * حساب MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(data: HistoricalData[]): { macd: number[]; signal: number[]; histogram: number[] } {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);
  
  const macd: number[] = [];
  for (let i = 0; i < ema12.length; i++) {
    macd.push(ema12[i] - ema26[i]);
  }

  const signal = calculateEMA(macd.map(m => ({ close: m } as any)), 9);
  
  const histogram: number[] = [];
  for (let i = 0; i < macd.length; i++) {
    histogram.push(macd[i] - (signal[i] || 0));
  }

  return { macd, signal, histogram };
}

/**
 * حساب EMA (Exponential Moving Average)
 */
function calculateEMA(data: any[], period: number): number[] {
  const ema: number[] = [];
  const k = 2 / (period + 1);

  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }

  let emaValue = sum / period;
  ema.push(emaValue);

  for (let i = period; i < data.length; i++) {
    emaValue = data[i].close * k + emaValue * (1 - k);
    ema.push(emaValue);
  }

  return ema;
}

/**
 * حساب Bollinger Bands
 */
export function calculateBollingerBands(data: HistoricalData[], period: number = 20): {
  upper: number[];
  middle: number[];
  lower: number[];
} {
  const ma = calculateMovingAverage(data, period);
  const upper: number[] = [];
  const middle: number[] = [];
  const lower: number[] = [];

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += Math.pow(data[j].close - ma[i - period + 1], 2);
    }
    const stdDev = Math.sqrt(sum / period);
    const midValue = ma[i - period + 1];

    middle.push(midValue);
    upper.push(midValue + 2 * stdDev);
    lower.push(midValue - 2 * stdDev);
  }

  return { upper, middle, lower };
}

/**
 * تحديد مستويات الدعم والمقاومة
 */
export function identifySupportResistance(data: HistoricalData[]): {
  support: number[];
  resistance: number[];
} {
  const support: number[] = [];
  const resistance: number[] = [];

  // البحث عن القمم والقيعان المحلية
  for (let i = 1; i < data.length - 1; i++) {
    // قمة محلية (مقاومة)
    if (data[i].high > data[i - 1].high && data[i].high > data[i + 1].high) {
      resistance.push(data[i].high);
    }
    // قاع محلي (دعم)
    if (data[i].low < data[i - 1].low && data[i].low < data[i + 1].low) {
      support.push(data[i].low);
    }
  }

  // إزالة التكرارات والترتيب
  const uniqueSupport = Array.from(new Set(support)).sort((a, b) => a - b);
  const uniqueResistance = Array.from(new Set(resistance)).sort((a, b) => a - b);

  return {
    support: uniqueSupport.slice(-3), // آخر 3 مستويات دعم
    resistance: uniqueResistance.slice(-3) // آخر 3 مستويات مقاومة
  };
}

/**
 * حساب نسبة الربح والخسارة المتوقعة
 */
export function calculateRiskReward(
  entryPrice: number,
  supportLevel: number,
  resistanceLevel: number
): { maxProfit: number; maxLoss: number; ratio: number } {
  const maxLoss = entryPrice - supportLevel;
  const maxProfit = resistanceLevel - entryPrice;
  const ratio = maxProfit / maxLoss;

  return { maxProfit, maxLoss, ratio };
}
