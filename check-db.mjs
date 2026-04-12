import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;
const db = await mysql.createConnection(DATABASE_URL);

// التحقق من عدد التوصيات
const [signals] = await db.query('SELECT COUNT(*) as count FROM signals');
console.log('عدد التوصيات:', signals[0].count);

// التحقق من عدد الصفقات
const [trades] = await db.query('SELECT COUNT(*) as count FROM trades');
console.log('عدد الصفقات:', trades[0].count);

// التحقق من عدد المستخدمين
const [users] = await db.query('SELECT COUNT(*) as count FROM users');
console.log('عدد المستخدمين:', users[0].count);

// عرض أول توصية
const [firstSignal] = await db.query('SELECT * FROM signals LIMIT 1');
if (firstSignal.length > 0) {
  console.log('أول توصية:', firstSignal[0]);
} else {
  console.log('لا توجد توصيات');
}

// عرض أول مستخدم
const [firstUser] = await db.query('SELECT * FROM users LIMIT 1');
if (firstUser.length > 0) {
  console.log('أول مستخدم:', firstUser[0]);
} else {
  console.log('لا يوجد مستخدمون');
}

await db.end();
