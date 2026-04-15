import mysql from 'mysql2/promise';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

const url = new URL(connectionString);
const config = {
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  ssl: url.hostname.includes('tidbcloud') || url.hostname.includes('amazonaws') ? { rejectUnauthorized: false } : false,
};

const migrationSQL = `
ALTER TABLE \`signals\` ADD \`longStrikePrice\` int;
ALTER TABLE \`signals\` ADD \`livePrice\` int;
ALTER TABLE \`signals\` ADD \`premiumPaid\` int;
ALTER TABLE \`signals\` ADD \`spreadWidth\` int;
ALTER TABLE \`signals\` ADD \`netCredit\` int;
ALTER TABLE \`signals\` ADD \`daysToExpiration\` int;
ALTER TABLE \`signals\` ADD \`timezone\` varchar(50) DEFAULT 'UTC';
`;

async function runMigration() {
  const connection = await mysql.createConnection(config);
  
  try {
    console.log('🚀 تطبيق الهجرة...');
    const statements = migrationSQL.split(';').filter(s => s.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await connection.execute(statement);
          console.log(`✅ ${statement.trim().substring(0, 50)}...`);
        } catch (error) {
          if (error.code === 'ER_DUP_FIELDNAME') {
            console.log(`⚠️  الحقل موجود بالفعل: ${statement.trim().substring(0, 50)}...`);
          } else {
            throw error;
          }
        }
      }
    }
    
    console.log('✅ تم تطبيق الهجرة بنجاح!');
  } catch (error) {
    console.error('❌ خطأ في تطبيق الهجرة:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

runMigration();
