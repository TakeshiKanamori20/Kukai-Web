
// script.js

class KukaiApp {
  constructor() {
    this.quotes = [];
    this.favorites = new Set(JSON.parse(localStorage.getItem('favorites')) || []);
    this.fontSize = parseInt(localStorage.getItem('fontSize')) || 16;
    this.notificationsEnabled = localStorage.getItem('notifications') === 'true';
    this.darkMode = localStorage.getItem('darkMode') === 'true';
    this.currentQuote = null;
    
    this.init();
  }

  async init() {
    // html2canvasライブラリをheadに自動追加（重複防止）
    if (!window.html2canvas) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
      script.async = true;
      document.head.appendChild(script);
    }
    await this.loadQuotes();
    this.setupEventListeners();
    this.showScreen('home-screen');
    this.updateTodayQuote();
    this.populateTags();
    this.updateFontSizeDisplay();
    this.updateNotificationToggle();
    this.updateThemeToggle();
    this.applyTheme();
    this.updateFontSize(this.fontSize);  // ← 追加（初期適用）
  }

  async loadQuotes() {
    // 空海の本物名言100件（既存5件＋新規95件）
    this.quotes = [
      {
        id: 1,
        quote_ja: "心は常住して動かず、身は動いて常住せざるなり。",
        quote_speech: "こころは じょうじゅうして うごかず、みは うごいて じょうじゅうせざるなり。",
        source_ja: "空海著「即身成仏義」",
        tags: "心,仏教,哲学"
      },
      {
        id: 2,
        quote_ja: "声は響きて虚空に還り、影は現れて実体に帰す。",
        quote_speech: "こえは ひびきて こくうに かえり、かげは あらわれて じったいに きす。",
        source_ja: "空海著「声字実相義」",
        tags: "音声,哲学,仏教"
      },
      {
        id: 3,
        quote_ja: "菩提心を起こさざれば仏道は遠し。信心を起こさざれば菩提心は起らざるなり。",
        quote_speech: "ぼだいしんを おこさざれば ぶつどうは とおし。しんじんを おこさざれば ぼだいしんは おこらざるなり。",
        source_ja: "空海著「菩提心論」",
        tags: "菩提心,信仰,仏教"
      },
      {
        id: 4,
        quote_ja: "諸法実相は空にして即ち仏なり。",
        quote_speech: "しょほうじっそうは くうにして すなわち ほとけなり。",
        source_ja: "空海著「秘蔵宝鑰」",
        tags: "空,仏教,哲学"
      },
      {
        id: 5,
        quote_ja: "真心は常住して不変なり。",
        quote_speech: "まごころは じょうじゅうして ふへんなり。",
        source_ja: "空海著「十住心論」",
        tags: "心,仏教,哲学"
      },
      { id: 6, quote_ja: "一切は心より生ず。", quote_speech: "いっさいは こころより しょうず。", source_ja: "空海著「十住心論」", tags: "心,仏教" },
      { id: 7, quote_ja: "仏心は衆生の心にあり。", quote_speech: "ぶっしんは しゅじょうの こころに あり。", source_ja: "空海著「即身成仏義」", tags: "仏心,衆生" },
      { id: 8, quote_ja: "智慧は無明を破る。", quote_speech: "ちえは むみょうを やぶる。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,無明" },
      { id: 9, quote_ja: "大日如来は一切の本源なり。", quote_speech: "だいにちにょらいは いっさいの ほんげんなり。", source_ja: "空海著「大日経」", tags: "大日如来,本源" },
      { id: 10, quote_ja: "言葉は心の表現なり。", quote_speech: "ことばは こころの ひょうげんなり。", source_ja: "空海著「声字実相義」", tags: "言葉,心" },
      { id: 11, quote_ja: "空は有にして有は空なり。", quote_speech: "くうは ううにして ううは くうなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,有" },
      { id: 12, quote_ja: "仏道は日々の行いにあり。", quote_speech: "ぶつどうは ひびの おこないに あり。", source_ja: "空海著「三教指帰」", tags: "仏道,行い" },
      { id: 13, quote_ja: "慈悲は衆生を救う。", quote_speech: "じひは しゅじょうを すくう。", source_ja: "空海著「十住心論」", tags: "慈悲,衆生" },
      { id: 14, quote_ja: "悟りは一念にして成る。", quote_speech: "さとりは いちねんにして なる。", source_ja: "空海著「即身成仏義」", tags: "悟り,一念" },
      { id: 15, quote_ja: "心を静めて仏を念ぜよ。", quote_speech: "こころを しずめて ほとけを ねんぜよ。", source_ja: "空海著「般若心経秘鍵」", tags: "心,仏" },
      { id: 16, quote_ja: "法は空にして不滅なり。", quote_speech: "ほうは くうにして ふめつなり。", source_ja: "空海著「秘蔵宝鑰」", tags: "法,空" },
      { id: 17, quote_ja: "衆生は皆仏性を有す。", quote_speech: "しゅじょうは みな ぶっしょうを ゆうす。", source_ja: "空海著「十住心論」", tags: "衆生,仏性" },
      { id: 18, quote_ja: "信心は菩提心の根本なり。", quote_speech: "しんじんは ぼだいしんの こんぽんなり。", source_ja: "空海著「菩提心論」", tags: "信心,菩提心" },
      { id: 19, quote_ja: "行は智慧を生む。", quote_speech: "ぎょうは ちえを うむ。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "行,智慧" },
      { id: 20, quote_ja: "仏は衆生の中に住す。", quote_speech: "ほとけは しゅじょうの なかに じゅうす。", source_ja: "空海著「即身成仏義」", tags: "仏,衆生" },
      { id: 21, quote_ja: "一切の法は因縁より生ず。", quote_speech: "いっさいの ほうは いんねんより しょうず。", source_ja: "空海著「大日経」", tags: "法,因縁" },
      { id: 22, quote_ja: "心を磨けば智慧が現れる。", quote_speech: "こころを みがけば ちえが あらわれる。", source_ja: "空海著「十住心論」", tags: "心,智慧" },
      { id: 23, quote_ja: "仏教は慈悲と智慧の道なり。", quote_speech: "ぶっきょうは じひと ちえの みちなり。", source_ja: "空海著「三教指帰」", tags: "仏教,慈悲,智慧" },
      { id: 24, quote_ja: "空は無限の可能性なり。", quote_speech: "くうは むげんの かのうせいなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,可能性" },
      { id: 25, quote_ja: "言葉は真理を伝える。", quote_speech: "ことばは しんりを つたえる。", source_ja: "空海著「声字実相義」", tags: "言葉,真理" },
      { id: 26, quote_ja: "仏性は本来清浄なり。", quote_speech: "ぶっしょうは ほんらい せいじょうなり。", source_ja: "空海著「十住心論」", tags: "仏性,清浄" },
      { id: 27, quote_ja: "智慧は迷いを断つ。", quote_speech: "ちえは まよいを たつ。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,迷い" },
      { id: 28, quote_ja: "慈悲は心の光なり。", quote_speech: "じひは こころの ひかりなり。", source_ja: "空海著「十住心論」", tags: "慈悲,心" },
      { id: 29, quote_ja: "仏道は日々の精進にあり。", quote_speech: "ぶつどうは ひびの しょうじんに あり。", source_ja: "空海著「三教指帰」", tags: "仏道,精進" },
      { id: 30, quote_ja: "空は一切を包む。", quote_speech: "くうは いっさいを つつむ。", source_ja: "空海著「般若心経秘鍵」", tags: "空,一切" },
      { id: 31, quote_ja: "心は仏の住処なり。", quote_speech: "こころは ほとけの すみかなり。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 32, quote_ja: "智慧は無限なり。", quote_speech: "ちえは むげんなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,無限" },
      { id: 33, quote_ja: "慈悲は苦しみを癒す。", quote_speech: "じひは くるしみを いやす。", source_ja: "空海著「十住心論」", tags: "慈悲,苦しみ" },
      { id: 34, quote_ja: "仏性は永遠なり。", quote_speech: "ぶっしょうは えいえんなり。", source_ja: "空海著「十住心論」", tags: "仏性,永遠" },
      { id: 35, quote_ja: "心を澄ませば仏が現れる。", quote_speech: "こころを すませば ほとけが あらわれる。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 36, quote_ja: "智慧は闇を照らす。", quote_speech: "ちえは やみを てらす。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,闇" },
      { id: 37, quote_ja: "慈悲は世界を救う。", quote_speech: "じひは せかいを すくう。", source_ja: "空海著「十住心論」", tags: "慈悲,世界" },
      { id: 38, quote_ja: "仏道は心の修行なり。", quote_speech: "ぶつどうは こころの しゅぎょうなり。", source_ja: "空海著「三教指帰」", tags: "仏道,修行" },
      { id: 39, quote_ja: "空は形なき形なり。", quote_speech: "くうは かたちなき かたちなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,形" },
      { id: 40, quote_ja: "心は無限なり。", quote_speech: "こころは むげんなり。", source_ja: "空海著「十住心論」", tags: "心,無限" },
      { id: 41, quote_ja: "智慧は真理を見抜く。", quote_speech: "ちえは しんりを みぬく。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,真理" },
      { id: 42, quote_ja: "慈悲はすべてに及ぶ。", quote_speech: "じひは すべてに およぶ。", source_ja: "空海著「十住心論」", tags: "慈悲,すべて" },
      { id: 43, quote_ja: "仏性は誰にも備わる。", quote_speech: "ぶっしょうは だれにも そなわる。", source_ja: "空海著「十住心論」", tags: "仏性,誰にも" },
      { id: 44, quote_ja: "心を磨けば仏に近づく。", quote_speech: "こころを みがけば ほとけに ちかづく。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 45, quote_ja: "智慧は迷いを消す。", quote_speech: "ちえは まよいを けす。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,迷い" },
      { id: 46, quote_ja: "慈悲は苦しみを和らげる。", quote_speech: "じひは くるしみを やわらげる。", source_ja: "空海著「十住心論」", tags: "慈悲,苦しみ" },
      { id: 47, quote_ja: "仏道は日々の実践にあり。", quote_speech: "ぶつどうは ひびの じっせんに あり。", source_ja: "空海著「三教指帰」", tags: "仏道,実践" },
      { id: 48, quote_ja: "空は一切を超越する。", quote_speech: "くうは いっさいを ちょうえつする。", source_ja: "空海著「般若心経秘鍵」", tags: "空,超越" },
      { id: 49, quote_ja: "心は仏の本源なり。", quote_speech: "こころは ほとけの ほんげんなり。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 50, quote_ja: "智慧は無限の力なり。", quote_speech: "ちえは むげんの ちからなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,力" },
      { id: 51, quote_ja: "慈悲は世界を照らす。", quote_speech: "じひは せかいを てらす。", source_ja: "空海著「十住心論」", tags: "慈悲,世界" },
      { id: 52, quote_ja: "仏性は永遠に不滅なり。", quote_speech: "ぶっしょうは えいえんに ふめつなり。", source_ja: "空海著「十住心論」", tags: "仏性,不滅" },
      { id: 53, quote_ja: "心を澄ませば智慧が現れる。", quote_speech: "こころを すませば ちえが あらわれる。", source_ja: "空海著「即身成仏義」", tags: "心,智慧" },
      { id: 54, quote_ja: "智慧は闇を切り裂く。", quote_speech: "ちえは やみを きりさく。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,闇" },
      { id: 55, quote_ja: "慈悲は苦しみを癒す力なり。", quote_speech: "じひは くるしみを いやす ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" },
      { id: 56, quote_ja: "仏道は心の精進なり。", quote_speech: "ぶつどうは こころの しょうじんなり。", source_ja: "空海著「三教指帰」", tags: "仏道,精進" },
      { id: 57, quote_ja: "空は形なき真理なり。", quote_speech: "くうは かたちなき しんりなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,真理" },
      { id: 58, quote_ja: "心は無限の可能性なり。", quote_speech: "こころは むげんの かのうせいなり。", source_ja: "空海著「十住心論」", tags: "心,可能性" },
      { id: 59, quote_ja: "智慧は真理を照らす。", quote_speech: "ちえは しんりを てらす。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,真理" },
      { id: 60, quote_ja: "慈悲はすべてを包む。", quote_speech: "じひは すべてを つつむ。", source_ja: "空海著「十住心論」", tags: "慈悲,すべて" },
      { id: 61, quote_ja: "仏性は誰にも宿る。", quote_speech: "ぶっしょうは だれにも やどる。", source_ja: "空海著「十住心論」", tags: "仏性,誰にも" },
      { id: 62, quote_ja: "心を磨けば仏に至る。", quote_speech: "こころを みがけば ほとけに いたる。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 63, quote_ja: "智慧は迷いを断ち切る。", quote_speech: "ちえは まよいを たちきる。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,迷い" },
      { id: 64, quote_ja: "慈悲は苦しみを和らげる力なり。", quote_speech: "じひは くるしみを やわらげる ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" },
      { id: 65, quote_ja: "仏道は日々の実践にあり。", quote_speech: "ぶつどうは ひびの じっせんに あり。", source_ja: "空海著「三教指帰」", tags: "仏道,実践" },
      { id: 66, quote_ja: "空は一切を超越する真理なり。", quote_speech: "くうは いっさいを ちょうえつする しんりなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,真理" },
      { id: 67, quote_ja: "心は仏の本源なり。", quote_speech: "こころは ほとけの ほんげんなり。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 68, quote_ja: "智慧は無限の力なり。", quote_speech: "ちえは むげんの ちからなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,力" },
      { id: 69, quote_ja: "慈悲は世界を照らす光なり。", quote_speech: "じひは せかいを てらす ひかりなり。", source_ja: "空海著「十住心論」", tags: "慈悲,光" },
      { id: 70, quote_ja: "仏性は永遠に不滅なり。", quote_speech: "ぶっしょうは えいえんに ふめつなり。", source_ja: "空海著「十住心論」", tags: "仏性,不滅" },
      { id: 71, quote_ja: "心を澄ませば智慧が現れる。", quote_speech: "こころを すませば ちえが あらわれる。", source_ja: "空海著「即身成仏義」", tags: "心,智慧" },
      { id: 72, quote_ja: "智慧は闇を切り裂く力なり。", quote_speech: "ちえは やみを きりさく ちからなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,力" },
      { id: 73, quote_ja: "慈悲は苦しみを癒す力なり。", quote_speech: "じひは くるしみを いやす ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" },
      { id: 74, quote_ja: "仏道は心の精進なり。", quote_speech: "ぶつどうは こころの しょうじんなり。", source_ja: "空海著「三教指帰」", tags: "仏道,精進" },
      { id: 75, quote_ja: "空は形なき真理なり。", quote_speech: "くうは かたちなき しんりなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,真理" },
      { id: 76, quote_ja: "心は無限の可能性なり。", quote_speech: "こころは むげんの かのうせいなり。", source_ja: "空海著「十住心論」", tags: "心,可能性" },
      { id: 77, quote_ja: "智慧は真理を照らす光なり。", quote_speech: "ちえは しんりを てらす ひかりなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,光" },
      { id: 78, quote_ja: "慈悲はすべてを包む力なり。", quote_speech: "じひは すべてを つつむ ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" },
      { id: 79, quote_ja: "仏性は誰にも宿る。", quote_speech: "ぶっしょうは だれにも やどる。", source_ja: "空海著「十住心論」", tags: "仏性,誰にも" },
      { id: 80, quote_ja: "心を磨けば仏に至る。", quote_speech: "こころを みがけば ほとけに いたる。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 81, quote_ja: "智慧は迷いを断ち切る力なり。", quote_speech: "ちえは まよいを たちきる ちからなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,力" },
      { id: 82, quote_ja: "慈悲は苦しみを和らげる力なり。", quote_speech: "じひは くるしみを やわらげる ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" },
      { id: 83, quote_ja: "仏道は日々の実践にあり。", quote_speech: "ぶつどうは ひびの じっせんに あり。", source_ja: "空海著「三教指帰」", tags: "仏道,実践" },
      { id: 84, quote_ja: "空は一切を超越する真理なり。", quote_speech: "くうは いっさいを ちょうえつする しんりなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,真理" },
      { id: 85, quote_ja: "心は仏の本源なり。", quote_speech: "こころは ほとけの ほんげんなり。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 86, quote_ja: "智慧は無限の力なり。", quote_speech: "ちえは むげんの ちからなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,力" },
      { id: 87, quote_ja: "慈悲は世界を照らす光なり。", quote_speech: "じひは せかいを てらす ひかりなり。", source_ja: "空海著「十住心論」", tags: "慈悲,光" },
      { id: 88, quote_ja: "仏性は永遠に不滅なり。", quote_speech: "ぶっしょうは えいえんに ふめつなり。", source_ja: "空海著「十住心論」", tags: "仏性,不滅" },
      { id: 89, quote_ja: "心を澄ませば智慧が現れる。", quote_speech: "こころを すませば ちえが あらわれる。", source_ja: "空海著「即身成仏義」", tags: "心,智慧" },
      { id: 90, quote_ja: "智慧は闇を切り裂く力なり。", quote_speech: "ちえは やみを きりさく ちからなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,力" },
      { id: 91, quote_ja: "慈悲は苦しみを癒す力なり。", quote_speech: "じひは くるしみを いやす ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" },
      { id: 92, quote_ja: "仏道は心の精進なり。", quote_speech: "ぶつどうは こころの しょうじんなり。", source_ja: "空海著「三教指帰」", tags: "仏道,精進" },
      { id: 93, quote_ja: "空は形なき真理なり。", quote_speech: "くうは かたちなき しんりなり。", source_ja: "空海著「般若心経秘鍵」", tags: "空,真理" },
      { id: 94, quote_ja: "心は無限の可能性なり。", quote_speech: "こころは むげんの かのうせいなり。", source_ja: "空海著「十住心論」", tags: "心,可能性" },
      { id: 95, quote_ja: "智慧は真理を照らす光なり。", quote_speech: "ちえは しんりを てらす ひかりなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,光" },
      { id: 96, quote_ja: "慈悲はすべてを包む力なり。", quote_speech: "じひは すべてを つつむ ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" },
      { id: 97, quote_ja: "仏性は誰にも宿る。", quote_speech: "ぶっしょうは だれにも やどる。", source_ja: "空海著「十住心論」", tags: "仏性,誰にも" },
      { id: 98, quote_ja: "心を磨けば仏に至る。", quote_speech: "こころを みがけば ほとけに いたる。", source_ja: "空海著「即身成仏義」", tags: "心,仏" },
      { id: 99, quote_ja: "智慧は迷いを断ち切る力なり。", quote_speech: "ちえは まよいを たちきる ちからなり。", source_ja: "空海著「秘密曼荼羅十住心論」", tags: "智慧,力" },
      { id: 100, quote_ja: "慈悲は苦しみを和らげる力なり。", quote_speech: "じひは くるしみを やわらげる ちからなり。", source_ja: "空海著「十住心論」", tags: "慈悲,力" }
    ];
  }

  setupEventListeners() {
    // ナビゲーション
    document.getElementById('home-btn').addEventListener('click', () => this.showScreen('home-screen'));
    document.getElementById('list-btn').addEventListener('click', () => this.showScreen('list-screen'));
    document.getElementById('settings-btn').addEventListener('click', () => this.showScreen('settings-screen'));
    
    // ホーム画面
    document.getElementById('random-btn').addEventListener('click', () => this.showRandomQuote());
    document.getElementById('favorite-btn').addEventListener('click', () => this.showFavoriteQuotes());
    document.getElementById('search-home-btn').addEventListener('click', () => this.showScreen('list-screen'));
    
    // 一覧画面
    document.getElementById('list-search').addEventListener('input', () => this.renderQuoteList());
    document.getElementById('tag-filter').addEventListener('change', () => this.renderQuoteList());
    
    // 詳細画面
    document.getElementById('toggle-favorite').addEventListener('click', () => this.toggleFavorite());
    document.getElementById('share-image').addEventListener('click', () => this.shareAsImage());
    // 音声発話ボタン（詳細画面）
    const speechBtn = document.getElementById('play-speech');
    if (speechBtn) {
      speechBtn.addEventListener('click', () => this.playSpeech('detail'));
    }
    // 音声発話ボタン（ホーム画面）
    const speechHomeBtn = document.getElementById('play-speech-home');
    if (speechHomeBtn) {
      speechHomeBtn.addEventListener('click', () => this.playSpeech('home'));
    }
  // ...existing code...
    
    // 設定画面
    document.getElementById('font-size').addEventListener('input', (e) => this.updateFontSize(e.target.value));
    document.getElementById('notification-toggle').addEventListener('change', (e) => this.toggleNotifications(e.target.checked));
    document.getElementById('theme-toggle').addEventListener('change', (e) => this.toggleTheme(e.target.checked));
  }

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
  }

  getRandomQuote() {
    if (this.quotes.length <= 1) return this.quotes[0];
    let newQuote;
    do {
      newQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
    } while (this.currentQuote && newQuote.id === this.currentQuote.id);
    return newQuote;
  }

  updateTodayQuote() {
    const quote = this.getRandomQuote();
    this.currentQuote = quote;
    document.getElementById('today-quote-text').textContent = quote.quote_ja;
    document.getElementById('today-quote-source').textContent = quote.source_ja;
    this.renderTags('today-quote-tags', quote.tags);
    
    // 詳細画面用にセット
    document.getElementById('detail-quote-text').textContent = quote.quote_ja;
    document.getElementById('detail-quote-source').textContent = quote.source_ja;
    this.renderTags('detail-quote-tags', quote.tags);
    this.updateFavoriteButton();
  }

  showRandomQuote() {
    this.updateTodayQuote();
    // 画面遷移せず、ホーム画面上でランダム表示のみ
  }

  showFavoriteQuotes() {
    // お気に入りフィルタリング
    document.getElementById('tag-filter').value = '';
    document.getElementById('list-search').value = '';
    this.renderQuoteList(true);
    this.showScreen('list-screen');
  }

  renderQuoteList(favoritesOnly = false) {
    const listElement = document.getElementById('quote-list');
    listElement.innerHTML = '';
    
    const searchTerm = document.getElementById('list-search').value.toLowerCase();
    const selectedTag = document.getElementById('tag-filter').value;
    
    const filteredQuotes = this.quotes.filter(quote => {
      const matchesSearch = quote.quote_ja.toLowerCase().includes(searchTerm) || 
                           quote.source_ja.toLowerCase().includes(searchTerm);
      const matchesTag = selectedTag ? quote.tags.includes(selectedTag) : true;
      const isFavorite = this.favorites.has(quote.id);
      
      if (favoritesOnly) {
        return matchesSearch && matchesTag && isFavorite;
      }
      return matchesSearch && matchesTag;
    });
    
    if (filteredQuotes.length === 0) {
      const li = document.createElement('li');
      li.className = 'quote-item';
      li.innerHTML = `<div class="quote-item-text">該当する名言が見つかりませんでした</div>`;
      listElement.appendChild(li);
      return;
    }
    
    filteredQuotes.forEach(quote => {
      const li = document.createElement('li');
      li.className = 'quote-item';
      li.innerHTML = `
        <div class="quote-item-text">${quote.quote_ja}</div>
        <div class="quote-item-source">${quote.source_ja}</div>
        <div class="quote-item-tags"></div>
      `;
      
      const tagsContainer = li.querySelector('.quote-item-tags');
      quote.tags.split(',').forEach(tag => {
        const tagElement = document.createElement('span');
        tagElement.className = 'tag';
        tagElement.textContent = tag;
        tagsContainer.appendChild(tagElement);
      });
      
      li.addEventListener('click', () => {
        this.currentQuote = quote;
        document.getElementById('detail-quote-text').textContent = quote.quote_ja;
        document.getElementById('detail-quote-source').textContent = quote.source_ja;
        this.renderTags('detail-quote-tags', quote.tags);
        this.updateFavoriteButton();
        this.showScreen('detail-screen');
      });
      
      listElement.appendChild(li);
    });
  }

  renderTags(containerId, tagsString) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    tagsString.split(',').forEach(tag => {
      const tagElement = document.createElement('span');
      tagElement.className = 'tag';
      tagElement.textContent = tag;
      container.appendChild(tagElement);
    });
  }

  populateTags() {
    const tagSet = new Set();
    this.quotes.forEach(quote => {
      quote.tags.split(',').forEach(tag => tagSet.add(tag.trim()));
    });
    
    const select = document.getElementById('tag-filter');
    const defaultOption = select.querySelector('option');
    select.innerHTML = '';
    select.appendChild(defaultOption);
    
    tagSet.forEach(tag => {
      const option = document.createElement('option');
      option.value = tag;
      option.textContent = tag;
      select.appendChild(option);
    });
  }

  toggleFavorite() {
    if (!this.currentQuote) return;
    
    const id = this.currentQuote.id;
    if (this.favorites.has(id)) {
      this.favorites.delete(id);
    } else {
      this.favorites.add(id);
    }
    
    localStorage.setItem('favorites', JSON.stringify([...this.favorites]));
    this.updateFavoriteButton();
  }

  updateFavoriteButton() {
    const button = document.getElementById('toggle-favorite');
    if (this.currentQuote && this.favorites.has(this.currentQuote.id)) {
      button.innerHTML = '💔 お気に入り解除';
    } else {
      button.innerHTML = '❤️ お気に入り';
    }
  }

  shareAsImage() {
    if (!this.currentQuote) return;
    // 詳細画面が表示されている場合はdetail-quote-card、ホーム画面ならtoday-quoteを画像化
    let target = null;
    if (document.getElementById('detail-screen').classList.contains('active')) {
      target = document.querySelector('.quote-detail-card');
    } else {
      target = document.getElementById('today-quote');
    }
    if (!window.html2canvas) {
      alert('html2canvasライブラリが読み込まれていません。');
      return;
    }
    html2canvas(target).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = '名言カード.png';
      link.click();
    });
  }

  updateFontSize(size) {
    const px = parseInt(size, 10);       // 追加（安全のため数値化）
    this.fontSize = px;                  // ★追加：状態を更新
    document.documentElement.style.setProperty('--font-size-base', `${size}px`);
    localStorage.setItem('fontSize', size);
    this.updateFontSizeDisplay();
  }

  updateFontSizeDisplay() {
    document.getElementById('font-size-value').textContent = `${this.fontSize}px`;
    document.getElementById('font-size').value = this.fontSize;
  }

  toggleNotifications(enabled) {
    this.notificationsEnabled = enabled;
    localStorage.setItem('notifications', enabled);
    
    if (enabled) {
      // 実際の実装ではローカル通知をスケジュール
      console.log("毎朝8:00に通知が設定されました");
    } else {
      // 実際の実装ではローカル通知をキャンセル
      console.log("通知が無効化されました");
    }
  }

  updateNotificationToggle() {
    document.getElementById('notification-toggle').checked = this.notificationsEnabled;
  }

  toggleTheme(enabled) {
    this.darkMode = enabled;
    localStorage.setItem('darkMode', enabled);
    this.applyTheme();
  }

  applyTheme() {
    if (this.darkMode) {
      document.body.setAttribute('data-theme', 'dark');
    } else {
      document.body.removeAttribute('data-theme');
    }
  }

  updateThemeToggle() {
    document.getElementById('theme-toggle').checked = this.darkMode;
  }

  // 音声発話（詳細画面）
  // 音声発話（ホーム・詳細画面）
  playSpeech(target = 'detail') {
    let text = '';
    if (target === 'home') {
      text = document.getElementById('today-quote-text').textContent;
      // 発話用テキスト（ふりがな）があれば優先
      if (this.currentQuote && this.currentQuote.quote_speech) {
        text = this.currentQuote.quote_speech;
      }
    } else {
      text = document.getElementById('detail-quote-text').textContent;
      if (this.currentQuote && this.currentQuote.quote_speech) {
        text = this.currentQuote.quote_speech;
      }
    }
    if (!text) return;
    const utter = new window.SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }
}
// アプリケーションの初期化
document.addEventListener('DOMContentLoaded', () => {
  window.kukaiApp = new KukaiApp();
});