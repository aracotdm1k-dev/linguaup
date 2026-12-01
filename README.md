# LinguaUp 📘

O'zbek yoshlari uchun **IELTS / CEFR ingliz tili mashq platformasi**.
Daraja aniqlash testi, so'z yodlash (flashcards), mashq testlari va natijalar paneli.

![React](https://img.shields.io/badge/React-19-61dafb) ![Vite](https://img.shields.io/badge/Vite-6-646cff) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8)

## ✨ Imkoniyatlar

| Bo'lim | Nima qiladi |
|---|---|
| 🏠 **Bugun** | Shaxsiy panel: salomlashish, bugungi reja (4 vazifa), kunlik maqsad, kun so'zi, imtihongacha qolgan kunlar |
| 🎯 **Daraja testi** | 20 ta savol (A1 → C1). Natija: CEFR darajasi + taxminiy IELTS bandi + darajalar bo'yicha tahlil |
| 🃏 **So'zlar** | 150 so'z, 4 rejim: **Kartalar** (spaced repetition), **Test**, **Yozish**, **Moslashtirish** o'yini (rekord bilan) |
| ⭐ **Lug'atim** | Barcha so'zlarni qidirish, saqlangan va "qiyin" so'zlar ro'yxati |
| 📝 **Testlar** | Grammatika, lug'at, reading. Taymer va har bir xato uchun o'zbekcha izoh |
| 🎧 **Listening** | Diktant: gapni eshitib yozing, so'zma-so'z tekshiruv (LCS algoritmi), sekin tezlik |
| ✍️ **Writing** | IELTS uslubidagi 6 mavzu: taymer, so'z sanagich, avtomatik tahlil, bog'lovchi iboralar, o'z-o'zini tekshirish |
| 🎤 **Speaking** | Part 1/2/3: savolni eshitish, javobni yozib olish va qayta tinglash, cue card uchun 1+2 daqiqa taymer |
| 🤖 **AI suhbat** | Claude bilan ovozli suhbat (5 stsenariy: erkin, IELTS imtihon, ish suhbati, kafe, aeroport). Har bir gapdagi xato o'zbekcha izoh bilan tuzatiladi, oxirida taxminiy IELTS bahosi |
| 📖 **Grammatika** | 8 mavzu: o'zbekcha tushuntirish, formula, misollar, keng tarqalgan xatolar |
| ⚡ **XP va nishonlar** | Har bir mashq uchun XP, Level tizimi, 14 ta nishon, streak |
| 📊 **Natijalar** | Grafiklar, 7 kunlik faollik, darajalar bo'yicha so'zlar |
| 👤 **Profil** | Maqsad, imtihon sanasi, zaxira nusxa (yuklab olish / tiklash), qorong'i rejim |

> G'oyalar Duolingo (XP, streak, nishonlar), Quizlet (so'z o'rganish rejimlari) va British Council / IELTS
> tayyorlov saytlaridan (4 ko'nikma, Writing mezonlari) ilhomlangan. Barcha kontent va kod — original.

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
api/
└── chat.js                 # Vercel server funksiyasi: Claude API (kalit faqat shu yerda)
src/
├── main.jsx / App.jsx      # kirish nuqtasi va marshrutlar (React Router)
├── pages/                  # sahifalar: Home, Landing, Welcome, Profile, Dashboard,
│   │                       #   Practice, PracticeTest, PlacementTest, Listening,
│   │                       #   WritingList, WritingEditor, Speaking, Grammar, Dictionary
│   └── words/              # WordsHub, WordQuiz, WordSpell, WordMatch
├── components/
│   ├── layout/             # Layout, Sidebar (kompyuter), TopBar/BottomNav (telefon), LevelBadge
│   ├── ui/                 # Button, Card, Icon, ProgressBar, Toaster, FinishCard...
│   ├── flashcards/         # Flashcard, LevelPicker, LevelBar, SpeakButton, SaveWordButton
│   ├── quiz/               # QuizRunner (umumiy test dvigateli), QuestionCard, Timer, ResultReview...
│   ├── speaking/           # RecorderPanel, QuestionSet, CueCardRunner
│   ├── home/               # TodayPlan, WordOfDay
│   └── dashboard/          # StatCard, ScoreChart, WeekChart, BadgeGrid, GoalPicker
├── services/               # ⚠️ MA'LUMOT BILAN ISHLASH FAQAT SHU YERDA
│   ├── aiService.js        # AI suhbat: faqat /api/chat ga murojaat qiladi
│   ├── storage.js          # localStorage o'rami + zaxira (export/import)
│   ├── vocabService.js     # so'zlar progressi (SRS) va saqlangan so'zlar
│   ├── testService.js      # test va daraja testi natijalari
│   ├── activityService.js  # kunlik faollik, XP, streak, kunlik maqsad
│   ├── rewardService.js    # XP berish, level va nishonlar, bildirishnomalar
│   ├── writingService.js   # essaylar va qoralamalar
│   ├── profileService.js   # ism, maqsad, imtihon sanasi
│   └── gameService.js      # moslashtirish o'yini rekordlari
├── hooks/                  # useTheme, useTimer, useSpeech, useRecorder, useProgress, useLevel...
├── utils/                  # srs, quiz, cefr, dictation (LCS), textStats, levels, achievements...
└── data/                   # words, practiceTests, placementTest, writingPrompts,
                            #   speakingQuestions, grammar — hammasi original kontent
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

## 🤖 AI suhbatni yoqish (Claude API)

AI suhbatdosh **Claude API** orqali ishlaydi. API kaliti maxfiy, shuning uchun u brauzerga
tushmaydi: brauzer `api/chat.js` server funksiyasiga murojaat qiladi, funksiya esa
kalit bilan Claude'ga boradi.

1. https://console.anthropic.com saytida ro'yxatdan o'ting → **API Keys** → **Create Key**.
2. **Vercel'da:** Project → **Settings → Environment Variables** → nomi `ANTHROPIC_API_KEY`,
   qiymati sizning kalitingiz → **Save** → keyin **Deployments**'dan qayta deploy qiling.
3. **Lokal kompyuterda:** `.env.example` faylidan nusxa olib `.env.local` yarating va kalitni
   qo'ying. `npm run dev` `/api/chat`ni ham ishga tushiradi. `.env.local` git'ga tushmaydi.

Kalit qo'yilmasa, sayt ishlayveradi, faqat AI suhbatda "AI hali sozlanmagan" degan xabar chiqadi.

**Xarajat haqida:** har bir AI javobi pullik (model: `claude-opus-5-5`, javoblar qisqa).
Xarajatni cheklash uchun bitta suhbatda 20 tadan ortiq xabar yuborib bo'lmaydi va server
tarixni 40 ta xabar bilan cheklaydi. Console'da **Limits** bo'limida oylik chegara qo'yib
qo'yishni tavsiya qilaman. Sayt ommaviy bo'lsa, server funksiyaga so'rovlar sonini
cheklash (rate limit) qo'shish kerak bo'ladi.

**Brauzerlar:** nutqni tanish (mikrofon tugmasi) Chrome, Edge va Safari'da ishlaydi.
Firefox'da javobni klaviaturada yozish mumkin.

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
- [x] Listening, Writing, Speaking bo'limlari
- [x] XP, level va nishonlar
- [x] AI bilan ovozli Speaking suhbat (Claude API)
- [ ] Writing uchun AI baholash
- [ ] Server funksiyaga rate limit
- [ ] Haftalik reyting (leaderboard) — backend kerak
- [ ] Ko'proq so'z to'plamlari va testlar
- [ ] PWA: offline ishlash va telefonga o'rnatish
