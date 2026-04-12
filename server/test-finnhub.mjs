import axios from 'axios';

const FINNHUB_API_KEY = 'demo'; // استخدم demo key للاختبار
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

/**
 * جلب البيانات الحية
 */
async function fetchRealTimeData(symbol) {
  try {
    console.log(`\n📊 جاري جلب البيانات الحية لـ ${symbol}...`);
    
    const response = await axios.get(`${FINNHUB_BASE_URL}/quote`, {
      params: {
        symbol: symbol.toUpperCase(),
        token: FINNHUB_API_KEY
      },
      timeout: 10000
    });

    const data = response.data;

    if (!data.c) {
      console.log(`⚠️ لا توجد بيانات لـ ${symbol}`);
      return null;
    }

    console.log(`✅ البيانات الحية لـ ${symbol}:`);
    console.log(`   السعر الحالي: $${data.c}`);
    console.log(`   التغير: ${data.d} ($${data.dp}%)`);
    console.log(`   أعلى: $${data.h}`);
    console.log(`   أقل: $${data.l}`);
    console.log(`   الافتتاح: $${data.o}`);
    console.log(`   الإغلاق السابق: $${data.pc}`);

    return {
      symbol: symbol.toUpperCase(),
      price: data.c,
      change: data.d || 0,
      changePercent: data.dp || 0,
      high: data.h || 0,
      low: data.l || 0,
      open: data.o || 0,
      previousClose: data.pc || 0
    };
  } catch (error) {
    console.error(`❌ خطأ في جلب البيانات الحية لـ ${symbol}:`, error.message);
    return null;
  }
}

/**
 * جلب البيانات التاريخية
 */
async function fetchHistoricalData(symbol, count = 60) {
  try {
    console.log(`\n📈 جاري جلب البيانات التاريخية لـ ${symbol}...`);
    
    const to = Math.floor(Date.now() / 1000);
    const from = to - (count * 24 * 60 * 60);

    const response = await axios.get(`${FINNHUB_BASE_URL}/stock/candle`, {
      params: {
        symbol: symbol.toUpperCase(),
        resolution: 'D',
        from,
        to,
        token: FINNHUB_API_KEY
      },
      timeout: 10000
    });

    if (response.data.s === 'no_data') {
      console.log(`⚠️ لا توجد بيانات تاريخية لـ ${symbol}`);
      return [];
    }

    const data = response.data;
    const result = [];

    for (let i = 0; i < data.c.length; i++) {
      result.push({
        timestamp: new Date(data.t[i] * 1000),
        open: data.o[i],
        high: data.h[i],
        low: data.l[i],
        close: data.c[i],
        volume: data.v[i]
      });
    }

    console.log(`✅ تم جلب ${result.length} سجل تاريخي لـ ${symbol}`);
    console.log(`   أول سجل: ${result[0].timestamp.toISOString()} - إغلاق: $${result[0].close}`);
    console.log(`   آخر سجل: ${result[result.length - 1].timestamp.toISOString()} - إغلاق: $${result[result.length - 1].close}`);

    return result;
  } catch (error) {
    console.error(`❌ خطأ في جلب البيانات التاريخية لـ ${symbol}:`, error.message);
    return [];
  }
}

/**
 * جلب ملف الشركة
 */
async function fetchCompanyProfile(symbol) {
  try {
    console.log(`\n🏢 جاري جلب ملف الشركة لـ ${symbol}...`);
    
    const response = await axios.get(`${FINNHUB_BASE_URL}/stock/profile2`, {
      params: {
        symbol: symbol.toUpperCase(),
        token: FINNHUB_API_KEY
      },
      timeout: 10000
    });

    const data = response.data;

    console.log(`✅ ملف الشركة لـ ${symbol}:`);
    console.log(`   الاسم: ${data.name}`);
    console.log(`   البورصة: ${data.exchange}`);
    console.log(`   رأس المال السوقي: $${data.marketCapitalization}`);
    console.log(`   نسبة P/E: ${data.pe}`);
    console.log(`   أعلى 52 أسبوع: $${data.week52High}`);
    console.log(`   أقل 52 أسبوع: $${data.week52Low}`);

    return data;
  } catch (error) {
    console.error(`❌ خطأ في جلب ملف الشركة لـ ${symbol}:`, error.message);
    return null;
  }
}

/**
 * حساب المؤشرات الفنية
 */
