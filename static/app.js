function renderWithReadings(element, value, card) {
  element.textContent = "";
  const readings = card.furigana;
  if (!readings || document.querySelector("#show-furigana").value !== "yes") {
    element.textContent = value;
    return;
  }
  const words = Object.keys(readings).sort((a, b) => b.length - a.length);
  for (let i = 0; i < value.length;) {
    const word = words.find(word => value.startsWith(word, i));
    if (word) {
      const ruby = document.createElement("ruby");
      ruby.append(document.createTextNode(word));
      const rt = document.createElement("rt");
      rt.textContent = readings[word];
      ruby.append(rt);
      element.append(ruby);
      i += word.length;
    } else {
      element.append(document.createTextNode(value[i++]));
    }
  }
}

const homeScreen = document.querySelector("#home-screen");
const studyScreen = document.querySelector("#study-screen");
const scoreScreen = document.querySelector("#score-screen");
const homeButton = document.querySelector("#home-button");
const lessonSelect = document.querySelector("#lesson");
const modeSelect = document.querySelector("#mode");
const modeHelp = document.querySelector("#mode-help");
const directionSelect = document.querySelector("#direction");
const directionOptions = [...directionSelect.options];
const wordSetSelect = document.querySelector("#word-set");
const wrongRangeField = document.querySelector("#wrong-range-field");
const wrongRangeHelp = document.querySelector("#wrong-range-help");
const wrongRangeStart = document.querySelector("#wrong-range-start");
const wrongRangeEnd = document.querySelector("#wrong-range-end");
const kanjiStudyModeField = document.querySelector("#kanji-study-mode-field");
const kanjiStudyModeSelect = document.querySelector("#kanji-study-mode");
const katakanaStudyModeField = document.querySelector("#katakana-study-mode-field");
const katakanaStudyModeSelect = document.querySelector("#katakana-study-mode");
const loopsSelect = document.querySelector("#loops");
const shuffleSelect = document.querySelector("#shuffle");
const oralParts = document.querySelector("#oral-parts");
const oralChecks = [...oralParts.querySelectorAll("input")];
const selectedOralParts = () => oralChecks.filter(input => input.checked).map(input => input.value);
const oralPracticeModeField = document.querySelector("#oral-practice-mode-field");
const oralPracticeModeSelect = document.querySelector("#oral-practice-mode");
const questionRomajiField = document.querySelector("#question-romaji-field");
const showQuestionRomajiSelect = document.querySelector("#show-question-romaji");
const oralPartNumber = card => card.topic?.match(/^Part (\d+)\b/)?.[1] || "1";
const oralLessonParts = {
  "midterm-oral.csv": [
    { value: "1", label: "Part 1: Introduction and family (12)", group: "Part 1 — Introduction and family" },
    { value: "2", label: "Part 2: Japanese study (2)", group: "Part 2 — Japanese study" },
    { value: "3", label: "Part 3: Restaurant and teacher questions (12)", group: "Part 3 — Restaurant" },
  ],
  "final-oral.csv": [
    { value: "1", label: "Part 1: Doctor and patient (3)", group: "Part 1 — Doctor and patient" },
    { value: "2", label: "Part 2: Hometown and winter break (6)", group: "Part 2 — Hometown and winter break" },
    { value: "3", label: "Part 3: Food preferences (5)", group: "Part 3 — Food preferences" },
    { value: "4", label: "Part 4: Japanese food project (11)", group: "Part 4 — Japanese food project" },
    { value: "5", label: "Part 5: Part-time jobs and future career (4)", group: "Part 5 — Part-time jobs and future career" },
  ],
};
const isOralLesson = filename => Object.hasOwn(oralLessonParts, filename);
const finalOralVocabulary = [
  {
    kana: "どうしたんですか。",
    meaning: "What's wrong?; What happened?",
    romaji: "doushitan desu ka?",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: [
      "dou = how",
      "shita = did; the past tense of suru (to do)",
      "n = seeks an explanation of the situation",
      "desu ka = polite question ending",
      "The n desu ka pattern asks someone to explain their situation. Dou shimashita ka asks “What happened?”; dou shitan desu ka asks “What's wrong?” with a request for explanation.",
    ],
  },
  {
    kana: "あたまがいたいんです。",
    meaning: "My head hurts.",
    romaji: "atama ga itain desu",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["atama = head", "ga marks the subject", "itai = painful", "n desu explains the situation", "Together: My head hurts."],
  },
  {
    kana: "のどがいたいんです。",
    meaning: "My throat hurts.",
    romaji: "nodo ga itain desu",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["nodo = throat", "ga marks the subject", "itai = painful", "n desu explains the situation", "Together: My throat hurts."],
  },
  {
    kana: "それから",
    meaning: "also; and then",
    romaji: "sorekara",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["sore = that", "kara = from / after", "As a connecting expression, sorekara adds the next point: also; and then."],
  },
  {
    kana: "かぜですね。",
    meaning: "It's a cold, isn't it?",
    romaji: "kaze desu ne",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["kaze = cold", "desu = is", "ne asks for agreement or confirms what the speaker has concluded", "Together: It is a cold, isn't it?"],
  },
  {
    kana: "しけんがあります。",
    meaning: "I have an exam.",
    romaji: "shiken ga arimasu",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["shiken = exam", "ga marks the thing that exists", "arimasu = exists / there is", "Literally: An exam exists → I have an exam."],
  },
  {
    kana: "クラスを休んだほうがいい",
    meaning: "should skip class; it is better to skip class",
    romaji: "kurasu o yasunda hou ga ii",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["kurasu = class", "o marks class as the object", "yasunda is the short past form of yasumu (to rest / take off)", "hou = side / option", "hou ga ii = it is better to / should", "The short-past-form + hou ga ii pattern gives advice: should skip class."],
  },
  {
    kana: "そうしてください。",
    meaning: "Please do that.",
    romaji: "sou shite kudasai",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["sou = that way / so", "shite is the te-form of suru (to do)", "kudasai = please", "Together: Please do that."],
  },
  {
    kana: "くすりを飲んだほうがいい",
    meaning: "should take medicine; it is better to take medicine",
    romaji: "kusuri o nonda hou ga ii",
    group: "Part 1 — Doctor and patient",
    oralPart: "1",
    breakdown: ["kusuri = medicine", "o marks the object", "nonda is the short past form of nomu (to drink / take)", "hou ga ii = it is better to / should", "Together: You should take medicine."],
  },
].concat([
  ["すき", "favorite; liked", "suki"], ["にほんりょうり", "Japanese food", "nihon ryouri"],
  ["ちらし", "chirashi sushi", "chirashi"], ["いつ", "when", "itsu"], ["はじめて", "for the first time", "hajimete"],
  ["たべる", "to eat", "taberu"], ["しょうがくせい", "elementary-school student", "shougakusei"],
  ["とき", "time; when", "toki"], ["アメリカ", "America", "amerika"], ["おかあさん", "mother", "okaasan"],
  ["つくる", "to make", "tsukuru"], ["いいえ", "no", "iie"], ["ちいさい", "small", "chiisai"],
  ["レストラン", "restaurant", "resutoran"], ["ざいりょう", "ingredients", "zairyou"], ["さしみ", "sashimi", "sashimi"],
  ["ごはん", "rice; meal", "gohan"], ["しんせん", "fresh", "shinsen"], ["おいしい", "delicious", "oishii"],
  ["おもう", "to think", "omou"], ["つぎに", "next", "tsugi ni"], ["もうひとつ", "another one", "mou hitotsu"],
  ["しょうかいする", "to introduce", "shoukai suru"], ["めんたいこ", "spicy pollock roe", "mentaiko"],
  ["パスタ", "pasta", "pasuta"], ["スケトウダラ", "pollock", "suketoudara"], ["たまご", "egg; roe", "tamago"],
  ["スパゲッティ", "spaghetti", "supagetti"], ["もう", "already", "mou"], ["からい", "spicy", "karai"],
  ["クッキングビデオ", "cooking video", "kukkingu bideo"], ["みる", "to watch; see", "miru"],
  ["このひと", "this person", "kono hito"], ["やさしい", "kind; nice", "yasashii"],
  ["りょうり", "cooking", "ryouri"], ["じょうず", "skilled; good at", "jouzu"],
].map(([kana, meaning, romaji]) => ({ kana, meaning, romaji, group: "Part 4 — Japanese food project", oralPart: "4" })));
const finalOralQuestions = {
  "Doushitan desu ka?": "（診察を始めます）",
  "Atama ga itain desu. Sorekara, nodo ga itain desu.": "どうしたんですか。",
  "Sou desu ka. Kaze desu ne.": "あたまがいたいんです。それから、のどがいたいんです。",
  "Ashita shiken ga arimasu ga, kurasu o yasunda hou ga ii desu ka?": "そうですか。かぜですね。",
  "Mochiron, sou shite kudasai.": "あしたしけんがありますが、クラスを休んだほうがいいですか。",
  "Sorekara, kusuri o nonda hou ga ii desu ka?": "もちろん、そうしてください。",
  "Hai.": "それから、くすりを飲んだほうがいいですか。",
  "Kariforunia shuu no Ookurando desu.": "しゅっしんはどこですか。",
  "Basu de ikimasu.": "オークランドからサンフランシスコまでどうやって行きますか。",
  "Ichijikan gurai kakarimasu.": "どのぐらいかかりますか。",
  "Geemu o shitari, jimu ni ittari suru tsumori desu.": "ふゆ休みは、オークランドで何をするつもりですか。",
  "Sensei no shusshin wa doko desu ka?": "先生にしゅっしんを聞きましょう。",
  "Donna tokoro desu ka?": "先生のふるさとについて、もう一つ質問しましょう。",
  "Hai, sakana o tabemasu.": "さかなを食べますか。",
  "Hai, niku o tabemasu.": "にくを食べますか。",
  "Sensei wa sakana to niku to dochira no hou ga suki desu ka?": "先生に、さかなとにくのどちらが好きか聞きましょう。",
  "Chirashi ga ichiban suki desu.": "日本りょうりを食べたことがありますね。日本りょうりの中で何が一ばん好きですか。",
  "Sensei wa nihon ryouri no naka de nani ga ichiban suki desu ka?": "先生に、好きな日本りょうりを聞きましょう。",
  "Chirashi desu.": "好きな日本りょうりは何ですか。",
  "Shougakusei no toki, hajimete tabemashita.": "それはいつはじめて食べましたか。",
  "Amerika de tabemashita.": "どの国で食べましたか。",
  "Iie, haha wa tsukurimasen deshita. Chiisai resutoran de tabemashita.": "お母さんが作りましたか。",
  "Sashimi to gohan desu.": "そのざいりょうは何ですか。",
  "Shinsen de, oishii to omoimashita.": "それを食べて、どうでしたか。",
  "Mentaiko pasuta o shoukai shimashita.": "次に、もう一つ何をしょうかいしましたか。",
  "Suketoudara no tamago to supagetti desu.": "そのざいりょうは何ですか。",
  "Hai, mou tabemashita.": "それをもう食べましたか。",
  "Karakute, oishii to omoimashita.": "それを食べて、どうでしたか。",
  "Kono hito wa yasashikute, ryouri ga jouzu da to omoimashita.": "クッキングビデオを見て、どう思いましたか。",
  "Hai, shita koto ga arimasu.": "アルバイトをしたことがありますか。",
  "Ookurando de kensetsu no shigoto o shimashita.": "じゃあ、どこで、何をしましたか。",
  "Kensetsu no shigoto wa muzukashikute, omoshiroi to omoimashita.": "どうでしたか。",
  "Konpyuuta ga suki na node, enjinia ni naritai desu.": "しょうらいどんな仕事をしたいですか。それはどうしてですか。",
};
const finalOralQuestionTranslations = {
  "Atama ga itain desu. Sorekara, nodo ga itain desu.": "What's wrong?",
  "Ashita shiken ga arimasu ga, kurasu o yasunda hou ga ii desu ka?": "I see. You have a cold.",
  "Sorekara, kusuri o nonda hou ga ii desu ka?": "Of course, please do that.",
  "Kariforunia shuu no Ookurando desu.": "Where are you from?",
  "Basu de ikimasu.": "How do you get from Oakland to San Francisco?",
  "Ichijikan gurai kakarimasu.": "How long does it take?",
  "Geemu o shitari, jimu ni ittari suru tsumori desu.": "What do you plan to do in Oakland during winter break?",
  "Sensei no shusshin wa doko desu ka?": "Ask your teacher where she is from.",
  "Donna tokoro desu ka?": "Let's ask one more question about the teacher's hometown.",
  "Hai, sakana o tabemasu.": "Do you eat fish?",
  "Hai, niku o tabemasu.": "Do you eat meat?",
  "Sensei wa sakana to niku to dochira no hou ga suki desu ka?": "Ask your teacher which she likes better, fish or meat.",
  "Chirashi ga ichiban suki desu.": "What Japanese dish do you like best?",
  "Sensei wa nihon ryouri no naka de nani ga ichiban suki desu ka?": "Ask your teacher what Japanese dish she likes best.",
  "Chirashi desu.": "What is your favorite Japanese dish?",
  "Shougakusei no toki, hajimete tabemashita.": "When did you first eat it?",
  "Amerika de tabemashita.": "In which country did you eat it?",
  "Iie, haha wa tsukurimasen deshita. Chiisai resutoran de tabemashita.": "Did your mother make it?",
  "Sashimi to gohan desu.": "What are the ingredients?",
  "Shinsen de, oishii to omoimashita.": "How was it?",
  "Mentaiko pasuta o shoukai shimashita.": "What other dish did you introduce?",
  "Suketoudara no tamago to supagetti desu.": "What are its ingredients?",
  "Hai, mou tabemashita.": "Have you eaten it already?",
  "Karakute, oishii to omoimashita.": "How was it?",
  "Kono hito wa yasashikute, ryouri ga jouzu da to omoimashita.": "What did you think of the cooking video?",
  "Hai, shita koto ga arimasu.": "Have you ever worked a part-time job?",
  "Ookurando de kensetsu no shigoto o shimashita.": "Where did you work, and what did you do?",
  "Kensetsu no shigoto wa muzukashikute, omoshiroi to omoimashita.": "How was it?",
  "Konpyuuta ga suki na node, enjinia ni naritai desu.": "What job do you want in the future, and why?",
};
const finalOralQuestionHelp = {
  "Atama ga itain desu. Sorekara, nodo ga itain desu.": {
    romaji: "Doushitan desu ka?",
    tokens: [["どう", "dou", "how"], ["した", "shita", "did; past of suru"], ["ん", "n", "asks for an explanation"], ["ですか", "desu ka", "polite question ending"]],
  },
  "Ashita shiken ga arimasu ga, kurasu o yasunda hou ga ii desu ka?": {
    romaji: "Sou desu ka. Kaze desu ne.",
    tokens: [["そう", "sou", "so / I see"], ["ですか", "desu ka", "polite acknowledgement"], ["かぜ", "kaze", "cold"], ["ですね", "desu ne", "is, isn't it?; confirmation"]],
  },
  "Sorekara, kusuri o nonda hou ga ii desu ka?": {
    romaji: "Mochiron, sou shite kudasai.",
    tokens: [["もちろん", "mochiron", "of course"], ["そう", "sou", "that way / so"], ["して", "shite", "do, te-form"], ["ください", "kudasai", "please"]],
  },
  "Kariforunia shuu no Ookurando desu.": {
    romaji: "Shusshin wa doko desu ka?",
    tokens: [["しゅっしん", "shusshin", "hometown; place of origin"], ["は", "wa", "topic marker"], ["どこ", "doko", "where"], ["ですか", "desu ka", "polite question ending"]],
  },
  "Basu de ikimasu.": {
    romaji: "Ookurando kara Sanfuranshisuko made dou yatte ikimasu ka?",
    tokens: [["オークランドから", "Ookurando kara", "from Oakland"], ["サンフランシスコまで", "Sanfuranshisuko made", "as far as San Francisco"], ["どうやって", "dou yatte", "how; by what means"], ["行きますか", "ikimasu ka", "will you go?"]],
  },
  "Ichijikan gurai kakarimasu.": {
    romaji: "Dono gurai kakarimasu ka?",
    tokens: [["どのぐらい", "dono gurai", "how long; about how much"], ["かかりますか", "kakarimasu ka", "does it take?"]],
  },
  "Geemu o shitari, jimu ni ittari suru tsumori desu.": {
    romaji: "Fuyuyasumi wa, Ookurando de nani o suru tsumori desu ka?",
    tokens: [["ふゆ休み", "fuyuyasumi", "winter break"], ["は", "wa", "topic marker"], ["オークランドで", "Ookurando de", "in Oakland"], ["何を", "nani o", "what (object)"], ["するつもりですか", "suru tsumori desu ka", "do you plan to do?"]],
  },
  "Sensei no shusshin wa doko desu ka?": {
    romaji: "Sensei ni shusshin o kikimashou.",
    tokens: [["先生に", "sensei ni", "to the teacher"], ["しゅっしんを", "shusshin o", "hometown (object)"], ["聞きましょう", "kikimashou", "let's ask"]],
  },
  "Hai, sakana o tabemasu.": {
    romaji: "Sakana o tabemasu ka?",
    tokens: [["さかなを", "sakana o", "fish (object)"], ["食べますか", "tabemasu ka", "do you eat?"]],
  },
  "Hai, niku o tabemasu.": {
    romaji: "Niku o tabemasu ka?",
    tokens: [["にくを", "niku o", "meat (object)"], ["食べますか", "tabemasu ka", "do you eat?"]],
  },
  "Sensei wa sakana to niku to dochira no hou ga suki desu ka?": {
    romaji: "Sensei ni, sakana to niku no dochira ga suki ka kikimashou.",
    tokens: [["先生に", "sensei ni", "to the teacher"], ["さかなとにくの", "sakana to niku no", "of fish and meat"], ["どちらが", "dochira ga", "which one"], ["好きか", "suki ka", "is liked"], ["聞きましょう", "kikimashou", "let's ask"]],
  },
  "Chirashi ga ichiban suki desu.": {
    romaji: "Nihon ryouri o tabeta koto ga arimasu ne. Nihon ryouri no naka de nani ga ichiban suki desu ka?",
    tokens: [["日本りょうりを", "nihon ryouri o", "Japanese food (object)"], ["食べたことがありますね", "tabeta koto ga arimasu ne", "you have eaten before, right?"], ["日本りょうりの中で", "nihon ryouri no naka de", "among Japanese dishes"], ["何が一ばん", "nani ga ichiban", "what is the most"], ["好きですか", "suki desu ka", "do you like?"]],
  },
  "Sensei wa nihon ryouri no naka de nani ga ichiban suki desu ka?": {
    romaji: "Sensei ni, suki na nihon ryouri o kikimashou.",
    tokens: [["先生に", "sensei ni", "to the teacher"], ["好きな", "suki na", "favorite"], ["日本りょうりを", "nihon ryouri o", "Japanese food (object)"], ["聞きましょう", "kikimashou", "let's ask"]],
  },
  "Hai, shita koto ga arimasu.": {
    romaji: "Arubaito o shita koto ga arimasu ka?",
    tokens: [["アルバイトを", "arubaito o", "part-time job (object)"], ["したことが", "shita koto ga", "have done experience"], ["ありますか", "arimasu ka", "do you have?"], ["したことがあります", "shita koto ga arimasu", "have done before / have experience"]],
  },
  "Ookurando de kensetsu no shigoto o shimashita.": {
    romaji: "Jaa, doko de, nani o shimashita ka?",
    tokens: [["じゃあ", "jaa", "well then"], ["どこで", "doko de", "where"], ["何を", "nani o", "what (object)"], ["しましたか", "shimashita ka", "did you do?"]],
  },
  "Kensetsu no shigoto wa muzukashikute, omoshiroi to omoimashita.": {
    romaji: "Dou deshita ka?",
    tokens: [["どう", "dou", "how"], ["でしたか", "deshita ka", "was it? (polite past question)"]],
  },
  "Konpyuuta ga suki na node, enjinia ni naritai desu.": {
    romaji: "Shourai donna shigoto o shitai desu ka? Sore wa doushite desu ka?",
    tokens: [["しょうらい", "shourai", "in the future"], ["どんな", "donna", "what kind of"], ["仕事を", "shigoto o", "job (object)"], ["したいですか", "shitai desu ka", "do you want to do?"], ["それは", "sore wa", "as for that"], ["どうして", "doushite", "why"], ["ですか", "desu ka", "polite question ending"]],
  },
  "Chirashi desu.": {
    romaji: "Suki na nihon ryouri wa nan desu ka?",
    tokens: [["好きな", "suki na", "favorite"], ["日本", "nihon", "Japan / Japanese"], ["りょうり", "ryouri", "cooking; cuisine"], ["は", "wa", "topic marker"], ["何", "nan", "what"], ["ですか", "desu ka", "polite question ending"]],
  },
  "Shougakusei no toki, hajimete tabemashita.": {
    romaji: "Sore wa itsu hajimete tabemashita ka?",
    english: "When did you first eat it?",
    tokens: [["それ", "sore", "that / it"], ["は", "wa", "topic marker"], ["いつ", "itsu", "when"], ["はじめて", "hajimete", "for the first time"], ["食べました", "tabemashita", "ate"], ["か", "ka", "question marker"]],
  },
  "Amerika de tabemashita.": {
    romaji: "Dono kuni de tabemashita ka?",
    tokens: [["どの", "dono", "which"], ["国", "kuni", "country"], ["で", "de", "where an action happens"], ["食べました", "tabemashita", "ate"], ["か", "ka", "question marker"]],
  },
  "Iie, haha wa tsukurimasen deshita. Chiisai resutoran de tabemashita.": {
    romaji: "Okaasan ga tsukurimashita ka?",
    tokens: [["お母さん", "okaasan", "mother"], ["が", "ga", "subject marker"], ["作りました", "tsukurimashita", "made"], ["か", "ka", "question marker"]],
  },
  "Sashimi to gohan desu.": {
    romaji: "Sono zairyou wa nan desu ka?",
    tokens: [["その", "sono", "that"], ["ざいりょう", "zairyou", "ingredients"], ["は", "wa", "topic marker"], ["何", "nan", "what"], ["ですか", "desu ka", "polite question ending"]],
  },
  "Shinsen de, oishii to omoimashita.": {
    romaji: "Sore o tabete, dou deshita ka?",
    tokens: [["それ", "sore", "that / it"], ["を", "o", "object marker"], ["食べて", "tabete", "eat, te-form; after eating"], ["どう", "dou", "how"], ["でしたか", "deshita ka", "was it? (polite past question)"]],
  },
  "Mentaiko pasuta o shoukai shimashita.": {
    romaji: "Tsugi ni, mou hitotsu nani o shoukai shimashita ka?",
    tokens: [["次に", "tsugi ni", "next"], ["もう一つ", "mou hitotsu", "one more"], ["何", "nani", "what"], ["を", "o", "object marker"], ["しょうかいしました", "shoukai shimashita", "introduced"], ["か", "ka", "question marker"]],
  },
  "Suketoudara no tamago to supagetti desu.": {
    romaji: "Sono zairyou wa nan desu ka?",
    tokens: [["その", "sono", "that"], ["ざいりょう", "zairyou", "ingredients"], ["は", "wa", "topic marker"], ["何", "nan", "what"], ["ですか", "desu ka", "polite question ending"]],
  },
  "Hai, mou tabemashita.": {
    romaji: "Sore o mou tabemashita ka?",
    tokens: [["それ", "sore", "that / it"], ["を", "o", "object marker"], ["もう", "mou", "already"], ["食べました", "tabemashita", "ate / have eaten"], ["か", "ka", "question marker"]],
  },
  "Karakute, oishii to omoimashita.": {
    romaji: "Sore o tabete, dou deshita ka?",
    tokens: [["それ", "sore", "that / it"], ["を", "o", "object marker"], ["食べて", "tabete", "eat, te-form; after eating"], ["どう", "dou", "how"], ["でしたか", "deshita ka", "was it? (polite past question)"]],
  },
  "Kono hito wa yasashikute, ryouri ga jouzu da to omoimashita.": {
    romaji: "Kukkingu bideo o mite, dou omoimashita ka?",
    tokens: [["クッキングビデオ", "kukkingu bideo", "cooking video"], ["を", "o", "object marker"], ["見て", "mite", "watch, te-form; after watching"], ["どう", "dou", "how / what"], ["思いましたか", "omoimashita ka", "what did you think? (polite past question)"]],
  },
  "Donna tokoro desu ka?": {
    romaji: "Sensei no furusato ni tsuite, mou hitotsu shitsumon shimashou.",
    english: "Let's ask one more question about the teacher's hometown.",
    tokens: [["先生の", "sensei no", "teacher's"], ["ふるさと", "furusato", "hometown"], ["について", "ni tsuite", "about / regarding"], ["もう一つ", "mou hitotsu", "one more"], ["質問", "shitsumon", "question"], ["しましょう", "shimashou", "let's do"]],
  },
};
const finalOralAnswerTokens = {
  "Atama ga itain desu. Sorekara, nodo ga itain desu.": [["あたま", "atama", "head"], ["が", "ga", "subject marker"], ["いたいんです", "itain desu", "hurts (explanatory)"], ["それから", "sorekara", "also / and then"], ["のど", "nodo", "throat"]],
  "Ashita shiken ga arimasu ga, kurasu o yasunda hou ga ii desu ka?": [["あした", "ashita", "tomorrow"], ["しけん", "shiken", "exam"], ["がありますが", "ga arimasu ga", "I have, but"], ["クラスを", "kurasu o", "class (object)"], ["休んだほうが", "yasunda hou ga", "skipping would be better"], ["いいですか", "ii desu ka", "would be good? / should I?"]],
  "Sorekara, kusuri o nonda hou ga ii desu ka?": [["それから", "sorekara", "also"], ["くすりを", "kusuri o", "medicine (object)"], ["飲んだほうが", "nonda hou ga", "taking would be better"], ["いいですか", "ii desu ka", "should I?"]],
  "Kariforunia shuu no Ookurando desu.": [["カリフォルニア州", "Kariforunia shuu", "California State"], ["の", "no", "links to Oakland"], ["オークランド", "Ookurando", "Oakland"], ["です", "desu", "is"]],
  "Basu de ikimasu.": [["バス", "basu", "bus"], ["で", "de", "by / using"], ["行きます", "ikimasu", "go"]],
  "Ichijikan gurai kakarimasu.": [["一時間", "ichijikan", "one hour"], ["ぐらい", "gurai", "about"], ["かかります", "kakarimasu", "takes (time)"]],
  "Geemu o shitari, jimu ni ittari suru tsumori desu.": [["ゲームを", "geemu o", "games (object)"], ["したり", "shitari", "do things such as playing"], ["ジムに", "jimu ni", "to the gym"], ["行ったり", "ittari", "do things such as going"], ["するつもりです", "suru tsumori desu", "plan to do"]],
  "Sensei no shusshin wa doko desu ka?": [["先生の", "sensei no", "teacher's"], ["しゅっしんは", "shusshin wa", "as for hometown"], ["どこですか", "doko desu ka", "where is it?"]],
  "Donna tokoro desu ka?": [["どんな", "donna", "what kind of"], ["ところ", "tokoro", "place"], ["ですか", "desu ka", "is it?"]],
  "Hai, sakana o tabemasu.": [["はい", "hai", "yes"], ["さかなを", "sakana o", "fish (object)"], ["食べます", "tabemasu", "eat"]],
  "Hai, niku o tabemasu.": [["はい", "hai", "yes"], ["にくを", "niku o", "meat (object)"], ["食べます", "tabemasu", "eat"]],
  "Sensei wa sakana to niku to dochira no hou ga suki desu ka?": [["先生は", "sensei wa", "as for teacher"], ["さかなとにくと", "sakana to niku to", "fish and meat"], ["どちらの方", "dochira no hou", "which option"], ["が好きですか", "ga suki desu ka", "do you like?"]],
  "Chirashi ga ichiban suki desu.": [["ちらし", "chirashi", "chirashi sushi"], ["が", "ga", "preferred-item marker"], ["一ばん", "ichiban", "the most"], ["好きです", "suki desu", "like"]],
  "Sensei wa nihon ryouri no naka de nani ga ichiban suki desu ka?": [["先生は", "sensei wa", "as for teacher"], ["日本りょうりの中で", "nihon ryouri no naka de", "among Japanese dishes"], ["何が", "nani ga", "what"], ["一ばん好きですか", "ichiban suki desu ka", "do you like best?"]],
  "Chirashi desu.": [["ちらし", "chirashi", "chirashi sushi"], ["です", "desu", "is"]],
  "Shougakusei no toki, hajimete tabemashita.": [["小学生", "shougakusei", "elementary-school student"], ["の時", "no toki", "when I was"], ["はじめて", "hajimete", "for the first time"], ["食べました", "tabemashita", "ate"]],
  "Amerika de tabemashita.": [["アメリカ", "Amerika", "America"], ["で", "de", "where the action happened"], ["食べました", "tabemashita", "ate"]],
  "Iie, haha wa tsukurimasen deshita. Chiisai resutoran de tabemashita.": [["いいえ", "iie", "no"], ["母は", "haha wa", "as for my mother"], ["作りませんでした", "tsukurimasen deshita", "did not make"], ["小さい", "chiisai", "small"], ["レストランで", "resutoran de", "at a restaurant"], ["食べました", "tabemashita", "ate"]],
  "Sashimi to gohan desu.": [["さしみ", "sashimi", "sashimi"], ["と", "to", "and"], ["ごはん", "gohan", "rice"], ["です", "desu", "is"]],
  "Shinsen de, oishii to omoimashita.": [["しんせんで", "shinsen de", "fresh and"], ["おいしい", "oishii", "delicious"], ["と", "to", "thought-content marker"], ["思いました", "omoimashita", "I thought"]],
  "Mentaiko pasuta o shoukai shimashita.": [["めんたいこ", "mentaiko", "spicy pollock roe"], ["パスタを", "pasuta o", "pasta (object)"], ["しょうかいしました", "shoukai shimashita", "introduced"]],
  "Suketoudara no tamago to supagetti desu.": [["スケトウダラの", "suketoudara no", "pollock's"], ["たまご", "tamago", "eggs / roe"], ["と", "to", "and"], ["スパゲッティ", "supagetti", "spaghetti"], ["です", "desu", "is"]],
  "Hai, mou tabemashita.": [["はい", "hai", "yes"], ["もう", "mou", "already"], ["食べました", "tabemashita", "ate / have eaten"]],
  "Karakute, oishii to omoimashita.": [["からくて", "karakute", "spicy and"], ["おいしい", "oishii", "delicious"], ["と", "to", "thought-content marker"], ["思いました", "omoimashita", "I thought"]],
  "Kono hito wa yasashikute, ryouri ga jouzu da to omoimashita.": [["この人は", "kono hito wa", "as for this person"], ["やさしくて", "yasashikute", "kind and"], ["りょうりが", "ryouri ga", "cooking"], ["じょうずだ", "jouzu da", "is skilled"], ["と思いました", "to omoimashita", "I thought"]],
  "Hai, shita koto ga arimasu.": [
    ["はい", "hai", "yes"], ["した", "shita", "did (past of suru)"],
    ["こと", "koto", "experience / thing"], ["が", "ga", "marks the experience"],
    ["あります", "arimasu", "exists / have"],
  ],
  "Ookurando de kensetsu no shigoto o shimashita.": [
    ["オークランド", "Ookurando", "Oakland"], ["で", "de", "place where the action happens"],
    ["けんせつ", "kensetsu", "construction"], ["の", "no", "links construction to work"],
    ["仕事", "shigoto", "job / work"], ["を", "o", "object marker"], ["しました", "shimashita", "did"],
  ],
  "Kensetsu no shigoto wa muzukashikute, omoshiroi to omoimashita.": [["建設の仕事は", "kensetsu no shigoto wa", "as for construction work"], ["むずかしくて", "muzukashikute", "difficult and"], ["おもしろい", "omoshiroi", "interesting"], ["と", "to", "thought-content marker"], ["思いました", "omoimashita", "I thought"]],
  "Konpyuuta ga suki na node, enjinia ni naritai desu.": [["コンピューターが", "konpyuuta ga", "computer(s) (liked thing)"], ["好きなので", "suki na node", "because I like"], ["エンジニアに", "enjinia ni", "an engineer"], ["なりたいです", "naritai desu", "want to become"]],
};

