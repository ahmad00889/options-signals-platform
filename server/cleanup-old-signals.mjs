import mysql from 'mysql2/promise';

async function cleanupOldSignals() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    // حذف جميع التوصيات القديمة (الأسعار القديمة)
    const oldPrices = [525, 380, 190, 420, 585]; // الأسعار القديمة
    
    for (const price of oldPrices) {
      const priceCents = price * 100;
      const result = await connection.execute(
        'DELETE FROM signals WHERE entryPrice = ?',
        [priceCents]
      );
      console.log(`✅ تم حذف ${result[0].affectedRows} توصية بسعر $${price}`);
    }

    console.log('✨ تم تنظيف قاعدة البيانات من البيانات التجريبية القديمة!');
  } catch (error) {
    console.error('❌ خطأ:', error.message);
  } finally {
    await connection.end();
  }
}

cleanupOldSignals();
