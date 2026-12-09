# ZERX GAME — تشغيل الموقع

هذا المشروع يحوّل مخطط قاعدة البيانات `archivetempschema.sql` إلى واجهة موقع ألعاب فعلية متصلة بـ Supabase.

## 1) إعداد قاعدة البيانات
1. افتح مشروعك في Supabase.
2. افتح **SQL Editor**.
3. الصق محتوى `archivetempschema.sql` وشغّله مرة واحدة.
4. من **Project Settings → API** انسخ:
   - Project URL
   - anon / publishable key

## 2) ربط الموقع بقاعدة البيانات
افتح `app.js` واستبدل:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_ANON_KEY`

بالقيم التي نسختها من Supabase. لا تضع `service_role` أو أي مفتاح سري داخل ملفات الموقع.

## 3) إنشاء حساب المدير
1. افتح الموقع وأنشئ حساباً من زر «دخول / حساب».
2. من Supabase افتح **Authentication → Users** وانسخ User UID الخاص بحسابك.
3. افتح **SQL Editor** ونفّذ الأمر التالي بعد استبدال UUID:

```sql
insert into public.admins (user_id)
values ('PUT-YOUR-USER-UUID-HERE');
```

بعدها سجّل الخروج والدخول. سيظهر زر «لوحة التحكم» لإضافة الألعاب وحذفها.

## 4) نشر الموقع على رابط حقيقي
ارفع مجلد المشروع إلى GitHub، ثم استورده في Vercel أو Netlify كموقع Static:
- Build command: اتركه فارغاً
- Output / Publish directory: `.` أو جذر المشروع
- لا تحتاج إلى Node.js أو بناء (Build).

بعد النشر ستحصل على رابط عام. أي تعديل على الملفات ثم رفعه إلى GitHub سيحدّث الموقع بعد إعادة النشر.

## ملاحظات
- مكتبة الألعاب تبدأ فارغة حتى تضيف ألعاباً من لوحة التحكم.
- روابط الألعاب في قاعدة البيانات يجب أن تبدأ بـ `https://` وفق شرط SQL.
- صور الأغلفة يمكن وضع روابط HTTPS مباشرة.
- تأكد من إعداد سياسات Auth المناسبة في Supabase. لا تشارك مفتاح `service_role` مع أي شخص.
