/* Shared Language Definitions & Passage Generator for 12 Languages */
(function (global) {
  'use strict';

  const LANGUAGES = [
    {
      code: 'en', name: 'English', speechLang: 'en-US', rtl: false, ime: false,
      hint: 'Default language. Keep fingers resting on A S D F and J K L ;.',
      passages: {
        easy: [
          'Typing is a skill that grows stronger with calm daily practice. Keep your eyes on the screen and let your fingers learn each key.',
          'Bisu opens the laptop every morning to build clean code and faster typing speed. Small steps today lead to big confidence tomorrow.',
          'Good posture helps you type longer without tired hands. Sit straight, relax your shoulders, and press each key with a light touch.',
          'A clear mind writes clear words and simple programs. Focus on accuracy first, because steady speed follows naturally after good habits.'
        ],
        normal: [
          'Computer science students type notes, documentation, commands, and source code every single day. Building muscle memory frees your mind to focus on logic, algorithms, and creative problem solving instead of hunting for letters on the keyboard.',
          'When you practice for ten focused minutes each day, your accuracy rises before your speed jumps. Always pause briefly when a tricky key causes mistakes, correct the rhythm, and return to steady flow rather than rushing blindly through errors.',
          'Modern software engineering blends clear communication with careful execution. Writing readable commit messages, concise comments, and structured README files becomes effortless when touch typing turns into a calm, automatic habit.'
        ],
        hard: [
          'Data structures such as hash tables, balanced binary trees, and adjacency lists achieve O(log n) or O(1) lookups when implemented carefully! Debugging tricky edge cases like null pointers, integer overflow (2^31 - 1), or off-by-one loops demands sharp focus, patience, and exact typing.',
          'In distributed systems, achieving 99.95% uptime requires automated health checks, idempotent retries, exponential backoff, and structured logging—e.g., {"status": "ok", "latency_ms": 42}. Never sacrifice accuracy for raw speed; one misplaced semicolon or bracket can halt an entire build pipeline!'
        ]
      }
    },
    {
      code: 'hi', name: 'Hindi', speechLang: 'hi-IN', rtl: false, ime: true,
      hint: 'Hindi typing uses your OS Hindi/Devanagari keyboard or Google Input Tools (IME supported).',
      passages: {
        easy: [
          'सफलता हर दिन के छोटे और सही अभ्यास से मिलती है। धीरे और सही टाइप करना शुरू करें।',
          'बिसु रोज़ सुबह लैपटॉप पर टाइपिंग और कोडिंग सीखते हैं। धैर्य और मेहनत से हर लक्ष्य पूरा होता है।',
          'पहले शुद्धता पर ध्यान दें, गति अपने आप बढ़ेगी। कीबोर्ड की ओर बार-बार न देखें।'
        ],
        normal: [
          'अभ्यास से उंगलियों को हर कुंजी की सही जगह याद हो जाती है। कंप्यूटर साइंस के विद्यार्थियों के लिए तेज़ और सटीक टाइपिंग बहुत उपयोगी है।',
          'सीखना एक लंबी यात्रा है। हर गलती हमें कुछ नया सिखाती है, इसलिए हार न मानें और शांत मन से आगे बढ़ें।'
        ],
        hard: [
          'सॉफ़्टवेयर इंजीनियरिंग में तर्कशक्ति, समय प्रबंधन और स्पष्ट संचार अत्यंत आवश्यक हैं। नियमित अभ्यास से जटिल समस्याओं को भी आसानी से हल किया जा सकता है।'
        ]
      }
    },
    {
      code: 'es', name: 'Spanish', speechLang: 'es-ES', rtl: false, ime: false,
      hint: 'Accented characters (á, é, í, ó, ú, ñ) are supported directly.',
      passages: {
        easy: [
          'Aprender a escribir rápido es fácil con práctica diaria. Respira tranquilo y mira la pantalla.',
          'Cada día puedes mejorar tu precisión y tu velocidad con calma y constancia.'
        ],
        normal: [
          'La constancia es la clave para dominar el teclado sin mirar las teclas. Empieza despacio, cuida cada letra y la velocidad llegará sola.',
          'Los estudiantes de tecnología escriben código, apuntes y mensajes todos los días, así que la buena postura es muy importante.'
        ],
        hard: [
          'La programación eficiente combina lógica clara, pruebas automáticas y comunicación precisa; ¡no olvides los acentos ni los signos de puntuación!'
        ]
      }
    },
    {
      code: 'it', name: 'Italian', speechLang: 'it-IT', rtl: false, ime: false,
      hint: 'Use your keyboard layout for accented vowels like à, è, é, ò.',
      passages: {
        easy: [
          'Ogni giorno è una buona occasione per imparare qualcosa di nuovo e scrivere meglio.',
          'Mantieni le mani rilassate e concentrati sulla precisione prima della velocità.'
        ],
        normal: [
          'La pratica costante trasforma la digitazione in un gesto naturale. Guarda sempre lo schermo e lascia che le dita trovino i tasti giusti.'
        ],
        hard: [
          'Scrivere codice pulito richiede attenzione ai dettagli, strutture dati adeguate e una buona capacità di risolvere problemi complessi!'
        ]
      }
    },
    {
      code: 'de', name: 'German', speechLang: 'de-DE', rtl: false, ime: false,
      hint: 'Supports German umlauts (ä, ö, ü) and ß.',
      passages: {
        easy: [
          'Übung macht den Meister. Tippe ruhig, sicher und mit geradem Rücken jeden Tag.',
          'Genauigkeit kommt immer vor der Geschwindigkeit beim Lernen am Computer.'
        ],
        normal: [
          'Wenn du regelmäßig zehn Minuten übst, erinnern sich deine Finger bald ganz automatisch an jede Taste auf der Tastatur.'
        ],
        hard: [
          'Zuverlässige Softwareentwicklung verbindet strukturierte Algorithmen, gründliche Tests und präzise Dokumentation — Groß- und Kleinschreibung zählt!'
        ]
      }
    },
    {
      code: 'fr', name: 'French', speechLang: 'fr-FR', rtl: false, ime: false,
      hint: 'Supports French accents (é, è, ê, à, ç) and punctuation.',
      passages: {
        easy: [
          'La patience et la pratique régulière permettent de taper vite sans regarder le clavier.',
          'Chaque petit progrès compte quand on apprend une nouvelle compétence utile.'
        ],
        normal: [
          'Pour progresser durablement, commencez par une bonne posture et concentrez-vous sur la précision avant d’accélérer votre rythme.'
        ],
        hard: [
          'L’informatique moderne exige rigueur, clarté et persévérance : un seul caractère oublié peut provoquer une erreur dans tout le programme !'
        ]
      }
    },
    {
      code: 'pt', name: 'Portuguese', speechLang: 'pt-BR', rtl: false, ime: false,
      hint: 'Supports Portuguese accents (ã, õ, ç, é, ê, á).',
      passages: {
        easy: [
          'Praticar todos os dias ajuda você a digitar com mais calma, foco e confiança.',
          'Comece devagar, acerte as letras e aumente sua velocidade aos poucos.'
        ],
        normal: [
          'A digitação rápida facilita os estudos, a escrita de código e o trabalho em equipe. Mantenha os pulsos confortáveis e relaxados.'
        ],
        hard: [
          'Sistemas bem projetados dependem de algoritmos claros, tratamento cuidadoso de erros e comunicação objetiva entre desenvolvedores!'
        ]
      }
    },
    {
      code: 'zh', name: 'Chinese', speechLang: 'zh-CN', rtl: false, ime: true,
      hint: 'Use your system Chinese IME (Pinyin). Composition events are handled safely.',
      passages: {
        easy: [
          '每天坚持练习打字，你的速度和准确率都会越来越好。',
          '先追求准确，再提高速度，保持放松的坐姿。'
        ],
        normal: [
          '学习编程和打字一样，需要耐心、规律和不断思考。每一次小进步都值得记录下来。'
        ],
        hard: [
          '优秀的软件工程不仅关注代码运行速度，还注重可读性、可维护性和清晰的错误处理机制。'
        ]
      }
    },
    {
      code: 'ja', name: 'Japanese', speechLang: 'ja-JP', rtl: false, ime: true,
      hint: 'Use your system Japanese IME. Confirm candidate text before moving ahead.',
      passages: {
        easy: [
          'まいにち すこしずつ れんしゅう すれば タイピングは じょうずに なります。',
          'まずは せいかくに うつことを いしきして ゆっくり すすめましょう。'
        ],
        normal: [
          'プログラミングの べんきょうでは キーボードを みないで うてるようになると おおきな ちからに なります。'
        ],
        hard: [
          'よい ソフトウェアを つくるには わかりやすい せっけい と ていねいな テスト そして せいかくな にゅうりょく が だいじです。'
        ]
      }
    },
    {
      code: 'ko', name: 'Korean', speechLang: 'ko-KR', rtl: false, ime: true,
      hint: 'Use your system Korean (Hangul) IME. Syllable composition is supported.',
      passages: {
        easy: [
          '매일 조금씩 연습하면 타자 실력이 빠르게 늘어납니다.',
          '정확도를 먼저 챙기면 속도는 자연스럽게 따라옵니다.'
        ],
        normal: [
          '컴퓨터 공학을 공부할 때 바른 자세와 꾸준한 타자 연습은 큰 도움이 됩니다.'
        ],
        hard: [
          '안정적인 프로그램을 작성하려면 명확한 논리와 꼼꼼한 예외 처리, 그리고 정확한 입력 습관이 필요합니다.'
        ]
      }
    },
    {
      code: 'ar', name: 'Arabic', speechLang: 'ar-SA', rtl: true, ime: false,
      hint: 'Right-to-Left (RTL) layout is enabled automatically for Arabic.',
      passages: {
        easy: [
          'الممارسة اليومية تساعدك على الكتابة بسرعة ودقة أكبر كل يوم.',
          'ابدأ بهدوء وركز على الحروف الصحيحة قبل زيادة السرعة.'
        ],
        normal: [
          'تعلم الكتابة باللمس مهارة رائعة لطلاب علوم الحاسوب، لأنها تمنحك وقتاً أكبر للتفكير في الحلول البرمجية.'
        ],
        hard: [
          'بناء البرمجيات الموثوقة يتطلب دقة عالية في التفاصيل، واختبارات مستمرة، وتنظيماً واضحاً للأفكار والبيانات.'
        ]
      }
    },
    {
      code: 'ru', name: 'Russian', speechLang: 'ru-RU', rtl: false, ime: false,
      hint: 'Use your system Cyrillic keyboard layout for Russian typing.',
      passages: {
        easy: [
          'Каждый день маленькая практика помогает печатать быстрее и увереннее.',
          'Сначала следите за точностью, а скорость придёт сама со временем.'
        ],
        normal: [
          'Регулярные занятия по десять минут формируют мышечную память и делают работу с кодом намного приятнее и быстрее.'
        ],
        hard: [
          'Надёжная разработка программного обеспечения требует внимательности к деталям, понятной архитектуры и точного ввода символов!'
        ]
      }
    }
  ];

  function getLanguage(code) {
    return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
  }

  /**
   * Generate a finite passage sized appropriately for duration (minutes) and difficulty.
   * Targets comfortable upper bound so user can finish early OR hit the deadline naturally.
   */
  function generatePassage(langCode, difficulty, minutes) {
    const lang = getLanguage(langCode);
    const pool = lang.passages[difficulty] || lang.passages.easy;
    const isCJK = ['zh', 'ja', 'ko'].includes(lang.code);
    // Approximate chars needed so a strong typist gets a rich finite passage
    const targetChars = isCJK
      ? Math.max(40, Math.round(minutes * (difficulty === 'hard' ? 140 : difficulty === 'normal' ? 100 : 75)))
      : Math.max(120, Math.round(minutes * (difficulty === 'hard' ? 280 : difficulty === 'normal' ? 220 : 165)));

    // Shuffle copy
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    let out = '';
    let idx = 0;
    while (out.length < targetChars) {
      const piece = shuffled[idx % shuffled.length];
      out = out ? (isCJK ? out + ' ' + piece : out + ' ' + piece) : piece;
      idx++;
      if (idx > 60) break;
    }
    return out.trim();
  }

  global.VSLanguages = {
    LIST: LANGUAGES,
    get: getLanguage,
    generatePassage
  };
})(window);
