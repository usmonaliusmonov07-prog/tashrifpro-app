# TashrifPro — tashrif buyuruvchilarni boshqarish (MVP v1)

Tashkilotlarga sotish maqsadida ishlab chiqilgan **haqiqiy backendga ulanadigan** o‘zbekcha, responsive veb-ilovaning ilk ishlaydigan versiyasi.

> **Muhim:** ilova Supabase loyihasiga ulangan. Ishlashi uchun Supabase'da `schema.sql` bajarilgan, Email autentifikatsiyasi yoqilgan va redirect manzillari sozlangan bo‘lishi kerak. Publishable kalit brauzerda ko‘rinishi uchun mo‘ljallangan; **secret/service_role kalit**, Postgres paroli va shaxsiy tokenlarni hech qachon frontendga qo‘ymang.

## Jonli saytlar

- **Netlify:** https://tashrifpro.netlify.app/
- **GitHub Pages:** https://usmonaliusmonov07-prog.github.io/tashrifpro-app/

## Funksiyalar

- Email + parol bilan ro‘yxatdan o‘tish va tizimga kirish (Supabase Auth)
- Yangi tashkilot tashkil etish va xodimlarni bir martalik kod bilan taklif qilish
- Ruxsat darajalari: **Admin**, **Resepshn**, **Qo‘riqlash**, **Kuzatuvchi**
- Har bir tashkilot ma’lumotlarini **RLS** orqali ajratish (multi-tenant)
- Mehmonlar kontaktlari; yaratish va tahrirlash
- Kirish va chiqishni bazada tranzaksiya orqali qayd etish
- Bir mehmonning ayni paytda bitta faol tashrifi bo‘lishi
- Dashboard, haftalik diagramma, hisobotlar, CSV eksport
- QR kod (autentifikatsiya talab qiladigan tashrif havolasi)
- Telefon / planshet / kompyuter uchun alohida moslashtirilgan interfeys
- Server tomonda audit log (check-in / check-out), admin o‘qishi uchun RLS

## 1. Supabase tayyorlash

1. Mavjud Supabase loyihasi sozlangan. Yangi muhit uchun https://supabase.com/dashboard/ saytida loyiha (`New project`) yarating.
2. Yangi/bo‘sh loyihada **SQL Editor** ochib, `schema.sql` dagi SQL kodni bir marta bajaring. Ishlayotgan bazada jadvallar yoki ma’lumotlar mavjud bo‘lsa, uni qayta bajarmang.
3. **Authentication > Providers > Email**: email/login yoqilgan bo‘lsin. Email tasdiqlash ishlatsa, tasdiqlash xatlari kelishini tekshiring.
4. **Project Settings > API Keys** yoki **Connect** qismidan **Project URL** hamda **Publishable key** (`sb_publishable_...`) ni oling.
5. Ushbu loyihaning `config.js` va `public-site/config.js` fayllari Supabase bilan sozlangan. Boshqa Supabase loyihasiga ulash kerak bo‘lsa, ikkala fayldagi URL va publishable keyni yangilang:

   ```js
   export const SUPABASE_URL = 'https://PROJECT_REF.supabase.co';
   export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_...';
   ```

6. `SUPABASE_PUBLISHABLE_KEY` — brauzerda foydalanish uchun ruxsat etilgan ochiq kalit. **Secret key**, **service_role key**, Postgres paroli va shaxsiy tokenlarni bu fayllarga HECH QACHON qo‘ymang. Backend xavfsizligi **RLS + SQL funksiyalar** orqali ta’minlanadi.

## 2. Ishga tushirish

### Kompyuterda sinash

Loyiha papkasida terminalni oching:

```bash
python -m http.server 8000
```

So‘ng `http://localhost:8000` ni oching. Ba’zi brauzerlar `file://` dan ES Module ishlatmaydi, shu sababli faylni ikki marta bosib ochish o‘rniga lokal serverdan foydalaning. `app.js` Supabase va QR kutubxonasini internet orqali yuklaydi.

### Netlify'da joylashtirish

1. `index.html`, `app.js`, `styles.css`, `config.js`, `netlify.toml` va `schema.sql` bo‘lgan loyiha papkasini tayyorlang. **`schema.sql` va `README.md` ni public deploy papkasiga qo‘shmang**, ular administrator va ishlab chiquvchi uchun; deploy uchun pastdagi `public-site` papkasidagi tayyor fayllardan foydalaning.
2. https://app.netlify.com/drop orqali **`public-site/`** papkasini yuklang (yoki ZIP arxivni yuklang). Mavjud sayt: https://tashrifpro.netlify.app/
3. Supabase **Authentication > URL Configuration** bo‘limida Netlify havolasini **Site URL** va **Redirect URLs** ro‘yxatiga qo‘shing.
4. Login, yangi tashkilot va tashrif yaratishni to‘liq sinang.

### GitHub Pages'da joylashtirish

