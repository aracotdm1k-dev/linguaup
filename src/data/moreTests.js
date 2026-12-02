// ─────────────────────────────────────────────────────────────
// Qo'shimcha mashq testlari (original). Matn va izohlar uch tilda shu yerda yoziladi:
//   L(uz, ru, en) — o'zbekcha matnni qaytaradi, ruscha/inglizcha tarjimani `rows` ga yozib qo'yadi.
// `rows` i18n/dict/content-more.js orqali tarjima lug'atiga qo'shiladi.
// ─────────────────────────────────────────────────────────────
import { tx } from '../i18n/core.js'

export const rows = []
const L = (uz, ru, en) => {
  rows.push([uz, ru, en])
  return tx(uz)
}

export const moreTests = [
  {
    id: 'grammar-prepositions',
    type: 'grammar',
    title: L("Predloglar va artikllar", "Предлоги и артикли", "Prepositions and articles"),
    level: 'A2',
    duration: 5 * 60,
    description: L("Vaqt va joy predloglari (at, on, in), tez-tez uchraydigan birikmalar va a/an.", "Предлоги времени и места (at, on, in), частые сочетания и a/an.", "Prepositions of time and place (at, on, in), common combinations and a/an."),
    questions: [
      { question: 'The meeting is ___ Monday.', options: ['on', 'in', 'at', 'by'], answer: 0, explanation: L("Hafta kunlari bilan 'on': on Monday, on Friday.", "С днями недели используется 'on': on Monday, on Friday.", "Use 'on' with days of the week: on Monday, on Friday.") },
      { question: 'She was born ___ 1998.', options: ['at', 'on', 'in', 'from'], answer: 2, explanation: L("Yillar, oylar va fasllar bilan 'in': in 1998, in May, in winter.", "С годами, месяцами и временами года — 'in': in 1998, in May, in winter.", "Use 'in' with years, months and seasons: in 1998, in May, in winter.") },
      { question: 'My keys are ___ the table.', options: ['in', 'on', 'at', 'to'], answer: 1, explanation: L("Sirt ustida turgan narsa — 'on'. 'in' — ichida, 'under' — ostida.", "Предмет на поверхности — 'on'. 'in' — внутри, 'under' — под.", "Something on a surface is 'on'. 'in' means inside, 'under' means below.") },
      { question: 'We arrived ___ the airport at noon.', options: ['in', 'on', 'at', 'to'], answer: 2, explanation: L("Joy nuqtasi sifatida (bekat, aeroport) 'at': at the airport, at the bus stop.", "Для места как точки (остановка, аэропорт) — 'at': at the airport, at the bus stop.", "Use 'at' for a place seen as a point: at the airport, at the bus stop.") },
      { question: 'He is interested ___ music.', options: ['at', 'in', 'of', 'for'], answer: 1, explanation: L("Sifat + predlog birikmasini yodlash kerak: interested in, good at, afraid of.", "Сочетания прилагательное + предлог нужно запоминать: interested in, good at, afraid of.", "Adjective + preposition pairs must be learned: interested in, good at, afraid of.") },
      { question: 'She is good ___ drawing.', options: ['in', 'on', 'at', 'for'], answer: 2, explanation: L("'good at' + -ing: biror ishni yaxshi uddalash.", "'good at' + -ing: хорошо что-то делать.", "'good at' + -ing means being skilled at something.") },
      { question: 'I need ___ umbrella. It is raining.', options: ['a', 'an', 'the', '—'], answer: 1, explanation: L("'umbrella' unli tovush bilan boshlanadi, shuning uchun 'an umbrella'.", "'umbrella' начинается с гласного звука, поэтому 'an umbrella'.", "'umbrella' starts with a vowel sound, so we say 'an umbrella'.") },
      { question: 'He goes to school ___ bus.', options: ['with', 'on', 'in', 'by'], answer: 3, explanation: L("Transport vositasi bilan 'by': by bus, by train, by car (lekin on foot).", "С видом транспорта — 'by': by bus, by train, by car (но on foot).", "Use 'by' for means of transport: by bus, by train, by car (but on foot).") },
    ],
  },
  {
    id: 'grammar-modals',
    type: 'grammar',
    title: L("Modal fe'llar va qiyoslash", "Модальные глаголы и сравнение", "Modal verbs and comparisons"),
    level: 'B1',
    duration: 6 * 60,
    description: L("must, should, might, could, don't have to va sifat darajalari.", "must, should, might, could, don't have to и степени сравнения.", "must, should, might, could, don't have to and comparative forms."),
    questions: [
      { question: 'You ___ wear a seat belt. It is the law.', options: ['must', 'can', 'might', 'would'], answer: 0, explanation: L("'must' — majburiyat yoki qonun talabi.", "'must' — обязанность или требование закона.", "'must' expresses obligation or a legal requirement.") },
      { question: 'I ___ swim when I was five.', options: ['can', 'could', 'must', 'should'], answer: 1, explanation: L("'could' — 'can' ning o'tgan zamoni: o'tmishdagi qobiliyat.", "'could' — прошедшая форма 'can': умение в прошлом.", "'could' is the past of 'can': an ability in the past.") },
      { question: 'You look terrible. You ___ see a doctor.', options: ['must', 'should', 'might', 'could'], answer: 1, explanation: L("'should' — maslahat berish uchun ishlatiladi.", "'should' используется, чтобы дать совет.", "'should' is used to give advice.") },
      { question: 'It ___ rain later, so take an umbrella.', options: ['must', 'should', 'might', 'has to'], answer: 2, explanation: L("'might' — ehtimol, ishonch past: yomg'ir yog'ishi mumkin.", "'might' — возможность, уверенности мало: дождь, возможно, пойдёт.", "'might' expresses a possibility with low certainty: it may rain.") },
      { question: 'This laptop is ___ than that one.', options: ['cheap', 'cheaper', 'more cheap', 'cheapest'], answer: 1, explanation: L("Qisqa sifat: cheap → cheaper than.", "Короткое прилагательное: cheap → cheaper than.", "Short adjective: cheap → cheaper than.") },
      { question: 'She is the ___ student in our class.', options: ['more intelligent', 'intelligenter', 'most intelligent', 'intelligent'], answer: 2, explanation: L("Uzun sifatning orttirma darajasi: the most + sifat.", "Превосходная степень длинного прилагательного: the most + прилагательное.", "Superlative of a long adjective: the most + adjective.") },
      { question: 'You ___ bring any food. We have enough.', options: ["mustn't", "don't have to", "can't", "shouldn't"], answer: 1, explanation: L("'don't have to' — shart emas; 'mustn't' esa taqiqlangan degani.", "'don't have to' — не обязательно; 'mustn't' — запрещено.", "'don't have to' means it is not necessary; 'mustn't' means it is forbidden.") },
      { question: 'Tashkent is not as big ___ Moscow.', options: ['than', 'as', 'like', 'that'], answer: 1, explanation: L("'not as ... as' — teng emaslikni bildiradi: not as big as.", "'not as ... as' показывает, что степени не равны: not as big as.", "'not as ... as' shows that two things are not equal: not as big as.") },
    ],
  },
  {
    id: 'vocab-travel-work',
    type: 'vocabulary',
    title: L("Sayohat va ish lug'ati", "Лексика: путешествия и работа", "Travel and work vocabulary"),
    level: 'A2–B1',
    duration: 5 * 60,
    description: L("Sayohat, mehmonxona va ish bilan bog'liq kerakli so'zlar.", "Нужные слова о путешествиях, отелях и работе.", "Useful words about travel, hotels and work."),
    questions: [
      { question: 'Please show your ___ at the border.', options: ['passport', 'pocket', 'pillow', 'printer'], answer: 0, explanation: L("passport — pasport. Chegarada hujjat ko'rsatiladi; boshqa so'zlar mos emas.", "passport — паспорт. На границе показывают документ; остальные слова не подходят.", "passport is the document you show at a border; the other words do not fit.") },
      { question: 'I am looking for a new ___. I want to work in a bank.', options: ['job', 'chance', 'trip', 'price'], answer: 0, explanation: L("job — ish joyi. 'look for a job' — ish qidirmoq.", "job — работа. 'look for a job' — искать работу.", "job means paid work. 'look for a job' means to search for work.") },
      { question: 'The hotel ___ are very friendly.', options: ['stuff', 'staff', 'steps', 'stairs'], answer: 1, explanation: L("staff — xodimlar; stuff — narsalar. Imlosi o'xshash, ma'nosi boshqa.", "staff — персонал; stuff — вещи. Пишутся похоже, значат разное.", "staff means employees; stuff means things. They look alike but differ in meaning.") },
      { question: 'How much is the taxi ___ to the airport?', options: ['fair', 'fare', 'fear', 'feel'], answer: 1, explanation: L("fare — yo'l haqi; fair — adolatli. Talaffuzi bir xil.", "fare — стоимость проезда; fair — справедливый. Произносятся одинаково.", "fare is the price of a journey; fair means just. They sound the same.") },
      { question: 'She gets a good ___ every month.', options: ['salary', 'sailor', 'soldier', 'salad'], answer: 0, explanation: L("salary — oylik maosh. Ish uchun har oy to'lanadigan pul.", "salary — зарплата, деньги, которые платят за работу каждый месяц.", "salary is the money paid for a job each month.") },
      { question: "I'd like to ___ a room for two nights.", options: ['cook', 'look', 'book', 'hook'], answer: 2, explanation: L("book a room — xona band qilmoq. Boshqa fe'llar ma'noga mos kelmaydi.", "book a room — забронировать номер. Другие глаголы по смыслу не подходят.", "book a room means to reserve a room. The other verbs do not fit.") },
      { question: 'My ___ is at 9 a.m., so I must leave home early.', options: ['flower', 'floor', 'flight', 'flat'], answer: 2, explanation: L("flight — parvoz (reys). Soat 9 da uchadigan samolyot.", "flight — рейс, полёт. Самолёт вылетает в 9 утра.", "flight is a plane journey. The plane leaves at 9 a.m.") },
      { question: 'We stayed at a small ___ near the beach.', options: ['greenhouse', 'warehouse', 'guesthouse', 'lighthouse'], answer: 2, explanation: L("guesthouse — mehmon uyi. Boshqalari: issiqxona, ombor, mayoq.", "guesthouse — гостевой дом. Остальные: теплица, склад, маяк.", "guesthouse is a small place to stay. The others are a greenhouse, a warehouse and a lighthouse.") },
    ],
  },
  {
    id: 'vocab-phrasal',
    type: 'vocabulary',
    title: L("Frazal fe'llar", "Фразовые глаголы", "Phrasal verbs"),
    level: 'B1–B2',
    duration: 6 * 60,
    description: L("Kundalik hayotda eng ko'p uchraydigan frazal fe'llar.", "Самые частые фразовые глаголы в повседневной речи.", "The most common phrasal verbs in everyday English."),
    questions: [
      { question: 'Please ___ the lights when you leave.', options: ['turn off', 'turn on', 'turn up', 'turn into'], answer: 0, explanation: L("turn off — o'chirmoq; turn on — yoqmoq. Ketayotganda chiroqni o'chiriladi.", "turn off — выключить; turn on — включить. Уходя, свет выключают.", "turn off means switch off; turn on means switch on. You switch lights off when leaving.") },
      { question: 'If you do not know the word, ___ it in a dictionary.', options: ['look after', 'look up', 'look for', 'look into'], answer: 1, explanation: L("look up — lug'atdan qidirib topmoq. look after — qarab turmoq.", "look up — найти в словаре. look after — присматривать.", "look up means to search for information in a book. look after means to take care of.") },
      { question: 'He decided to ___ smoking because it is unhealthy.', options: ['give up', 'give in', 'give out', 'give away'], answer: 0, explanation: L("give up — tashlamoq (odatni). give in — taslim bo'lmoq.", "give up — бросить (привычку). give in — сдаться.", "give up means to stop a habit. give in means to surrender.") },
      { question: 'The plane ___ at 6:30 and landed at 9.', options: ['took off', 'took out', 'took after', 'took over'], answer: 0, explanation: L("take off — samolyot ko'tarildi (uchib ketdi). Teskarisi — land.", "take off — самолёт взлетел. Противоположное — land.", "take off describes a plane leaving the ground. The opposite is land.") },
      { question: 'Can you ___ my cat while I am on holiday?', options: ['look at', 'look after', 'look up', 'look out'], answer: 1, explanation: L("look after — qarab turmoq, g'amxo'rlik qilmoq.", "look after — присматривать, заботиться.", "look after means to take care of someone or something.") },
      { question: 'We ran ___ milk, so I went to the shop.', options: ['out of', 'away from', 'up to', 'down with'], answer: 0, explanation: L("run out of — tugab qolmoq: sut tugab qoldi.", "run out of — закончиться: молоко закончилось.", "run out of means to have no more left: we have no milk left.") },
      { question: 'She ___ her mother. They have the same smile.', options: ['takes off', 'takes over', 'takes in', 'takes after'], answer: 3, explanation: L("take after — o'xshamoq (oila a'zosiga). Tabassumlari bir xil.", "take after — быть похожим (на родственника). Улыбки одинаковые.", "take after means to look or behave like a family member.") },
      { question: 'The meeting was ___ because the manager was ill.', options: ['called off', 'called up', 'called in', 'called on'], answer: 0, explanation: L("call off — bekor qilmoq. Rahbar kasal bo'lgani uchun yig'ilish bekor bo'ldi.", "call off — отменить. Собрание отменили, потому что руководитель заболел.", "call off means to cancel. The meeting was cancelled because the manager was ill.") },
    ],
  },
  {
    id: 'reading-market',
    type: 'reading',
    title: L("Shanba kuni bozorda", "Субботний день на рынке", "A Saturday at the market"),
    level: 'A2',
    duration: 7 * 60,
    description: L("Marg'ilonlik qiz va bobosi haqida qisqa matn, 5 ta savol.", "Короткий текст о девочке из Маргилана и её дедушке, 5 вопросов.", "A short text about a girl from Margilan and her grandfather, 5 questions."),
    passage: {
      title: 'A Saturday at the Market',
      text: `Every Saturday, Aziza and her grandfather go to the big market near their home in Margilan. They leave early, at seven o'clock, because the best fruit sells quickly. Aziza likes the colours of the market: red tomatoes, yellow melons and green grapes.

Her grandfather always buys a loaf of fresh bread from the same old woman. "Her bread is the best in town," he says. Aziza has her own small job. She holds the bags and counts the money. At nine o'clock they have tea and talk to the sellers. They are home by eleven. "I love Saturdays," Aziza says, "because I learn something new every week."`,
    },
    questions: [
      { question: 'What time do Aziza and her grandfather leave home?', options: ['At six', 'At seven', 'At eight', 'At nine'], answer: 1, explanation: L("1-xatboshi: \"They leave early, at seven o'clock\".", "Абзац 1: \"They leave early, at seven o'clock\".", "Paragraph 1: \"They leave early, at seven o'clock\".") },
      { question: 'Why do they go early?', options: ['The market closes at nine', 'The best fruit sells quickly', 'It is cooler in the morning', 'Aziza has school later'], answer: 1, explanation: L("1-xatboshi: \"because the best fruit sells quickly\".", "Абзац 1: \"because the best fruit sells quickly\".", "Paragraph 1: \"because the best fruit sells quickly\".") },
      { question: 'What does Aziza do at the market?', options: ['She sells melons', 'She cooks lunch', 'She holds the bags and counts the money', 'She talks to the police'], answer: 2, explanation: L("2-xatboshi: \"She holds the bags and counts the money\".", "Абзац 2: \"She holds the bags and counts the money\".", "Paragraph 2: \"She holds the bags and counts the money\".") },
      { question: 'Where does her grandfather buy bread?', options: ['From a shop', 'From the same old woman', 'From a bakery near home', 'From his neighbour'], answer: 1, explanation: L("2-xatboshi: \"a loaf of fresh bread from the same old woman\".", "Абзац 2: \"a loaf of fresh bread from the same old woman\".", "Paragraph 2: \"a loaf of fresh bread from the same old woman\".") },
      { question: 'Why does Aziza love Saturdays?', options: ['She gets new clothes', 'She learns something new every week', 'She does not go to school', 'She eats her favourite fruit'], answer: 1, explanation: L("Oxirgi gap: \"because I learn something new every week\".", "Последнее предложение: \"because I learn something new every week\".", "Last sentence: \"because I learn something new every week\".") },
    ],
  },
  {
    id: 'reading-sleep',
    type: 'reading',
    title: L("Uyqu nima uchun muhim", "Почему важен сон", "Why sleep matters"),
    level: 'B2',
    duration: 9 * 60,
    description: L("Uyqu va xotira haqida akademik matn, 6 ta savol.", "Академический текст о сне и памяти, 6 вопросов.", "An academic text about sleep and memory, 6 questions."),
    passage: {
      title: 'Why Sleep Matters',
      text: `Most adults need between seven and nine hours of sleep a night, yet surveys suggest that a third of people regularly sleep less. Researchers have linked short sleep with problems such as poor concentration, weaker memory and a higher risk of illness. During deep sleep the brain appears to sort the day's information, keeping what is useful and discarding the rest. This may explain why students who sleep well often perform better in exams than those who study all night.

Scientists also warn that the blue light from phones and tablets can delay the body's natural signal to sleep. They advise switching off screens an hour before bed, keeping the bedroom cool and dark, and going to bed at the same time every day. Although these habits sound simple, many people find them hard to follow, particularly when work or study pressure is high.`,
    },
    questions: [
      { question: 'How many hours of sleep do most adults need?', options: ['Five to six', 'Six to seven', 'Seven to nine', 'Nine to eleven'], answer: 2, explanation: L("1-xatboshi: \"between seven and nine hours of sleep a night\".", "Абзац 1: \"between seven and nine hours of sleep a night\".", "Paragraph 1: \"between seven and nine hours of sleep a night\".") },
      { question: 'According to the text, what happens during deep sleep?', options: ['The body stops using energy', "The brain sorts the day's information", 'Memory becomes weaker', 'People dream about exams'], answer: 1, explanation: L("1-xatboshi: \"the brain appears to sort the day's information\".", "Абзац 1: \"the brain appears to sort the day's information\".", "Paragraph 1: \"the brain appears to sort the day's information\".") },
      { question: 'Why can phone screens make it harder to sleep?', options: ['They make the room too warm', 'They are too noisy', "Blue light delays the body's signal to sleep", 'People play games too long'], answer: 2, explanation: L("2-xatboshi: \"the blue light ... can delay the body's natural signal to sleep\".", "Абзац 2: \"the blue light ... can delay the body's natural signal to sleep\".", "Paragraph 2: \"the blue light ... can delay the body's natural signal to sleep\".") },
      { question: "The word 'discarding' in paragraph 1 is closest in meaning to:", options: ['storing', 'throwing away', 'repeating', 'comparing'], answer: 1, explanation: L("discarding — tashlab yubormoq. Matnda foydali narsa saqlanadi, qolgani tashlanadi.", "discarding — выбрасывать. В тексте полезное сохраняется, остальное выбрасывается.", "discarding means throwing away. The useful information is kept and the rest is thrown away.") },
      { question: 'Which advice is NOT mentioned in the text?', options: ['Switch off screens before bed', 'Keep the bedroom cool and dark', 'Drink warm milk at night', 'Go to bed at the same time every day'], answer: 2, explanation: L("Iliq sut ichish haqida matnda aytilmagan; qolgan uchta maslahat 2-xatboshida bor.", "О тёплом молоке в тексте не говорится; остальные три совета есть в абзаце 2.", "Warm milk is not mentioned; the other three pieces of advice are in paragraph 2.") },
      { question: "What is the writer's main point in the last sentence?", options: ['Healthy sleep habits are simple but hard to keep', 'Most people sleep too much', 'Work is more important than sleep', 'Bedrooms should be warm'], answer: 0, explanation: L("Oxirgi gap: odatlar oddiy tuyuladi, lekin ularga amal qilish qiyin.", "Последнее предложение: привычки кажутся простыми, но их трудно соблюдать.", "The last sentence says the habits sound simple but are hard to follow.") },
    ],
  },
]
