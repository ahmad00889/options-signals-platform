import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: process.env.DATABASE_URL.split('@')[1].split('/')[0],
  user: 'root',
  password: process.env.DATABASE_URL.split(':')[1].split('@')[0],
  database: process.env.DATABASE_URL.split('/').pop(),
  ssl: 'Amazon RDS',
  waitForConnections: true,
});

console.log('🔧 حذف جميع التوصيات القديمة...');

// حذف جميع التوصيات
await connection.execute(`DELETE FROM signals`);

console.log('✅ تم حذف جميع التوصيات');

// إضافة توصيات جديدة بسيطة
const signals = [
  { symbol: 'SPY', type: 'bull_call_spread', entry: 69446, exit: 71182, stop: 68057, prob: 88 },
  { symbol: 'AAPL', type: 'bear_put_spread', entry: 25883, exit: 25753, stop: 26271, prob: 86 },
  { symbol: 'QQQ', type: 'bull_call_spread', entry: 62860, exit: 64545, stop: 61607, prob: 87 },
  { symbol: 'MSFT', type: 'bear_put_spread', entry: 39311, exit: 39114, stop: 39587, prob: 84 },
  { symbol: 'NVDA', type: 'bull_call_spread', entry: 86500, exit: 87200, stop: 85800, prob: 86 },
  { symbol: 'SPX', type: 'iron_condor', entry: 57500, exit: 57500, stop: 58500, prob: 80 },
];

for (const s of signals) {
  const expDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await connection.execute(
    `INSERT INTO signals (symbol, strategyType, entryPrice, entryDate, exitPrice, expirationDate, stopLoss, maxProfit, successProbability, userId, status) 
     VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?, 1, 'active')`,
    [s.symbol, s.type, s.entry, s.exit, expDate, s.stop, Math.abs(s.exit - s.entry), s.prob]
  );
  console.log(`✅ ${s.symbol} - ${s.type}`);
}

console.log('\n✅ تم إضافة جميع التوصيات بنجاح!');
console.log('\n📊 القاعدة الجديدة البسيطة:');
console.log('✅ Call = صعود فقط (Bull Call Spread)');
console.log('✅ Put = هبوط فقط (Bear Put Spread)');
console.log('✅ Iron Condor = محايد');

process.exit(0);