- GitHub Actions har bir `main` branch push'idan so‘ng `public-site/` papkasini avtomatik deploy qiladi.
- Jonli sayt: https://usmonaliusmonov07-prog.github.io/tashrifpro-app/
- Supabase **Authentication > URL Configuration > Redirect URLs** ro‘yxatiga yuqoridagi GitHub Pages manzilini ham qo‘shing; Netlify manzilini ham qoldiring. Agar GitHub Pages asosiy sayt bo‘lsa, **Site URL** ni ham shu manzilga o‘zgartiring.

**Kodlarni o‘zgartirganingizda `public-site/` ichidagi nusxalarni ham yangilang.** Ushbu arxivda ular avvaldan sinxron qilingan.

## 3. Foydalanish tartibi

1. **Birinchi foydalanuvchi** ro‘yxatdan o‘tadi, emailni tasdiqlaydi (agar yoqilgan bo‘lsa), login qiladi va tashkilot nomini kiritib **Yangi tashkilot** yaratadi — avtomatik admin bo‘ladi.
2. **Administrator** `Xodimlar` sahifasida bitta rolni tanlab taklif kodini oladi (7 kun, bir martalik). Uni xodimga jo‘natadi.
3. **Xodim** o‘z emaili bilan ro‘yxatdan o‘tib, login qiladi va **Taklif kodi bilan** tashkilotga ulanadi.
4. **Resepshn yoki qo‘riqlash** `Yangi tashrif` bosib mehmonni kiritadi. Mehmon chiqayotganda `Chiqishni qayd etish` tugmasini bosadi.
5. **Hisobotlar** bo‘limida **CSV eksport** orqali Excel'da ochiladigan jadval olinadi.

## 4. Sinov tekshiruv ro‘yxati

- [ ] Adminga hisob yarating, login qiling va yangi tashkilot oching.
- [ ] Bitta mehmonni kiriting, qabul qiluvchi va maqsadni to‘ldiring.
- [ ] `Bino ichida` holatini tekshiring, keyin chiqishni qayd eting.
- [ ] Taklif kodi yarating va boshqa email bilan qo‘shiling.
- [ ] Kuzatuvchi loginidan yozish amallarini va API orqali ruxsatsiz yozishni tekshiring.
- [ ] Boshqa tashkilotga kirib birinchi tashkilotning ma’lumotlari chiqmasligini tekshiring.
- [ ] QR havolani alohida qurilmadan ochib, login orqali sahifa ishlashini tekshiring.
- [ ] 375px telefon, 768px planshet va 1440px kompyuterda ko‘ring.
- [ ] CSV eksportni Excel yoki LibreOffice Calc'da oching.

## 5. Tijoratga chiqarishdan oldin zarur ishlar

Bu **MVP** — sotuvga taklif qilishdan avval haqiqiy foydalanish sharoitida alohida sinov zarur.

- **Jonli integratsiya sinovi**: SQL, Auth, RLS, ma’lumot qo‘shish/chiqarish, email tasdiqlash. Ushbu arxiv avtomatik ravishda sizning Supabase loyihangizga ulanmagan.
- **Kengayish**: hozir mijoz 2000 yozuvgacha ko‘rishni so‘raydi (Supabase limitlari bundan past bo‘lishi mumkin). Minglab tashrifli mijozlar uchun serverli pagination va aggregate RPC kerak.
- **Xavfsizlik va maxfiylik**: alohida penetration test, RLS funksiyalar auditi, HTTPS/domen, zaxira nusxalar, ma’lumotlar saqlash muddati, maxfiylik siyosati, shaxsiy ma’lumotlar va mahalliy qonunchilikka moslikni tekshirish.
- **Operatsion ishlar**: foydalanuvchi parolini qayta tiklash ekranini to‘ldirish; takliflarni boshqarish/bekor qilish; foydalanuvchini bloklash; audit jurnalini UIga chiqarish; real hisobotlarni serverda yig‘ish; email xabarnomalar.
- **QR**: hozir QR skaner orqali *autentifikatsiya talab qiladigan tashrif ma’lumotini ochadi*; kameradan avtomatik QR o‘qish yoki kirish-chiqishni QR bilan avtomatik qayd qilish alohida funksiyadir.
- **To‘lov/obuna**: tijoriy tariflar va tashkilot hisoblarini faollashtirish/bloklash hali qo‘shilmagan.
- **Yetkazib berish**: Netlify/Supabase pullik tarif va resurs chegaralarini mijozlar soniga qarab tekshiring.

## Tuzilma

```
TashrifPro/
  app.js         -- Interfeys va barcha asosiy amallar
  styles.css     -- Responsive dizayn
  index.html     -- HTML kirish nuqtasi
  config.js      -- Supabase URL + PUBLIC publishable key (maxfiy emas)
  schema.sql     -- Bazaga bir marta yuklanadigan SQL, RLS, RPC
  netlify.toml   -- Netlify sozlamalari va HTTP xavfsizlik headerlari
  README.md      -- Shu ko‘rsatma
  public-site/   -- Faqat Netlify'ga yuklanadigan fayllar
```

**TashrifPro v1** · O‘zbekcha interfeys · HTML + CSS + JavaScript + Supabase + Netlify.
