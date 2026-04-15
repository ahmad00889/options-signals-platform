import { getDb } from './db';
import {
  getStockPrice,
  performTechnicalAnalysis,
  calculateDelta,
  calculateIVRank,
  generateSignal
} from './market-data';
import { signals, trades } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * توليد توصيات حقيقية بناءً على بيانات السوق الحية
 */
export async function generateRealTimeSignals(
  symbols: string[],
  userId: number
) {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }

    const generatedSignals = [];

    for (const symbol of symbols) {
      // جلب سعر السهم الحالي
      const stockData = await getStockPrice(symbol);
      if (!stockData) {
        console.warn(`Could not fetch data for ${symbol}`);
        continue;
      }

      // إجراء التحليل الفني
      // ملاحظة: في التطبيق الحقيقي، نحتاج إلى جلب البيانات التاريخية
      // هنا نستخدم بيانات تقريبية
      const historicalPrices = generateMockHistoricalPrices(stockData.price);
      const analysis = await performTechnicalAnalysis(symbol, historicalPrices);

      if (!analysis) {
        console.warn(`Could not perform analysis for ${symbol}`);
        continue;
      }

      // توليد الإشارة
      const signalData = generateSignal(analysis, stockData);

      // حساب معايير الخيارات
      const timeToExpiration = 30 / 365; // 30 يوم
      const volatility = Math.abs(analysis.macd) + 0.2; // تقريبي
      
      const callDelta = calculateDelta(
        stockData.price,
        stockData.price * 0.98,
        timeToExpiration,
        volatility,
        0.05,
        'CALL'
      );

      const putDelta = calculateDelta(
        stockData.price,
        stockData.price * 1.02,
        timeToExpiration,
        volatility,
        0.05,
        'PUT'
      );

      const ivRank = calculateIVRank(volatility, [volatility * 0.8, volatility, volatility * 1.2]);

      // تحديد نقاط الدخول والخروج
      const entryPrice = stockData.price;
      // للاستراتيجيات الهبوطية (Bear): الهدف يجب أن يكون أقل من سعر الدخول
      // للاستراتيجيات الصعودية (Bull): الهدف يجب أن يكون أعلى من سعر الدخول
      const exitPrice = signalData.signal === 'BUY' 
        ? stockData.price * 1.02  // Bull: صعود - الهدف أعلى
        : stockData.price * 0.98;  // Bear: هبوط - الهدف أقل
      
      const expectedProfit = Math.abs(exitPrice - entryPrice);
      
      // حساب الربح والخسارة بناءً على العلاوات
      const premiumReceived = expectedProfit * 0.5; // العلاوة المستلمة
      const premiumPaid = expectedProfit * 0.3; // العلاوة المدفوعة
      // المعادلة الصحيحة: (العلاوة المستلمة - العلاوة المدفوعة) × 100
      const maxProfitValue = (premiumReceived - premiumPaid) * 100; // الربح الأقصى (موجب)
      // الخسارة القصوى: سالبة دائماً (إشارة سالبة)
      const maxLossValue = -(Math.abs(entryPrice * 0.03 * 100)); // الخسارة القصوى (سالب دائماً)
      const profitPercentage = (expectedProfit / entryPrice) * 100;

      const newSignal = {
        userId,
        symbol,
        strategyType: signalData.signal === 'BUY' ? 'bull_put_spread' as const : 'bear_call_spread' as const,
        entryPrice: Math.round(entryPrice * 100),
        exitPrice: Math.round(exitPrice * 100),
        stopLoss: Math.round((signalData.signal === 'BUY' ? entryPrice * 0.97 : entryPrice * 1.03) * 100),
        strikePrice: Math.round(entryPrice * 100),
        contractType: signalData.signal === 'BUY' ? 'put' as const : 'call' as const,
        expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        entryDate: new Date(),
        premiumReceived: Math.round(premiumReceived * 100),
        maxProfit: Math.round(maxProfitValue),
        maxLoss: Math.round(maxLossValue),
        successProbability: Math.round(signalData.confidence * 100),
        delta: Math.round((signalData.signal === 'BUY' ? callDelta : putDelta) * 100),
        ivRank: Math.round(ivRank),
        supportLevel: Math.round((analysis.supportLevels[0] || entryPrice * 0.95) * 100),
        resistanceLevel: Math.round((analysis.resistanceLevels[0] || entryPrice * 1.05) * 100),
        notes: signalData.reason,
        status: 'active' as const
      };

      try {
        const result = await db.insert(signals).values(newSignal);
        generatedSignals.push({
          ...newSignal,
          id: (result as any)[0]?.insertId || 0,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } catch (error) {
        console.error(`Error saving signal for ${symbol}:`, error);
      }
    }

    return generatedSignals;
  } catch (error) {
    console.error('Error generating real-time signals:', error);
    throw error;
  }
}

