// ─────────────────────────────────────────────────────────────
// Grammatika qo'llanmasi: qisqa o'zbekcha tushuntirish, formula va misollar.
// testId — mavzuni mustahkamlash uchun mos mashq testi.
// ─────────────────────────────────────────────────────────────
export const grammarTopics = [
  {
    id: 'present-simple-continuous',
    level: 'A1–A2',
    title: 'Present Simple va Present Continuous',
    explain:
      "Present Simple — odat, takrorlanadigan ish va umumiy haqiqat. Present Continuous — aynan hozir yoki shu kunlarda davom etayotgan ish.",
    formula: ['I/You/We/They + V', 'He/She/It + V-s', 'am/is/are + V-ing'],
    examples: [
      ['She works in a bank.', "U bankda ishlaydi (doimiy)."],
      ['She is working from home this week.', 'U shu hafta uydan ishlayapti (vaqtincha).'],
    ],
    mistake: ['He work every day.', 'He works every day.'],
    signals: 'every day, usually, often — Simple; now, at the moment, Look! — Continuous',
    testId: 'grammar-tenses',
  },
  {
    id: 'past-simple',
    level: 'A2',
    title: 'Past Simple',
    explain: "O'tmishda tugagan, vaqti ma'lum ish. Muntazam fe'llarga -ed qo'shiladi, notekislari (go → went) yodlanadi.",
    formula: ['Ega + V2 (worked, went)', "Inkor: didn't + V", "So'roq: Did + ega + V?"],
    examples: [
      ['We visited Bukhara last summer.', "O'tgan yozda Buxoroga bordik."],
      ["I didn't see him yesterday.", "Kecha uni ko'rmadim."],
    ],
    mistake: ['Did you went there?', 'Did you go there?'],
    signals: 'yesterday, last week, ago, in 2020',
    testId: 'grammar-tenses',
  },
  {
    id: 'present-perfect',
    level: 'B1',
    title: 'Present Perfect',
    explain:
      "O'tmishdagi ish hozirgi holatga bog'liq bo'lsa yoki vaqti aytilmasa (tajriba). Aniq o'tgan vaqt bo'lsa — Past Simple ishlatiladi.",
    formula: ['have/has + V3', 'since + boshlanish nuqtasi', 'for + davomiylik'],
    examples: [
      ['I have lived here since 2019.', "2019 yildan beri shu yerda yashayman."],
      ['Have you ever been to Khiva?', "Hech Xivada bo'lganmisiz?"],
    ],
    mistake: ['I have seen him yesterday.', 'I saw him yesterday.'],
    signals: 'ever, never, already, yet, just, since, for',
    testId: 'grammar-tenses',
  },
  {
    id: 'articles',
    level: 'A2–B1',
    title: 'Artikllar: a / an / the',
    explain:
      "a/an — birinchi marta tilga olingan, sanaladigan birlik ot. the — ikkala tomonga ham ma'lum yoki yagona narsa. Umumiy ma'noda ko'plik va sanalmaydigan otlarda artikl qo'yilmaydi.",
    formula: ['a + undosh tovush (a book)', 'an + unli tovush (an apple, an hour)', "the + aniq narsa (the sun, the book I bought)"],
    examples: [
      ['I bought a phone. The phone is very fast.', "Telefon sotib oldim. (O'sha) telefon juda tez."],
      ['Water is important for life.', "Suv hayot uchun muhim (umumiy — artiklsiz)."],
    ],
    mistake: ['She is engineer.', 'She is an engineer.'],
    signals: "Kasblar oldidan a/an shart: a doctor, an engineer",
    testId: 'vocab-everyday',
  },
  {
    id: 'conditionals',
    level: 'B1–B2',
    title: 'Shart gaplar (Conditionals)',
    explain:
      "0 — umumiy haqiqat, 1 — real kelajak, 2 — xayoliy hozir, 3 — o'tmishdagi amalga oshmagan holat.",
    formula: ['1st: If + Present, will + V', '2nd: If + Past, would + V', '3rd: If + had V3, would have + V3'],
    examples: [
      ['If it rains, we will stay at home.', "Yomg'ir yog'sa, uyda qolamiz."],
      ['If I had more time, I would learn Korean.', "Ko'proq vaqtim bo'lganida, koreys tilini o'rganardim."],
    ],
    mistake: ['If I will see him, I will tell him.', 'If I see him, I will tell him.'],
    signals: "If qismida 'will' ishlatilmaydi!",
    testId: 'grammar-conditionals',
  },
  {
    id: 'passive',
    level: 'B1–B2',
    title: 'Majhul nisbat (Passive Voice)',
    explain:
      "Ishni kim bajargani muhim bo'lmasa yoki noma'lum bo'lsa, harakat obyektini gap boshiga chiqaramiz. IELTS Writing Task 1 (jarayon diagrammalari) uchun juda muhim.",
    formula: ['be (am/is/are/was/were) + V3', 'Modal: can/must + be + V3', 'Bajaruvchi: by + ...'],
    examples: [
      ['The museum was built in 1995.', 'Muzey 1995-yilda qurilgan.'],
      ['The tea leaves are dried and then packed.', 'Choy barglari quritiladi, keyin qadoqlanadi.'],
    ],
    mistake: ['The letter was wrote yesterday.', 'The letter was written yesterday.'],
    signals: 'Jarayon, tarix, ilmiy matnlar',
    testId: 'grammar-conditionals',
  },
  {
    id: 'comparatives',
    level: 'A2',
    title: 'Sifat darajalari (Comparatives)',
    explain:
      "Qisqa sifatlarga -er/-est, uzunlariga more/most qo'shiladi. Ba'zilari notekis: good → better → best, bad → worse → worst.",
    formula: ['short: cheaper than, the cheapest', 'long: more expensive than, the most expensive', 'as + sifat + as (teng)'],
    examples: [
      ['Tashkent is bigger than Namangan.', 'Toshkent Namangandan kattaroq.'],
      ['This is the most interesting book I have read.', "Bu men o'qigan eng qiziqarli kitob."],
    ],
    mistake: ['She is more taller than me.', 'She is taller than me.'],
    signals: "than — qiyoslash, the ... -est / most — eng",
    testId: 'vocab-everyday',
  },
  {
    id: 'linking',
    level: 'B2–C1',
    title: "Bog'lovchilar: although, however, despite",
    explain:
      "although + to'liq gap; despite / in spite of + ot yoki V-ing; however — yangi gap boshida, keyin vergul. Bu IELTS Writing'da 'Coherence' bali uchun muhim.",
    formula: ['Although it rained, we went out.', 'Despite the rain, we went out.', 'It rained. However, we went out.'],
    examples: [
      ['Although he was tired, he finished the essay.', 'Charchagan bo\'lsa ham, essayni tugatdi.'],
      ['Despite having little money, she travelled a lot.', "Puli kam bo'lishiga qaramay, ko'p sayohat qildi."],
    ],
    mistake: ['Despite it was raining, ...', 'Despite the rain, ... / Although it was raining, ...'],
    signals: 'Writing Task 2 da qarama-qarshi fikr bildirish uchun',
    testId: 'vocab-academic',
  },
]
