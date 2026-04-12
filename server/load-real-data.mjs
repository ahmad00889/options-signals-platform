import mysql from 'mysql2/promise';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

/**
 * جلب البيانات التاريخية من Yahoo Finance
 */
async function fetchHistoricalData(symbol, months = 6) {
  try {
    const endDate = Math.floor(Date.now() / 1000);
    const startDate = Math.floor(Date.now() / 1000) - (months * 30 * 24 * 60 * 60);

    const url = `https://query1.finance.yahoo.com/v7/finance/download/${symbol}?period1=${startDate}&period2=${endDate}&interval=1d&events=history&includeAdjustedClose=true`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const lines = response.data.split('\n');
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;

      const [date, open, high, low, close, adjClose, volume] = lines[i].split(',');
      
      if (open && high && low && close && volume) {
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
    }

    console.log(`✅ تم جلب ${data.length} سجل لـ ${symbol}`);
    return data;
  } catch (error) {
    console.error(`❌ خطأ في جلب بيانات ${symbol}:`, error.message);
    return [];
  }
}

/**
 * جلب البيانات الحالية للسهم
 */
async function fetchCurrentStockData(symbol) {
  try {
    const url = `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=price,financialData`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 10000
    });

    const data = response.data.quoteSummary.result[0];
    const price = data.price;

    return {
      symbol,
      currentPrice: price.regularMarketPrice?.raw || 0,
      priceChange: price.regularMarketChange?.raw || 0,
      priceChangePercent: price.regularMarketChangePercent?.raw || 0,
      high52Week: price.fiftyTwoWeekHigh?.raw || 0,
      low52Week: price.fiftyTwoWeekLow?.raw || 0
    };
  } catch (error) {
    console.error(`❌ خطأ في جلب البيانات الحالية لـ ${symbol}:`, error.message);
    return null;
  }
}

/**
 * حساب المؤشرات الفنية
 */
function calculateIndicators(data) {
  if (data.length < 20) return null;

  // حساب RSI
  const rsi = calculateRSI(data);
  
  // حساب MACD
  const macd = calculateMACD(data);
  
  // حساب Bollinger Bands
  const bb = calculateBollingerBands(data);

  return {
    rsi: rsi[rsi.length - 1],
    macd: macd.macd[macd.macd.length - 1],
    bollingerUpper: bb.upper[bb.upper.length - 1],
    bollingerMiddle: bb.middle[bb.middle.length - 1],
    bollingerLower: bb.lower[bb.lower.length - 1]
  };
}

/**
 * حساب RSI
 */
function calculateRSI(data, period = 14) {
  const rsi = [];
  const changes = [];

  for (let i = 1; i < data.length; i++) {
    changes.push(data[i].close - data[i - 1].close);
  }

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
 * حساب MACD
 */
function calculateMACD(data) {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);
  
  const macd = [];
  for (let i = 0; i < ema12.length; i++) {
    macd.push(ema12[i] - (ema26[i] || 0));
  }

  return { macd, signal: [], histogram: [] };
}

/**
 * حساب EMA
 */
function calculateEMA(data, period) {
  const ema = [];
  const k = 2 / (period + 1);

  let sum = 0;
  for (let i = 0; i < Math.min(period, data.length); i++) {
    sum += data[i].close;
  }

  let emaValue = sum / Math.min(period, data.length);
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
function calculateBollingerBands(data, period = 20) {
  const upper = [];
  const middle = [];
  const lower = [];

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += data[j].close;
    }
    const avg = sum / period;

    let variance = 0;
    for (let j = i - period + 1; j <= i; j++) {
      variance += Math.pow(data[j].close - avg, 2);
    }
    const stdDev = Math.sqrt(variance / period);

    middle.push(avg);
    upper.push(avg + 2 * stdDev);
    lower.push(avg - 2 * stdDev);
  }

  return { upper, middle, lower };
}

/**
 * تحميل البيانات الحقيقية
 */
async function loadRealData() {
  const symbols = ['SPY', 'QQQ', 'AAPL', 'MSFT'];
  
  console.log('🚀 بدء تحميل البيانات الحقيقية من Yahoo Finance...\n');

  for (const symbol of symbols) {
    console.log(`📊 جاري تحميل بيانات ${symbol}...`);
    
    // جلب البيانات التاريخية
    const historicalData = await fetchHistoricalData(symbol);
    
    if (historicalData.length === 0) {
      console.log(`⚠️ لم يتم جلب بيانات لـ ${symbol}\n`);
      continue;
    }

    // جلب البيانات الحالية
    const currentData = await fetchCurrentStockData(symbol);
    
    if (!currentData) {
      console.log(`⚠️ لم يتم جلب البيانات الحالية لـ ${symbol}\n`);
      continue;
    }

    // حساب المؤشرات
    const indicators = calculateIndicators(historicalData);
    
    console.log(`   السعر الحالي: $${currentData.currentPrice.toFixed(2)}`);
    console.log(`   التغير: ${currentData.priceChangePercent.toFixed(2)}%`);
    if (indicators) {
      console.log(`   RSI: ${indicators.rsi.toFixed(2)}`);
      console.log(`   MACD: ${indicators.macd.toFixed(4)}`);
    }
    console.log(`✅ تم تحميل بيانات ${symbol} بنجاح\n`);
  }

  console.log('✨ انتهى تحميل البيانات الحقيقية!');
  await connection.end();
}

// تشغيل السكريبت
loadRealData().catch(error => {
  console.error('❌ خطأ:', error);
  process.exit(1);
});
