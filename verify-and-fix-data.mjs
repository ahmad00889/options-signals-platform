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

async function verifyAndFixData() {
  const connection = await mysql.createConnection(config);
  
  try {
    console.log('🔍 التحقق من البيانات الحالية...\n');
    
    // الحصول على البيانات الحالية
    const [signals] = await connection.query(
      `SELECT id, symbol, strategyType, contractType, strikePrice, longStrikePrice, 
              entryPrice, exitPrice, stopLoss, premiumReceived, premiumPaid, 
              netCredit, spreadWidth, daysToExpiration, timezone 
       FROM signals LIMIT 5`
    );
    
    console.log('البيانات الحالية:');
    signals.forEach((signal, idx) => {
      console.log(`\n${idx + 1}. ${signal.symbol} - ${signal.strategyType}`);
      console.log(`   - Contract Type: ${signal.contractType}`);
      console.log(`   - Strike Price: ${signal.strikePrice}`);
      console.log(`   - Long Strike: ${signal.longStrikePrice}`);
      console.log(`   - Entry Price: ${signal.entryPrice}`);
      console.log(`   - Exit Price: ${signal.exitPrice}`);
      console.log(`   - Stop Loss: ${signal.stopLoss}`);
      console.log(`   - Premium Received: ${signal.premiumReceived}`);
      console.log(`   - Premium Paid: ${signal.premiumPaid}`);
      console.log(`   - Net Credit: ${signal.netCredit}`);
      console.log(`   - Spread Width: ${signal.spreadWidth}`);
      console.log(`   - DTE: ${signal.daysToExpiration}`);
      console.log(`   - Timezone: ${signal.timezone}`);
    });
    
    console.log('\n\n✅ التحقق من البيانات اكتمل!');
    console.log('\n📋 الأخطاء المكتشفة:');
    
    let errorCount = 0;
    signals.forEach((signal, idx) => {
      const errors = [];
      
      // التحقق من منطق Bull/Bear
      if (signal.strategyType === 'bull_put_spread') {
        if (signal.exitPrice >= signal.entryPrice) {
          errors.push('❌ Bull Put Spread: Target يجب أن يكون أقل من Entry');
        }
        if (signal.stopLoss <= signal.entryPrice) {
          errors.push('❌ Bull Put Spread: Stop Loss يجب أن يكون أعلى من Entry');
        }
      }
      
      if (signal.strategyType === 'bear_call_spread') {
        if (signal.exitPrice <= signal.entryPrice) {
          errors.push('❌ Bear Call Spread: Target يجب أن يكون أعلى من Entry');
        }
        if (signal.stopLoss >= signal.entryPrice) {
          errors.push('❌ Bear Call Spread: Stop Loss يجب أن يكون أقل من Entry');
        }
      }
      
      // التحقق من Spreads
      if ((signal.strategyType === 'bull_put_spread' || signal.strategyType === 'bear_call_spread') && !signal.longStrikePrice) {
        errors.push('⚠️ Spread يجب أن يحتوي على Long Leg Strike');
      }
      
      // التحقق من Premium
      if (signal.premiumReceived <= 0 && (signal.strategyType === 'bull_put_spread' || signal.strategyType === 'bear_call_spread')) {
        errors.push('⚠️ Premium Received يجب أن يكون موجب للـ Credit Spreads');
      }
      
      // التحقق من DTE
      if (!signal.daysToExpiration || signal.daysToExpiration <= 0) {
        errors.push('⚠️ DTE غير محسوب بشكل صحيح');
      }
      
      if (errors.length > 0) {
        errorCount++;
        console.log(`\n${idx + 1}. ${signal.symbol}:`);
        errors.forEach(err => console.log(`   ${err}`));
      }
    });
    
    if (errorCount === 0) {
      console.log('   ✅ لا توجد أخطاء!');
    }
    
  } catch (error) {
    console.error('❌ خطأ:', error.message);
  } finally {
    await connection.end();
  }
}

verifyAndFixData();
