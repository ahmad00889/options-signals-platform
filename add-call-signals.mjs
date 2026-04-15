import mysql from 'mysql2/promise';

const connectionString = process.env.DATABASE_URL;
const url = new URL(connectionString);
const config = {
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  ssl: url.hostname.includes('tidbcloud') ? { rejectUnauthorized: false } : false,
};

async function addCallSignals() {
  const connection = await mysql.createConnection(config);
  
  try {
    console.log('🔧 إضافة توصيات Call متنوعة...\n');
    
    // حذف التوصيات القديمة
    await connection.execute('DELETE FROM signals');
    console.log('✅ تم حذف التوصيات القديمة\n');
    
    // الحصول على userId الأول
    const [users] = await connection.execute('SELECT id FROM users LIMIT 1');
    const userId = users.length > 0 ? users[0].id : 1;
    console.log(`✅ استخدام userId: ${userId}\n`);
    
    // تاريخ الدخول والانتهاء
    const entryDate = new Date('2026-04-13T12:04:00Z');
    const expirationDate = new Date('2026-04-20T12:04:00Z');
    
    // التوصيات الجديدة (مختلطة Call و Put)
    const signals = [
      // Bull Call Spread (صعودية - Call)
      {
        symbol: 'SPY',
        strategyType: 'bull_call_spread',
        contractType: 'call',
        strikePrice: 69500, // Short Call
        longStrikePrice: 70500, // Long Call
        entryPrice: 69446,
        exitPrice: 70000,
        stopLoss: 68500,
        premiumReceived: 2500,
        premiumPaid: 1000,
        maxProfit: 1500,
        maxLoss: 8500,
        successProbability: 88,
        delta: 15,
        ivRank: 65
      },
      
      // Bear Call Spread (هبوطية - Call)
      {
        symbol: 'AAPL',
        strategyType: 'bear_call_spread',
        contractType: 'call',
        strikePrice: 26500, // Short Call
        longStrikePrice: 27500, // Long Call
        entryPrice: 25883,
        exitPrice: 25500,
        stopLoss: 26500,
        premiumReceived: 1800,
        premiumPaid: 600,
        maxProfit: 1200,
        maxLoss: 8800,
        successProbability: 85,
        delta: 20,
        ivRank: 62
      },
      
      // Bull Put Spread (صعودية - Put)
      {
        symbol: 'QQQ',
        strategyType: 'bull_put_spread',
        contractType: 'put',
        strikePrice: 61100, // Short Put
        longStrikePrice: 60100, // Long Put
        entryPrice: 62860,
        exitPrice: 62500,
        stopLoss: 63800,
        premiumReceived: 3055,
        premiumPaid: 1500,
        maxProfit: 1555,
        maxLoss: 8445,
        successProbability: 87,
        delta: 18,
        ivRank: 68
      },
      
      // Bear Put Spread (هبوطية - Put)
      {
        symbol: 'MSFT',
        strategyType: 'bear_put_spread',
        contractType: 'put',
        strikePrice: 37000, // Short Put
        longStrikePrice: 36000, // Long Put
        entryPrice: 39311,
        exitPrice: 39800,
        stopLoss: 38500,
        premiumReceived: 1854,
        premiumPaid: 800,
        maxProfit: 1054,
        maxLoss: 8946,
        successProbability: 84,
        delta: 22,
        ivRank: 60
      },
      
      // Iron Condor (محايد)
      {
        symbol: 'SPX',
        strategyType: 'iron_condor',
        contractType: 'put',
        strikePrice: 58000, // Short Put
        longStrikePrice: 57000, // Long Put
        entryPrice: 57500,
        exitPrice: 57500,
        stopLoss: 58500,
        premiumReceived: 250,
        premiumPaid: 100,
        maxProfit: 150,
        maxLoss: 9850,
        successProbability: 80,
        delta: 10,
        ivRank: 55
      },
      
      // Bull Call Spread آخر (صعودية - Call)
      {
        symbol: 'NVDA',
        strategyType: 'bull_call_spread',
        contractType: 'call',
        strikePrice: 87000, // Short Call
        longStrikePrice: 88000, // Long Call
        entryPrice: 86500,
        exitPrice: 87200,
        stopLoss: 85800,
        premiumReceived: 2200,
        premiumPaid: 900,
        maxProfit: 1300,
        maxLoss: 8700,
        successProbability: 86,
        delta: 16,
        ivRank: 64
      }
    ];
    
    // إدراج التوصيات
    for (const signal of signals) {
      await connection.execute(
        `INSERT INTO signals (
          userId, symbol, strategyType, contractType, strikePrice, longStrikePrice,
          entryPrice, exitPrice, stopLoss, premiumReceived, premiumPaid,
          maxProfit, maxLoss, delta, ivRank, successProbability,
          entryDate, expirationDate, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId, signal.symbol, signal.strategyType, signal.contractType,
          signal.strikePrice, signal.longStrikePrice,
          signal.entryPrice, signal.exitPrice, signal.stopLoss,
          signal.premiumReceived, signal.premiumPaid,
          signal.maxProfit, signal.maxLoss, signal.delta, signal.ivRank,
          signal.successProbability,
          entryDate, expirationDate, new Date(), new Date()
        ]
      );
      
      console.log(`✅ تم إضافة ${signal.symbol} - ${signal.strategyType}`);
    }
    
    console.log('\n✅ تم إضافة جميع التوصيات بنجاح!');
    console.log('\n📊 التوصيات المضافة:');
    console.log('1. SPY - Bull Call Spread (صعودية - Call) ⬆️');
    console.log('2. AAPL - Bear Call Spread (هبوطية - Call) ⬇️');
    console.log('3. QQQ - Bull Put Spread (صعودية - Put) ⬆️');
    console.log('4. MSFT - Bear Put Spread (هبوطية - Put) ⬇️');
    console.log('5. SPX - Iron Condor (محايد) ➡️');
    console.log('6. NVDA - Bull Call Spread (صعودية - Call) ⬆️');
    
  } catch (error) {
    console.error('❌ خطأ:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

addCallSignals();
