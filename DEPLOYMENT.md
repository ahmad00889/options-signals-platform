# دليل النشر - منصة توصيات تداول الخيارات المالية

## نظرة عامة

هذا الدليل يشرح كيفية نشر منصة توصيات تداول الخيارات المالية في بيئة الإنتاج.

## المتطلبات

- Node.js 22.13.0 أو أحدث
- pnpm 10.4.1 أو أحدث
- قاعدة بيانات MySQL/TiDB متاحة
- متغيرات البيئة المطلوبة (انظر أدناه)

## متغيرات البيئة المطلوبة

```bash
# قاعدة البيانات
DATABASE_URL=mysql://user:password@host:port/database

# المصادقة
JWT_SECRET=your-secret-key-here
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im

# معرف التطبيق
VITE_APP_ID=your-app-id
OWNER_OPEN_ID=owner-id
OWNER_NAME=Owner Name

# API المدمجة
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key

# التحليلات (اختياري)
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
VITE_ANALYTICS_WEBSITE_ID=your-website-id

# معلومات التطبيق
VITE_APP_TITLE=منصة توصيات الأوبشن
VITE_APP_LOGO=https://your-logo-url.png
```

## خطوات النشر

### 1. تثبيت الاعتماديات

```bash
pnpm install
```

### 2. إنشاء نسخة الإنتاج

```bash
pnpm build
```

سيتم إنشاء المجلدات التالية:
- `dist/index.js` - خادم الإنتاج
- `dist/public/` - الملفات الثابتة (HTML, CSS, JS)

### 3. تشغيل نسخة الإنتاج

```bash
NODE_ENV=production node dist/index.js
```

سيبدأ الخادم على المنفذ 3000 (أو المنفذ المحدد في `PORT` env var)

### 4. إضافة البيانات التجريبية (اختياري)

```bash
npx tsx server/seed-data.mjs
```

سيضيف 5 توصيات نشطة و5 صفقات مكتملة لاختبار المنصة.

## التحقق من الجاهزية

بعد النشر، تحقق من:

1. **الخادم يعمل:**
   ```bash
   curl http://localhost:3000/
   ```

2. **API تعمل:**
   ```bash
   curl http://localhost:3000/api/trpc/auth.me
   ```

3. **قاعدة البيانات متصلة:**
   - تحقق من عدم وجود أخطاء في السجلات

4. **الصفحات الرئيسية:**
   - الصفحة الرئيسية: `/`
   - لوحة التحكم: `/dashboard`
   - سجل الصفقات: `/trade-history`

## الاختبارات قبل النشر

```bash
# تشغيل جميع الاختبارات
pnpm test

# التحقق من TypeScript
pnpm check

# تنسيق الكود
pnpm format
```

## معالجة الأخطاء الشائعة

### خطأ: "Field 'userId' doesn't have a default value"

**السبب:** محاولة إدراج بيانات بدون معرف المستخدم

**الحل:** تأكد من أن جميع البيانات تحتوي على `userId` صحيح

### خطأ: "Cannot apply unknown utility class"

**السبب:** مشكلة في تجميع CSS

**الحل:** 
```bash
pnpm install
pnpm build
```

### خطأ: "Database connection failed"

**السبب:** متغيرات البيئة غير صحيحة

**الحل:** تحقق من `DATABASE_URL` والاتصال بقاعدة البيانات

## النسخ الاحتياطي والاسترجاع

### عمل نسخة احتياطية

```bash
# نسخ احتياطية من قاعدة البيانات
mysqldump -u user -p database > backup.sql

# نسخ احتياطية من الملفات
tar -czf backup.tar.gz dist/
```

### الاسترجاع

```bash
# استرجاع قاعدة البيانات
mysql -u user -p database < backup.sql

# استرجاع الملفات
tar -xzf backup.tar.gz
```

## المراقبة والصيانة

### السجلات

السجلات تُحفظ في `.manus-logs/`:
- `devserver.log` - سجل الخادم
- `browserConsole.log` - سجل المتصفح
- `networkRequests.log` - طلبات الشبكة
- `sessionReplay.log` - تسجيل الجلسات

### الأداء

- حجم الملفات: ~367 KB (مضغوط: ~106 KB)
- وقت التحميل: < 5 ثوان
- استهلاك الذاكرة: ~200 MB

## الأمان

- استخدم HTTPS في الإنتاج
- قم بتحديث `JWT_SECRET` بقيمة قوية
- استخدم متغيرات البيئة لجميع المفاتيح السرية
- قم بتحديث الاعتماديات بانتظام

## الدعم

للمساعدة، راجع:
- [README.md](./README.md)
- [قالب الويب](./README.md)
- [Manus Documentation](https://help.manus.im)
