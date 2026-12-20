# منتجي (Montaji)

سوق إلكتروني للأسر المنتجة وأصحاب المشاريع المنزلية في عُمان.
React 19 + Vite + Tailwind للواجهة، Firebase (Auth + Firestore)، ودوال Vercel في `api/` للطلبات والدفع (ثواني) والذكاء الاصطناعي (Gemini).

## كيف تشتغل الأمور
- **الطلبات والأسعار تُحسب في الخادم فقط** (`api/orders.ts`). المتصفح يرسل رقم المنتج والكمية فقط.
- **الدفع بالبطاقة** عبر ثواني: الخادم ينشئ جلسة الدفع، وبعد الرجوع يتحقق من ثواني مباشرة (`api/payments/verify.ts`) ويطابق المبلغ.
- **قواعد Firestore** (`firestore.rules`) تمنع أي كتابة للطلبات من المتصفح، وكل بائع يعدّل متجره ومنتجاته فقط.
- مفاتيح Gemini وثواني وحساب الخدمة في متغيرات بيئة على الخادم فقط (انظر `.env.example`).

## خطوات النشر (مرة واحدة)
1. **Firebase Console > Firestore > Rules**: الصق محتوى `firestore.rules` واضغط Publish (لقاعدة البيانات `ai-studio-remix-...`).
2. **Firebase Console > Project settings > Service accounts**: أنشئ مفتاح خاص وضعه في Vercel باسم `FIREBASE_SERVICE_ACCOUNT`.
3. **Vercel > Settings > Environment Variables**: أضف المتغيرات الموجودة في `.env.example`.
4. **Vercel > Settings > General > Root Directory**: يجب أن يكون `منصة منتجي`.
5. **Firebase Console > Authentication**: فعّل Google و Email/Password، وأضف نطاق الموقع في Authorized domains.

## التطوير المحلي
```bash
npm install
npm run dev            # الواجهة + دوال api على http://localhost:3000
npm run lint           # فحص الأنواع
npm test               # اختبارات الحساب
npm run test:rules     # اختبارات قواعد Firestore ومنطق الطلبات (تحتاج Java و firebase-tools)
```
للتجربة بدون لمس البيانات الحقيقية: شغّل محاكي Firebase ثم `VITE_EMULATOR=1 npm run dev`، و`tests/seed.ts` يضيف بيانات تجريبية.