const writingPart2Tokens = {
  "Tanaka-san": [["田中さん", "Tanaka-san", "Dear Tanaka / Mr. or Ms. Tanaka"]],
  "Ohayou gozaimasu.": [["おはようございます", "ohayou gozaimasu", "good morning (polite)"]],
  "Kyou wa chuutaa sesshon ni ikimasen.": [
    ["今日", "kyou", "today"], ["は", "wa", "as for (topic marker)"],
    ["チューターセッション", "chuutaa sesshon", "tutoring session"], ["に", "ni", "to (destination particle)"],
    ["いきません", "ikimasen", "will not go"],
  ],
  "Atama ga itain desu. Soreni, nodo mo itain desu.": [
    ["あたま", "atama", "head"], ["が", "ga", "subject marker"], ["いたいんです", "itain desu", "hurts (explanatory)"],
    ["それに", "soreni", "additionally / besides"], ["のども", "nodo mo", "throat too"], ["いたいんです", "itain desu", "hurts (explanatory)"],
  ],
  "Sorede, kyou wa gakkou o yasumu tsumori desu.": [
    ["それで", "sorede", "therefore / so"], ["今日", "kyou", "today"], ["は", "wa", "as for (topic marker)"],
    ["学校を", "gakkou o", "school (object)"], ["休むつもりです", "yasumu tsumori desu", "intend to take off / miss"],
  ],
  "Demo, raishuu wa gakkou ni ikimasu.": [
    ["でも", "demo", "however / but"], ["らいしゅうは", "raishuu wa", "as for next week"],
    ["学校に", "gakkou ni", "to school"], ["いきます", "ikimasu", "will go"],
  ],
  "Hontou ni sumimasen.": [
    ["ほんとうに", "hontou ni", "truly / very"], ["すみません", "sumimasen", "I am sorry"],
  ],
  "Arekusu yori.": [
    ["アレクス", "Arekusu", "Alex"], ["より", "yori", "from"],
  ],
};
function configureOralParts() {
  const parts = oralLessonParts[lessonSelect.value] || [];
  oralChecks.forEach((input, index) => {
    const part = parts[index];
    const label = input.closest("label");
    label.hidden = !part;
    if (part) {
      input.value = part.value;
      label.replaceChildren(input, document.createTextNode(` ${part.label}`));
    }
  });
}
const grammarParts = document.querySelector("#grammar-parts");
const grammarChecks = [...grammarParts.querySelectorAll("input")];
const selectedGrammarParts = () => grammarChecks.filter(input => input.checked).map(input => input.value);
function filterGrammarParts(cards, selected) {
  return cards.filter(card => selected.includes(card.topic?.match(/^Part (\d+)\b/)?.[1]));
}
const writingFinalParts = document.querySelector("#writing-final-parts");
const writingFinalChecks = [...writingFinalParts.querySelectorAll("input")];
const selectedWritingFinalParts = () => writingFinalChecks.filter(input => input.checked).map(input => input.value);
const writingFinalKanjiSectionField = document.querySelector("#writing-final-kanji-section-field");
const writingFinalKanjiSectionSelect = document.querySelector("#writing-final-kanji-section");
const writingFinalKatakanaSectionField = document.querySelector("#writing-final-katakana-section-field");
const writingFinalKatakanaSectionSelect = document.querySelector("#writing-final-katakana-section");
function writingFinalSection(card) {
  if (card.topic?.startsWith("Part 2")) return "part2";
  if (card.topic?.startsWith("Writing 4")) return "restaurant";
  if (card.topic?.startsWith("Writing 5")) return "writing5";
  if (card.topic?.startsWith("Writing 6")) return "writing6";
  return "";
}
const reviewParts = document.querySelector("#review-parts");
const reviewChecks = [...reviewParts.querySelectorAll(":scope > label input")];
const selectedReviewGroups = () => reviewChecks.filter(input => input.checked).map(input => input.value);
const familyChecks = [...document.querySelectorAll("#family-topics input")];
const familyParent = reviewChecks.find(input => input.value === "Lesson 2 — Family letter");
const selectedFamilyTopics = () => familyChecks.filter(input => input.checked).map(input => input.value);
function syncFamilyParent() {
  const count = selectedFamilyTopics().length;
  familyParent.checked = count > 0;
  familyParent.indeterminate = count > 0 && count < familyChecks.length;
}
let practicedTopics = [];
let practicedGroups = [];
let pendingFullAnswer = null;
let masteredSegments = new Set();
const hintsSelect = document.querySelector("#hints");
const showKatakanaSelect = document.querySelector("#show-katakana");
const startButton = document.querySelector("#start-button");
const restartButton = document.querySelector("#restart-button");
const answerForm = document.querySelector("#answer-form");
const answerInput = document.querySelector("#answer");
const meaningChoices = document.querySelector("#meaning-choices");
let choicePool = [];
let sequentialOral = false;
let cramRemaining = [];
let cramBatch = 0;
let cramMastered = 0;
const cardKey = card => card.id || card.romaji;
const readingAnswers = document.querySelector("#reading-answers");
const hintButton = document.querySelector("#hint-button");
const retryButton = document.querySelector("#retry-button");
const checkButton = document.querySelector("#check");
const questionLabel = document.querySelector("#question-label");
const promptLabel = document.querySelector("#prompt-label");
const promptWord = document.querySelector("#prompt-word");
const promptRomaji = document.querySelector("#prompt-romaji");
const listenButton = document.querySelector("#listen-button");
const result = document.querySelector("#result");
const resultStatus = document.querySelector("#result-status");
const correction = document.querySelector("#correction");
const progress = document.querySelector("#progress");
const message = document.querySelector("#message");
const scorePercent = document.querySelector("#score-percent");
const scoreDetails = document.querySelector("#score-details");
const wordChart = document.querySelector("#word-chart");
const historyTitle = document.querySelector("#history-title");
const historySummary = document.querySelector("#history-summary");
const missedWords = document.querySelector("#missed-words");
const runHistory = document.querySelector("#run-history");
const SELECTED_LESSON_KEY = "kotoba-cards:selected-lesson";
const SETTINGS_KEY = "kotoba-cards:settings";
const BROWSER_HISTORY_KEY = "kotoba-cards:history";
const staticSite = window.KOTOBA_STATIC === true;
const lessonUrl = filename => staticSite
  ? (filename ? `/data/${encodeURIComponent(filename)}.json` : "/data/lessons.json")
  : (filename ? `/api/lessons/${encodeURIComponent(filename)}` : "/api/lessons");

