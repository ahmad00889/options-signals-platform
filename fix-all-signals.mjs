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

async function fixAllSignals() {
  const connection = await mysql.createConnection(config);
  
  try {
    console.log('🔧 إصلاح جميع البيانات...\n');
    
    // الحصول على جميع التوصيات
    const [signals] = await connection.query(
      `SELECT id, symbol, strategyType, contractType, strikePrice, entryPrice, 
              expirationDate, entryDate, premiumReceived
       FROM signals`
    );
    
    for (const signal of signals) {
      console.log(`\n📝 إصلاح ${signal.symbol} (${signal.strategyType})...`);
      
      // حساب القيم الصحيحة بناءً على الاستراتيجية
      let exitPrice, stopLoss, longStrikePrice, netCredit, spreadWidth, daysToExpiration;
      
      // حساب DTE
      const expirationDate = new Date(signal.expirationDate);
      const entryDate = new Date(signal.entryDate);
      daysToExpiration = Math.ceil((expirationDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (signal.strategyType === 'bull_put_spread') {
        // Bull Put Spread: صعودي
        // Target < Entry (نتوقع هبوط طفيف)
        // Stop Loss > Entry (إذا ارتفع السعر كثيراً)
        
        exitPrice = Math.floor(signal.entryPrice * 0.995); // 0.5% تحت الدخول
        stopLoss = Math.floor(signal.entryPrice * 1.015); // 1.5% فوق الدخول
        
        // Long Leg: 5 نقاط تحت Short Leg
        longStrikePrice = Math.floor(signal.strikePrice - 500); // 5 دولار أقل
        
        // Spread Width = الفارق بين السترايك
        spreadWidth = signal.strikePrice - longStrikePrice;
        
        // Net Credit = Premium Received - Premium Paid (نفترض 50% من Premium)
        netCredit = Math.floor(signal.premiumReceived * 0.5);
        
        console.log(`   ✅ Target: ${exitPrice} (كان: ${signal.entryPrice})`);
        console.log(`   ✅ Stop Loss: ${stopLoss} (كان: ${signal.entryPrice})`);
        console.log(`   ✅ Long Strike: ${longStrikePrice}`);
        console.log(`   ✅ Spread Width: ${spreadWidth}`);
        console.log(`   ✅ DTE: ${daysToExpiration}`);
        
      } else if (signal.strategyType === 'bear_call_spread') {
        // Bear Call Spread: هبوطي
        // Target > Entry (نتوقع ارتفاع طفيف)
        // Stop Loss < Entry (إذا انخفض السعر كثيراً)
        
        exitPrice = Math.floor(signal.entryPrice * 1.005); // 0.5% فوق الدخول
        stopLoss = Math.floor(signal.entryPrice * 0.985); // 1.5% تحت الدخول
        
        // Long Leg: 5 نقاط فوق Short Leg
        longStrikePrice = Math.floor(signal.strikePrice + 500); // 5 دولار أعلى
        
        spreadWidth = longStrikePrice - signal.strikePrice;
        netCredit = Math.floor(signal.premiumReceived * 0.5);
        
        console.log(`   ✅ Target: ${exitPrice}`);
        console.log(`   ✅ Stop Loss: ${stopLoss}`);
        console.log(`   ✅ Long Strike: ${longStrikePrice}`);
        console.log(`   ✅ Spread Width: ${spreadWidth}`);
        console.log(`   ✅ DTE: ${daysToExpiration}`);
        
      } else if (signal.strategyType === 'iron_condor') {
        // Iron Condor: محايد
        exitPrice = signal.entryPrice;
        stopLoss = Math.floor(signal.entryPrice * 1.02); // 2% فوق
        longStrikePrice = Math.floor(signal.strikePrice + 1000); // 10 نقاط
        spreadWidth = 1000;
        netCredit = Math.floor(signal.premiumReceived * 0.5);
        daysToExpiration = daysToExpiration || 30;
        
      } else {
        // استراتيجيات أخرى
        exitPrice = Math.floor(signal.entryPrice * 1.01);
        stopLoss = Math.floor(signal.entryPrice * 0.99);
        longStrikePrice = null;
        spreadWidth = null;
        netCredit = signal.premiumReceived;
      }
      
      // تحديث قاعدة البيانات
      await connection.execute(
        `UPDATE signals 
         SET exitPrice = ?, stopLoss = ?, longStrikePrice = ?, 
             netCredit = ?, spreadWidth = ?, daysToExpiration = ?
         WHERE id = ?`,
        [exitPrice, stopLoss, longStrikePrice, netCredit, spreadWidth, daysToExpiration, signal.id]
      );
      
      console.log(`   ✅ تم التحديث بنجاح!`);
    }
    
    console.log('\n\n✅ تم إصلاح جميع البيانات بنجاح!');
    
  } catch (error) {
    console.error('❌ خطأ:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

fixAllSignals();
