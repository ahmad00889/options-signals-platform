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

async function applyMigration() {
  const connection = await mysql.createConnection(config);
  
  try {
    console.log('🔧 تطبيق الهجرة...\n');
    
    const sql = `ALTER TABLE signals MODIFY COLUMN strategyType enum('bull_call_spread','bear_call_spread','bull_put_spread','bear_put_spread','iron_condor','naked_put','covered_call') NOT NULL`;
    
    await connection.execute(sql);
    console.log('✅ تم تطبيق الهجرة بنجاح!\n');
    
  } catch (error) {
    console.error('❌ خطأ:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

applyMigration();