const lesson11IndividualKanji = [
  ["手", "hand", "しゅ|て"], ["紙", "paper", "がみ"], ["好", "like; favorite", "す"],
  ["近", "near", "きん|ちか"], ["明", "bright", "めい|あか"], ["病", "ill; sick", "びょう"],
  ["院", "institution", "いん"], ["映", "reflect; project", "えい"], ["画", "picture", "が"],
  ["歌", "song; sing", "か|うた"], ["市", "city", "し"], ["所", "place", "じょ|ところ"],
  ["勉", "make an effort", "べん"], ["強", "strong", "きょう"],
  ["有", "have; exist", "ゆう"], ["旅", "travel", "りょ"],
].map(([romaji, meaning, kana]) => ({ romaji, meaning, kana, kind: "kanji" }));

const lesson10IndividualKanji = [
  ["住", "live; reside", "す"], ["正", "correct", "しゅう"], ["年", "year", "ねん|とし"],
  ["売", "sell", "う"], ["買", "buy", "か"], ["町", "town", "まち"],
  ["長", "long", "なが"], ["道", "road; way", "みち"], ["雪", "snow", "ゆき"],
  ["立", "stand", "た"], ["自", "self", "じ"], ["夜", "night", "よる"],
  ["朝", "morning", "あさ"], ["持", "hold", "も"],
].map(([romaji, meaning, kana]) => ({ romaji, meaning, kana, kind: "kanji" }));

const individualKanjiDecks = {
  "lesson10-kanji-vocabulary.csv": lesson10IndividualKanji,
  "lesson11-kanji-vocabulary.csv": lesson11IndividualKanji,
};

let sentenceCorrectTokens = 0;
let sentenceTotalTokens = 0;
let sourceCards = [];
let cards = [];
let index = 0;
let targetLoops = 1;
let studyMode = "removal";
let direction = "english-romaji";
let correctAnswers = 0;
let hintedAnswers = 0;
let attempts = 0;
let wordStats = {};
let advancing = false;
let waitingForContinue = false;
let pendingCorrect = false;
let redoOutcome = null;
let advanceTimer = null;
let history = [];
let historySaved = false;
let hintsEnabled = false;
let hintsMode = "off";
let hintLevel = 0;
let hintUsedForCurrent = false;
let fullHintUsedForCurrent = false;
let japaneseSpeechText = "";
let japaneseAudioSource = "";
let japaneseAudioPlayer = null;
let lastAutoPlayedAudioCard = "";
const preloadedJapaneseAudio = new Map();

function preloadJapaneseAudio(source) {
  if (!source || preloadedJapaneseAudio.has(source)) return;
  const audio = new Audio(source);
  audio.preload = "auto";
  preloadedJapaneseAudio.set(source, audio);
}

function japaneseTextForSpeech(card, fields) {
  // Final oral practice should play the teacher's Japanese question, not its English translation.
  if (lessonSelect.value === "final-oral.csv" && card.question) return card.question;
  // Other cards use their Japanese spelling where one is available.
  return card.original || card.kana || (/[぀-ヿ㐀-鿿]/u.test(fields.prompt) ? fields.prompt : "");
}

function playJapanese() {
  if (!japaneseSpeechText) {
    message.textContent = "There is no Japanese text to play on this card.";
    return;
  }
  // Final Oral uses bundled tracks, so it works after the site itself has loaded.
  // Other lessons retain the streamed fallback until their audio is bundled too.
  window.speechSynthesis?.cancel();
  japaneseAudioPlayer?.pause();
  const source = japaneseAudioSource || `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ja&q=${encodeURIComponent(japaneseSpeechText)}`;
  japaneseAudioPlayer = preloadedJapaneseAudio.get(source)?.cloneNode(true) || new Audio(source);
  japaneseAudioPlayer.preload = "auto";
  japaneseAudioPlayer.onplaying = () => {
    listenButton.textContent = "🔊 Playing Japanese…";
    message.textContent = "";
  };
  japaneseAudioPlayer.onended = () => { listenButton.textContent = "🔊 Listen in Japanese"; };
  japaneseAudioPlayer.onerror = () => {
    listenButton.textContent = "🔊 Listen in Japanese";
    message.textContent = japaneseAudioSource
      ? "The bundled Japanese audio could not load. Refresh the page and try again."
      : "Japanese audio could not load. Check your internet connection and try again.";
  };
  japaneseAudioPlayer.play().catch(() => {
    listenButton.textContent = "🔊 Listen in Japanese";
    message.textContent = "Japanese audio could not start. Tap the button again to allow audio.";
  });
}

