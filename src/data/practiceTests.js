import { tx } from '../i18n/core'

// ─────────────────────────────────────────────────────────────
// Mashq testlari. Barcha matn va savollar LinguaUp uchun original yozilgan.
// answer — to'g'ri variantning indeksi (0 dan boshlanadi).
// Variantlar test boshlanganda aralashtiriladi (utils/quiz.js).
// ─────────────────────────────────────────────────────────────

export const TEST_TYPES = {
  grammar: { label: tx("Grammatika"), emoji: '🧩' },
  vocabulary: { label: tx("Lug'at"), emoji: '📚' },
  reading: { label: tx("Reading"), emoji: '📖' },
}

import { moreTests } from './moreTests'

const baseTests = [
  {
    id: 'grammar-tenses',
    type: 'grammar',
    title: tx("Zamonlar asoslari"),
    level: 'A2–B1',
    duration: 6 * 60,
    description: tx("Present Simple, Present Continuous, Past Simple, Present Perfect va Future."),
    questions: [
      {
        question: 'She ___ to work by bus every day.',
        options: ['go', 'goes', 'is going', 'went'],
        answer: 1,
        explanation:
          tx("Har kuni takrorlanadigan ish — Present Simple. He/she/it bilan fe'lga -s qo'shiladi: goes."),
      },
      {
        question: 'Look! The children ___ in the garden.',
        options: ['play', 'plays', 'are playing', 'played'],
        answer: 2,
        explanation: tx("\"Look!\" — ish aynan hozir sodir bo'lmoqda. Bunday holatda Present Continuous: are + playing."),
      },
      {
        question: 'We ___ to Samarkand last summer.',
        options: ['go', 'have gone', 'went', 'were going'],
        answer: 2,
        explanation: tx("\"last summer\" — o'tgan aniq vaqt. Aniq vaqt bo'lsa Past Simple ishlatiladi: went."),
      },
      {
        question: 'I ___ this film three times.',
        options: ['see', 'saw', 'have seen', 'am seeing'],
        answer: 2,
        explanation:
          tx("Hayotiy tajriba, qachonligi aytilmagan — Present Perfect: have + V3 (seen)."),
      },
      {
        question: 'While I ___ dinner, the phone rang.',
        options: ['cook', 'was cooking', 'cooked', 'have cooked'],
        answer: 1,
        explanation:
          tx("Uzoq davom etayotgan ish (Past Continuous) qisqa ish (Past Simple — rang) bilan bo'lindi. While bilan odatda Past Continuous."),
      },
      {
        question: "It's very cloudy. I think it ___ rain later.",
        options: ['will', 'is', 'does', 'has'],
        answer: 0,
        explanation: tx("\"I think\" bilan kelajak haqida fikr/bashorat — will + fe'lning asosiy shakli."),
      },
      {
        question: 'He has lived in Tashkent ___ 2015.',
        options: ['for', 'since', 'from', 'during'],
        answer: 1,
        explanation:
          tx("since + boshlanish nuqtasi (2015, Monday). for + davomiylik (five years, two weeks)."),
      },
      {
        question: '___ you ever been to London?',
        options: ['Did', 'Have', 'Were', 'Do'],
        answer: 1,
        explanation: tx("\"ever\" va \"been\" — Present Perfect savoli: Have + ega + V3."),
      },
    ],
  },
  {
    id: 'grammar-conditionals',
    type: 'grammar',
    title: tx("Shart gaplar va Passive"),
    level: 'B1–B2',
    duration: 7 * 60,
    description: tx("First/Second/Third conditional, wish, unless va majhul nisbat (passive voice)."),
    questions: [
      {
        question: 'If it rains tomorrow, we ___ at home.',
        options: ['stay', 'will stay', 'would stay', 'stayed'],
        answer: 1,
        explanation: tx("First conditional (real kelajak): If + Present Simple, will + fe'l."),
      },
      {
        question: 'If I ___ rich, I would travel around the world.',
        options: ['am', 'were', 'will be', 'have been'],
        answer: 1,
        explanation:
          tx("Second conditional (xayoliy hozirgi holat): If + Past Simple. 'be' fe'li uchun barcha shaxslarda 'were' ishlatish mumkin."),
      },
      {
        question: 'If she had studied harder, she ___ the exam.',
        options: ['would pass', 'will pass', 'would have passed', 'passed'],
        answer: 2,
        explanation:
          tx("Third conditional (o'tmishdagi amalga oshmagan holat): If + Past Perfect, would have + V3."),
      },
      {
        question: 'This bridge ___ in 1960.',
        options: ['built', 'was built', 'has built', 'is building'],
        answer: 1,
        explanation: tx("Ko'prik o'zi qurmagan — uni qurishgan. Passive Past Simple: was/were + V3."),
      },
      {
        question: 'English ___ in many countries.',
        options: ['speaks', 'is spoken', 'is speaking', 'spoke'],
        answer: 1,
        explanation: tx("Tilning o'zi gapirmaydi, unda gapirishadi. Passive Present Simple: is + V3."),
      },
      {
        question: 'The report ___ by Friday.',
        options: ['must finish', 'must be finished', 'must finishing', 'must to finish'],
        answer: 1,
        explanation: tx("Modal fe'l bilan passive: must + be + V3. Modaldan keyin \"to\" qo'yilmaydi."),
      },
      {
        question: 'I wish I ___ more free time.',
        options: ['have', 'had', 'will have', 'having'],
        answer: 1,
        explanation: tx("wish + Past Simple — hozirgi holatdan norozilik/orzu: I wish I had..."),
      },
      {
        question: 'Unless you hurry, you ___ the bus.',
        options: ['miss', 'will miss', 'would miss', 'missed'],
        answer: 1,
        explanation: tx("Unless = if not. Bu First conditional, shuning uchun asosiy qismda will + fe'l."),
      },
    ],
  },
  {
    id: 'vocab-everyday',
    type: 'vocabulary',
    title: tx("Kundalik lug'at"),
    level: 'A2–B1',
    duration: 5 * 60,
    description: tx("Ko'p uchraydigan so'zlar, turg'un birikmalar (collocations) va chalkash juftliklar."),
    questions: [
      {
        question: "I can't ___ his name. What was it again?",
        options: ['remember', 'remind', 'memory', 'forget'],
        answer: 0,
        explanation:
          tx("remember — eslamoq (o'zing). remind — birovga eslatmoq (remind me). forget ma'noga to'g'ri kelmaydi: \"What was it again?\""),
      },
      {
        question: 'The hotel has excellent ___, including a pool and a gym.',
        options: ['facilities', 'factories', 'families', 'faculties'],
        answer: 0,
        explanation: tx("facilities — sharoitlar, qulayliklar (hovuz, sport zali). faculty — fakultet."),
      },
      {
        question: 'She is very ___ — she always tells the truth.',
        options: ['honesty', 'honest', 'lazy', 'rude'],
        answer: 1,
        explanation: tx("is + sifat kerak. honest — sifat (rostgo'y), honesty — ot (rostgo'ylik)."),
      },
      {
        question: 'We need to ___ a decision before Monday.',
        options: ['do', 'make', 'give', 'put'],
        answer: 1,
        explanation: tx("Turg'un birikma: make a decision (qaror qabul qilmoq)."),
      },
      {
        question: 'He ___ his homework every evening.',
        options: ['makes', 'does', 'takes', 'plays'],
        answer: 1,
        explanation: tx("Turg'un birikma: do homework. Shuningdek: do exercise, do the shopping."),
      },
      {
        question: 'Can I ___ your dictionary for a minute?',
        options: ['lend', 'borrow', 'give', 'rent'],
        answer: 1,
        explanation:
          tx("borrow — (birovdan) qarzga olmoq. lend — (birovga) qarzga bermoq: Can you lend me your dictionary?"),
      },
      {
        question: 'The film was so ___ that I fell asleep.',
        options: ['bored', 'boring', 'exciting', 'interested'],
        answer: 1,
        explanation:
          tx("-ing sifat narsani ta'riflaydi (the film is boring), -ed sifat odamning his-tuyg'usini (I am bored)."),
      },
      {
        question: "The opposite of 'expensive' is ___.",
        options: ['rich', 'cheap', 'poor', 'free'],
        answer: 1,
        explanation: tx("expensive (qimmat) ↔ cheap (arzon). rich/poor odamlarga nisbatan ishlatiladi."),
      },
    ],
  },
  {
    id: 'vocab-academic',
    type: 'vocabulary',
    title: tx("Akademik lug'at"),
    level: 'B2–C1',
    duration: 6 * 60,
    description: tx("IELTS Writing va Reading uchun foydali akademik so'zlar."),
    questions: [
      {
        question: 'The government plans to ___ air pollution by 30% over the next decade.',
        options: ['reduce', 'produce', 'reject', 'remove'],
        answer: 0,
        explanation: tx("reduce — kamaytirmoq; 'by 30%' (30 foizga) bilan mos keladi. remove — butunlay olib tashlamoq."),
      },
      {
        question: 'There is strong ___ that regular exercise improves mood.',
        options: ['evident', 'evidence', 'evidently', 'evidences'],
        answer: 1,
        explanation:
          tx("'strong' sifatidan keyin ot kerak: evidence. Bu sanalmaydigan ot, shuning uchun 'evidences' deyilmaydi."),
      },
      {
        question: 'Lack of sleep can be ___ to your health.',
        options: ['detrimental', 'beneficial', 'essential', 'profound'],
        answer: 0,
        explanation: tx("detrimental to — ...ga zararli. Uyqusizlik foydali (beneficial) bo'la olmaydi."),
      },
      {
        question: 'Her argument was so ___ that everyone in the room agreed with her.',
        options: ['ambiguous', 'superficial', 'compelling', 'reluctant'],
        answer: 2,
        explanation: tx("compelling — ishontiruvchi. Natija 'everyone agreed' bo'lgani uchun faqat shu ma'no mos."),
      },
      {
        question: 'Online learning has become ___ since 2020; almost every university offers it.',
        options: ['widespread', 'scarce', 'temporary', 'reluctant'],
        answer: 0,
        explanation: tx("widespread — keng tarqalgan. Ikkinchi qism ('almost every university') shuni tasdiqlaydi."),
      },
      {
        question: 'The two reports show a ___: one says 20%, the other says 35%.',
        options: ['consequence', 'discrepancy', 'priority', 'notion'],
        answer: 1,
        explanation: tx("discrepancy — ikki ma'lumot o'rtasidagi nomuvofiqlik, farq."),
      },
      {
        question: 'Planting trees can help ___ the effects of extreme heat in cities.',
        options: ['exacerbate', 'undermine', 'mitigate', 'pursue'],
        answer: 2,
        explanation:
          tx("mitigate — yumshatmoq, kamaytirmoq. exacerbate — teskari ma'no (yomonlashtirmoq)."),
      },
      {
        question: "Choose the word closest in meaning to 'feasible'.",
        options: ['careful', 'possible', 'dangerous', 'obvious'],
        answer: 1,
        explanation: tx("feasible — amalga oshirsa bo'ladigan, ya'ni possible / achievable."),
      },
    ],
  },
  {
    id: 'reading-rooftop',
    type: 'reading',
    title: tx("Tomdagi bog'"),
    level: 'A2–B1',
    duration: 8 * 60,
    description: tx("Namanganlik o'quvchi qiz haqidagi qisqa hikoya va 5 ta savol."),
    passage: {
      title: 'The Rooftop Garden',
      text: `Last year, Dilnoza, a 17-year-old student from Namangan, decided to start a small vegetable garden on the roof of her family's apartment building. At first, her neighbours laughed at the idea. "Nothing grows on a roof," they said. But Dilnoza read articles online and watched videos about container gardening. She used old buckets and wooden boxes, filled them with soil, and planted tomatoes, peppers and herbs.

The first month was difficult. Strong winds knocked over two boxes, and the hot sun dried the soil very quickly. Dilnoza solved these problems by tying the boxes together and watering the plants early in the morning and late in the evening.

By August, the roof was green. Dilnoza had more tomatoes than her family could eat, so she gave some to her neighbours. Now three of them have their own boxes on the roof, and they meet every Saturday to share tips and seeds. "The garden gave me vegetables," Dilnoza says, "but it also gave me new friends."`,
    },
    questions: [
      {
        question: 'Where did Dilnoza start her garden?',
        options: ['In a park', 'On the roof of her building', 'At her school', "In her grandmother's village"],
        answer: 1,
        explanation: tx("1-xatboshi: \"on the roof of her family's apartment building\"."),
      },
      {
        question: 'How did the neighbours react to her idea at first?',
        options: ['They offered to help', 'They laughed at it', 'They were angry', 'They bought seeds for her'],
        answer: 1,
        explanation: tx("1-xatboshi: \"At first, her neighbours laughed at the idea.\""),
      },
      {
        question: 'What did Dilnoza use as containers?',
        options: ['Plastic bottles', 'Old buckets and wooden boxes', 'New pots from a shop', 'Car tyres'],
        answer: 1,
        explanation: tx("1-xatboshi: \"She used old buckets and wooden boxes\". Boshqa variantlar matnda yo'q."),
      },
      {
        question: 'Why did she water the plants early in the morning and late in the evening?',
        options: [
          'Because the hot sun dried the soil quickly',
          'Because her neighbours told her to',
          'Because she was at school all day',
          'Because the water was cheaper then',
        ],
        answer: 0,
        explanation:
          tx("2-xatboshida muammo — \"the hot sun dried the soil very quickly\", yechim esa ertalab va kechqurun sug'orish."),
      },
      {
        question: 'What is the main idea of the text?',
        options: [
          'Gardening is expensive',
          'A small project can bring people together',
          'Roofs are dangerous places',
          'Tomatoes grow best in cities',
        ],
        answer: 1,
        explanation:
          tx("Asosiy fikr oxirgi gapda: bog' unga nafaqat sabzavot, balki yangi do'stlar ham berdi."),
      },
    ],
  },
  {
    id: 'reading-forgetting',
    type: 'reading',
    title: tx("Unutish haqidagi fan"),
    level: 'B2',
    duration: 10 * 60,
    description: tx("Xotira va spaced repetition haqidagi akademik matn, 6 ta savol."),
    passage: {
      title: 'The Science of Forgetting',
      text: `In the late nineteenth century, a German researcher tried to measure how quickly people forget new information. He learned long lists of meaningless syllables and tested himself at different intervals. His results produced what is now called the "forgetting curve": most new information is lost within the first day, after which forgetting slows down.

However, the curve is not fixed. Each time we review information, the curve becomes flatter, meaning that we remember it for longer. This idea is the basis of spaced repetition, a method in which learners review material at gradually increasing intervals — for example, after one day, then three days, then a week. Rather than studying a word list ten times in one evening, a learner might review it five times over two weeks and remember far more.

Critics point out that spaced repetition works best for isolated facts, such as vocabulary or dates, and is less useful for complex skills like writing an argument. Nevertheless, many language learners find that combining it with reading and speaking practice gives the best results. The key lesson is simple: little and often is more effective than a lot at once.`,
    },
    questions: [
      {
        question: 'What did the researcher use in his experiments?',
        options: ['Foreign vocabulary', 'Lists of meaningless syllables', 'Historical dates', 'Short stories'],
        answer: 1,
        explanation: tx("1-xatboshi: \"He learned long lists of meaningless syllables\"."),
      },
      {
        question: 'According to the forgetting curve, when is most new information lost?',
        options: ['Within the first day', 'After about a week', 'After a month', 'It is never lost'],
        answer: 0,
        explanation: tx("1-xatboshi: \"most new information is lost within the first day\"."),
      },
      {
        question: 'What happens to the curve each time we review information?',
        options: ['It becomes steeper', 'It disappears', 'It becomes flatter', 'It stays the same'],
        answer: 2,
        explanation:
          tx("2-xatboshi: \"the curve becomes flatter, meaning that we remember it for longer\". Steeper — teskari ma'no."),
      },
      {
        question: "The word 'gradually' in paragraph 2 is closest in meaning to:",
        options: ['suddenly', 'step by step', 'rarely', 'randomly'],
        answer: 1,
        explanation:
          tx("gradually — asta-sekin, bosqichma-bosqich. Matndagi misol ham buni ko'rsatadi: 1 kun → 3 kun → 1 hafta."),
      },
      {
        question: 'What criticism of spaced repetition is mentioned?',
        options: [
          'It is too expensive',
          'It only works for children',
          'It is less useful for complex skills',
          'It takes too much time each day',
        ],
        answer: 2,
        explanation:
          tx("3-xatboshi: \"less useful for complex skills like writing an argument\". Qolgan variantlar matnda aytilmagan."),
      },
      {
        question: "Which statement best summarises the writer's view?",
        options: [
          'Spaced repetition should replace all other methods',
          'Short, regular reviews are more effective than long single sessions',
          'Forgetting cannot be reduced',
          'Writing skills are best learned with flashcards',
        ],
        answer: 1,
        explanation:
          tx("Oxirgi gap: \"little and often is more effective than a lot at once\" — oz-ozdan, lekin tez-tez."),
      },
    ],
  },
]

export const practiceTests = [...baseTests, ...moreTests]

export const getTestById = (id) => practiceTests.find((t) => t.id === id)
