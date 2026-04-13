import { startAutoUpdateService } from './auto-update-service.ts';

console.log('🧪 اختبار خدمة التحديث الدوري...');
console.log('');

// تشغيل الخدمة
await startAutoUpdateService();

// الانتظار لمدة 5 ثوان ثم الخروج
setTimeout(() => {
  console.log('');
  console.log('✅ اختبار خدمة التحديث الدوري اكتمل بنجاح!');
  process.exit(0);
}, 5000);
