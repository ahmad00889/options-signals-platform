import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
// Import schema tables
const { signals, trades, portfolioStats, users } = await import('../drizzle/schema.ts');

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

async function seedDatabase() {
  try {
    const connection = await mysql.createConnection(DATABASE_URL);
    const db = drizzle(connection);

    console.log('🌱 بدء إضافة البيانات التجريبية...');

    // أولاً: إنشاء مستخدم تجريبي
    const testUser = {
      openId: 'test-user-options-trading',
      name: 'مستخدم اختبار التداول',
      email: 'test@options-trading.com',
      loginMethod: 'demo',
    };

    // إدراج المستخدم
    const userResult = await db.insert(users).values(testUser);
    const userId = userResult[0].insertId || 1; // احصل على معرف المستخدم
    console.log(`✅ تم إنشاء مستخدم تجريبي (ID: ${userId})`);

    // إضافة توصيات نشطة
    const activeSignals = [
      {
        userId: userId,
        symbol: 'SPY',
        strategyType: 'bull_put_spread',
        status: 'active',
        entryDate: new Date(),
        expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // بعد 7 أيام
        entryPrice: 52500, // $525.00
        exitPrice: 55000, // $550.00
        stopLoss: 50000, // $500.00
        strikePrice: 52000,
        contractType: 'put',
        premiumReceived: 200,
        maxProfit: 200, // $2.00
        maxLoss: 300, // $3.00
        successProbability: 85,
        delta: 12,
        ivRank: 75,
        notes: 'توصية قوية جداً - نسبة نجاح 85%',
      },
      {
        userId: userId,
        symbol: 'QQQ',
        strategyType: 'iron_condor',
        status: 'active',
        entryDate: new Date(),
        expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // بعد 14 يوم
        entryPrice: 38000, // $380.00
        exitPrice: 40000, // $400.00
        stopLoss: 36000, // $360.00
        strikePrice: 38500,
        contractType: 'put',
        premiumReceived: 150,
        maxProfit: 150, // $1.50
        maxLoss: 350, // $3.50
        successProbability: 87,
        delta: 10,
        ivRank: 82,
        notes: 'استراتيجية Iron Condor محافظة',
      },
      {
        userId: userId,
        symbol: 'AAPL',
        strategyType: 'bear_call_spread',
        status: 'active',
        entryDate: new Date(),
        expirationDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // بعد 10 أيام
        entryPrice: 19000, // $190.00
        exitPrice: 18500, // $185.00
        stopLoss: 20000, // $200.00
        strikePrice: 19500,
        contractType: 'call',
        premiumReceived: 180,
        maxProfit: 180, // $1.80
        maxLoss: 320, // $3.20
        successProbability: 84,
        delta: 14,
        ivRank: 68,
        notes: 'توصية هابطة على AAPL',
      },
      {
        userId: userId,
        symbol: 'MSFT',
        strategyType: 'bull_put_spread',
        status: 'active',
        entryDate: new Date(),
        expirationDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // بعد 5 أيام
        entryPrice: 42000, // $420.00
        exitPrice: 44000, // $440.00
        stopLoss: 40000, // $400.00
        strikePrice: 41500,
        contractType: 'put',
        premiumReceived: 220,
        maxProfit: 220, // $2.20
        maxLoss: 280, // $2.80
        successProbability: 86,
        delta: 13,
        ivRank: 71,
        notes: 'توصية قوية على MSFT',
      },
      {
        userId: userId,
        symbol: 'SPX',
        strategyType: 'iron_condor',
        status: 'active',
        entryDate: new Date(),
        expirationDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // بعد 21 يوم
        entryPrice: 575000, // $5750.00
        exitPrice: 590000, // $5900.00
        stopLoss: 560000, // $5600.00
        strikePrice: 580000,
        contractType: 'put',
        premiumReceived: 250,
        maxProfit: 250, // $2.50
        maxLoss: 750, // $7.50
        successProbability: 85,
        delta: 11,
        ivRank: 79,
        notes: 'توصية على المؤشر الرئيسي SPX',
      },
    ];

    // إضافة الصفقات المكتملة
    const completedTrades = [
      {
        userId: userId,
        symbol: 'SPY',
        strategyType: 'bull_put_spread',
        status: 'closed',
        entryDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        exitDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        entryPrice: 50000, // $500.00
        exitPrice: 51500, // $515.00
        profitLoss: 150, // $1.50 ربح
        profitLossPercentage: 300, // 3%
      },
      {
        userId: userId,
        symbol: 'QQQ',
        strategyType: 'iron_condor',
        status: 'closed',
        entryDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        exitDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        entryPrice: 36000, // $360.00
        exitPrice: 37800, // $378.00
        profitLoss: 180, // $1.80 ربح
        profitLossPercentage: 500, // 5%
      },
      {
        userId: userId,
        symbol: 'AAPL',
        strategyType: 'bear_call_spread',
        status: 'closed',
        entryDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        exitDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        entryPrice: 19500, // $195.00
        exitPrice: 19200, // $192.00
        profitLoss: 300, // $3.00 ربح
        profitLossPercentage: 1538, // 15.38%
      },
      {
        userId: userId,
        symbol: 'MSFT',
        strategyType: 'bull_put_spread',
        status: 'closed',
        entryDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        exitDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        entryPrice: 41000, // $410.00
        exitPrice: 42500, // $425.00
        profitLoss: 150, // $1.50 ربح
        profitLossPercentage: 366, // 3.66%
      },
      {
        userId: userId,
        symbol: 'SPX',
        strategyType: 'iron_condor',
        status: 'closed',
        entryDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        exitDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        entryPrice: 560000, // $5600.00
        exitPrice: 575000, // $5750.00
        profitLoss: 1500, // $15.00 ربح
        profitLossPercentage: 2679, // 26.79%
      },
    ];

    // إدراج التوصيات النشطة
    for (const signal of activeSignals) {
      await db.insert(signals).values(signal);
    }
    console.log(`✅ تم إضافة ${activeSignals.length} توصية نشطة`);

    // إدراج الصفقات المكتملة
    for (const trade of completedTrades) {
      await db.insert(trades).values(trade);
    }
    console.log(`✅ تم إضافة ${completedTrades.length} صفقة مكتملة`);

    // إضافة إحصائيات المحفظة
    const totalProfit = completedTrades.reduce((sum, t) => sum + (t.profitLoss || 0), 0);
    const winCount = completedTrades.filter((t) => (t.profitLoss || 0) > 0).length;
    const lossCount = completedTrades.length - winCount;
    const winRate = completedTrades.length > 0 ? Math.round((winCount / completedTrades.length) * 100) : 0;
    const avgWin = winCount > 0 ? Math.round(totalProfit / winCount) : 0;

    await db.insert(portfolioStats).values({
      userId: userId,
      totalCapital: 50000000, // $500,000
      currentBalance: 50000000 + totalProfit,
      totalProfitLoss: totalProfit,
      winCount: winCount,
      lossCount: lossCount,
      winRate: winRate,
      averageWin: avgWin,
      averageLoss: 0,
      monthlyTarget: 833333, // $8,333.33 شهرياً
      yearlyTarget: 10000000, // $100,000 سنوياً
    });
    console.log(`✅ تم تحديث إحصائيات المحفظة`);

    console.log('\n🎉 تم إضافة البيانات التجريبية بنجاح!');
    console.log(`📊 الإحصائيات:`);
    console.log(`   - التوصيات النشطة: ${activeSignals.length}`);
    console.log(`   - الصفقات المكتملة: ${completedTrades.length}`);
    console.log(`   - نسبة النجاح: ${winRate}%`);
    console.log(`   - إجمالي الأرباح: $${(totalProfit / 100).toFixed(2)}`);
    console.log(`   - متوسط الربح لكل صفقة: $${(avgWin / 100).toFixed(2)}`);

    await connection.end();
  } catch (error) {
    console.error('❌ خطأ في إضافة البيانات:', error.message);
    process.exit(1);
  }
}

seedDatabase();
