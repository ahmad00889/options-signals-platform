import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const migrations = [
  'ALTER TABLE signals ADD COLUMN impliedVolatility int;',
  'ALTER TABLE signals ADD COLUMN ivRankPercentile int;',
  'ALTER TABLE signals ADD COLUMN volatilitySkew int;',
  'ALTER TABLE signals ADD COLUMN ivScore int;',
  'ALTER TABLE signals ADD COLUMN skewScore int;',
  'ALTER TABLE signals ADD COLUMN priceHistory json;',
  'ALTER TABLE signals ADD COLUMN volatilityHistory json;',
];

for (const sql of migrations) {
  try {
    await connection.execute(sql);
    console.log('✓', sql);
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.log('⚠ Column already exists:', sql);
    } else {
      console.error('✗ Error:', error.message);
    }
  }
}

console.log('✓ Migration completed successfully');
await connection.end();
