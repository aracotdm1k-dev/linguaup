// ─────────────────────────────────────────────────────────────
// So'zlarning boshqa tillardagi ma'nosi: so'z → [ruscha, inglizcha].
// O'zbekcha tarjima data/words.js da turadi. Inglizcha ustun — qisqa izoh
// (ingliz tilida interfeys tanlagan foydalanuvchi uchun tarjima o'rniga).
// ─────────────────────────────────────────────────────────────
import more from './moreWords'

const base = {
  // ── A1
  apple: ['яблоко', 'a round fruit'], house: ['дом', 'a building to live in'], water: ['вода', 'clear liquid you drink'],
  friend: ['друг', 'a person you like and know well'], family: ['семья', 'parents, children and relatives'],
  morning: ['утро', 'the early part of the day'], book: ['книга', 'pages with a story or facts'],
  teacher: ['учитель', 'a person who teaches'], city: ['город', 'a large town'], big: ['большой', 'large in size'],
  small: ['маленький', 'not big'], happy: ['счастливый, радостный', 'feeling joy'], eat: ['есть, кушать', 'put food in your mouth'],
  drink: ['пить', 'take liquid into your mouth'], sleep: ['спать', 'rest with your eyes closed'],
  work: ['работать; работа', 'do a job; a job'], read: ['читать', 'look at words and understand them'],
  write: ['писать', 'put words on paper'], shop: ['магазин', 'a place where you buy things'],
  bread: ['хлеб', 'baked food made from flour'], cold: ['холодный', 'low in temperature'],
  hot: ['горячий, жаркий', 'high in temperature'], day: ['день', 'twenty-four hours'], week: ['неделя', 'seven days'],
  car: ['машина', 'a road vehicle with four wheels'], street: ['улица', 'a road in a town'],
  money: ['деньги', 'coins and notes you pay with'], name: ['имя', 'what you are called'],
  open: ['открывать; открытый', 'not closed'], buy: ['покупать', 'pay money for something'],
  // ── A2
  borrow: ['брать взаймы', 'take something and give it back later'], journey: ['путешествие, поездка', 'a trip from one place to another'],
  neighbour: ['сосед', 'a person living next to you'], healthy: ['здоровый', 'in good health'], decide: ['решить', 'choose what to do'],
  invite: ['приглашать', 'ask someone to come'], quiet: ['тихий', 'making little noise'],
  expensive: ['дорогой', 'costing a lot of money'], cheap: ['дешёвый', 'costing little money'],
  remember: ['помнить, вспоминать', 'keep something in your mind'], forget: ['забывать', 'not remember'],
  weather: ['погода', 'rain, sun, wind and temperature'], hobby: ['хобби', 'an activity you enjoy in your free time'],
  arrive: ['прибывать, приезжать', 'reach a place'], ticket: ['билет', 'paper that lets you travel or enter'],
  dangerous: ['опасный', 'likely to cause harm'], prepare: ['готовить, подготовить', 'get ready'],
  believe: ['верить', 'think something is true'], carry: ['нести', 'hold and take with you'],
  noisy: ['шумный', 'making a lot of noise'], hungry: ['голодный', 'wanting food'],
  visit: ['навещать, посещать', 'go to see a person or place'], mistake: ['ошибка', 'something done wrongly'],
  explain: ['объяснять', 'make something clear'], village: ['деревня', 'a very small town in the countryside'],
  clothes: ['одежда', 'things you wear'], tired: ['уставший', 'needing rest'], enjoy: ['наслаждаться', 'like doing something'],
  kitchen: ['кухня', 'a room for cooking'], different: ['другой, разный', 'not the same'],
  // ── B1
  achieve: ['достигать', 'succeed in reaching a goal'], advantage: ['преимущество', 'something good that helps you'],
  opportunity: ['возможность', 'a chance to do something'], environment: ['окружающая среда', 'the nature around us'],
  improve: ['улучшать', 'make or become better'], confident: ['уверенный в себе', 'sure of yourself'],
  suggest: ['советовать, предлагать', 'offer an idea'], recently: ['недавно', 'not long ago'],
  crowded: ['людный, переполненный', 'full of people'], solution: ['решение', 'an answer to a problem'],
  behaviour: ['поведение', 'the way you act'], compare: ['сравнивать', 'look at how things are alike or different'],
  responsible: ['ответственный', 'in charge; to blame'], audience: ['зрители, публика', 'people watching or listening'],
  average: ['средний', 'typical; the usual amount'], complain: ['жаловаться', 'say you are unhappy about something'],
  develop: ['развиваться, развивать', 'grow or make something grow'], experience: ['опыт', 'knowledge gained by doing something'],
  influence: ['влияние', 'the power to change someone or something'], reduce: ['сокращать, уменьшать', 'make smaller'],
  'rely on': ['полагаться, рассчитывать на', 'depend on someone'], fluent: ['беглый, свободно говорящий', 'speaking easily and smoothly'],
  deadline: ['крайний срок', 'the last time to finish something'], attitude: ['отношение', 'how you think and feel about something'],
  encourage: ['подбадривать, поощрять', 'give someone confidence to act'], facilities: ['условия, удобства', 'buildings and equipment for an activity'],
  purpose: ['цель', 'the reason for doing something'], survive: ['выживать', 'stay alive'],
  permanent: ['постоянный', 'lasting for ever'], temporary: ['временный', 'lasting a short time'],
  // ── B2
  significant: ['значительный, важный', 'important or large enough to matter'], consequence: ['последствие', 'a result of an action'],
  sustainable: ['устойчивый', 'able to continue without causing harm'], controversial: ['спорный', 'causing disagreement'],
  emphasise: ['подчёркивать', 'show that something is important'], approach: ['подход', 'a way of dealing with something'],
  evidence: ['доказательство', 'facts that show something is true'], decline: ['снижаться; снижение', 'become smaller or worse'],
  assess: ['оценивать', 'judge the quality of something'], contribute: ['вносить вклад', 'give something to a shared goal'],
  inevitable: ['неизбежный', 'certain to happen'], overcome: ['преодолевать', 'succeed in dealing with a problem'],
  widespread: ['широко распространённый', 'found in many places'], priority: ['приоритет', 'the most important thing'],
  reluctant: ['неохотный, колеблющийся', 'not wanting to do something'], diverse: ['разнообразный', 'of many different kinds'],
  enhance: ['улучшать, усиливать', 'make something better'], genuine: ['настоящий, искренний', 'real and sincere'],
  interpret: ['истолковывать', 'explain the meaning of something'], maintain: ['поддерживать', 'keep something in good condition'],
  obstacle: ['препятствие', 'something that blocks progress'], perspective: ['точка зрения', 'a way of thinking about something'],
  pursue: ['стремиться, продолжать', 'try to achieve something over time'], restrict: ['ограничивать', 'limit'],
  substantial: ['существенный, значительный', 'large in amount'], tendency: ['склонность', 'a habit of doing something'],
  undertake: ['брать на себя', 'agree to do a task'], vulnerable: ['уязвимый', 'easily hurt or harmed'],
  accurate: ['точный, верный', 'correct in every detail'], acquire: ['приобретать', 'get or learn something'],
  // ── C1
  ambiguous: ['неоднозначный', 'having more than one possible meaning'], alleviate: ['облегчать', 'make a problem less severe'],
  comprehensive: ['всесторонний, полный', 'covering everything'], detrimental: ['вредный', 'causing harm'],
  discrepancy: ['расхождение', 'a difference between things that should match'], exacerbate: ['усугублять', 'make a bad situation worse'],
  feasible: ['осуществимый', 'possible to do'], hinder: ['мешать', 'make something harder to do'],
  implication: ['последствие, подтекст', 'a possible effect or hidden meaning'], meticulous: ['дотошный, очень тщательный', 'very careful about details'],
  notion: ['понятие, идея', 'an idea or belief'], paramount: ['первостепенный', 'more important than anything else'],
  plausible: ['правдоподобный', 'seeming likely to be true'], prevalent: ['распространённый', 'common at a particular time or place'],
  scrutiny: ['пристальное изучение', 'careful, close examination'], undermine: ['подрывать', 'weaken gradually'],
  unprecedented: ['беспрецедентный', 'never done or seen before'], advocate: ['выступать за, отстаивать', 'publicly support an idea'],
  coherent: ['связный, логичный', 'clear and logical'], compelling: ['убедительный', 'strongly convincing'],
  deteriorate: ['ухудшаться', 'become worse'], inherent: ['присущий', 'a natural, permanent part of something'],
  mitigate: ['смягчать', 'make less harmful'], profound: ['глубокий', 'very deep or intense'],
  resilient: ['устойчивый, стойкий', 'able to recover quickly'], superficial: ['поверхностный', 'only on the surface; not deep'],
  tangible: ['ощутимый, реальный', 'clear enough to be seen or measured'], viable: ['жизнеспособный', 'able to work successfully'],
  conducive: ['способствующий', 'making something likely to happen'], articulate: ['чётко выражать', 'express ideas clearly'],
}

// Qo'shimcha so'zlarning ruscha va inglizcha ustunlari (moreWords.js)
const extra = Object.fromEntries(Object.values(more).flat().map((r) => [r[0], [r[4], r[5]]]))

export default { ...base, ...extra }
