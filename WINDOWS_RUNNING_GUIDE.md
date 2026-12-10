# تشغيل FESEKAA على Windows

## التشغيل اليومي بضغطة واحدة
1. تأكد أن خدمة MongoDB تعمل على جهازك (يفضل أن تكون Automatic من Services).
2. افتح مجلد المشروع واضغط مرتين على `Run_FESEKAA_Windows.bat`.
3. سيُفتح المتصفح على `http://localhost:5000`، وستظل نافذة السيرفر مفتوحة أثناء الاستخدام.
4. لإيقاف السيرفر اضغط `Ctrl + C` في نافذة السيرفر.

## أول تشغيل فقط
- الملف سيشغّل `npm install` تلقائيًا إذا لم يكن مجلد `backend/node_modules` موجودًا.
- انسخ `backend/.env.example` إلى `backend/.env` إذا احتجت إعدادات محلية مخصصة. القيم الافتراضية في `server.js` تكفي للتشغيل المحلي، لكن يجب ضبط `SESSION_SECRET` قويًا في بيئة الإنتاج.
- تأكد أن MongoDB يعمل محليًا على `mongodb://127.0.0.1:27017/fesekaa`.

## التشغيل اليدوي
```cmd
cd /d "مسار المشروع\backend"
npm.cmd install
npm.cmd start
```
ثم افتح `http://localhost:5000`.
