# LinguaUp 📘

O'zbek yoshlari uchun **IELTS / CEFR ingliz tili mashq platformasi**.
Daraja aniqlash testi, so'z yodlash (flashcards), mashq testlari va natijalar paneli.

![React](https://img.shields.io/badge/React-19-61dafb) ![Vite](https://img.shields.io/badge/Vite-6-646cff) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)

## ✨ Imkoniyatlar

| Bo'lim | Nima qiladi |
|---|---|
| 🎯 **Daraja testi** | 20 ta savol (A1 → C1). Natija: CEFR darajasi + taxminiy IELTS bandi + darajalar bo'yicha tahlil |
| 🃏 **So'z yodlash** | 5 daraja × 30 so'z. Transkripsiya, tarjima, misol gap, talaffuz, aylanuvchi karta va spaced repetition |
| 📝 **Mashq testlari** | Grammatika, lug'at, reading. Taymer, natija va har bir xato uchun o'zbekcha izoh |
| 📊 **Natijalar** | Streak, kunlik maqsad, 7 kunlik faollik va test natijalari grafigi |
| 🌙 **Qorong'i rejim** | Tizim sozlamasiga qarab avtomatik, tugma bilan almashtiriladi |

## 🚀 Ishga tushirish

Talab: **Node.js 18+** (tavsiya: 20 yoki 22).

```bash
npm install      # bog'liqliklarni o'rnatish
npm run dev      # http://localhost:5173 da ishga tushadi
```

Boshqa buyruqlar:

```bash
npm run build    # production uchun dist/ papkaga yig'ish
npm run preview  # yig'ilgan versiyani lokal ko'rish
npm run lint     # kod sifatini tekshirish (ESLint)
```

## 📁 Papkalar tuzilmasi

```
src/
├── main.jsx / App.jsx      # kirish nuqtasi va marshrutlar (React Router)
├── pages/                  # har bir sahifa: Home, Flashcards, Practice, PracticeTest, PlacementTest, Dashboard
├── components/
│   ├── layout/             # Layout, TopBar, BottomNav (telefonda), ThemeToggle
│   ├── ui/                 # Button, Card, Icon, ProgressBar, PageHeader — hamma joyda ishlatiladi
│   ├── flashcards/         # Flashcard, LevelPicker, SpeakButton
│   ├── quiz/               # QuizRunner (umumiy test dvigateli), QuestionCard, Timer, ResultReview...
│   └── dashboard/          # StatCard, ScoreChart, WeekChart, DailyGoal, GoalPicker
├── services/               # ⚠️ MA'LUMOT BILAN ISHLASH FAQAT SHU YERDA
│   ├── storage.js          # localStorage o'rami (eng past qatlam)
│   ├── vocabService.js     # so'zlar progressi (SRS)
│   ├── testService.js      # test va daraja testi natijalari
│   └── activityService.js  # streak va kunlik maqsad
├── hooks/                  # useTheme, useTimer, useSpeech
├── utils/                  # srs.js (spaced repetition), quiz.js, cefr.js, date.js
└── data/                   # words.js, practiceTests.js, placementTest.js (original kontent)
```

## 🔌 Backendga o'tish

Komponentlar `localStorage` ga to'g'ridan-to'g'ri murojaat qilmaydi, faqat `src/services/` dagi
**async** funksiyalarni chaqiradi. Backend tayyor bo'lganda faqat servis ichini almashtirasiz:

```js
// services/testService.js — hozir
export async function getTestResults() {
  return readJSON('test-results', [])
}

// keyin
export async function getTestResults() {
  const res = await fetch('/api/results')
  return res.json()
}
```

Sahifalar va komponentlar o'zgarishsiz qoladi.

## 🧠 Spaced repetition qanday ishlaydi?

`src/utils/srs.js` dagi oddiy **Leitner tizimi**:

- Har bir so'z 0–5 raqamli "qutida" turadi.
- **Bilaman** bosilsa, so'z keyingi qutiga o'tadi va keyingi takrorlash 1 → 3 → 7 → 14 → 30 kundan keyin bo'ladi.
- **Bilmayman** bosilsa, so'z 0-qutiga qaytadi va shu sessiyaning o'zida 3 ta kartadan keyin yana chiqadi.
- Sessiyada avval vaqti kelgan so'zlar, keyin yangilari chiqadi.

Klaviatura: `←` bilmayman · `Bo'sh joy` aylantirish · `→` bilaman.

## ☁️ Vercel'ga deploy qilish

### 1-usul: GitHub orqali (tavsiya etiladi)

1. Loyihani GitHub'ga yuklang:
   ```bash
   git init
   git add .
   git commit -m "LinguaUp: birinchi versiya"
   git branch -M main
   git remote add origin https://github.com/<username>/linguaup.git
   git push -u origin main
   ```
2. [vercel.com](https://vercel.com) saytiga GitHub akkauntingiz bilan kiring.
3. **Add New → Project** ni bosing va `linguaup` repozitoriyingizni tanlang (**Import**).
4. Vercel Vite'ni o'zi taniydi. Sozlamalar quyidagicha bo'lishi kerak:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **Deploy** ni bosing. 1–2 daqiqada `https://linguaup-xxx.vercel.app` manzili tayyor bo'ladi.

Shundan keyin `main` branchga har bir `git push` qilganingizda sayt avtomatik yangilanadi.

### 2-usul: Vercel CLI

```bash
npm i -g vercel
vercel          # birinchi marta: savollarga javob bering (standart javoblar mos keladi)
vercel --prod   # production'ga chiqarish
```

### `vercel.json` nima uchun kerak?

Bu SPA (bitta sahifali ilova): `/dashboard` kabi manzillarni brauzerda React Router boshqaradi.
Sahifa yangilansa (F5), server `/dashboard` faylini topa olmay 404 qaytaradi. `vercel.json` dagi
`rewrites` barcha so'rovlarni `index.html` ga yo'naltiradi va muammoni hal qiladi.

## 📝 Kontent haqida

Barcha so'z misollari, test savollari, reading matnlari va izohlar **ushbu loyiha uchun original yozilgan**.
Rasmiy IELTS materiallaridan ko'chirilmagan. Daraja testi natijasi **taxminiy** va rasmiy IELTS bahosi emas.

## 🗺️ Keyingi qadamlar (g'oyalar)

- [ ] Backend (Node.js/Express yoki Supabase) va foydalanuvchi akkauntlari
- [ ] Listening mashqlari (audio bilan)
- [ ] Writing uchun AI yordamida baholash
- [ ] Ko'proq so'z to'plamlari va testlar
- [ ] PWA: offline ishlash va telefonga o'rnatish