function saveSettings() {
  try {
    const settings = Object.fromEntries(
      [modeSelect, wordSetSelect, loopsSelect, shuffleSelect, hintsSelect, showKatakanaSelect, kanjiStudyModeSelect, katakanaStudyModeSelect, oralPracticeModeSelect, showQuestionRomajiSelect, writingFinalKanjiSectionSelect, writingFinalKatakanaSectionSelect].map(select => [select.id, select.value])
    );
    settings.wrongRangeStart = wrongRangeStart.value;
    settings.wrongRangeEnd = wrongRangeEnd.value;
    settings.grammarParts = selectedGrammarParts();
    settings.writingFinalParts = selectedWritingFinalParts();
    settings.oralParts = selectedOralParts();
    settings.reviewGroups = selectedReviewGroups();
    settings.familyTopics = selectedFamilyTopics();
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch { /* Keep working when browser storage is disabled. */ }
}

function restoreSettings() {
  try {
    window.localStorage.removeItem("kotoba-cards:active-session");
    const settings = JSON.parse(window.localStorage.getItem(SETTINGS_KEY)) || {};
    if (Array.isArray(settings.grammarParts)) grammarChecks.forEach(input => { input.checked = settings.grammarParts.includes(input.value); });
    if (Array.isArray(settings.writingFinalParts)) writingFinalChecks.forEach(input => { input.checked = settings.writingFinalParts.includes(input.value); });
    if (Array.isArray(settings.oralParts)) oralChecks.forEach(input => { input.checked = settings.oralParts.includes(input.value); });
    const savedGroups = Array.isArray(settings.reviewGroups) ? settings.reviewGroups
      : settings["review-part"] && settings["review-part"] !== "all" ? [settings["review-part"]] : null;
    if (savedGroups) reviewChecks.forEach(input => { input.checked = savedGroups.includes(input.value) || input.value === "Lesson 1 — Directions" && savedGroups.includes("Lesson 1 — Grammar"); });
    familyChecks.forEach(input => { input.checked = Array.isArray(settings.familyTopics)
      ? familyParent.checked && settings.familyTopics.includes(input.value) : familyParent.checked; });
    syncFamilyParent();
    [modeSelect, wordSetSelect, loopsSelect, shuffleSelect, hintsSelect, showKatakanaSelect, kanjiStudyModeSelect, katakanaStudyModeSelect, oralPracticeModeSelect, showQuestionRomajiSelect, writingFinalKanjiSectionSelect, writingFinalKatakanaSectionSelect].forEach(select => {
      if ([...select.options].some(option => option.value === settings[select.id])) {
        select.value = settings[select.id];
      }
    });
    if (/^\d+$/.test(settings.wrongRangeStart || "")) wrongRangeStart.value = settings.wrongRangeStart;
    if (/^\d+$/.test(settings.wrongRangeEnd || "")) wrongRangeEnd.value = settings.wrongRangeEnd;
    syncWrongRangeField();
  } catch { /* Use defaults when saved settings are unavailable. */ }
  restoreShuffle();
  showKatakanaSelect.disabled = lessonSelect.value === "lesson11-katakana.json";
  if (showKatakanaSelect.disabled) showKatakanaSelect.value = "no";
  modeSelect.dispatchEvent(new Event("change"));
}

function savedLessonSelection() {
  try {
    return window.localStorage.getItem(SELECTED_LESSON_KEY);
  } catch {
    return null;
  }
}

function saveLessonSelection(lesson) {
  try {
    window.localStorage.setItem(SELECTED_LESSON_KEY, lesson);
  } catch {
    // The app still works when browser storage is disabled.
  }
}

function restoreShuffle() {
  const oral = isOralLesson(lessonSelect.value);
  let saved = null;
  try {
    saved = localStorage.getItem(`kotoba-cards:shuffle:${lessonSelect.value}`);
    if (!saved && !oral) saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}").shuffle;
  } catch { /* Use the lesson default. */ }
  shuffleSelect.value = ["yes", "no"].includes(saved) ? saved : oral ? "no" : "yes";
  document.querySelector("#oral-order-help").hidden = !oral;
}

function selectLessonDirection() {
  grammarParts.hidden = lessonSelect.value !== "lesson9-10-grammar.json";
  const kanjiDeck = individualKanjiDecks[lessonSelect.value];
  const isIndividualKanji = Boolean(kanjiDeck) && kanjiStudyModeSelect.value === "characters";
  const isKanjiWordMemorization = Boolean(kanjiDeck) && kanjiStudyModeSelect.value === "memorize";
  const isKatakanaWordLesson = ["lesson8-1-katakana.csv", "lesson9-katakana.json", "lesson11-katakana.json"].includes(lessonSelect.value);
  const isKatakanaWordMemorization = isKatakanaWordLesson && katakanaStudyModeSelect.value === "memorize";
  const isKatakanaHiraganaPractice = isKatakanaWordLesson && katakanaStudyModeSelect.value === "hiragana";
  const isKatakanaSymbolPractice = isKatakanaWordLesson && katakanaStudyModeSelect.value === "symbols";
  kanjiStudyModeField.hidden = !kanjiDeck;
  katakanaStudyModeField.hidden = !isKatakanaWordLesson;
  document.querySelector("#katakana-display-field").hidden = isKatakanaWordMemorization || isKatakanaSymbolPractice;
  document.querySelector("#furigana-setting").hidden = lessonSelect.value !== "lesson9-10-grammar.json";
  restoreShuffle();
  const isVocabulary = ["midterm-vocabulary.json", "lesson9-10-quiz-vocab.json"].includes(lessonSelect.value);
  const isFinalOral = lessonSelect.value === "final-oral.csv";
  const isWritingFinal = lessonSelect.value === "writing-final.csv";
  const isWritingFinalKanji = lessonSelect.value === "writing-final-kanji.json";
  const isWritingFinalKatakana = lessonSelect.value === "writing-final-katakana.json";
  if (isWritingFinalKatakana) document.querySelector("#katakana-display-field").hidden = true;
  const isReview = ["lesson8-review.json", "midterm-part2.csv"].includes(lessonSelect.value);
  reviewParts.hidden = !isReview;
  writingFinalParts.hidden = !isWritingFinal;
  writingFinalKanjiSectionField.hidden = !isWritingFinalKanji;
  writingFinalKatakanaSectionField.hidden = !isWritingFinalKatakana;
  configureOralParts();
  oralParts.hidden = !isOralLesson(lessonSelect.value);
  oralPracticeModeField.hidden = lessonSelect.value !== "final-oral.csv";
  questionRomajiField.hidden = true;
  const previousDirection = directionSelect.value;
  directionSelect.replaceChildren(...directionOptions.filter(option =>
    (isWritingFinal ? option.value === "english-romaji"
      : isWritingFinalKanji ? option.value === "kanji-word-romaji"
      : isWritingFinalKatakana ? option.value === "katakana-romaji"
      : isFinalOral ? ["oral-japanese", "oral-question-romaji", "oral-audio"].includes(option.value)
      : isVocabulary ? ["english-romaji", "meaning-choice"].includes(option.value) : option.value !== "meaning-choice") &&
    (!["lesson5.csv", "lesson6.csv", "lesson7-kanji.csv", "lesson9-kanji.csv"].includes(lessonSelect.value) && !isIndividualKanji || ["kanji-romaji", "kanji-readings", "kanji-english", "english-romaji", "kana-romaji", "kanji-writing"].includes(option.value))
  ));
  directionSelect.value = [...directionSelect.options].some(option => option.value === previousDirection) ? previousDirection : "english-romaji";
  directionSelect.disabled = ["writing-final.csv", "writing-final-kanji.json", "writing-final-katakana.json", "lesson9-10-grammar.json", "midterm-oral.csv", "learn-kanji.csv", "learn-katakana.csv", "lesson7-sentences.csv", "lesson8-sentences.csv", "midterm-part2.csv", "lesson8-letter.csv", "lesson8-routine.csv", "lesson8-skills.csv", "lesson8-clothing.csv", "midterm-directions.csv", "lesson8-review.json", "lesson8-1-katakana.csv", "lesson9-katakana.json", "lesson11-katakana.json"].includes(lessonSelect.value);
  if (isKatakanaWordLesson) {
    directionSelect.value = isKatakanaWordMemorization ? "katakana-romaji"
      : isKatakanaHiraganaPractice ? "kana-romaji"
        : isKatakanaSymbolPractice ? "katakana-romaji" : "english-romaji";
  } else if (isFinalOral) {
    directionSelect.value = "oral-japanese";
  } else if (isWritingFinalKanji) {
    directionSelect.value = "kanji-word-romaji";
  } else if (isWritingFinalKatakana) {
    directionSelect.value = "katakana-romaji";
  } else if (["lesson9-10-grammar.json", "lesson7-sentences.csv", "lesson8-sentences.csv", "midterm-part2.csv", "lesson8-letter.csv", "lesson8-routine.csv", "lesson8-skills.csv", "lesson8-clothing.csv", "midterm-directions.csv", "lesson8-review.json"].includes(lessonSelect.value) || isOralLesson(lessonSelect.value)) {
    directionSelect.value = "english-romaji";
  } else if (lessonSelect.value === "learn-kanji.csv") {
    directionSelect.value = "kanji-romaji";
  } else if (lessonSelect.value === "learn-katakana.csv") {
    directionSelect.value = "katakana-romaji";
  } else if (["lesson4.csv", "lesson5.csv", "lesson6.csv", "lesson7-kanji.csv", "lesson9-kanji.csv"].includes(lessonSelect.value) || isIndividualKanji) {
    directionSelect.value = "kanji-readings";
  } else if (["lesson4-2.csv", "lesson9-kanji-vocabulary.csv", "lesson10-kanji-vocabulary.csv", "lesson11-kanji-vocabulary.csv"].includes(lessonSelect.value)) {
    directionSelect.value = "kanji-word-romaji";
  } else if (directionSelect.value.startsWith("kanji-") || directionSelect.value === "katakana-romaji") {
    directionSelect.value = "english-romaji";
  }
  try {
    const savedDirection = window.localStorage.getItem(`kotoba-cards:direction:${lessonSelect.value}`);
    if (!directionSelect.disabled && [...directionSelect.options].some(option => option.value === savedDirection)) {
      directionSelect.value = savedDirection;
    }
  } catch { /* Keep the default when browser storage is disabled. */ }
  if (isKanjiWordMemorization) {
    directionSelect.value = "kanji-word-romaji";
    directionSelect.disabled = true;
  }
  if (isKatakanaWordMemorization) {
    directionSelect.value = "katakana-romaji";
    directionSelect.disabled = true;
  }
  if (isKatakanaHiraganaPractice) {
    directionSelect.value = "kana-romaji";
    directionSelect.disabled = true;
  }
  if (isKatakanaSymbolPractice) {
    directionSelect.value = "katakana-romaji";
    directionSelect.disabled = true;
  }
}

function showScreen(screen) {
  homeScreen.hidden = screen !== "home";
  studyScreen.hidden = screen !== "study";
  scoreScreen.hidden = screen !== "score";
  homeButton.hidden = screen === "home";
  window.scrollTo({ top: 0, behavior: "instant" });
}