/**
 * توليد بيانات تاريخية وهمية للاختبار
 * في التطبيق الحقيقي، سيتم جلب هذه من API
 */
function generateMockHistoricalPrices(currentPrice: number): number[] {
  const prices: number[] = [];
  let price = currentPrice * 0.95;

  for (let i = 0; i < 100; i++) {
    const change = (Math.random() - 0.5) * currentPrice * 0.02;
    price += change;
    prices.push(Math.max(price, currentPrice * 0.8));
  }

  return prices;
}

/**
 * تحديث التوصيات الحية
 */
export async function updateLiveSignals(userId: number) {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }

    // جلب التوصيات النشطة
    const activeSignals = await db
      .select()
      .from(signals)
      .where(eq(signals.status, 'active'));

    // تحديث كل توصية
    for (const signal of activeSignals) {
      const stockData = await getStockPrice(signal.symbol);
      if (!stockData) continue;

      const currentPrice = stockData.price;
      const profitLoss = (currentPrice * 100 - signal.entryPrice) / 100;
      const expectedProfit = (signal.exitPrice - signal.entryPrice) / 100;
      const profitLossPercentage = (profitLoss / (signal.entryPrice / 100)) * 100;

      let newStatus = 'active';
      if (profitLoss >= expectedProfit * 0.8) {
        newStatus = 'completed';
      } else if (profitLoss <= -(signal.stopLoss / 100) * 0.5) {
        newStatus = 'stopped';
      }

          await db
        .update(signals)
        .set({
          status: newStatus as 'active' | 'completed' | 'cancelled',
          updatedAt: new Date()
        })
        .where(eq(signals.id, signal.id));;
    }

    return activeSignals.length;
  } catch (error) {
    console.error('Error updating live signals:', error);
    throw error;
  }
}

/**
 * إغلاق التوصية وتسجيل الصفقة
 */
export async function closeSignal(
  signalId: number,
  actualExitPrice: number,
  userId: number
) {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }

    // جلب التوصية
    const signal = await db
      .select()
      .from(signals)
      .where(eq(signals.id, signalId))
      .limit(1);

    if (!signal || signal.length === 0) {
      throw new Error('Signal not found');
    }

    const s = signal[0];
    const actualProfit = actualExitPrice - s.entryPrice;
    const actualProfitPercentage = (actualProfit / s.entryPrice) * 100;
    const isWin = actualProfit > 0;

    const trade = {
      userId,
      signalId,
      symbol: s.symbol,
      strategyType: s.strategyType,
      entryDate: s.entryDate,
      exitDate: new Date(),
      entryPrice: s.entryPrice,
      exitPrice: Math.round(actualExitPrice * 100),
      profitLoss: Math.round(actualProfit * 100),
      profitLossPercentage: Math.round(actualProfitPercentage * 100),
      status: 'closed' as const,
      notes: isWin ? 'صفقة رابحة' : 'صفقة خاسرة'
    };

    await db.insert(trades).values([trade]);

    // تحديث حالة التوصية
    await db
      .update(signals)
      .set({
        status: 'completed',
        updatedAt: new Date()
      })
      .where(eq(signals.id, signalId));

    return trade;
  } catch (error) {
    console.error('Error closing signal:', error);
    throw error;
  }
}
