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
├── chat.js                 # LinguaUp AI suhbat (kalit faqat serverda)
├── telegram.js             # Telegram bot webhook
├── telegram-setup.js       # botni ulash (bir marta ochiladi)
├── reminders-tick.js       # har daqiqada: vaqti kelgan eslatmalarni yuborish
└── _lib/                   # prompts, gemini, claude, telegram, memory, redis,
                            #   reminders, phone (Twilio), time, errors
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

## 🤖 AI suhbatni yoqish

AI suhbatdosh ikki xizmatdan biri bilan ishlaydi — **bittasining kaliti yetarli**:

| Xizmat | Narxi | Muhit o'zgaruvchisi | Kalit qayerdan |
|---|---|---|---|
| **Google Gemini** | Bepul tarifi bor (kunlik limit bilan) | `GEMINI_API_KEY` | https://aistudio.google.com/apikey |
| **Claude** (Anthropic) | Pullik | `ANTHROPIC_API_KEY` | https://console.anthropic.com → API Keys |

Ikkalasi ham qo'yilsa, Gemini ishlatiladi (`AI_PROVIDER=claude` bilan Claude'ni tanlash mumkin).
Gemini modelini `GEMINI_MODEL` bilan almashtirish mumkin (standart: `gemini-3.8-flash`).

Kalit maxfiy, shuning uchun u brauzerga tushmaydi: brauzer `api/chat.js` server funksiyasiga
murojaat qiladi, funksiya esa kalit bilan AI xizmatiga boradi.

**Vercel'da:** Project → **Settings → Environment Variables** → `GEMINI_API_KEY` (yoki
`ANTHROPIC_API_KEY`) → **Save** → **Deployments**'dan **Redeploy**.

**Lokal kompyuterda:** `.env.example` dan nusxa olib `.env.local` yarating va kalitni qo'ying.
`npm run dev` `/api/chat`ni ham ishga tushiradi. `.env.local` git'ga tushmaydi.

Kalit qo'yilmasa, sayt ishlayveradi, faqat AI suhbatda "AI hali sozlanmagan" degan xabar chiqadi.

**Bilish kerak:**
- Gemini bepul tarifida kunlik/minutlik so'rovlar soni cheklangan va Google bepul tarifdagi
  ma'lumotlardan o'z xizmatlarini yaxshilashda foydalanishi mumkin — shartlarni AI Studio'da o'qing.
- Xarajat va suiiste'molni cheklash uchun bitta suhbatda 20 tadan ortiq xabar yuborib bo'lmaydi,
  server tarixni 40 ta xabar bilan cheklaydi. Sayt ommaviy bo'lsa, rate limit qo'shish kerak.
- Nutqni tanish (mikrofon tugmasi) Chrome, Edge va Safari'da ishlaydi; Firefox'da yozish mumkin.

## 📱 Telegram AI yordamchi bot

Shu loyihaning ichida shaxsiy AI yordamchi Telegram boti bor (`api/telegram.js`). U Gemini
(`GEMINI_API_KEY`) bilan ishlaydi va faqat egasiga xizmat qiladi.

**Imkoniyatlar** — oddiy tilda yoziladi, AI o'zi tushunadi (function calling):
- 🔔 **Eslatmalar:** "ertaga soat 9 da matematika vazifasini eslat", "1 soatdan keyin suv ich"
- 🔁 **Takrorlanuvchi:** "har kuni 7:00 da turishimni eslat", "har hafta..."
- ⏰ **Budilnik rejimi:** ✅ *Bajardim* bosilmaguncha har 5 daqiqada qayta yozadi (3 marta), ⏰ *10 daqiqa keyin* tugmasi bor
- 📞 **Telefon qo'ng'irog'i** (ixtiyoriy, Twilio — pullik): "...qo'ng'iroq ham qil"
- 🧠 **Eslab qolish:** "eslab qol: Alining tug'ilgan kuni 15-mart" — keyingi suhbatlarda hisobga oladi
- 💬 Savol-javob va 🎤 ovozli xabarlar

**Buyruqlar:** `/reminders`, `/notes`, `/new`, `/help`, `/id`

### Sozlash

1. Telegram'da **@BotFather** → `/newbot` → **token** oling.
2. **Ma'lumotlar bazasi (bepul):** Vercel → **Storage** → **Upstash (Redis)** → yarating va loyihaga
   ulang. `KV_REST_API_URL`, `KV_REST_API_TOKEN` avtomatik qo'shiladi.
3. Vercel → **Settings → Environment Variables**:
   - `TELEGRAM_BOT_TOKEN` — BotFather bergan token
   - `TELEGRAM_WEBHOOK_SECRET` — o'zingiz o'ylab topgan maxfiy so'z (faqat harf, raqam, `_`, `-`)
   - `ALLOWED_USER_IDS` — hozircha bo'sh qoldiring
4. **Redeploy**, so'ng brauzerda: `https://SAYTINGIZ.vercel.app/api/telegram-setup?key=MAXFIY_SOZ`
5. Botga `/start` yozing → Telegram ID ingizni `ALLOWED_USER_IDS` ga yozing → **Redeploy**.
6. **Eslatmalar vaqtida kelishi uchun:** https://cron-job.org (bepul) → **Create cronjob** →
   URL: `https://SAYTINGIZ.vercel.app/api/reminders-tick?key=MAXFIY_SOZ` → **Every 1 minute** → **Create**.
   (Vercel'ning bepul tarifidagi cron kuniga faqat bir marta ishlagani uchun tashqi xizmat kerak.)

### Telefon qo'ng'irog'i (ixtiyoriy, pullik)

Telegram botlar qo'ng'iroq qila olmaydi, shuning uchun **Twilio** ishlatiladi:
https://twilio.com da ro'yxatdan o'ting (sinov krediti beriladi), telefon raqam oling va
o'z raqamingizni **Verified Caller IDs** ga qo'shing. Voice → Settings → **Geo permissions** da
O'zbekistonni yoqing. So'ng Vercel'ga qo'shing:
`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` (Twilio raqami), `MY_PHONE_NUMBER` (`+998...`).
Qo'ng'iroqda eslatma inglizcha ovozda o'qiladi.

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
- [x] AI bilan ovozli Speaking suhbat (Gemini — bepul, yoki Claude)
- [ ] Writing uchun AI baholash
- [ ] Server funksiyaga rate limit
- [ ] Haftalik reyting (leaderboard) — backend kerak
- [ ] Ko'proq so'z to'plamlari va testlar
- [ ] PWA: offline ishlash va telefonga o'rnatish