function normalize(value) {
  return value.trim().toLocaleLowerCase().replace(/[āīūēō]/g, c => ({ā:"aa", ī:"ii", ū:"uu", ē:"ee", ō:"ou"})[c]).replace(/[\s.,!?;:'"()~〜～-]+/g, "");
}

function matchesRomajiAnswer(supplied, expected) {
  if (normalize(supplied) === normalize(expected)) return true;
  // A placeholder's leading particle may be omitted when recalling the phrase.
  const phrase = expected.replace(/^\s*[~〜～]\s*(?:o|wo|ni|to|ga|de|e|wa)\s+/i, "");
  return normalize(phrase) !== "" && normalize(supplied) === normalize(phrase);
}

function hiraganaToRomaji(value) {
  const kana = {
    あ: "a", い: "i", う: "u", え: "e", お: "o",
    か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
    が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
    さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
    ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
    た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
    だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
    な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
    は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
    ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
    ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
    ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
    や: "ya", ゆ: "yu", よ: "yo",
    ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
    わ: "wa", を: "wo", ん: "n",
  };
  const combined = {き: "ky", ぎ: "gy", し: "sh", じ: "j", ち: "ch", ぢ: "j",
    に: "ny", ひ: "hy", び: "by", ぴ: "py", み: "my", り: "ry"};
  return (value.match(/[きぎしじちぢにひびぴみり][ゃゅょ]|./gu) || []).map(part =>
    part.length === 2 ? combined[part[0]] + ({ゃ: "a", ゅ: "u", ょ: "o"})[part[1]]
      : kana[part] || part
  ).join("");
}

function usesReadingFields(card) {
  return card.kind === "kanji" && !["kanji-english", "english-kana", "kanji-writing"].includes(direction);
}

function directionFields(card) {
  if (studyMode === "cram") return {prompt: card.meaning, answer: card.romaji,
    label: "Quiz cram · English → Romaji", instruction: "Type the word in romaji"};
  if (card.kind === "midterm-vocabulary") {
    return direction === "meaning-choice"
      ? {prompt: card.romaji, answer: card.meaning, label: `${card.group} · Vocabulary meanings`,
         instruction: "What does this word or phrase mean? Choose one answer."}
      : {prompt: card.meaning, answer: card.romaji, label: `${card.group} · Vocabulary`,
         instruction: "Type this word or phrase in romaji"};
  }
  if (direction === "kanji-writing") {
    return {prompt: `${card.kana.split("|").join(" · ")} (${card.meaning})`, answer: card.romaji,
      label: "Write kanji", instruction: "Draw the kanji, then compare it with the answer"};
  }
  if (card.kind === "katakana" && ["lesson8-1-katakana.csv", "lesson9-katakana.json", "lesson11-katakana.json"].includes(lessonSelect.value) && katakanaStudyModeSelect.value !== "symbols") {
    const katakanaMemorization = katakanaStudyModeSelect.value === "memorize"
      && ["lesson8-1-katakana.csv", "lesson9-katakana.json", "lesson11-katakana.json"].includes(lessonSelect.value);
    const katakanaHiraganaPractice = katakanaStudyModeSelect.value === "hiragana"
      && ["lesson8-1-katakana.csv", "lesson9-katakana.json", "lesson11-katakana.json"].includes(lessonSelect.value);
    if (katakanaHiraganaPractice) {
      return {prompt: card.kana.replace(/[ァ-ヶ]/g, character => String.fromCharCode(character.charCodeAt(0) - 0x60)),
        answer: card.romaji, label: "Hiragana reading → Romaji",
        instruction: "Type this word's reading in romaji"};
    }
    const katakanaDisplay = katakanaMemorization ? "only"
      : lessonSelect.value === "lesson11-katakana.json" ? "no" : showKatakanaSelect.value;
    const showKatakana = katakanaDisplay !== "no";
    return {prompt: katakanaDisplay === "only" ? card.kana
      : showKatakana ? `${card.kana} ${card.meaning}` : card.meaning,
      answer: card.romaji, label: showKatakana ? "Katakana → Romaji" : "English → Romaji",
      instruction: "Type this word in romaji"};
  }
  if (card.kind === "reading-word") {
    return {prompt: card.spelling, answer: card.romaji, label: "Japanese → Romaji", instruction: "Type this word’s reading in romaji"};
  }
  if (lessonSelect.value === "final-oral.csv" && card.question) {
    const romajiQuestion = direction === "oral-question-romaji";
    const audioQuestion = direction === "oral-audio";
    return {
      prompt: audioQuestion ? "" : romajiQuestion ? card.questionRomaji || card.question : card.question,
      answer: card.romaji,
      label: [card.group || "Final Oral Review", audioQuestion ? "Audio question" : romajiQuestion ? "Romaji question" : "Japanese question"].filter(Boolean).join(" · "),
      instruction: audioQuestion ? "Listen, then write your response in romaji" : "Write your response in romaji",
    };
  }
  if (card.kind === "sentence") {
    return {prompt: lessonSelect.value === "writing-final.csv" ? card.meaning : card.prompt || card.meaning, answer: card.romaji, label: [card.group || lessonSelect.selectedOptions[0]?.textContent || "Sentence practice", card.topic].filter(Boolean).join(" · "),
      instruction: card.original ? "Write the answer in romaji" : "Translate into romaji (separate words and particles with spaces)"};
  }
  if (direction === "katakana-romaji") {
    return { prompt: card.kana, answer: card.romaji, label: "Katakana → Romaji", instruction: "Write this character in romaji" };
  }
  if (direction === "kana-romaji" && ["kanji", "kanji-word"].includes(card.kind)) {
    const readings = card.kana.split("|").map(value => hiraganaToRomaji(value.trim())).filter(Boolean);
    return {
      prompt: card.kana.split("|").join(" · "),
      answer: readings.join(" · "),
      answers: readings,
      label: "Hiragana → Romaji",
      instruction: card.kind === "kanji"
        ? "Enter every romaji reading (order does not matter)"
        : "Write this word in romaji",
    };
  }
  if (direction === "kanji-romaji") {
    const readings = card.kana.split("|").map(value => hiraganaToRomaji(value.trim())).filter(Boolean);
    return {
      prompt: card.romaji,
      answer: readings.join(" · "),
      answers: readings,
      label: "Kanji → Romaji",
      instruction: card.kind === "kanji-word"
        ? "Write the full word in romaji"
        : "Enter every romaji reading (order does not matter)",
    };
  }
  if (card.kind === "kanji-word" && direction === "english-romaji") {
    return {
      prompt: card.meaning,
      answer: hiraganaToRomaji(card.kana),
      label: "Romaji word",
      instruction: "Write the full word in romaji",
    };
  }
  if (card.kind === "kanji-word" && direction === "kanji-word-romaji") {
    return {
      prompt: card.romaji,
      answer: hiraganaToRomaji(card.kana),
      label: "Kanji word",
      instruction: "Write the full word in romaji",
    };
  }
  if (card.kind === "kanji-word" && direction === "kanji-kana") {
    return {
      prompt: card.romaji,
      answer: card.kana,
      label: "Kanji word",
      instruction: "Write this word in hiragana",
    };
  }
  if (card.kind === "kanji" && direction === "kanji-english") {
    return {
      prompt: card.romaji,
      answer: card.meaning,
      answers: card.meaning.split("/").map(value => value.trim()).filter(Boolean),
      label: "Kanji meaning",
      instruction: "What does this kanji mean in English?",
    };
  }
  if (card.kind === "kanji" && ["english-kana", "english-romaji"].includes(direction)) {
    const readings = card.kana.split("|").map(value => value.trim()).filter(Boolean)
      .map(value => direction === "english-romaji" ? hiraganaToRomaji(value) : value);
    const language = direction === "english-romaji" ? "Romaji" : "Hiragana";
    return {
      prompt: card.meaning,
      answer: readings.join(" · "),
      answers: readings,
      label: `English → ${language}`,
      instruction: direction === "english-romaji"
        ? "Enter every romaji reading (order does not matter)"
        : "Write one listed reading in hiragana",
    };
  }
  if (card.kind === "kanji") {
    const readings = card.kana.split("|").map(value => hiraganaToRomaji(value.trim())).filter(Boolean);
    return {
      prompt: card.romaji,
      answer: readings.join(" · "),
      answers: readings,
      label: "Kanji readings",
      instruction: "Enter every romaji reading (order does not matter)",
    };
  }
  if (direction === "kana-english") {
    return { prompt: card.kana, answer: card.meaning, label: "English practice", instruction: "What does this mean in English?" };
  }
  if (direction === "kana-romaji") {
    return { prompt: card.kana, answer: card.romaji, label: "Romaji practice", instruction: "Write this in romaji" };
  }
  if (direction === "english-kana") {
    return { prompt: card.meaning, answer: card.kana, label: "Hiragana practice", instruction: "Write this in hiragana" };
  }
  return { prompt: card.meaning, answer: card.romaji, label: "Romaji practice", instruction: "What is the romaji for" };
}

function shuffleCards(cardList) {
  for (let i = cardList.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardList[i], cardList[j]] = [cardList[j], cardList[i]];
  }
  return cardList;
}

function crucialWordsForLesson(lesson, startRank = 1, endRank = 10) {
  const misses = {};
  history.filter(run => run.lesson === lesson && run.mode !== "introduction").forEach(run => (run.words || []).forEach(word => {
    const missed = Object.hasOwn(word, "wrong")
      ? Math.max(0, Number(word.wrong) || 0)
      : Math.max(0, Number(word.attempts) - Number(word.correct));
    misses[cardKey(word)] = (misses[cardKey(word)] || 0) + missed;
  }));
  return Object.entries(misses)
    .filter(([, missed]) => missed > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(Math.max(0, startRank - 1), Math.max(startRank, endRank))
    .map(([romaji]) => romaji);
}

function syncWrongRangeField() {
  const visible = modeSelect.value === "most-wrong" || wordSetSelect.value === "crucial";
  wrongRangeField.hidden = !visible;
  wrongRangeHelp.hidden = !visible;
}

function nextCramBatch() {
  cards = cramRemaining.splice(0, 5).map(card => ({...card, cramStage: 0, recallStreak: 0}));
  if (cards.length) cramBatch += 1;
  index = 0;
}

function renderCard() {
  if (studyMode === "cram" && !cards.length && cramRemaining.length) nextCramBatch();
  if (pendingFullAnswer && pendingFullAnswer.requires.every(answer => masteredSegments.has(answer))) {
    const full = { ...pendingFullAnswer, correctCount: 0 };
    cards.splice(index, 0, studyMode === "introduction" ? { type: "quiz", card: full } : full);
    pendingFullAnswer = null;
  }
  const item = cards[index];
  if (!item) return finishLesson();
  const isIntroduction = studyMode === "introduction" && item.type === "intro";
  hintsEnabled = !isIntroduction && (studyMode === "cram" || hintsMode === "on" || hintsMode === "half");
  const card = studyMode === "introduction" ? item.card : item;
  const fields = directionFields(card);
  const isKanjiReadings = usesReadingFields(card);
  if (studyMode === "cram") {
    progress.textContent = `Batch ${cramBatch} of ${Math.ceil(sourceCards.length / 5)} · ${cramMastered}/${sourceCards.length} learned · ${card.cramStage === 0 ? "Full hint" : card.cramStage === 1 ? "First letters" : `No hint: ${card.recallStreak}/2 recalls`}`;
  } else if (studyMode === "introduction") {
    progress.textContent = `${index + 1} of ${cards.length} · ${isIntroduction ? "new word" : "review"}`;
  } else if (studyMode === "fixed") {
    progress.textContent = `${cards.length} cards remaining`;
  } else {
    const mastered = sourceCards.length - cards.length - (pendingFullAnswer ? 1 : 0);
    progress.textContent = `${cards.length} remaining · ${mastered} removed`;
  }
  questionLabel.textContent = fields.label;
  promptLabel.textContent = fields.instruction;
  promptWord.textContent = fields.prompt;
  japaneseSpeechText = japaneseTextForSpeech(card, fields);
  japaneseAudioSource = card.audio || "";
  const showQuestionRomaji = lessonSelect.value === "final-oral.csv" && card.question
    && showQuestionRomajiSelect.value === "yes";
  const isAudioQuestion = direction === "oral-audio" && lessonSelect.value === "final-oral.csv";
  promptLabel.hidden = isAudioQuestion;
  promptWord.hidden = isAudioQuestion;
  promptRomaji.hidden = isAudioQuestion || !showQuestionRomaji;
  listenButton.hidden = !isAudioQuestion || !japaneseSpeechText;
  promptRomaji.textContent = showQuestionRomaji ? card.questionRomaji : "";
  document.querySelector(".card").classList.toggle("sentence-card", card.kind === "sentence");
  const original = document.querySelector("#sentence-original");
  original.hidden = !(card.original || card.context);
  renderWithReadings(original, card.original || card.context || "", card);
  const finalOralResponse = lessonSelect.value === "final-oral.csv" && Boolean(card.original);
  const oralQuestion = isOralLesson(lessonSelect.value) && Boolean(card.original);
  document.querySelector(".card").classList.toggle("oral-question", oralQuestion);
  if (oralQuestion) {
    original.hidden = finalOralResponse;
    if (!finalOralResponse) original.textContent = card.prompt;
    promptWord.textContent = card.original;
  }
  const answerLanguage = ["kana-english", "kanji-english"].includes(direction)
    ? "English"
    : ["english-romaji", "kana-romaji", "katakana-romaji", "kanji-word-romaji", "kanji-romaji", "oral-japanese", "oral-question-romaji", "oral-audio"].includes(direction) ? "Romaji" : "Hiragana";
  answerInput.placeholder = `${answerLanguage} answer…`;
  answerInput.setAttribute("aria-label", `${answerLanguage} answer`);
  resultStatus.textContent = "";
  correction.textContent = "";
  result.className = "result";
  answerInput.value = "";
  const isChoice = direction === "meaning-choice" && !isIntroduction;
  const isWriting = direction === "kanji-writing" && !isIntroduction;
  document.querySelector("#handwriting").hidden = !isWriting;
  document.querySelector(".card").classList.toggle("writing-card", isWriting);
  KanjiPad.reset();
  document.querySelector("#kanji-reference").textContent = "?";
  document.querySelector("#writing-grade").hidden = true;
  checkButton.hidden = false;
  answerInput.hidden = isIntroduction || isKanjiReadings || isWriting || isChoice;
  answerInput.disabled = isIntroduction || isKanjiReadings || isWriting || isChoice;
  readingAnswers.hidden = isIntroduction || !isKanjiReadings;
  readingAnswers.replaceChildren(...(isKanjiReadings ? Array.from({ length: 3 }, (_, readingIndex) => {
    const input = document.createElement("input");
    input.className = "reading-answer";
    input.type = "text";
    input.placeholder = `Reading ${readingIndex + 1}`;
    input.setAttribute("aria-label", `Romaji reading ${readingIndex + 1}`);
    input.setAttribute("autocapitalize", "none");
    input.setAttribute("spellcheck", "false");
    return input;
  }) : []));
  meaningChoices.hidden = !isChoice;
  meaningChoices.replaceChildren();
  if (isChoice) {
    const distractors = shuffleCards([...new Set(choicePool.map(item => item.meaning))]
      .filter(meaning => meaning !== card.meaning)).slice(0, 3);
    for (const meaning of shuffleCards([card.meaning, ...distractors])) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = meaning;
      button.addEventListener("click", () => {
        if (waitingForContinue || advancing) return;
        answerInput.value = meaning;
        checkAnswer();
      });
      meaningChoices.append(button);
    }
    checkButton.hidden = true;
  }
  const questionHelpAvailable = lessonSelect.value === "final-oral.csv" && Boolean(card.question);
  hintButton.hidden = isIntroduction || (!hintsEnabled && !questionHelpAvailable) || isWriting || isChoice;
  hintButton.textContent = questionHelpAvailable ? "? Question help" : "Hint";
  retryButton.hidden = true;
  hintButton.disabled = false;
  hintLevel = 0;
  hintUsedForCurrent = false;
  fullHintUsedForCurrent = false;
  checkButton.disabled = false;
  checkButton.textContent = isIntroduction ? "Continue" : isWriting ? "Compare" : "Check answer";
  waitingForContinue = isIntroduction;

  if (studyMode === "cram" && card.cramStage < 2) {
    correction.textContent = card.cramStage === 0 ? `Study and type: ${fields.answer}` : `First letters: ${hintFor(fields.answer)}`;
    result.className = "result hint-visible";
    hintUsedForCurrent = true;
  }
  if (isIntroduction) {
    questionLabel.textContent = "New word";
    promptLabel.textContent = card.meaning;
    promptWord.textContent = card.kind === "katakana" ? card.kana : card.romaji;
    resultStatus.textContent = card.kind === "katakana" ? card.romaji : card.kind === "kanji" ? fields.answer : card.kana || "";
    result.className = "result introduction";
    correction.textContent = "Study these readings. You will review them shortly.";
    checkButton.focus();
  } else {
    if (isChoice) meaningChoices.querySelector("button").focus();
    else if (!isWriting) (isKanjiReadings ? readingAnswers.querySelector("input") : answerInput).focus();
  }
  const audioCardKey = card.audio || cardKey(card);
  if (isAudioQuestion && audioCardKey !== lastAutoPlayedAudioCard) {
    lastAutoPlayedAudioCard = audioCardKey;
    playJapanese();
  }
}

function introductionSequence(cardList) {
  const sequence = [];
  cardList.forEach((card, cardIndex) => {
    sequence.push({ type: "intro", card: { ...card } });
    if (cardIndex > 0) sequence.push({ type: "quiz", card: { ...cardList[cardIndex - 1] } });
  });
  if (cardList.length) sequence.push({ type: "quiz", card: { ...cardList.at(-1) } });
  return sequence;
}

function hintFor(answer) {
  return answer.replace(/[\p{L}\p{N}]+/gu, word => `${word[0]}${"•".repeat(Math.max(0, [...word].length - 1))}`);
}

function partialHintFor(answer) {
  return answer.replace(/[\p{L}\p{N}]+/gu, word => {
    const characters = [...word];
    const revealed = Math.min(characters.length, Math.max(2, Math.ceil(characters.length / 3)));
    return `${characters.slice(0, revealed).join("")}${"•".repeat(characters.length - revealed)}`;
  });
}

function answerLength(answer) {
  return [...answer].filter(character => /[\p{L}\p{N}]/u.test(character)).length;
}

function appendQuestionTokens(section, tokens = [], includeSummary = true) {
  if (!tokens.length) return;
  if (includeSummary) {
    const summary = document.createElement("p");
    summary.className = "sentence-explanation";
    summary.textContent = tokens.map(([japanese, romaji, meaning]) => `${japanese} (${romaji}) = ${meaning}`).join("; ") + ".";
    section.append(summary);
  }
  const list = document.createElement("div");
  list.className = "question-token-list";
  for (const [japanese, romaji, meaning] of tokens) {
    const row = document.createElement("div");
    row.className = "question-token";
    const japaneseWord = document.createElement("strong");
    japaneseWord.textContent = japanese;
    const reading = document.createElement("span");
    reading.textContent = romaji;
    const english = document.createElement("span");
    english.textContent = meaning;
    row.append(japaneseWord, reading, english);
    list.append(row);
  }
  section.append(list);
}

function finalOralAnswerTokensFor(card) {
  if (card.answerTokens?.length) return card.answerTokens;
  // Every final-oral answer still gets the same green breakdown UI. The grammar
  // note supplies the word/particle meanings when this answer has no custom rows.
  const parts = (card.grammar_note || "").split(/;\s*/)
    .filter(part => !/^Together:/i.test(part))
    .map(part => {
      const [term, ...definition] = part.split(/\s*=\s*|\s+is\s+/);
      return [term || card.romaji, term || card.romaji, definition.join(" = ") || part];
    });
  return parts.length ? parts : [[card.kana, card.romaji, card.meaning]];
}

function showHint() {
  const activeCard = studyMode === "introduction" ? cards[index]?.card : cards[index];
  const questionHelpAvailable = lessonSelect.value === "final-oral.csv" && Boolean(activeCard?.question);
  if ((!hintsEnabled && !questionHelpAvailable) || waitingForContinue || !cards[index]) return;
  const item = cards[index];
  const card = studyMode === "introduction" ? item.card : item;
  const answer = directionFields(card).answer;
  if (lessonSelect.value === "final-oral.csv" && card.question && hintLevel === 0) {
    hintLevel = 1;
    hintUsedForCurrent = true;
    const help = card.questionHelp;
    correction.replaceChildren();
    const section = document.createElement("section");
    section.className = "verb-breakdown";
    const heading = document.createElement("h3");
    heading.textContent = "Question help";
    const japanese = document.createElement("p");
    japanese.textContent = card.question;
    const translation = document.createElement("p");
    translation.textContent = `English: ${help?.english || card.questionTranslation || ""}`;
    section.append(heading, japanese, translation);
    if (help?.romaji) {
      const romaji = document.createElement("p");
      romaji.textContent = `Romaji: ${help.romaji}`;
      section.append(romaji);
    }
    appendQuestionTokens(section, help?.tokens);
    correction.append(section);
    result.className = "result hint-visible";
    answerInput.focus();
    return;
  }
  if (card.hint) {
    hintLevel = Math.min(4, hintLevel + 1);
    hintUsedForCurrent = true;
    if (hintLevel === 1) correction.textContent = `Grammar clue: ${card.hint}`;
    else if (hintLevel === 2) correction.textContent = `First letters: ${hintFor(answer)}`;
    else if (hintLevel === 3) correction.textContent = `Partial answer: ${partialHintFor(answer)}`;
    else {
      correction.textContent = `Full answer: ${answer}`;
      const japanese = document.createElement("span");
      renderWithReadings(japanese, card.kana, card);
      correction.append(japanese);
    }
    fullHintUsedForCurrent = hintLevel === 4;
    result.className = "result hint-visible";
    hintButton.disabled = fullHintUsedForCurrent;
    answerInput.focus();
    return;
  }
  hintLevel = Math.min(3, hintLevel + 1);
  hintUsedForCurrent = true;
  if (hintLevel === 1) {
    const units = answerLength(answer);
    correction.textContent = `Hint 1: ${hintFor(answer)} · ${units} ${units === 1 ? "character" : "characters"}`;
  } else if (hintLevel === 2) {
    correction.textContent = `Hint 2: ${partialHintFor(answer)}`;
  } else if (direction === "english-romaji" && card.kana) {
    correction.textContent = `Full hint: ${card.kana}`;
  } else {
    correction.textContent = `Full hint: ${answer}`;
  }
  fullHintUsedForCurrent = hintLevel === 3;
  result.className = "result hint-visible";
  hintButton.disabled = fullHintUsedForCurrent;
  (usesReadingFields(card)
    ? readingAnswers.querySelector("input")
    : answerInput).focus();
}

function finishLesson() {
  const accuracy = attempts ? Math.round((correctAnswers / attempts) * 100) : 0;
  scorePercent.textContent = `${accuracy}%`;
  const assisted = hintedAnswers ? ` · ${hintedAnswers} correct with hints` : "";
  scoreDetails.textContent = `${correctAnswers} unassisted correct out of ${attempts} guesses${assisted} · ${targetLoops} ${targetLoops === 1 ? "loop" : "loops"} completed`;
  if (direction === "kanji-writing") scoreDetails.textContent = `${correctAnswers} self-marked correct out of ${attempts} drawings · ${targetLoops} ${targetLoops === 1 ? "loop" : "loops"} completed`;
  if (sentenceTotalTokens) {
    scorePercent.textContent = `${Number((100 * sentenceCorrectTokens / sentenceTotalTokens).toFixed(1))}%`;
    scoreDetails.textContent = `Token accuracy: ${sentenceCorrectTokens}/${sentenceTotalTokens} · ${scoreDetails.textContent}`;
  }
  if (studyMode === "cram") scoreDetails.textContent = `${cramMastered} words learned with two unaided recalls each · ${correctAnswers} unaided correct / ${attempts} total attempts · ${hintedAnswers} correct with hints`;
  wordChart.replaceChildren(...Object.values(wordStats).map(stat => {
    const guesses = stat.right + stat.wrong;
    const rate = guesses ? Math.round((stat.right / guesses) * 100) : 0;
    const row = document.createElement("div");
    row.className = "chart-row";

    const label = document.createElement("span");
    label.className = "chart-label";
    const card = sourceCards.find(card => cardKey(card) === cardKey(stat));
    const answer = document.createElement("strong");
    answer.textContent = stat.romaji;
    const meaning = document.createElement("span");
    meaning.className = "chart-meaning";
    meaning.textContent = stat.meaning;
    if (stat.group) {
      const group = document.createElement("span");
      group.className = "chart-reading";
      group.textContent = [stat.group, stat.topic].filter(Boolean).join(" · ");
      label.append(group);
    }
    label.append(answer, meaning);
    if (card?.kana) {
      const japanese = document.createElement("span");
      japanese.className = "chart-reading";
      japanese.textContent = [card.spelling, card.kana.split("|").join(" / ")]
        .filter((value, index, values) => value && values.indexOf(value) === index).join(" · ");
      label.append(japanese);
      if (card.kind === "kanji" || card.kind === "kanji-word") {
        const readings = document.createElement("span");
        readings.className = "chart-reading";
        readings.textContent = `Romaji: ${card.kana.split("|").map(hiraganaToRomaji).join(" / ")}`;
        label.append(readings);
      }
    }

    const track = document.createElement("div");
    track.className = "chart-track";
    const bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.width = `${rate}%`;
    track.append(bar);

    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = `${stat.right}/${stat.wrong} · ${rate}%`;
    value.title = `${stat.right} right, ${stat.wrong} wrong`;
    row.append(label, track, value);
    return row;
  }));
  showScreen("score");
  if (studyMode !== "introduction" && !historySaved) saveRunHistory();
}

async function saveRunHistory() {
  historySaved = true;
  try {
    const entry = {
        lesson: lessonSelect.value,
        mode: studyMode,
        direction,
        word_set: modeSelect.value === "most-wrong" ? "crucial" : wordSetSelect.value,
        loops: targetLoops,
        correct: correctAnswers,
        attempts,
        words: Object.values(wordStats),
        groups: practicedGroups,
        topics: practicedTopics,
    };
    if (staticSite) {
      entry.timestamp = new Date().toISOString();
      const saved = JSON.parse(localStorage.getItem(BROWSER_HISTORY_KEY) || "[]");
      if (!Array.isArray(saved)) throw new Error("Saved study history is invalid.");
      const updated = [...saved, entry].slice(-1000);
      localStorage.setItem(BROWSER_HISTORY_KEY, JSON.stringify(updated));
      history = updated;
      renderHistory();
      return;
    }
    const response = await fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    });
    if (!response.ok) throw new Error("Could not save study history");
    history.push(await response.json());
    renderHistory();
  } catch (error) {
    message.textContent = error.message;
  }
}