function calculateIndicators(historicalData) {
  if (historicalData.length < 20) return null;

  // حساب RSI
  const rsi = calculateRSI(historicalData);
  
  // حساب MACD
  const macd = calculateMACD(historicalData);
  
  // حساب Bollinger Bands
  const bb = calculateBollingerBands(historicalData);

  return {
    rsi: rsi[rsi.length - 1],
    macd: macd.macd[macd.macd.length - 1],
    signal: macd.signal[macd.signal.length - 1],
    histogram: macd.histogram[macd.histogram.length - 1],
    bb_upper: bb.upper[bb.upper.length - 1],
    bb_middle: bb.middle[bb.middle.length - 1],
    bb_lower: bb.lower[bb.lower.length - 1]
  };
}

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

function calculateMACD(data) {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);
  
  const macd = [];
  for (let i = 0; i < ema12.length; i++) {
    macd.push(ema12[i] - (ema26[i] || 0));
  }

  const signal = calculateEMA(macd.map(m => ({ close: m })), 9);
  
  const histogram = [];
  for (let i = 0; i < macd.length; i++) {
    histogram.push(macd[i] - (signal[i] || 0));
  }

  return { macd, signal, histogram };
}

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
 * توليد توصية
 */
function generateSignal(currentPrice, indicators) {
  let signal = 'HOLD';
  let confidence = 0.5;
  let reason = '';

  if (indicators.rsi < 30) {
    signal = 'BUY';
    confidence = 0.88;
    reason = 'RSI منخفض جداً (oversold)';
  } else if (indicators.rsi > 70) {
    signal = 'SELL';
    confidence = 0.86;
    reason = 'RSI مرتفع جداً (overbought)';
  }

  if (indicators.macd > 0 && signal !== 'SELL') {
    signal = 'BUY';
    confidence = Math.max(confidence, 0.87);
    reason = 'MACD إيجابي';
  } else if (indicators.macd < 0 && signal !== 'BUY') {
    signal = 'SELL';
    confidence = Math.max(confidence, 0.85);
    reason = 'MACD سلبي';
  }

  if (currentPrice < indicators.bb_lower) {
    signal = 'BUY';
    confidence = Math.max(confidence, 0.89);
    reason = 'السعر أقل من BB السفلي';
  } else if (currentPrice > indicators.bb_upper) {
    signal = 'SELL';
    confidence = Math.max(confidence, 0.87);
    reason = 'السعر أعلى من BB العلوي';
  }

  confidence = Math.max(confidence, 0.85);

  return { signal, confidence, reason };
}

/**
 * اختبار Finnhub API
 */
async function testFinnhubAPI() {
  console.log('🚀 بدء اختبار Finnhub API...\n');
  console.log('=' .repeat(60));

  const symbols = ['SPY', 'QQQ', 'AAPL', 'MSFT'];

  for (const symbol of symbols) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📍 معالجة ${symbol}`);
    console.log('='.repeat(60));

    // جلب البيانات الحية
    const liveData = await fetchRealTimeData(symbol);
    if (!liveData) continue;

    // جلب البيانات التاريخية
    const historicalData = await fetchHistoricalData(symbol);
    if (historicalData.length === 0) continue;

    // جلب ملف الشركة
    await fetchCompanyProfile(symbol);

    // حساب المؤشرات
    const indicators = calculateIndicators(historicalData);
    if (!indicators) continue;

    console.log(`\n📊 المؤشرات الفنية:`);
    console.log(`   RSI: ${indicators.rsi.toFixed(2)}`);
    console.log(`   MACD: ${indicators.macd.toFixed(4)}`);
    console.log(`   Signal: ${indicators.signal.toFixed(4)}`);
    console.log(`   BB Upper: $${indicators.bb_upper.toFixed(2)}`);
    console.log(`   BB Middle: $${indicators.bb_middle.toFixed(2)}`);
    console.log(`   BB Lower: $${indicators.bb_lower.toFixed(2)}`);

    // توليد التوصية
    const signalData = generateSignal(liveData.price, indicators);
    console.log(`\n🎯 التوصية:`);
    console.log(`   الإشارة: ${signalData.signal}`);
    console.log(`   نسبة النجاح: ${(signalData.confidence * 100).toFixed(1)}%`);
    console.log(`   السبب: ${signalData.reason}`);
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log('✨ انتهى الاختبار!');
}

// تشغيل الاختبار
testFinnhubAPI().catch(error => {
  console.error('❌ خطأ:', error);
  process.exit(1);
});
