import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const migrations = [
  'ALTER TABLE signals ADD COLUMN successReason text;',
  'ALTER TABLE signals ADD COLUMN riskRewardRatio int;',
  'ALTER TABLE signals ADD COLUMN profitProbability int;',
  'ALTER TABLE signals ADD COLUMN timeDecayBenefit int;',
  'ALTER TABLE signals ADD COLUMN volatilityScore int;',
  'ALTER TABLE signals ADD COLUMN technicalScore int;',
  'ALTER TABLE signals ADD COLUMN fundamentalScore int;',
  'ALTER TABLE signals ADD COLUMN marketCondition varchar(50);',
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
      throw error;
    }
  }
}

console.log('✓ Migration completed successfully');
await connection.end();
