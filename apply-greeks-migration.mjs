import mysql from 'mysql2/promise';
import { URL } from 'url';

const migrations = [
  'ALTER TABLE `signals` ADD `theta` int;',
  'ALTER TABLE `signals` ADD `gamma` int;',
  'ALTER TABLE `signals` ADD `vega` int;',
  'ALTER TABLE `signals` ADD `rho` int;',
  'ALTER TABLE `signals` ADD `thetaScore` int;',
  'ALTER TABLE `signals` ADD `gammaScore` int;',
  'ALTER TABLE `signals` ADD `vegaScore` int;',
  'ALTER TABLE `signals` ADD `greeksInterpretation` text;',
  'ALTER TABLE `signals` ADD `greeksHistory` json;',
];

async function applyMigrations() {
  const dbUrl = new URL(process.env.DATABASE_URL);
  
  const connection = await mysql.createConnection({
    host: dbUrl.hostname,
    port: dbUrl.port,
    user: dbUrl.username,
    password: dbUrl.password,
    database: dbUrl.pathname.slice(1),
    ssl: {
      rejectUnauthorized: false,
    },
  });

  try {
    for (const migration of migrations) {
      try {
        await connection.execute(migration);
        console.log(`✅ Applied: ${migration}`);
      } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
          console.log(`⚠️  Column already exists: ${migration}`);
        } else {
          console.error(`❌ Error: ${error.message}`);
        }
      }
    }
    console.log('✅ All migrations applied successfully!');
  } finally {
    await connection.end();
  }
}

applyMigrations().catch(console.error);
