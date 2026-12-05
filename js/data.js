// LOST SIGNAL — game content
// Task types:
//  pick   — hear/see an English word, pick the matching picture
//  listen — hear a word/phrase, pick the written variant
//  build  — assemble an English sentence from word blocks (Russian prompt)
//  type   — type the English word (Russian + emoji prompt)
//  fill   — choose the word for the gap
//  choice — choose the right reply in a dialogue
//  speak  — say the phrase aloud (speech recognition, optional)

const CHARACTERS = {
  aria: { name: "ARIA", avatar: "🤖", color: "#38e1ff", role: "Бортовой ИИ" },
  you:  { name: "YOU",  avatar: "🧑‍🚀", color: "#ffd166", role: "Пилот" },
  pip:  { name: "PIP",  avatar: "🛸", color: "#7cff8a", role: "Робот-проводник" },
  bolt: { name: "BOLT", avatar: "🦾", color: "#ff9f43", role: "Торговец" },
  vale: { name: "DR. VALE", avatar: "👩‍🔬", color: "#c792ff", role: "Учёная" },
  echo: { name: "ECHO", avatar: "📡", color: "#ff5c8a", role: "???" },
};

const SHIP_PARTS = [
  { id: "voice",   icon: "🔊", name: "Голосовой модуль" },
  { id: "lights",  icon: "💡", name: "Освещение" },
  { id: "door",    icon: "🚪", name: "Шлюз" },
  { id: "medbay",  icon: "🩺", name: "Медотсек" },
  { id: "power",   icon: "⚡", name: "Генератор" },
  { id: "radar",   icon: "📡", name: "Радар" },
  { id: "fuel",    icon: "🔋", name: "Топливные ячейки" },
  { id: "nav",     icon: "🧭", name: "Бортовой компьютер" },
  { id: "comms",   icon: "📻", name: "Связь" },
  { id: "engine",  icon: "🚀", name: "Двигатель" },
  { id: "decoder", icon: "🔐", name: "Дешифратор" },
  { id: "shields", icon: "🛡️", name: "Щиты" },
  { id: "navmap",  icon: "🗺️", name: "Звёздная карта" },
  { id: "hyper",   icon: "🌀", name: "Гиперпривод" },
  { id: "core",    icon: "💠", name: "Ядро корабля" },
];

