# ZERX GAME — BUILT BY SOLY × YAMEN

موقع ثابت (HTML/CSS/JS) بدون أي build، مع Supabase للحسابات وقاعدة البيانات وتخزين الصور.

## محتويات المشروع
| الملف | الدور |
|---|---|
| index.html / style.css / app.js | الموقع |
| config.js | رابط Supabase والمفتاح العام anon فقط |
| vercel.json / robots.txt | إعدادات النشر |
| supabase/schema.sql | الجداول الأساسية والصلاحيات (شغّله أولًا) |
| supabase/migration-002-profiles-history-admin.sql | الملفات الشخصية والسجل والإحصائيات |
| supabase/migration-003-founders.sql | حماية المؤسسين وتقوية الصلاحيات |

> لا تضع أبدًا مفتاح `service_role` أو أي مفتاح سري في أي ملف. المفتاح `anon` عام بطبيعته، والحماية الفعلية عبر RLS.

## 1) Supabase (مجاني)
1. أنشئ مشروعًا في supabase.com.
2. SQL Editor → شغّل **بالترتيب وكل ملف مرة واحدة**: `schema.sql` ثم `migration-002...` ثم `migration-003...`.
   (002 و003 قابلان لإعادة التشغيل؛ schema.sql لا.)
3. Project Settings → API: انسخ Project URL و anon public key إلى `config.js`.
4. Authentication → Providers → Email: أبقِ «Confirm email» مفعّلًا.
5. تحقق من الدوال (اختياري):
   ```sql
   select proname, proowner::regrole, prosecdef from pg_proc where proname in ('is_admin','is_founder');
   select relname, relrowsecurity, relforcerowsecurity from pg_class where relname in ('games','admins','favorites');
   ```
   المتوقع: المالك postgres، و prosecdef = true، و relforcerowsecurity = false.

## 2) النشر
1. GitHub: أنشئ مستودعًا `zerx-game` وارفع كل الملفات (من الموبايل: Add file → Upload files، وفعّل Desktop site).
2. Vercel: Add New → Project → اختر المستودع → Framework: Other → Deploy.
3. الرابط يكون `zerx-game.vercel.app` إن كان الاسم متاحًا.
4. Supabase → Authentication → URL Configuration: ضع رابط Vercel في Site URL و Redirect URLs.

## 3) المؤسسان (Super Admin)
1. أنشئ SOLY و YAMEN حسابيهما من الموقع وأكّدا البريد.
2. في SQL Editor:
   ```sql
   select id, email, email_confirmed_at from auth.users where email in ('soly@example.com','yamen@example.com');
   insert into public.admins (user_id, is_founder)
   select id, true from auth.users
   where email in ('soly@example.com','yamen@example.com') and email_confirmed_at is not null
   on conflict (user_id) do update set is_founder = true;
   ```
3. المؤسسون وحدهم يرقّون مسؤولين جددًا من لوحة التحكم، ولا يمكن حذف مؤسس من الموقع.

## 4) إضافة الألعاب
لوحة التحكم → إضافة لعبة (اسم، تصنيف، نوع، رابط https رسمي/مرخّص، تقييم، وصف، صور). المكتبة تبدأ فارغة ولا توجد ألعاب تجريبية.

## 5) اختبارات الصلاحيات (نفّذها بنفسك)
أنشئ حساب اختبار عادي وخذ معرّفه من `auth.users`. شغّل كل اختبار وحده:
```sql
begin;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"TEST_USER_ID","role":"authenticated"}',true);
-- ضع هنا سطر الاختبار
rollback;
```
| سطر الاختبار | المتوقع |
|---|---|
| `insert into public.admins(user_id) values ('TEST_USER_ID');` | خطأ RLS |
| `update public.admins set is_founder=true;` | permission denied |
| `insert into public.games(name,category) values ('x','y');` | خطأ RLS |
| `update public.profiles set email='a@b.c' where id='TEST_USER_ID';` | permission denied |
| `select count(*) from public.profiles;` | 1 |
| `select public.admin_stats();` | forbidden |
بمعرّف مؤسس: `delete from public.admins where user_id='FOUNDER_ID';` → فشل «founders cannot be removed». ومن الموقع: المستخدم العادي لا يرى رابط لوحة التحكم، و`#admin` يعرض «للمسؤولين فقط».

## 6) دومين خاص
Vercel → Settings → Domains → أضف الدومين واتبع سجلات DNS، ثم أضفه في Supabase URL Configuration.

## ما لم يُنفَّذ بعد
تطوير الـ Hero والتأثيرات البصرية، تقييم المستخدمين للألعاب، SEO لصفحة كل لعبة (روابط مستقلة)، توسيع قسم المؤسسين. 
