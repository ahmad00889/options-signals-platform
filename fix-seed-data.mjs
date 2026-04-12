import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;
const db = await mysql.createConnection(DATABASE_URL);

// الحصول على المستخدم الحالي (المسجل دخول)
const [users] = await db.query('SELECT id FROM users WHERE role = "admin" LIMIT 1');
const currentUserId = users[0]?.id;

console.log('المستخدم الحالي ID:', currentUserId);

// إضافة 5 توصيات للمستخدم الحالي
const signals = [
  {
    symbol: 'SPY',
    strategyType: 'bull_put_spread',
    entryPrice: 52500,
    exitPrice: 55000,
    stopLoss: 50000,
    strikePrice: 52000,
    contractType: 'put',
    expirationDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    premiumReceived: 200,
    maxProfit: 200,
    maxLoss: 300,
    successProbability: 85,
    delta: 12,
    ivRank: 75,
    notes: 'توصية قوية جداً - نسبة نجاح 85%',
  },
  {
    symbol: 'QQQ',
    strategyType: 'bear_call_spread',
    entryPrice: 38000,
    exitPrice: 36500,
    stopLoss: 39000,
    strikePrice: 37500,
    contractType: 'call',
    expirationDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    premiumReceived: 150,
    maxProfit: 150,
    maxLoss: 350,
    successProbability: 87,
    delta: 14,
    ivRank: 68,
    notes: 'توصية ممتازة مع احتمالية عالية',
  },
  {
    symbol: 'AAPL',
    strategyType: 'iron_condor',
    entryPrice: 19000,
    exitPrice: 20500,
    stopLoss: 18000,
    strikePrice: 19500,
    contractType: 'put',
    expirationDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    premiumReceived: 250,
    maxProfit: 250,
    maxLoss: 250,
    successProbability: 86,
    delta: 11,
    ivRank: 72,
    notes: 'توصية متوازنة مع مخاطر محدودة',
  },
  {
    symbol: 'MSFT',
    strategyType: 'bull_put_spread',
    entryPrice: 42000,
    exitPrice: 44000,
    stopLoss: 40500,
    strikePrice: 41500,
    contractType: 'put',
    expirationDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
    premiumReceived: 180,
    maxProfit: 180,
    maxLoss: 320,
    successProbability: 85,
    delta: 13,
    ivRank: 70,
    notes: 'توصية قوية مع نسبة نجاح عالية',
  },
  {
    symbol: 'SPX',
    strategyType: 'bull_put_spread',
    entryPrice: 58500,
    exitPrice: 60500,
    stopLoss: 57000,
    strikePrice: 59000,
    contractType: 'put',
    expirationDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    premiumReceived: 220,
    maxProfit: 220,
    maxLoss: 280,
    successProbability: 88,
    delta: 10,
    ivRank: 75,
    notes: 'توصية ممتازة مع احتمالية نجاح عالية جداً',
  },
];

// حذف التوصيات القديمة للمستخدم الحالي
await db.query('DELETE FROM signals WHERE userId = ?', [currentUserId]);
console.log('تم حذف التوصيات القديمة');

// إضافة التوصيات الجديدة
for (const signal of signals) {
  await db.query(
    `INSERT INTO signals (userId, symbol, strategyType, entryPrice, exitPrice, stopLoss, strikePrice, contractType, expirationDate, premiumReceived, maxProfit, maxLoss, successProbability, delta, ivRank, notes, status, entryDate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      currentUserId,
      signal.symbol,
      signal.strategyType,
      signal.entryPrice,
      signal.exitPrice,
      signal.stopLoss,
      signal.strikePrice,
      signal.contractType,
      signal.expirationDate,
      signal.premiumReceived,
      signal.maxProfit,
      signal.maxLoss,
      signal.successProbability,
      signal.delta,
      signal.ivRank,
      signal.notes,
      'active',
      new Date(),
    ]
  );
}

console.log('تم إضافة 5 توصيات جديدة للمستخدم الحالي');

// التحقق من التوصيات الجديدة
const [newSignals] = await db.query('SELECT COUNT(*) as count FROM signals WHERE userId = ?', [currentUserId]);
console.log('عدد التوصيات الجديدة:', newSignals[0].count);

await db.end();
console.log('تم الانتهاء بنجاح!');