function renderHistory() {
  const lesson = lessonSelect.value;
  const lessonName = lessonSelect.selectedOptions[0]?.textContent || "Lesson";
  const runs = history.filter(run => run.lesson === lesson && run.mode !== "introduction").reverse();
  historyTitle.textContent = `${lessonName} history`;
  historySummary.textContent = runs.length
    ? `${runs.length} completed ${runs.length === 1 ? "run" : "runs"}`
    : "No completed runs yet.";

  const totals = {};
  runs.forEach(run => (run.words || []).forEach(word => {
    // Records saved before right/wrong tracking treat all old guesses as right.
    const right = Object.hasOwn(word, "right")
      ? Math.max(0, Number(word.right) || 0)
      : Math.max(0, Number(word.attempts) || Number(word.correct) || 0);
    const wrong = Object.hasOwn(word, "wrong") ? Math.max(0, Number(word.wrong) || 0) : 0;
    if (!totals[cardKey(word)]) totals[cardKey(word)] = { romaji: word.romaji, meaning: word.meaning, right: 0, wrong: 0 };
    totals[cardKey(word)].right += right;
    totals[cardKey(word)].wrong += wrong;
  }));
  const ranked = Object.values(totals).sort((a, b) => {
    const aRate = a.right / Math.max(1, a.right + a.wrong);
    const bRate = b.right / Math.max(1, b.right + b.wrong);
    return aRate - bRate || b.wrong - a.wrong || a.romaji.localeCompare(b.romaji);
  });
  missedWords.replaceChildren(...(ranked.length ? ranked.map(word => {
    const item = document.createElement("span");
    item.className = "missed-word";
    const guesses = word.right + word.wrong;
    const rate = guesses ? Math.round((word.right / guesses) * 100) : 0;
    item.textContent = `${word.romaji} · ${word.right} right / ${word.wrong} wrong · ${rate}%`;
    item.title = word.meaning;
    return item;
  }) : [emptyMessage("No word results yet.")]));

  runHistory.replaceChildren(...(runs.length ? runs.slice(0, 10).map(run => {
    const accuracy = run.attempts ? Math.round((run.correct / run.attempts) * 100) : 0;
    const row = document.createElement("div");
    row.className = "run-row";
    const details = document.createElement("div");
    const date = new Date(run.timestamp);
    details.textContent = date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    const meta = document.createElement("div");
    meta.className = "run-meta";
    const setName = run.word_set === "missed" ? "cards I got wrong" : run.word_set === "crucial" ? "crucial words" : "all words";
    meta.textContent = `${run.correct}/${run.attempts} · ${setName} · ${run.direction} · ${run.loops} ${run.loops === 1 ? "loop" : "loops"}`;
    if (run.groups?.length) meta.textContent += ` · ${run.groups.join("; ")}`;
    if (run.topics?.length) meta.textContent += ` · Sections: ${run.topics.join(", ")}`;
    details.append(meta);
    const score = document.createElement("span");
    score.className = "run-score";
    score.textContent = `${accuracy}%`;
    row.append(details, score);
    return row;
  }) : [emptyMessage("Completed runs will appear here.")]));
}

function emptyMessage(text) {
  const item = document.createElement("span");
  item.className = "empty-history";
  item.textContent = text;
  return item;
}

async function loadHistory() {
  try {
    if (staticSite) {
      const saved = JSON.parse(localStorage.getItem(BROWSER_HISTORY_KEY) || "[]");
      if (!Array.isArray(saved)) throw new Error("Saved study history is invalid.");
      history = saved;
      renderHistory();
      return;
    }
    const response = await fetch("/api/history");
    if (!response.ok) throw new Error("Could not load study history");
    history = await response.json();
    renderHistory();
  } catch (error) {
    message.textContent = error.message;
  }
}