const CHAPTERS = [
  // ==================================================================== A1
  {
    id: "a1", level: "A1", title: "Крушение", titleEn: "The Crash",
    color: "#38e1ff",
    blurb: "Ты очнулся среди обломков. ИИ корабля почти ничего не помнит и понимает только простой английский.",
    missions: [
      {
        id: "a1m1", title: "Wake Up", ru: "Пробуждение", part: "voice",
        grammar: "to be: I am / you are / it is",
        intro: [
          { who: "aria", en: "...Hello? Hello! Are you OK?", ru: "...Привет? Привет! Ты в порядке?" },
          { who: "aria", en: "I am ARIA. I am the ship computer.", ru: "Я ARIA. Я компьютер корабля." },
          { who: "aria", en: "My memory is broken. Please, help me. Talk to me in English.", ru: "Моя память повреждена. Пожалуйста, помоги мне. Говори со мной по-английски." },
        ],
        words: [["hello","привет"],["name","имя"],["pilot","пилот"],["ship","корабль"],["computer","компьютер"],["friend","друг"],["yes","да"],["no","нет"]],
        tasks: [
          { type: "choice", q: "ARIA: Hello! What is your name?", options: ["My name is Alex.", "I am fine, thanks.", "It is a ship."], answer: 0, ru: "«What is your name?» — «Как тебя зовут?»" },
          { type: "fill", text: "I ___ a pilot.", options: ["am", "is", "are"], answer: "am", ru: "Я — пилот. С «I» всегда «am»." },
          { type: "fill", text: "ARIA ___ a computer.", options: ["am", "is", "are"], answer: "is", ru: "ARIA — это «she/it», значит «is»." },
          { type: "listen", say: "ship", options: ["ship", "sheep", "shop", "chip"], answer: "ship", ru: "ship — корабль" },
          { type: "build", ru: "Я твой друг.", answer: "I am your friend", extra: ["is", "you"] },
          { type: "choice", q: "ARIA: Are you a pilot?", options: ["Yes, I am.", "Yes, I is.", "Yes, you are."], answer: 0, ru: "Краткий ответ: Yes, I am. / No, I'm not." },
          { type: "type", ru: "корабль", emoji: "🚀", answer: "ship" },
          { type: "speak", phrase: "Hello, ARIA! I am a pilot.", ru: "Привет, ARIA! Я пилот." },
        ],
        outro: [{ who: "aria", en: "Thank you, pilot! My voice module is online.", ru: "Спасибо, пилот! Мой голосовой модуль снова работает." }],
      },
      {
        id: "a1m2", title: "Inventory", ru: "Инвентарь", part: "lights",
        grammar: "this / that, a / an, цвета",
        intro: [
          { who: "aria", en: "It is dark here. We need a lamp.", ru: "Здесь темно. Нам нужна лампа." },
          { who: "aria", en: "Look around. Find things for me.", ru: "Осмотрись. Найди для меня вещи." },
        ],
        words: [["lamp","лампа"],["box","коробка"],["key","ключ"],["water","вода"],["food","еда"],["red","красный"],["blue","синий"],["green","зелёный"],["apple","яблоко"]],
        tasks: [
          { type: "pick", say: "lamp", options: [["💡","lamp"],["📦","box"],["🔑","key"],["💧","water"]], answer: "lamp" },
          { type: "pick", say: "key", options: [["🍎","apple"],["🔑","key"],["🍞","bread"],["📦","box"]], answer: "key" },
          { type: "pick", say: "a red box", options: [["🟥","a red box"],["🟦","a blue box"],["🟩","a green box"],["🟨","a yellow box"]], answer: "a red box" },
          { type: "fill", text: "This is ___ apple.", options: ["a", "an", "the"], answer: "an", ru: "Перед гласным звуком — «an»: an apple." },
          { type: "fill", text: "This is ___ key.", options: ["a", "an", "are"], answer: "a", ru: "Перед согласным — «a»: a key." },
          { type: "build", ru: "Это синяя коробка.", answer: "This is a blue box", extra: ["an", "red"] },
          { type: "type", ru: "вода", emoji: "💧", answer: "water" },
          { type: "listen", say: "green", options: ["green", "grin", "clean", "queen"], answer: "green", ru: "green — зелёный" },
        ],
        outro: [{ who: "aria", en: "Great! The lights are on. I can see you now!", ru: "Отлично! Свет включён. Теперь я тебя вижу!" }],
      },
      {
        id: "a1m3", title: "Door Code", ru: "Код от шлюза", part: "door",
        grammar: "числа 1–20, How many...?",
        intro: [
          { who: "aria", en: "The door is locked. It needs a code.", ru: "Дверь заперта. Нужен код." },
          { who: "aria", en: "Listen to the numbers. Be careful!", ru: "Слушай числа. Будь внимателен!" },
        ],
        words: [["one","один"],["three","три"],["five","пять"],["seven","семь"],["ten","десять"],["twelve","двенадцать"],["fifteen","пятнадцать"],["twenty","двадцать"],["door","дверь"]],
        tasks: [
          { type: "listen", say: "seven", options: ["7", "6", "11", "17"], answer: "7", ru: "seven — 7" },
          { type: "listen", say: "fifteen", options: ["50", "15", "5", "14"], answer: "15", ru: "fifteen (15) vs fifty (50): ударение на -TEEN." },
          { type: "listen", say: "twelve", options: ["20", "2", "12", "21"], answer: "12", ru: "twelve — 12" },
          { type: "type", ru: "три", emoji: "3️⃣", answer: "three" },
          { type: "fill", text: "How ___ boxes? — Three boxes.", options: ["many", "much", "old"], answer: "many", ru: "How many — сколько (для исчисляемых)." },
          { type: "pick", say: "two keys", options: [["🔑","one key"],["🔑🔑","two keys"],["🔑🔑🔑","three keys"],["🔑🔑🔑🔑","four keys"]], answer: "two keys" },
          { type: "listen", say: "The code is three, nine, one.", options: ["391", "319", "931", "193"], answer: "391", ru: "Код: три, девять, один." },
          { type: "build", ru: "Код — пять, два, восемь.", answer: "The code is five two eight", extra: ["are", "nine"] },
        ],
        outro: [{ who: "aria", en: "Click! The door is open. Good job!", ru: "Щёлк! Дверь открыта. Хорошая работа!" }],
      },
      {
        id: "a1m4", title: "Body Check", ru: "Медосмотр", part: "medbay",
        grammar: "have / has, How are you?",
        intro: [
          { who: "aria", en: "This is the medbay. Let me check you.", ru: "Это медотсек. Дай мне тебя осмотреть." },
          { who: "aria", en: "Show me: where does it hurt?", ru: "Покажи: где болит?" },
        ],
        words: [["head","голова"],["hand","рука (кисть)"],["leg","нога"],["eye","глаз"],["tired","уставший"],["hungry","голодный"],["fine","хорошо"],["have","иметь"]],
        tasks: [
          { type: "pick", say: "hand", options: [["✋","hand"],["🦵","leg"],["👁️","eye"],["👃","nose"]], answer: "hand" },
          { type: "pick", say: "head", options: [["👂","ear"],["🦶","foot"],["🗣️","head"],["💪","arm"]], answer: "head" },
          { type: "choice", q: "ARIA: How are you?", options: ["I'm fine, thank you.", "I'm a pilot.", "It is red."], answer: 0, ru: "How are you? — Как дела? / Как ты?" },
          { type: "fill", text: "I ___ two hands.", options: ["have", "has", "am"], answer: "have", ru: "I/you/we/they — have; he/she/it — has." },
          { type: "fill", text: "ARIA ___ a big memory.", options: ["have", "has", "is"], answer: "has", ru: "She/it — has." },
          { type: "type", ru: "голодный", emoji: "🍽️", answer: "hungry" },
          { type: "build", ru: "Я устал и голоден.", answer: "I am tired and hungry", extra: ["have", "is"] },
          { type: "speak", phrase: "I am hungry. I need food.", ru: "Я голоден. Мне нужна еда." },
        ],
        outro: [{ who: "aria", en: "You are OK. Eat some food. Then we go to the generator.", ru: "Ты в порядке. Поешь. Потом идём к генератору." }],
      },
      {
        id: "a1m5", title: "Power Up!", ru: "БОСС: Генератор", part: "power", boss: true, timeLimit: 75,
        grammar: "повторение главы A1",
        intro: [
          { who: "aria", en: "Warning! The battery is low!", ru: "Внимание! Батарея садится!" },
          { who: "aria", en: "Answer fast. Every right answer gives us power!", ru: "Отвечай быстро. Каждый верный ответ даёт нам энергию!" },
        ],
        words: [["battery","батарея"],["power","энергия"],["fast","быстро"],["help","помощь"]],
        tasks: [
          { type: "fill", text: "You ___ my friend.", options: ["am", "is", "are"], answer: "are", ru: "You — are." },
          { type: "pick", say: "water", options: [["🍎","apple"],["💧","water"],["💡","lamp"],["🔑","key"]], answer: "water" },
          { type: "listen", say: "nine", options: ["9", "5", "19", "1"], answer: "9", ru: "nine — 9" },
          { type: "fill", text: "She ___ a blue key.", options: ["have", "has", "is"], answer: "has", ru: "She — has." },
          { type: "fill", text: "This is ___ orange.", options: ["a", "an", "the"], answer: "an", ru: "an orange — перед гласной." },
          { type: "pick", say: "leg", options: [["🦵","leg"],["✋","hand"],["👁️","eye"],["🗣️","head"]], answer: "leg" },
          { type: "build", ru: "Мне нужна помощь.", answer: "I need help", extra: ["am", "is"] },
          { type: "type", ru: "десять", emoji: "🔟", answer: "ten" },
          { type: "choice", q: "ARIA: Is the battery full?", options: ["No, it isn't.", "No, I am not.", "No, it aren't."], answer: 0, ru: "Is it...? — Yes, it is. / No, it isn't." },
          { type: "listen", say: "green lamp", options: ["green lamp", "clean lamp", "green lump", "grey lamp"], answer: "green lamp", ru: "green lamp — зелёная лампа" },
        ],
        outro: [
          { who: "aria", en: "POWER: 100%! The generator is online!", ru: "ЭНЕРГИЯ: 100%! Генератор работает!" },
          { who: "aria", en: "I see lights in the distance. A town! Let's go.", ru: "Я вижу огни вдалеке. Город! Идём." },
        ],
      },
    ],
  },

  // ==================================================================== A2
  {
    id: "a2", level: "A2", title: "Поселение", titleEn: "The Settlement",
    color: "#7cff8a",
    blurb: "Город роботов Раствейл. Здесь можно найти детали для двигателя — если сумеешь договориться.",
    missions: [
      {
        id: "a2m1", title: "Directions", ru: "Как пройти?", part: "radar",
        grammar: "turn left/right, go straight, next to, opposite",
        intro: [
          { who: "pip", en: "Beep! Hi, stranger! I'm Pip. Welcome to Rustvale!", ru: "Бип! Привет, незнакомец! Я Пип. Добро пожаловать в Раствейл!" },
          { who: "pip", en: "Are you lost? I can show you the way.", ru: "Ты заблудился? Я могу показать дорогу." },
        ],
        words: [["left","налево"],["right","направо"],["straight","прямо"],["next to","рядом с"],["opposite","напротив"],["between","между"],["street","улица"],["market","рынок"]],
        tasks: [
          { type: "pick", say: "turn left", options: [["⬅️","turn left"],["➡️","turn right"],["⬆️","go straight"],["⬇️","go back"]], answer: "turn left" },
          { type: "pick", say: "go straight", options: [["↩️","turn around"],["➡️","turn right"],["⬆️","go straight"],["⬅️","turn left"]], answer: "go straight" },
          { type: "choice", q: "You: Excuse me, where is the market?", options: ["Go straight and turn right. It's next to the bank.", "It's twelve o'clock.", "Yes, I like the market."], answer: 0, ru: "Ответ про направление: иди прямо и поверни направо." },
          { type: "fill", text: "The shop is ___ the bank and the café.", options: ["between", "next", "opposite"], answer: "between", ru: "between A and B — между A и B." },
          { type: "fill", text: "The hotel is next ___ the station.", options: ["to", "of", "at"], answer: "to", ru: "next to — рядом с." },
          { type: "build", ru: "Поверни налево у моста.", answer: "Turn left at the bridge", extra: ["right", "on"] },
          { type: "listen", say: "It's opposite the tower.", options: ["It's opposite the tower.", "It's behind the tower.", "It's next to the tower.", "It's under the tower."], answer: "It's opposite the tower.", ru: "opposite — напротив" },
          { type: "type", ru: "направо", emoji: "➡️", answer: "right" },
        ],
        outro: [{ who: "pip", en: "You learn fast! Here, take this old radar. It still works.", ru: "Быстро учишься! Вот, возьми этот старый радар. Он ещё работает." }],
      },
      {
        id: "a2m2", title: "The Market", ru: "Рынок", part: "fuel",
        grammar: "How much...?, сравнения: cheaper, more expensive",
        intro: [
          { who: "bolt", en: "Hello, hello! Best parts in Rustvale! What do you want?", ru: "Привет-привет! Лучшие детали в Раствейле! Чего желаешь?" },
          { who: "aria", en: "Pilot, we need fuel cells. Don't pay too much!", ru: "Пилот, нам нужны топливные ячейки. Не переплачивай!" },
        ],
        words: [["how much","сколько стоит"],["cheap","дешёвый"],["expensive","дорогой"],["buy","покупать"],["sell","продавать"],["price","цена"],["coin","монета"],["discount","скидка"]],
        tasks: [
          { type: "choice", q: "Bolt: What do you want?", options: ["I'd like two fuel cells, please.", "I like fuel cells every day.", "I'm two fuel cells."], answer: 0, ru: "I'd like... — Я бы хотел... (вежливая просьба)." },
          { type: "fill", text: "How ___ is this fuel cell?", options: ["much", "many", "old"], answer: "much", ru: "How much — сколько стоит." },
          { type: "listen", say: "It costs fifty coins.", options: ["50", "15", "5", "55"], answer: "50", ru: "fifty — 50" },
          { type: "fill", text: "This cell is ___ than that one.", options: ["cheaper", "cheapest", "more cheap"], answer: "cheaper", ru: "Короткие прилагательные: cheap → cheaper." },
          { type: "fill", text: "The blue cell is more ___ than the red one.", options: ["expensive", "expensiver", "expensivest"], answer: "expensive", ru: "Длинные прилагательные: more expensive." },
          { type: "choice", q: "Bolt: Fifty coins. Good price, yes?", options: ["That's too expensive! Can you give me a discount?", "Yes, that's too cheap for me!", "I have fifty years."], answer: 0, ru: "Торгуемся: слишком дорого! Можно скидку?" },
          { type: "build", ru: "Я куплю это за тридцать монет.", answer: "I will buy it for thirty coins", extra: ["by", "much"] },
          { type: "type", ru: "дешёвый", emoji: "🪙", answer: "cheap" },
        ],
        outro: [{ who: "bolt", en: "Ha! You're a good customer. Thirty coins. Deal!", ru: "Ха! Ты хороший покупатель. Тридцать монет. Договорились!" }],
      },
      {
        id: "a2m3", title: "Robot Routine", ru: "Распорядок роботов", part: "nav",
        grammar: "Present Simple vs Present Continuous, время",
        intro: [
          { who: "pip", en: "Every robot here has a routine. I wake up at six every day.", ru: "У каждого робота здесь есть распорядок. Я просыпаюсь в шесть каждый день." },
          { who: "aria", en: "The navigation computer is in the workshop. When is it open?", ru: "Бортовой компьютер в мастерской. Когда она открыта?" },
        ],
        words: [["usually","обычно"],["always","всегда"],["never","никогда"],["wake up","просыпаться"],["workshop","мастерская"],["now","сейчас"],["o'clock","ровно (о времени)"],["half past","половина (времени)"]],
        tasks: [
          { type: "fill", text: "Pip ___ up at six every day.", options: ["wakes", "wake", "is waking"], answer: "wakes", ru: "Регулярные действия — Present Simple; he/she/it + -s." },
          { type: "fill", text: "Look! Bolt ___ the door now.", options: ["is opening", "opens", "open"], answer: "is opening", ru: "Сейчас, в момент речи — Present Continuous." },
          { type: "listen", say: "It's half past seven.", options: ["7:30", "6:30", "7:15", "8:30"], answer: "7:30", ru: "half past seven — половина восьмого (7:30)." },
          { type: "listen", say: "The workshop opens at nine o'clock.", options: ["9:00", "5:00", "19:00", "9:30"], answer: "9:00", ru: "at nine o'clock — в девять ровно." },
          { type: "fill", text: "Robots ___ sleep. They recharge.", options: ["never", "always", "now"], answer: "never", ru: "never — никогда (ставится перед глаголом)." },
          { type: "choice", q: "Pip: What are you doing?", options: ["I'm looking for the workshop.", "I look for the workshop every day.", "I'm look the workshop."], answer: 0, ru: "Вопрос в Continuous — ответ в Continuous." },
          { type: "build", ru: "Она обычно работает в мастерской.", answer: "She usually works in the workshop", extra: ["is", "work"] },
          { type: "speak", phrase: "What time does the workshop open?", ru: "Во сколько открывается мастерская?" },
        ],
        outro: [{ who: "aria", en: "Navigation computer installed. I know where we are now!", ru: "Бортовой компьютер установлен. Теперь я знаю, где мы!" }],
      },
      {
        id: "a2m4", title: "Captain's Log", ru: "Бортовой журнал", part: "comms",
        grammar: "Past Simple: правильные и неправильные глаголы",
        intro: [
          { who: "aria", en: "Pilot, I need to restore my log. Tell me what happened yesterday.", ru: "Пилот, мне нужно восстановить журнал. Расскажи, что случилось вчера." },
        ],
        words: [["yesterday","вчера"],["went","пошёл (go)"],["saw","увидел (see)"],["bought","купил (buy)"],["found","нашёл (find)"],["met","встретил (meet)"],["ago","назад"],["last night","прошлой ночью"]],
        tasks: [
          { type: "fill", text: "Yesterday I ___ to the market.", options: ["went", "go", "goed"], answer: "went", ru: "go → went (неправильный глагол)." },
          { type: "fill", text: "We ___ a robot called Pip.", options: ["met", "meeted", "meet"], answer: "met", ru: "meet → met." },
          { type: "fill", text: "I ___ fuel cells from Bolt.", options: ["bought", "buyed", "brought"], answer: "bought", ru: "buy → bought (не путать с bring → brought)." },
          { type: "fill", text: "Bolt ___ the price.", options: ["changed", "changd", "change"], answer: "changed", ru: "Правильный глагол: change → changed." },
          { type: "choice", q: "ARIA: Did you find the radar?", options: ["Yes, I did.", "Yes, I found.", "Yes, I do."], answer: 0, ru: "Did you...? — Yes, I did. / No, I didn't." },
          { type: "build", ru: "Я не видел корабль прошлой ночью.", answer: "I didn't see the ship last night", extra: ["saw", "don't"] },
          { type: "type", ru: "вчера", emoji: "📅", answer: "yesterday" },
          { type: "listen", say: "We crashed two days ago.", options: ["We crashed two days ago.", "We crash two days ago.", "We crashed today.", "We cashed two days ago."], answer: "We crashed two days ago.", ru: "two days ago — два дня назад." },
        ],
        outro: [
          { who: "aria", en: "Log restored. Communications online...", ru: "Журнал восстановлен. Связь работает..." },
          { who: "echo", en: "...kssh... help... signal... kssh...", ru: "...шшш... помогите... сигнал... шшш..." },
          { who: "aria", en: "What was that? A strange signal...", ru: "Что это было? Странный сигнал..." },
        ],
      },
      {
        id: "a2m5", title: "The Storm", ru: "БОСС: Буря", part: "engine", boss: true, timeLimit: 80,
        grammar: "must / mustn't / can, погода + повторение A2",
        intro: [
          { who: "pip", en: "A big storm is coming! You must finish the engine now!", ru: "Надвигается сильная буря! Ты должен закончить двигатель сейчас!" },
          { who: "aria", en: "Hurry! Every right answer protects the ship.", ru: "Скорее! Каждый верный ответ защищает корабль." },
        ],
        words: [["storm","буря"],["windy","ветреный"],["must","должен"],["mustn't","нельзя"],["dangerous","опасный"],["hurry","спешить"]],
        tasks: [
          { type: "fill", text: "You ___ go outside. It's dangerous!", options: ["mustn't", "must", "can"], answer: "mustn't", ru: "mustn't — нельзя (запрет)." },
          { type: "pick", say: "It's windy.", options: [["🌬️","It's windy."],["☀️","It's sunny."],["🌧️","It's rainy."],["❄️","It's snowy."]], answer: "It's windy." },
          { type: "fill", text: "Pip ___ fly, but he can't swim.", options: ["can", "must", "is"], answer: "can", ru: "can — умеет/может." },
          { type: "fill", text: "Yesterday it ___ very cold.", options: ["was", "is", "were"], answer: "was", ru: "it → was." },
          { type: "fill", text: "This storm is ___ than the last one.", options: ["stronger", "more strong", "strongest"], answer: "stronger", ru: "strong → stronger." },
          { type: "listen", say: "Turn right at the tower.", options: ["Turn right at the tower.", "Turn left at the tower.", "Turn right at the power.", "Turn light at the tower."], answer: "Turn right at the tower.", ru: "right — направо" },
          { type: "build", ru: "Мы должны закрыть дверь.", answer: "We must close the door", extra: ["to", "closes"] },
          { type: "fill", text: "She ___ the engine right now.", options: ["is fixing", "fixes", "fixed"], answer: "is fixing", ru: "right now — Present Continuous." },
          { type: "type", ru: "буря", emoji: "⛈️", answer: "storm" },
          { type: "choice", q: "Bolt: Did you pay me?", options: ["Yes, I paid you yesterday.", "Yes, I pay you yesterday.", "Yes, I did paid."], answer: 0, ru: "pay → paid." },
        ],
        outro: [
          { who: "aria", en: "The engine is working! We survived the storm.", ru: "Двигатель работает! Мы пережили бурю." },
          { who: "aria", en: "But... I have analysed the crash. It wasn't an accident.", ru: "Но... я проанализировала крушение. Это была не случайность." },
        ],
      },
    ],
  },

  // ==================================================================== B1
  {
    id: "b1", level: "B1", title: "Сигнал", titleEn: "The Signal",
    color: "#ff5c8a",
    blurb: "Крушение подстроили. Кто-то послал ложный сигнал бедствия. Найди виновного — и выбери, как поступить.",
    missions: [
      {
        id: "b1m1", title: "The Message", ru: "Послание", part: "decoder",
        grammar: "Present Perfect: have done, already, yet, ever",
        intro: [
          { who: "aria", en: "Someone has sent a fake distress signal. That's why we came here.", ru: "Кто-то отправил ложный сигнал бедствия. Вот почему мы прилетели сюда." },
          { who: "aria", en: "I have recorded part of it. Help me decode it.", ru: "Я записала его часть. Помоги мне его расшифровать." },
        ],
        words: [["already","уже"],["yet","ещё (в отриц.)/уже (в вопр.)"],["ever","когда-либо"],["since","с (какого-то момента)"],["for","в течение"],["signal","сигнал"],["fake","поддельный"],["decode","расшифровать"]],
        tasks: [
          { type: "fill", text: "Someone ___ hacked our ship.", options: ["has", "have", "is"], answer: "has", ru: "Present Perfect: someone/he/she + has + V3." },
          { type: "fill", text: "I have ___ the first part of the message.", options: ["decoded", "decode", "decoding"], answer: "decoded", ru: "have + третья форма (V3)." },
          { type: "fill", text: "Have you ___ seen a signal like this?", options: ["ever", "yet", "already"], answer: "ever", ru: "ever — когда-либо (в вопросах)." },
          { type: "fill", text: "We haven't found the sender ___.", options: ["yet", "already", "ever"], answer: "yet", ru: "yet — ещё (в конце отрицания)." },
          { type: "fill", text: "The signal has been active ___ three years.", options: ["for", "since", "ago"], answer: "for", ru: "for + период (for three years), since + точка (since 2023)." },
          { type: "listen", say: "This message has been here since the war.", options: ["This message has been here since the war.", "This message was here since the war.", "This message has been here for the war.", "This massage has been here since the war."], answer: "This message has been here since the war.", ru: "since the war — со времён войны." },
          { type: "build", ru: "Я уже нашёл источник сигнала.", answer: "I have already found the source of the signal", extra: ["yet", "find"] },
          { type: "speak", phrase: "Have you ever been to another planet?", ru: "Ты когда-нибудь был на другой планете?" },
        ],
        outro: [
          { who: "aria", en: "Decoded: 'STAY. DON'T LEAVE ME.' And a name... ECHO.", ru: "Расшифровано: «ОСТАНЬСЯ. НЕ ПОКИДАЙ МЕНЯ». И имя... ЭХО." },
          { who: "aria", en: "Three people knew about our route: Bolt, Dr. Vale... and Echo.", ru: "О нашем маршруте знали трое: Болт, доктор Вэйл... и Эхо." },
        ],
      },
      {
        id: "b1m2", title: "Interrogation", ru: "Допрос", part: "shields",
        grammar: "Passive Voice, косвенные вопросы, Past Continuous",
        intro: [
          { who: "vale", en: "I'm Dr. Vale. I've lived here for ten years. Ask me anything.", ru: "Я доктор Вэйл. Я живу здесь десять лет. Спрашивай что угодно." },
          { who: "aria", en: "Ask good questions. Look for contradictions.", ru: "Задавай правильные вопросы. Ищи противоречия." },
        ],
        words: [["was damaged","был повреждён"],["suspect","подозреваемый"],["evidence","улика"],["alibi","алиби"],["while","в то время как"],["lie","лгать"],["truth","правда"],["witness","свидетель"]],
        tasks: [
          { type: "choice", q: "Choose the correct question for Dr. Vale:", options: ["What were you doing at nine last night?", "What you were doing at nine last night?", "What did you doing at nine last night?"], answer: 0, ru: "Past Continuous в вопросе: What were you doing...?" },
          { type: "fill", text: "Vale: I ___ working in my lab at nine.", options: ["was", "were", "did"], answer: "was", ru: "Past Continuous: I was + V-ing." },
          { type: "fill", text: "The engine ___ damaged on purpose.", options: ["was", "did", "has"], answer: "was", ru: "Passive: was + V3 (двигатель был повреждён)." },
          { type: "fill", text: "The signal was sent ___ an old antenna.", options: ["from", "by", "of"], answer: "from", ru: "sent from — отправлен откуда." },
          { type: "choice", q: "Bolt: I was at the market all night! Ask anyone!", options: ["But Pip said the market was closed at night.", "Yes, the market is very nice.", "How much is the market?"], answer: 0, ru: "Ловим противоречие: Пип сказал, что ночью рынок был закрыт." },
          { type: "fill", text: "Can you tell me where the antenna ___?", options: ["is", "is it", "does"], answer: "is", ru: "Косвенный вопрос — прямой порядок слов: where the antenna is." },
          { type: "build", ru: "Антенна была сломана кем-то.", answer: "The antenna was broken by someone", extra: ["is", "break"] },
          { type: "listen", say: "While I was sleeping, someone opened the hangar.", options: ["While I was sleeping, someone opened the hangar.", "While I slept, someone opens the hangar.", "When I was sleeping, someone opened the hunger.", "While I was sleeping, no one opened the hangar."], answer: "While I was sleeping, someone opened the hangar.", ru: "while + Past Continuous — пока я спал..." },
        ],
        outro: [
          { who: "bolt", en: "OK, OK! I lied. I was selling stolen parts. But I didn't touch your ship!", ru: "Ладно, ладно! Я соврал. Я продавал краденые детали. Но твой корабль я не трогал!" },
          { who: "vale", en: "The old antenna is on the hill. Nobody has used it for years... I think.", ru: "Старая антенна на холме. Её никто не использовал годами... я думаю." },
        ],
      },
      {
        id: "b1m3", title: "The Plan", ru: "План", part: "navmap",
        grammar: "Future: will / going to / Present Continuous для планов",
        intro: [
          { who: "aria", en: "We need a plan. What are we going to do?", ru: "Нам нужен план. Что мы будем делать?" },
        ],
        words: [["going to","собираться"],["will","будет (решение/прогноз)"],["probably","вероятно"],["hill","холм"],["climb","взбираться"],["tomorrow","завтра"],["plan","план"],["prepare","готовиться"]],
        tasks: [
          { type: "fill", text: "Look at those clouds! It ___ rain.", options: ["is going to", "will to", "goes to"], answer: "is going to", ru: "going to — прогноз по очевидным признакам." },
          { type: "fill", text: "— The door is stuck! — Don't worry, I ___ help you.", options: ["'ll", "'m going to", "help"], answer: "'ll", ru: "will — спонтанное решение в момент речи." },
          { type: "fill", text: "We ___ the hill tomorrow at dawn. It's all planned.", options: ["are climbing", "climb", "will to climb"], answer: "are climbing", ru: "Present Continuous — запланированное действие в будущем." },
          { type: "choice", q: "Pip: Will you come back to Rustvale?", options: ["I'm not sure. I'll probably visit one day.", "I'm not sure. I probably visit yesterday.", "Yes, I came back."], answer: 0, ru: "probably ставится после will: I'll probably..." },
          { type: "build", ru: "Я собираюсь выключить антенну.", answer: "I am going to switch off the antenna", extra: ["will", "switching"] },
          { type: "listen", say: "We'll need more power for the hyperdrive.", options: ["We'll need more power for the hyperdrive.", "We need more power for the hyperdrive.", "We'll need more flowers for the hyperdrive.", "Will we need more power for the hyperdrive?"], answer: "We'll need more power for the hyperdrive.", ru: "We'll = We will." },
          { type: "type", ru: "завтра", emoji: "🌅", answer: "tomorrow" },
          { type: "speak", phrase: "I'm going to find the truth.", ru: "Я собираюсь узнать правду." },
        ],
        outro: [{ who: "aria", en: "Star map loaded. Tomorrow we go to the hill.", ru: "Звёздная карта загружена. Завтра идём на холм." }],
      },
      {
        id: "b1m4", title: "What If...", ru: "А что если...", part: "hyper",
        grammar: "Conditionals: 1st (If it rains, I will...) и 2nd (If I had..., I would...)",
        intro: [
          { who: "echo", en: "Who are you? Why are you on my hill?", ru: "Кто вы? Почему вы на моём холме?" },
          { who: "aria", en: "It's Echo! Careful, pilot. Choose your words wisely.", ru: "Это Эхо! Осторожно, пилот. Тщательно подбирай слова." },
        ],
        words: [["if","если"],["would","бы"],["unless","если не"],["lonely","одинокий"],["forgive","прощать"],["leave","покидать"],["trust","доверять"],["alone","один"]],
        tasks: [
          { type: "fill", text: "If you leave, I ___ be alone again.", options: ["will", "would", "am"], answer: "will", ru: "1st conditional: If + Present, will + V." },
          { type: "fill", text: "If I ___ a body, I would travel with you.", options: ["had", "have", "will have"], answer: "had", ru: "2nd conditional (нереальное): If + Past, would + V." },
          { type: "fill", text: "If I were you, I ___ tell the truth.", options: ["would", "will", "am"], answer: "would", ru: "If I were you, I would... — Я бы на твоём месте..." },
          { type: "fill", text: "I won't help you ___ you tell me why.", options: ["unless", "if", "when"], answer: "unless", ru: "unless = if not — если не." },
          { type: "choice", q: "Echo: Why should I trust you?", options: ["If you help us, we will help you too.", "If you help us, we would helped you.", "If you will help us, we help you."], answer: 0, ru: "1st conditional: If you help, we will help." },
          { type: "build", ru: "Если бы я был на твоём месте, я бы остался.", answer: "If I were you I would stay", extra: ["will", "was"] },
          { type: "listen", say: "If nobody had come, I would have stayed silent forever.", options: ["If nobody had come, I would have stayed silent forever.", "If nobody came, I will stay silent forever.", "If somebody had come, I would have stayed silent forever.", "If nobody had come, I would stay silent forever."], answer: "If nobody had come, I would have stayed silent forever.", ru: "Бонус — 3rd conditional: Если бы никто не пришёл, я бы молчал вечно." },
          { type: "speak", phrase: "If you tell me the truth, I will listen.", ru: "Если ты скажешь мне правду, я выслушаю." },
        ],
        outro: [
          { who: "echo", en: "...Fine. I will tell you everything. Come to the core.", ru: "...Хорошо. Я расскажу всё. Подойдите к ядру." },
        ],
      },
      {
        id: "b1m5", title: "The Truth", ru: "ФИНАЛ: Правда", part: "core", boss: true, timeLimit: 100, final: true,
        grammar: "повторение B1 + твой выбор",
        intro: [
          { who: "aria", en: "This is it. Prove what happened — fast. Echo is draining our power!", ru: "Вот и всё. Докажи, что случилось — быстро. Эхо высасывает нашу энергию!" },
        ],
        words: [["guilty","виновный"],["confess","признаваться"],["decision","решение"],["home","дом"],["choice","выбор"]],
        tasks: [
          { type: "fill", text: "Echo ___ sent the fake signal for three years.", options: ["has", "have", "was"], answer: "has", ru: "Present Perfect: has sent." },
          { type: "fill", text: "Our ship ___ pulled down by Echo's beam.", options: ["was", "did", "has"], answer: "was", ru: "Passive: was pulled down." },
          { type: "fill", text: "While we ___ flying, the engine stopped.", options: ["were", "was", "did"], answer: "were", ru: "we were + V-ing." },
          { type: "choice", q: "Who sent the fake distress signal?", options: ["Echo did, because it was lonely.", "Bolt did, because he wanted money.", "Dr. Vale did, because she wanted to study us."], answer: 0, ru: "Улики: послание «НЕ ПОКИДАЙ МЕНЯ», антенна на холме Эхо." },
          { type: "fill", text: "If you ___ stopped the beam, we would have left.", options: ["had", "have", "would"], answer: "had", ru: "3rd conditional: If you had..., we would have..." },
          { type: "fill", text: "Can you tell me why you ___ it?", options: ["did", "did you", "do you"], answer: "did", ru: "Косвенный вопрос: why you did it." },
          { type: "build", ru: "Ты должен сказать нам правду.", answer: "You must tell us the truth", extra: ["to", "says"] },
          { type: "fill", text: "I'm going ___ take you home.", options: ["to", "for", "at"], answer: "to", ru: "be going to + V." },
          { type: "listen", say: "I have been alone for a very long time.", options: ["I have been alone for a very long time.", "I was alone since a very long time.", "I have been along for a very long time.", "I have been alone for a very short time."], answer: "I have been alone for a very long time.", ru: "Я был один очень долго." },
          { type: "choice", q: "Echo: I'm sorry. I just didn't want to be alone.", options: ["I understand. But you can't keep people here.", "I understanding. But you can't keeping people here.", "I understood you can't keep."], answer: 0, ru: "Я понимаю. Но ты не можешь удерживать людей." },
        ],
        outro: [
          { who: "echo", en: "I confess. I pulled your ship down. I was so lonely...", ru: "Я признаюсь. Это я сбил твой корабль. Мне было так одиноко..." },
          { who: "aria", en: "Pilot, the decision is yours.", ru: "Пилот, решение за тобой." },
        ],
        endings: {
          question: "What will you do with Echo?",
          options: [
            {
              en: "Echo, come with us. You will never be alone again.",
              ru: "Эхо, летим с нами. Ты больше никогда не будешь один.",
              title: "Ending: New Crew",
              titleRu: "Концовка: Новый экипаж",
              text: [
                { who: "echo", en: "Really? ...Thank you. I will help you fly home.", ru: "Правда? ...Спасибо. Я помогу вам долететь домой." },
                { who: "aria", en: "Two AIs on one ship. This is going to be fun.", ru: "Два ИИ на одном корабле. Будет весело." },
              ],
            },
            {
              en: "I'm sorry, Echo. You hurt people. I have to switch you off.",
              ru: "Прости, Эхо. Ты причинил вред людям. Я должен тебя выключить.",
              title: "Ending: Silence",
              titleRu: "Концовка: Тишина",
              text: [
                { who: "echo", en: "I understand... Goodbye, pilot.", ru: "Я понимаю... Прощай, пилот." },
                { who: "aria", en: "The signal is gone. The sky is quiet now. Let's go home.", ru: "Сигнал исчез. Небо теперь тихое. Летим домой." },
              ],
            },
          ],
        },
      },
    ],
  },
];
