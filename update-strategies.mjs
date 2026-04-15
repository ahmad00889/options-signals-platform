import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: process.env.DATABASE_URL.split('@')[1].split('/')[0],
  user: 'root',
  password: process.env.DATABASE_URL.split(':')[1].split('@')[0],
  database: process.env.DATABASE_URL.split('/').pop(),
  ssl: 'Amazon RDS',
  waitForConnections: true,
});

console.log('🔧 تحديث الاستراتيجيات...');

// حذف Bear Call Spread و Bull Put Spread
await connection.execute(`
  DELETE FROM signals WHERE strategyType IN ('bear_call_spread', 'bull_put_spread')
`);

console.log('✅ تم حذف الاستراتيجيات المربكة');

// إضافة توصيات جديدة بسيطة
const signals = [
  {
    symbol: 'SPY',
    strategyType: 'bull_call_spread',
    entryPrice: 69446,
    entryDate: new Date(),
    exitPrice: 71182,
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    stopLoss: 68057,
    maxProfit: 1736,
    successProbability: 88,
    userId: 1,
    status: 'active',
  },
  {
    symbol: 'AAPL',
    strategyType: 'bear_put_spread',
    entryPrice: 25883,
    entryDate: new Date(),
    exitPrice: 25753,
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    stopLoss: 26271,
    maxProfit: 130,
    successProbability: 86,
    userId: 1,
    status: 'active',
  },
  {
    symbol: 'QQQ',
    strategyType: 'bull_call_spread',
    entryPrice: 62860,
    entryDate: new Date(),
    exitPrice: 64545,
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    stopLoss: 61607,
    maxProfit: 1685,
    successProbability: 87,
    userId: 1,
    status: 'active',
  },
  {
    symbol: 'MSFT',
    strategyType: 'bear_put_spread',
    entryPrice: 39311,
    entryDate: new Date(),
    exitPrice: 39114,
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    stopLoss: 39587,
    maxProfit: 197,
    successProbability: 84,
    userId: 1,
    status: 'active',
  },
  {
    symbol: 'NVDA',
    strategyType: 'bull_call_spread',
    entryPrice: 86500,
    entryDate: new Date(),
    exitPrice: 87200,
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    stopLoss: 85800,
    maxProfit: 700,
    successProbability: 86,
    userId: 1,
    status: 'active',
  },
  {
    symbol: 'SPX',
    strategyType: 'iron_condor',
    entryPrice: 57500,
    entryDate: new Date(),
    exitPrice: 57500,
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    stopLoss: 58500,
    maxProfit: 500,
    successProbability: 80,
    userId: 1,
    status: 'active',
  },
];

for (const signal of signals) {
  await connection.execute(
    `INSERT INTO signals (symbol, strategyType, entryPrice, entryDate, exitPrice, expirationDate, stopLoss, maxProfit, successProbability, userId, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      signal.symbol,
      signal.strategyType,
      signal.entryPrice,
      signal.entryDate,
      signal.exitPrice,
      signal.expirationDate,
      signal.stopLoss,
      signal.maxProfit,
      signal.successProbability,
      signal.userId,
      signal.status,
    ]
  );
  console.log(`✅ تم إضافة ${signal.symbol} - ${signal.strategyType}`);
}

console.log('✅ تم تحديث جميع الاستراتيجيات بنجاح!');
console.log('📊 الاستراتيجيات الجديدة:');
console.log('1. SPY - Bull Call Spread (صعودي - Call) ⬆️');
console.log('2. AAPL - Bear Put Spread (هبوطي - Put) ⬇️');
console.log('3. QQQ - Bull Call Spread (صعودي - Call) ⬆️');
console.log('4. MSFT - Bear Put Spread (هبوطي - Put) ⬇️');
console.log('5. NVDA - Bull Call Spread (صعودي - Call) ⬆️');
console.log('6. SPX - Iron Condor (محايد) ➡️');

process.exit(0);