async function startLesson() {
  try {
    message.textContent = "";
    lastAutoPlayedAudioCard = "";
    startButton.disabled = true;
    const katakanaSymbols = ["lesson8-1-katakana.csv", "lesson9-katakana.json", "lesson11-katakana.json"].includes(lessonSelect.value)
      && katakanaStudyModeSelect.value === "symbols";
    const response = await fetch(lessonUrl(katakanaSymbols ? "learn-katakana.csv" : lessonSelect.value));
    if (!response.ok) throw new Error((await response.json()).error || "Could not load lesson");
    sourceCards = await response.json();
    if (lessonSelect.value === "final-oral.csv" && oralPracticeModeSelect.value === "responses") {
      sourceCards = sourceCards.map((card, cardIndex) => ({
        ...card,
        audio: `/static/audio/final-oral/${String(cardIndex + 1).padStart(2, "0")}.mp3?v=2`,
        question: finalOralQuestions[card.romaji],
        questionTranslation: finalOralQuestionTranslations[card.romaji],
        questionRomaji: finalOralQuestionHelp[card.romaji]?.romaji,
        answerTokens: finalOralAnswerTokens[card.romaji],
        questionHelp: finalOralQuestionHelp[card.romaji] || {
          english: finalOralQuestionTranslations[card.romaji],
        },
      }));
      sourceCards.forEach(card => preloadJapaneseAudio(card.audio));
    }
    if (individualKanjiDecks[lessonSelect.value] && kanjiStudyModeSelect.value === "characters") {
      sourceCards = individualKanjiDecks[lessonSelect.value].map(card => ({ ...card }));
    }
    choicePool = sourceCards.slice();
    if (lessonSelect.value === "lesson9-10-grammar.json") {
      const selected = selectedGrammarParts();
      if (!selected.length) throw new Error("Select at least one grammar quiz section.");
      sourceCards = filterGrammarParts(sourceCards, selected);
    }
    if (lessonSelect.value === "writing-final.csv") {
      const selected = selectedWritingFinalParts();
      if (!selected.length) throw new Error("Select at least one Writing Final section.");
      sourceCards = sourceCards.filter(card => selected.includes(writingFinalSection(card)));
    }
    if (lessonSelect.value === "writing-final-kanji.json" && writingFinalKanjiSectionSelect.value !== "all") {
      sourceCards = sourceCards.filter(card => card.topic === writingFinalKanjiSectionSelect.value);
      if (!sourceCards.length) throw new Error("This Writing Final kanji section has no cards.");
    }
    if (lessonSelect.value === "writing-final-katakana.json" && writingFinalKatakanaSectionSelect.value !== "all") {
      sourceCards = sourceCards.filter(card => card.topic === writingFinalKatakanaSectionSelect.value);
      if (!sourceCards.length) throw new Error("This Writing Final katakana section has no cards.");
    }
    if (isOralLesson(lessonSelect.value)) {
      const selected = selectedOralParts();
      if (!selected.length) throw new Error("Select at least one oral test part.");
      const names = Object.fromEntries((oralLessonParts[lessonSelect.value] || []).map(part => [part.value, part.group]));
      sourceCards = sourceCards.filter(card => selected.includes(oralPartNumber(card)))
        .map(card => ({...card, group: names[oralPartNumber(card)]}));
      if (lessonSelect.value === "final-oral.csv" && oralPracticeModeSelect.value === "vocabulary") {
        sourceCards = finalOralVocabulary.filter(card => selected.includes(card.oralPart)).map(card => ({ ...card }));
        if (!sourceCards.length) throw new Error("Vocabulary prep is currently available for Parts 1 and 4. Select one of those parts to practice its words.");
        choicePool = sourceCards.slice();
      }
    }
    if (["lesson8-review.json", "midterm-part2.csv"].includes(lessonSelect.value)) {
      const selected = selectedReviewGroups();
      if (!selected.length) throw new Error("Select at least one review lesson.");
      sourceCards = sourceCards.filter(card => selected.includes(card.group)
        && (card.group !== "Lesson 2 — Family letter" || selectedFamilyTopics().includes(card.topic)));
    }
    const wordSet = modeSelect.value === "most-wrong" ? "crucial" : wordSetSelect.value;
    if (["crucial", "missed"].includes(wordSet)) {
      const firstRank = Math.max(1, Number.parseInt(wrongRangeStart.value, 10) || 1);
      const lastRank = Math.max(firstRank, Number.parseInt(wrongRangeEnd.value, 10) || firstRank);
      wrongRangeStart.value = firstRank;
      wrongRangeEnd.value = lastRank;
      const crucialWords = new Set(crucialWordsForLesson(
        lessonSelect.value,
        wordSet === "missed" ? 1 : firstRank,
        wordSet === "missed" ? Number.MAX_SAFE_INTEGER : lastRank,
      ));
      sourceCards = sourceCards.filter(card => crucialWords.has(cardKey(card)));
      if (!sourceCards.length) {
        throw new Error("No missed words yet. Complete a regular run first to save the cards you got wrong.");
      }
    }
    targetLoops = Number(loopsSelect.value);
    studyMode = modeSelect.value === "most-wrong" ? "removal" : modeSelect.value;
    direction = studyMode === "cram" ? "english-romaji" : directionSelect.value;
    sequentialOral = isOralLesson(lessonSelect.value) && shuffleSelect.value === "no";
    if (direction === "kanji-writing") {
      sourceCards = sourceCards.filter(card => card.kind === "kanji");
      if (!sourceCards.length) throw new Error("Choose a single-kanji lesson for handwriting practice.");
    }
    if (direction === "kanji-romaji") {
      sourceCards = sourceCards.filter(card => ["kanji", "kanji-word"].includes(card.kind));
      if (!sourceCards.length) {
        throw new Error("This lesson has no kanji cards. Choose a kanji lesson, such as Lesson 4 or Lesson 4-2.");
      }
      if (sourceCards.some(card => !card.kana.trim())) {
        throw new Error("This lesson is missing kanji readings in the third CSV column.");
      }
    }
    if (direction === "katakana-romaji") {
      sourceCards = sourceCards.filter(card => card.kind === "katakana");
      if (!sourceCards.length) throw new Error("Choose Learn Katakana to practice katakana characters.");
    }
    if (studyMode === "cram") {
      if (sourceCards.some(card => ["sentence", "kanji", "kanji-word"].includes(card.kind))) {
        throw new Error("Quiz cram is for vocabulary. Choose a vocabulary lesson, such as Lesson 10 Vocabulary.");
      }
      direction = "english-romaji";
      targetLoops = 2;
    }
    hintsMode = studyMode === "cram" ? "on" : hintsSelect.value;
    hintsEnabled = false;
    if (studyMode === "introduction") targetLoops = 1;
    if ((direction.startsWith("kana") || direction === "english-kana") && sourceCards.some(card => !card.kana)) {
      throw new Error("This lesson is missing kana in the third CSV column.");
    }
    let orderedCards = sourceCards.map(card => ({ ...card }));
    if (hintsMode === "half") {
      if (shuffleSelect.value === "yes" || ["lesson8-review.json", "midterm-part2.csv"].includes(lessonSelect.value) && selectedReviewGroups().length > 1) shuffleCards(orderedCards);
      orderedCards = orderedCards.slice(0, Math.max(1, Math.floor(orderedCards.length / 2)));
      sourceCards = orderedCards.map(card => ({ ...card }));
    }
    if (shuffleSelect.value === "yes" || ["lesson8-review.json", "midterm-part2.csv"].includes(lessonSelect.value) && selectedReviewGroups().length > 1) shuffleCards(orderedCards);
    masteredSegments = new Set();
    pendingFullAnswer = orderedCards.find(card => card.requires?.length) || null;
    if (pendingFullAnswer && !pendingFullAnswer.requires.every(answer => orderedCards.some(card => card.romaji === answer))) {
      pendingFullAnswer = null;
    }
    practicedTopics = [...new Set(orderedCards.map(card => card.topic).filter(Boolean))];
    practicedGroups = [...new Set(orderedCards.map(card => card.group).filter(Boolean))].sort();
    wordStats = Object.fromEntries(orderedCards.map(card => [cardKey(card), {
      ...(card.id ? {id: card.id} : {}),
      group: card.group || "",
      topic: card.topic || "",
      romaji: card.romaji,
      meaning: card.meaning,
      attempts: 0,
      correct: 0,
      right: 0,
      wrong: 0,
      hinted: 0,
    }]));
    orderedCards = orderedCards.filter(card => card !== pendingFullAnswer);
    cards = studyMode === "introduction"
      ? introductionSequence(orderedCards)
      : studyMode === "fixed"
        ? Array.from({ length: targetLoops }, () => orderedCards.map(card => ({ ...card }))).flat()
        : orderedCards.map(card => ({ ...card, correctCount: 0 }));
    cramRemaining = [];
    cramBatch = 0;
    cramMastered = 0;
    if (studyMode === "cram") {
      cramRemaining = orderedCards;
      nextCramBatch();
    }
    index = 0;
    sentenceCorrectTokens = 0;
    sentenceTotalTokens = 0;
    attempts = 0;
    correctAnswers = 0;
    hintedAnswers = 0;
    advancing = false;
    waitingForContinue = false;
    historySaved = false;
    showScreen("study");
    renderCard();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    startButton.disabled = false;
  }
}

function checkAnswer(writingGrade = null) {
  const item = cards[index];
  const card = studyMode === "introduction" ? item?.card : item;
  if (waitingForContinue) {
    advanceCard(pendingCorrect, card);
    return;
  }
  if (!card || advancing) return;
  if (direction === "kanji-writing") {
    if (!KanjiPad.hasDrawing()) {
      message.textContent = "Draw the kanji before comparing.";
      return;
    }
    message.textContent = "";
    if (typeof writingGrade !== "boolean") {
      document.querySelector("#kanji-reference").textContent = card.romaji;
      document.querySelector("#writing-grade").hidden = false;
      checkButton.hidden = true;
      KanjiPad.lock();
      return;
    }
    if (document.querySelector("#writing-grade").hidden) return;
    document.querySelector("#writing-grade").hidden = true;
    checkButton.hidden = false;
  }

  const fields = directionFields(card);
  const suppliedReadings = [...readingAnswers.querySelectorAll("input")]
    .map(input => normalize(input.value))
    .filter(Boolean);
  const isKanjiReadings = usesReadingFields(card);
  if (direction !== "kanji-writing" && (isKanjiReadings ? !suppliedReadings.length : !answerInput.value.trim())) return;
  const expectedReadings = (fields.answers || []).map(normalize).sort();
  const sentenceResult = card.kind === "sentence" ? compare(answerInput.value, fields.answer) : null;
  if (sentenceResult && !redoOutcome) {
    sentenceCorrectTokens += sentenceResult.correct;
    sentenceTotalTokens += sentenceResult.total;
  }
  const correct = direction === "kanji-writing" ? writingGrade : sentenceResult ? sentenceResult.correct === sentenceResult.total : isKanjiReadings
    ? suppliedReadings.length === expectedReadings.length
      && suppliedReadings.sort().every((reading, readingIndex) => reading === expectedReadings[readingIndex])
    : direction === "kanji-romaji" || (card.kind === "kanji" && ["kanji-english", "english-kana", "english-romaji"].includes(direction))
      ? expectedReadings.includes(normalize(answerInput.value))
    : [fields.answer, ...(["english-romaji", "kana-romaji"].includes(direction) ? card.romaji_answers || []
        : direction === "english-kana" ? card.kana_answers || [] : [])]
      .some(answer => ["english-romaji", "kana-romaji"].includes(direction)
        ? matchesRomajiAnswer(answerInput.value, answer)
        : normalize(answerInput.value) === normalize(answer));
  if (!redoOutcome) {
    attempts += 1;
    wordStats[cardKey(card)].attempts += 1;
    if (correct) {
      wordStats[cardKey(card)].right += 1;
      if (hintUsedForCurrent) {
        hintedAnswers += 1;
        wordStats[cardKey(card)].hinted += 1;
      } else {
        correctAnswers += 1;
        wordStats[cardKey(card)].correct += 1;
        if (card.answer_segment) masteredSegments.add(card.romaji);
        if (studyMode === "removal") card.correctCount += 1;
      }
    } else {
      wordStats[cardKey(card)].wrong += 1;
    }
  }

  advancing = true;
  result.className = `result ${correct ? "correct" : "incorrect"}`;
  resultStatus.textContent = correct
    ? hintUsedForCurrent ? "Correct with hint" : "Correct!"
    : "Not quite";
  if (redoOutcome) resultStatus.textContent += " · Unscored redo";
  correction.replaceChildren();
  const answerLine = document.createElement("span");
  answerLine.textContent = isKanjiReadings
    ? `Readings: ${fields.answer}`
    : ["english-romaji", "kana-romaji", "katakana-romaji", "kanji-word-romaji", "kanji-romaji"].includes(direction)
    ? `Romaji: ${fields.answer}`
    : `Answer: ${fields.answer}`;
  if (sentenceResult) {
    const tokens = document.createElement("span");
    tokens.className = "sentence-tokens";
    for (const token of sentenceResult.tokens) {
      const word = document.createElement("span");
      word.className = token.correct ? "token-correct" : "token-incorrect";
      word.textContent = token.text;
      word.setAttribute("aria-label", `${token.correct ? "Correct" : "Incorrect"}: ${token.text}`);
      tokens.append(word);
    }
    correction.append(tokens);
    answerLine.textContent = `Correct answer: ${fields.answer}`;
    resultStatus.textContent += ` · ${Number((100 * sentenceResult.correct / sentenceResult.total).toFixed(1))}%`;
  }
  correction.append(answerLine);
  if (lessonSelect.value === "final-oral.csv" && sentenceResult) {
    const answerTranslation = document.createElement("span");
    answerTranslation.textContent = `Answer in English: ${card.meaning}`;
    correction.append(answerTranslation);
  }
  let questionBreakdown = null;
  let answerBreakdown = null;
  if (lessonSelect.value === "final-oral.csv" && card.questionTranslation) {
    const translation = document.createElement("span");
    translation.textContent = `Question in English: ${card.questionTranslation}`;
    correction.append(translation);
    questionBreakdown = document.createElement("section");
    questionBreakdown.className = "verb-breakdown";
    const heading = document.createElement("h3");
    heading.textContent = "Question breakdown";
    const japanese = document.createElement("p");
    japanese.textContent = `Japanese: ${card.question}`;
    const english = document.createElement("p");
    english.textContent = `English: ${card.questionTranslation}`;
    questionBreakdown.append(heading, japanese, english);
    if (card.questionHelp?.romaji) {
      const romaji = document.createElement("p");
      romaji.textContent = `Romaji: ${card.questionHelp.romaji}`;
      questionBreakdown.append(romaji);
    }
    appendQuestionTokens(questionBreakdown, card.questionHelp?.tokens);
  }
  if (lessonSelect.value === "final-oral.csv" && sentenceResult) {
    answerBreakdown = document.createElement("section");
    answerBreakdown.className = "verb-breakdown";
    const heading = document.createElement("h3");
    heading.textContent = "Answer breakdown";
    answerBreakdown.append(heading);
    appendQuestionTokens(answerBreakdown, finalOralAnswerTokensFor(card), false);
  }
  // When the response was right, show its simple green breakdown before the
  // question details. A wrong response keeps the question context first.
  if (answerBreakdown || questionBreakdown) {
    correction.append(...(correct
      ? [answerBreakdown, questionBreakdown]
      : [questionBreakdown, answerBreakdown]).filter(Boolean));
  }
  if (card.breakdown?.length) {
    const breakdown = document.createElement("section");
    breakdown.className = "verb-breakdown";
    const heading = document.createElement("h3");
    heading.textContent = "Phrase breakdown";
    breakdown.append(heading);
    for (const part of card.breakdown) {
      const line = document.createElement("p");
      line.textContent = part;
      breakdown.append(line);
    }
    correction.append(breakdown);
  }
  const isKanjiRomaji = isKanjiReadings || ["kanji-romaji", "kanji-word-romaji"].includes(direction);
  if (direction === "katakana-romaji" || isKanjiRomaji) {
    const meaningLine = document.createElement("span");
    meaningLine.textContent = card.kind === "katakana" && card.meaning === `Katakana ${card.romaji}`
      ? "English meaning: none (this character represents a sound)"
      : `Meaning: ${card.meaning}`;
    correction.append(meaningLine);
  }
  if ((["kanji-english", "katakana-romaji"].includes(direction) || (isKanjiRomaji && card.kind === "kanji")) && card.kana) {
    const kanaLine = document.createElement("strong");
    kanaLine.className = "revealed-kana";
    const hiragana = card.kana.replace(/[ァ-ヶ]/g, character => String.fromCharCode(character.charCodeAt(0) - 0x60));
    kanaLine.textContent = `Hiragana: ${hiragana.split("|").map(reading => reading.trim()).filter(Boolean).join(" · ")}`;
    correction.append(kanaLine);
  }
  if (["english-romaji", "kana-romaji", "katakana-romaji", "kanji-word-romaji", "kanji-romaji"].includes(direction) && card.kind !== "kanji") {
    const kanaLine = document.createElement("strong");
    kanaLine.className = "revealed-kana";
    const katakanaHiraganaPractice = card.kind === "katakana" && direction === "kana-romaji"
      && katakanaStudyModeSelect.value === "hiragana";
    kanaLine.textContent = `${card.kind === "sentence" ? "Japanese" : katakanaHiraganaPractice ? "Hiragana" : (card.kind === "katakana" || /^[\p{Script=Katakana}ー]+$/u.test(card.kana)) ? "Katakana" : "Hiragana"}: `;
    if (sentenceResult && card.kana_tokens?.every(Boolean) && card.kana_tokens.length === tokenize(fields.answer).length) {
      kanaLine.classList.add("sentence-kana");
      for (const token of sentenceResult.tokens) {
        if (token.expectedIndex === undefined) continue;
        const segment = document.createElement("span");
        segment.className = token.correct ? "token-correct" : "token-incorrect";
        renderWithReadings(segment, card.kana_tokens[token.expectedIndex], card);
        const status = token.correct ? "Correct" : token.missing ? "Missing" : "Incorrect";
        segment.title = `${status}: ${tokenize(fields.answer)[token.expectedIndex]}`;
        segment.setAttribute("aria-label", `${status}: ${segment.textContent}`);
        if (card.token_meanings?.[token.expectedIndex]) {
          const reading = document.createElement("small");
          reading.textContent = fields.answer.split(/\s+/)[token.expectedIndex];
          const meaning = document.createElement("small");
          meaning.textContent = card.token_meanings[token.expectedIndex];
          segment.append(reading, meaning);
          segment.setAttribute("aria-label", `${status}: ${segment.textContent}`);
        }
        kanaLine.append(segment);
      }
    } else {
      kanaLine.append(document.createTextNode(card.kana));
    }
    correction.append(kanaLine);
    if (card.kind === "reading-word") {
      const meaningLine = document.createElement("span");
      meaningLine.textContent = `Meaning: ${card.meaning}`;
      correction.append(meaningLine);
    }
    if (sentenceResult && card.prompt && !["final-oral.csv", "writing-final.csv"].includes(lessonSelect.value)) {
      const translation = document.createElement("span");
      translation.textContent = card.meaning;
      correction.append(translation);
    }
    if (sentenceResult && card.grammar_note) {
      if (lessonSelect.value !== "final-oral.csv") {
        const note = document.createElement("span");
        note.className = "sentence-explanation";
        note.textContent = card.grammar_note;
        correction.append(note);
      }
    }
    if (sentenceResult && card.guide) correction.append(createSentenceGuide(card.guide));
    if (sentenceResult && !card.guide && Array.isArray(card.verbs)) {
      const breakdown = document.createElement("section");
      breakdown.className = "verb-breakdown";
      const heading = document.createElement("h3");
      heading.textContent = "Verb breakdown";
      breakdown.append(heading);
      if (!card.verbs.length) {
        const explanation = document.createElement("p");
        explanation.textContent = "No action or state verb in this sentence. This pattern uses a noun or adjective; da / desu and their negatives are copula forms (linking endings).";
        breakdown.append(explanation);
      }
      for (const verb of card.verbs) {
        const item = document.createElement("div");
        item.className = "verb-detail";
        for (const [label, value] of [
          ["Dictionary form", verb.dictionary],
          ["Meaning / type", `${verb.meaning} · ${verb.kind}`],
          ["In this sentence", verb.used],
          ["What changed", verb.change],
        ]) {
          const line = document.createElement("p");
          const title = document.createElement("strong");
          title.textContent = `${label}: `;
          line.append(title, document.createTextNode(value));
          item.append(line);
        }
        breakdown.append(item);
      }
      correction.append(breakdown);
    }
  }
  if (["english-romaji", "english-kana", "kana-romaji"].includes(direction) && ["kanji", "kanji-word"].includes(card.kind)) {
    const kanjiLine = document.createElement("strong");
    kanjiLine.className = "revealed-kana";
    kanjiLine.textContent = `Kanji: ${card.romaji}`;
    correction.append(kanjiLine);
  }
  if (direction === "meaning-choice") {
    meaningChoices.querySelectorAll("button").forEach(button => {
      button.disabled = true;
      if (button.textContent === card.meaning) button.classList.add("choice-correct");
      else if (button.textContent === answerInput.value) button.classList.add("choice-wrong");
    });
    checkButton.hidden = false;
  }
  if (lessonSelect.value === "writing-final.csv" && sentenceResult && writingPart2Tokens[card.romaji]) {
    const breakdown = document.createElement("section");
    breakdown.className = "verb-breakdown";
    const heading = document.createElement("h3");
    heading.textContent = "Japanese breakdown";
    breakdown.append(heading);
    appendQuestionTokens(breakdown, writingPart2Tokens[card.romaji], false);
    correction.append(breakdown);
  }
  if (lessonSelect.value === "writing-final.csv" && sentenceResult) {
    const equivalent = document.createElement("strong");
    equivalent.className = "english-equivalent";
    equivalent.textContent = "English equivalent: " + card.meaning;
    correction.append(equivalent);
  }
  answerInput.disabled = true;
  readingAnswers.querySelectorAll("input").forEach(input => { input.disabled = true; });
  hintButton.hidden = true;

  pendingCorrect = correct;
  waitingForContinue = true;
  checkButton.textContent = card.kind === "sentence" ? "Next" : "Continue";
  retryButton.hidden = false;
  checkButton.disabled = false;
  checkButton.focus();
}

