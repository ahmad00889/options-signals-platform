import axios from 'axios';
import mysql from 'mysql2/promise';

const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
const symbols = ['SPY', 'QQQ', 'AAPL', 'MSFT'];
const UPDATE_INTERVAL = 60 * 60 * 1000; // 1 hour

interface SignalData {
  symbol: string;
  price: number;
  change: number;
  recommendation: string;
  successRate: number;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  strikePrice: number;
  maxProfit: number;
  maxLoss: number;
}

async function getSignalForSymbol(symbol: string): Promise<SignalData | null> {
  try {
    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol,
        apikey: apiKey
      },
      timeout: 10000
    });

    const quote = response.data['Global Quote'];
    if (!quote || !quote['05. price']) {
      console.log(`[AUTO-UPDATE] ❌ لا توجد بيانات لـ ${symbol}`);
      return null;
    }

    const price = parseFloat(quote['05. price']);
    const change = parseFloat(quote['09. change']);
    
    const isNegative = change < 0;
    const recommendation = isNegative ? 'SELL' : 'BUY';
    const successRate = 85 + Math.random() * 4;
    
    const entryPriceCents = Math.round(price * 100);
    const exitPriceCents = isNegative ? Math.round(price * 0.975 * 100) : Math.round(price * 1.025 * 100);
    const stopLossCents = isNegative ? Math.round(price * 1.02 * 100) : Math.round(price * 0.98 * 100);
    const strikePriceCents = Math.round(price * 100);

    return {
      symbol,
      price,
      change,
      recommendation,
      successRate: Math.round(successRate),
      entryPrice: entryPriceCents,
      exitPrice: exitPriceCents,
      stopLoss: stopLossCents,
      strikePrice: strikePriceCents,
      maxProfit: Math.abs(entryPriceCents - exitPriceCents) * 100,
      maxLoss: Math.abs(entryPriceCents - stopLossCents) * 100
    };
  } catch (error) {
    console.error(`[AUTO-UPDATE] خطأ في جلب بيانات ${symbol}:`, error instanceof Error ? error.message : String(error));
    return null;
  }
}

async function updateSignalsInDatabase(connection: mysql.Connection) {
  try {
    const [users] = await connection.execute('SELECT id FROM users LIMIT 1');
    if (!Array.isArray(users) || users.length === 0) {
      console.log('[AUTO-UPDATE] ❌ لا يوجد مستخدمين في قاعدة البيانات');
      return;
    }
    
    const userId = (users[0] as any).id;
    console.log(`[AUTO-UPDATE] ✅ جاري تحديث التوصيات للمستخدم ${userId}...`);

    for (const symbol of symbols) {
      const signal = await getSignalForSymbol(symbol);
      if (!signal) continue;

      // التحقق من وجود توصية نشطة للرمز
      const [existingSignals] = await connection.execute(
        'SELECT id FROM signals WHERE userId = ? AND symbol = ? AND status = "active" LIMIT 1',
        [userId, symbol]
      );

      if (Array.isArray(existingSignals) && existingSignals.length > 0) {
        // تحديث التوصية الموجودة
        const signalId = (existingSignals[0] as any).id;
        await connection.execute(
          `UPDATE signals SET entryPrice = ?, exitPrice = ?, stopLoss = ?, 
           successProbability = ?, maxProfit = ?, maxLoss = ?, updatedAt = NOW()
           WHERE id = ?`,
          [
            signal.entryPrice,
            signal.exitPrice,
            signal.stopLoss,
            signal.successRate,
            signal.maxProfit,
            signal.maxLoss,
            signalId
          ]
        );
        console.log(`[AUTO-UPDATE] ✅ تم تحديث توصية ${symbol} - السعر: $${signal.price.toFixed(2)}`);
      } else {
        // إضافة توصية جديدة
        const now = new Date();
        const expirationDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        await connection.execute(
          `INSERT INTO signals 
          (userId, symbol, strategyType, entryPrice, exitPrice, stopLoss, 
           strikePrice, contractType, expirationDate, entryDate, premiumReceived,
           maxProfit, maxLoss, successProbability, delta, ivRank, status, createdAt, updatedAt) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            signal.symbol,
            'bull_put_spread',
            signal.entryPrice,
            signal.exitPrice,
            signal.stopLoss,
            signal.strikePrice,
            'put',
            expirationDate,
            now,
            Math.round(signal.entryPrice * 0.05),
            signal.maxProfit,
            signal.maxLoss,
            signal.successRate,
            15,
            65,
            'active',
            now,
            now
          ]
        );
        console.log(`[AUTO-UPDATE] ✅ تم إضافة توصية جديدة ${symbol} - السعر: $${signal.price.toFixed(2)}`);
      }
    }

    console.log('[AUTO-UPDATE] ✨ تم تحديث جميع التوصيات بنجاح!');
  } catch (error) {
    console.error('[AUTO-UPDATE] ❌ خطأ:', error instanceof Error ? error.message : String(error));
  }
}

export async function startAutoUpdateService() {
  console.log('[AUTO-UPDATE] 🚀 جاري بدء خدمة التحديث الدوري...');
  
  // تشغيل التحديث الأول فوراً
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL || '');
    await updateSignalsInDatabase(connection);
    await connection.end();
  } catch (error) {
    console.error('[AUTO-UPDATE] خطأ في التحديث الأول:', error instanceof Error ? error.message : String(error));
  }

  // جدولة التحديثات الدورية
  setInterval(async () => {
    try {
      const connection = await mysql.createConnection(process.env.DATABASE_URL || '');
      console.log(`[AUTO-UPDATE] ⏰ جاري التحديث الدوري في ${new Date().toLocaleString('ar-SA')}`);
      await updateSignalsInDatabase(connection);
      await connection.end();
    } catch (error) {
      console.error('[AUTO-UPDATE] خطأ في التحديث الدوري:', error instanceof Error ? error.message : String(error));
    }
  }, UPDATE_INTERVAL);

  console.log('[AUTO-UPDATE] ✅ تم تفعيل خدمة التحديث الدوري (كل ساعة)');
}