function advanceCard(correct, card) {
  if (redoOutcome) {
    correct = redoOutcome.correct;
    hintUsedForCurrent = redoOutcome.hinted;
    redoOutcome = null;
  }
  if (studyMode === "cram") {
    cards.shift();
    if (correct && card.cramStage < 2) card.cramStage += 1;
    else if (correct && !hintUsedForCurrent) card.recallStreak += 1;
    else card.recallStreak = 0;
    if (card.recallStreak >= 2) cramMastered += 1;
    else cards.push(card);
    index = 0;
    advancing = false;
    waitingForContinue = false;
    renderCard();
    return;
  }
  // In hint mode, retry this exact card immediately. The learner should get a
  // fresh unaided attempt instead of being moved to another question first.
  if (hintsEnabled && (!correct || hintUsedForCurrent)) {
    advancing = false;
    waitingForContinue = false;
    advanceTimer = null;
    renderCard();
    return;
  }
  // Sentence fixed loops honor the selected number of attempts, including mistakes.
  const needsSuccessfulRecall = card.answer_segment || card.requires?.length;
  if ((card.kind === "sentence" || direction === "kanji-writing" || direction === "meaning-choice") && studyMode === "fixed"
      && (!needsSuccessfulRecall || (correct && !hintUsedForCurrent))) {
    cards.shift();
    index = 0;
    advancing = false;
    waitingForContinue = false;
    renderCard();
    return;
  }
  if (sequentialOral && (studyMode !== "introduction" || cards[index]?.type !== "intro")
      && (!correct || hintUsedForCurrent)) {
    // Recall this answer before proceeding to the next interview question.
    advancing = false;
    waitingForContinue = false;
    renderCard();
    return;
  }
  if (!correct) {
    // With hints, show one different card before retrying a missed word.
    // Without hints, put the missed word at a random point in the remaining deck.
    if (hintsEnabled) {
      if (studyMode === "introduction") {
        cards.splice(Math.min(index + 2, cards.length), 0, { type: "quiz", card: { ...card } });
        index += 1;
      } else {
        cards.shift();
        cards.splice(Math.min(1, cards.length), 0, card);
        index = 0;
      }
    } else if (studyMode === "introduction") {
      const firstRetryAt = Math.min(index + 2, cards.length);
      const retryAt = firstRetryAt + Math.floor(Math.random() * (cards.length - firstRetryAt + 1));
      cards.splice(retryAt, 0, { type: "quiz", card: { ...card } });
      index += 1;
    } else {
      cards.shift();
      const retryAt = cards.length ? 1 + Math.floor(Math.random() * cards.length) : 0;
      cards.splice(retryAt, 0, card);
      index = 0;
    }
    advancing = false;
    waitingForContinue = false;
    advanceTimer = null;
    renderCard();
    return;
  }
  if (studyMode === "introduction") {
    if (hintUsedForCurrent) {
      cards.splice(Math.min(index + 3, cards.length), 0, { type: "quiz", card: { ...card } });
    }
    index += 1;
  } else {
    // Removal and fixed modes use the deck as a queue. A hinted word is
    // scheduled behind the next two cards so it can be recalled soon.
    cards.shift();
    if (hintUsedForCurrent) {
      cards.splice(Math.min(2, cards.length), 0, card);
    } else if (studyMode === "removal" && !(correct && card.correctCount >= targetLoops)) {
      cards.push(card);
    }
    index = 0;
  }
  advancing = false;
  waitingForContinue = false;
  advanceTimer = null;
  renderCard();
}

function goHome() {
  if (advanceTimer) window.clearTimeout(advanceTimer);
  advanceTimer = null;
  advancing = false;
  waitingForContinue = false;
  cards = [];
  redoOutcome = null;
  message.textContent = "";
  showScreen("home");
}

async function loadLessons() {
  try {
    const response = await fetch(lessonUrl());
    const lessons = await response.json();
    if (!lessons.length) throw new Error("No lesson CSV files were found.");
    lessonSelect.replaceChildren(...lessons.map(lesson => {
      const option = document.createElement("option");
      option.value = lesson.file;
      option.textContent = lesson.name.replaceAll(" — ", ": ");
      return option;
    }));
    const savedLesson = new URLSearchParams(window.location.search).get("lesson") || savedLessonSelection();
    if (savedLesson && lessons.some(lesson => lesson.file === savedLesson)) {
      lessonSelect.value = savedLesson;
    }
    selectLessonDirection();
    await loadHistory();
    restoreSettings();
    showScreen("home");
  } catch (error) {
    message.textContent = error.message;
    startButton.disabled = true;
  }
}

answerForm.addEventListener("submit", event => {
  event.preventDefault();
  checkAnswer();
});
readingAnswers.addEventListener("keydown", event => {
  const inputs = [...readingAnswers.querySelectorAll("input:not(:disabled)")];
  const currentIndex = inputs.indexOf(event.target);
  if (currentIndex < 0) return;
  const movement = ["ArrowRight", "ArrowDown"].includes(event.key)
    ? 1
    : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
  if (!movement) return;
  const nextIndex = Math.max(0, Math.min(inputs.length - 1, currentIndex + movement));
  if (nextIndex === currentIndex) return;
  event.preventDefault();
  inputs[nextIndex].focus();
  inputs[nextIndex].select();
});
startButton.addEventListener("click", startLesson);
restartButton.addEventListener("click", startLesson);
homeButton.addEventListener("click", goHome);
lessonSelect.addEventListener("change", () => {
  saveLessonSelection(lessonSelect.value);
  selectLessonDirection();
  renderHistory();
});
kanjiStudyModeSelect.addEventListener("change", () => {
  selectLessonDirection();
  renderHistory();
});
katakanaStudyModeSelect.addEventListener("change", () => {
  selectLessonDirection();
  renderHistory();
});
writingFinalKanjiSectionSelect.addEventListener("change", saveSettings);
writingFinalKatakanaSectionSelect.addEventListener("change", saveSettings);
directionSelect.addEventListener("change", () => {
  try {
    window.localStorage.setItem(`kotoba-cards:direction:${lessonSelect.value}`, directionSelect.value);
  } catch { /* Study remains available without browser storage. */ }
});
modeSelect.addEventListener("change", () => {
  wordSetSelect.disabled = modeSelect.value === "most-wrong";
  if (modeSelect.value === "most-wrong") wordSetSelect.value = "crucial";
  syncWrongRangeField();
  loopsSelect.disabled = ["introduction", "cram"].includes(modeSelect.value);
  hintsSelect.disabled = modeSelect.value === "cram";
  modeHelp.textContent = modeSelect.value === "cram"
    ? "Vocabulary only: type romaji in batches of 5. Full hint → first letters → two correct answers without hints. Retries follow up to 4 other words (fewer at the end of a batch). Everything happens this session."
    : modeSelect.value === "most-wrong"
    ? "Practice the selected rank range of your most-missed cards from completed runs. Rank 1 is your most-missed card."
    : modeSelect.value === "introduction"
    ? "See each new word first, then review the previous word after the next introduction."
    : modeSelect.value === "fixed"
      ? "Every word appears once per loop, then leaves whether your answer is right or wrong."
      : "A word leaves the deck after you answer it correctly this many times.";
});
hintButton.addEventListener("click", showHint);
listenButton.addEventListener("click", playJapanese);
retryButton.addEventListener("click", () => {
  if (!waitingForContinue || retryButton.hidden) return;
  redoOutcome ??= { correct: pendingCorrect, hinted: hintUsedForCurrent };
  advancing = false;
  waitingForContinue = false;
  renderCard();
  message.textContent = "Unscored redo — this practice does not affect scores or progress.";
});
document.addEventListener("keydown", event => {
  if (event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey
      && event.key.toLowerCase() === "r" && !studyScreen.hidden
      && waitingForContinue && !retryButton.hidden) {
    event.preventDefault();
    retryButton.click();
    return;
  }
  if (event.ctrlKey && !event.altKey && !event.shiftKey && event.key.toLocaleLowerCase() === "h"
      && !studyScreen.hidden && hintsEnabled && !hintButton.hidden) {
    event.preventDefault();
    showHint();
  }
});

shuffleSelect.addEventListener("change", () => {
  try {
    localStorage.setItem(`kotoba-cards:shuffle:${lessonSelect.value}`, shuffleSelect.value);
  } catch { /* Practice still works without storage. */ }
});

[modeSelect, wordSetSelect, loopsSelect, shuffleSelect, hintsSelect, showKatakanaSelect, kanjiStudyModeSelect, katakanaStudyModeSelect, oralPracticeModeSelect, showQuestionRomajiSelect].forEach(select => {
  select.addEventListener("change", saveSettings);
});
wordSetSelect.addEventListener("change", syncWrongRangeField);
[wrongRangeStart, wrongRangeEnd].forEach(input => input.addEventListener("change", saveSettings));
document.querySelector("#history-storage-note").hidden = !staticSite;
loadLessons();

document.querySelector("#writing-right").addEventListener("click", () => checkAnswer(true));
document.querySelector("#writing-wrong").addEventListener("click", () => checkAnswer(false));

reviewChecks.forEach(input => input.addEventListener("change", () => {
  if (input === familyParent) {
    familyChecks.forEach(child => { child.checked = input.checked; });
    syncFamilyParent();
  }
  saveSettings();
}));
familyChecks.forEach(input => input.addEventListener("change", () => {
  syncFamilyParent();
  saveSettings();
}));
for (const [id, checked] of [["review-all", true], ["review-none", false]]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    reviewChecks.forEach(input => { input.checked = checked; });
    familyChecks.forEach(input => { input.checked = checked; });
    syncFamilyParent();
    saveSettings();
  });
}

oralChecks.forEach(input => input.addEventListener("change", saveSettings));
for (const [id, checked] of [["oral-all", true], ["oral-none", false]]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    oralChecks.forEach(input => { input.checked = checked; });
    saveSettings();
  });
}

writingFinalChecks.forEach(input => input.addEventListener("change", saveSettings));
for (const [id, checked] of [["writing-final-all", true], ["writing-final-none", false]]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    writingFinalChecks.forEach(input => { input.checked = checked; });
    saveSettings();
  });
}

grammarChecks.forEach(input => input.addEventListener("change", saveSettings));
for (const [id, checked] of [["grammar-all", true], ["grammar-none", false]]) {
  document.querySelector(`#${id}`).addEventListener("click", () => {
    grammarChecks.forEach(input => { input.checked = checked; });
    saveSettings();
  });
}
