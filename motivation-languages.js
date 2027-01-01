/*
 * Shared Language Vocabulary Data (formerly motivation-languages.js).
 * Note: Motivation & Smart Coach side pages have been removed as requested.
 * This file is intentionally retained strictly as shared language phrase data
 * used by Language Quest, Voice Practice, Listening Test, and Dictionary.
 */
(function (global) {
  'use strict';

  const SHARED_PHRASES = {
    en: {
      greetings: [
        { term: 'Hello', meaning: 'Greeting / नमस्ते' },
        { term: 'Good morning', meaning: 'Morning greeting / सुप्रभात' },
        { term: 'How are you?', meaning: 'Asking well-being / आप कैसे हैं?' },
        { term: 'Thank you very much', meaning: 'Gratitude / बहुत धन्यवाद' },
        { term: 'See you tomorrow', meaning: 'Friendly goodbye / कल मिलते हैं' },
        { term: 'Nice to meet you', meaning: 'First meeting / मिलकर खुशी हुई' }
      ],
      everyday: [
        { term: 'Yes', meaning: 'Agreement / हाँ' },
        { term: 'No', meaning: 'Refusal / नहीं' },
        { term: 'Please', meaning: 'Polite request / कृपया' },
        { term: 'Sorry', meaning: 'Apology / माफ़ कीजिए' },
        { term: 'Water', meaning: 'Drinking water / पानी' },
        { term: 'Time', meaning: 'Clock / समय' }
      ],
      sentences: [
        { term: 'Where is the railway station?', meaning: 'Asking directions / रेलवे स्टेशन कहाँ है?' },
        { term: 'What is the price of this?', meaning: 'Asking price / इसकी कीमत क्या है?' },
        { term: 'Can you speak slowly please?', meaning: 'Asking clarity / कृपया धीरे बोलिए' },
        { term: 'I am learning computer science.', meaning: 'Self intro / मैं कंप्यूटर साइंस सीख रहा हूँ' },
        { term: 'Could you help me find my seat?', meaning: 'Travel help / मेरी सीट ढूँढने में मदद करेंगे?' },
        { term: 'My interview starts at ten o’clock.', meaning: 'Interview / मेरा इंटरव्यू दस बजे शुरू है' }
      ]
    },
    hi: {
      greetings: [
        { term: 'नमस्ते', meaning: 'Hello' },
        { term: 'सुप्रभात', meaning: 'Good morning' },
        { term: 'आप कैसे हैं?', meaning: 'How are you?' },
        { term: 'धन्यवाद', meaning: 'Thank you' },
        { term: 'शुभ रात्रि', meaning: 'Good night' },
        { term: 'फिर मिलेंगे', meaning: 'See you again' }
      ],
      everyday: [
        { term: 'हाँ', meaning: 'Yes' },
        { term: 'नहीं', meaning: 'No' },
        { term: 'कृपया', meaning: 'Please' },
        { term: 'माफ़ कीजिए', meaning: 'Sorry / Excuse me' },
        { term: 'पानी', meaning: 'Water' },
        { term: 'किताब', meaning: 'Book' }
      ],
      sentences: [
        { term: 'रेलवे स्टेशन कहाँ है?', meaning: 'Where is the railway station?' },
        { term: 'इसकी कीमत क्या है?', meaning: 'What is the price of this?' },
        { term: 'कृपया धीरे बोलिए।', meaning: 'Please speak slowly.' },
        { term: 'मेरा नाम बिसु है।', meaning: 'My name is Bisu.' },
        { term: 'क्या मुझे मदद मिल सकती है?', meaning: 'Can I get some help?' },
        { term: 'मैं रोज़ अभ्यास करता हूँ।', meaning: 'I practice every day.' }
      ]
    },
    es: {
      greetings: [
        { term: 'Hola', meaning: 'Hello' },
        { term: 'Buenos días', meaning: 'Good morning' },
        { term: '¿Cómo estás?', meaning: 'How are you?' },
        { term: 'Muchas gracias', meaning: 'Thank you very much' },
        { term: 'Hasta mañana', meaning: 'See you tomorrow' },
        { term: 'Mucho gusto', meaning: 'Nice to meet you' }
      ],
      everyday: [
        { term: 'Sí', meaning: 'Yes' },
        { term: 'No', meaning: 'No' },
        { term: 'Por favor', meaning: 'Please' },
        { term: 'Lo siento', meaning: 'Sorry' },
        { term: 'Agua', meaning: 'Water' },
        { term: 'Ayuda', meaning: 'Help' }
      ],
      sentences: [
        { term: '¿Dónde está la estación?', meaning: 'Where is the station?' },
        { term: '¿Cuánto cuesta esto?', meaning: 'What is the price of this?' },
        { term: '¿Puede hablar más despacio?', meaning: 'Can you speak slowly?' },
        { term: 'Estudio ingeniería informática.', meaning: 'I study computer engineering.' }
      ]
    },
    it: {
      greetings: [
        { term: 'Ciao', meaning: 'Hello / Hi' },
        { term: 'Buongiorno', meaning: 'Good morning' },
        { term: 'Come stai?', meaning: 'How are you?' },
        { term: 'Grazie mille', meaning: 'Thank you very much' },
        { term: 'A domani', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: 'Sì', meaning: 'Yes' },
        { term: 'No', meaning: 'No' },
        { term: 'Per favore', meaning: 'Please' },
        { term: 'Scusa', meaning: 'Sorry' },
        { term: 'Acqua', meaning: 'Water' }
      ],
      sentences: [
        { term: 'Dov’è la stazione?', meaning: 'Where is the station?' },
        { term: 'Quanto costa questo?', meaning: 'What is the price of this?' },
        { term: 'Può parlare più lentamente?', meaning: 'Can you speak slowly?' }
      ]
    },
    de: {
      greetings: [
        { term: 'Hallo', meaning: 'Hello' },
        { term: 'Guten Morgen', meaning: 'Good morning' },
        { term: 'Wie geht es dir?', meaning: 'How are you?' },
        { term: 'Vielen Dank', meaning: 'Thank you very much' },
        { term: 'Bis morgen', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: 'Ja', meaning: 'Yes' },
        { term: 'Nein', meaning: 'No' },
        { term: 'Bitte', meaning: 'Please' },
        { term: 'Entschuldigung', meaning: 'Sorry / Excuse me' },
        { term: 'Wasser', meaning: 'Water' }
      ],
      sentences: [
        { term: 'Wo ist der Bahnhof?', meaning: 'Where is the station?' },
        { term: 'Wie viel kostet das?', meaning: 'What is the price of this?' },
        { term: 'Können Sie langsamer sprechen?', meaning: 'Can you speak slowly?' }
      ]
    },
    fr: {
      greetings: [
        { term: 'Bonjour', meaning: 'Hello / Good morning' },
        { term: 'Bonsoir', meaning: 'Good evening' },
        { term: 'Comment allez-vous ?', meaning: 'How are you?' },
        { term: 'Merci beaucoup', meaning: 'Thank you very much' },
        { term: 'À demain', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: 'Oui', meaning: 'Yes' },
        { term: 'Non', meaning: 'No' },
        { term: 'S’il vous plaît', meaning: 'Please' },
        { term: 'Pardon', meaning: 'Sorry / Excuse me' },
        { term: 'Eau', meaning: 'Water' }
      ],
      sentences: [
        { term: 'Où est la gare ?', meaning: 'Where is the station?' },
        { term: 'Combien coûte ceci ?', meaning: 'What is the price of this?' },
        { term: 'Pouvez-vous parler plus lentement ?', meaning: 'Can you speak slowly?' }
      ]
    },
    pt: {
      greetings: [
        { term: 'Olá', meaning: 'Hello' },
        { term: 'Bom dia', meaning: 'Good morning' },
        { term: 'Tudo bem?', meaning: 'How are you?' },
        { term: 'Muito obrigado', meaning: 'Thank you very much' },
        { term: 'Até amanhã', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: 'Sim', meaning: 'Yes' },
        { term: 'Não', meaning: 'No' },
        { term: 'Por favor', meaning: 'Please' },
        { term: 'Desculpa', meaning: 'Sorry' },
        { term: 'Água', meaning: 'Water' }
      ],
      sentences: [
        { term: 'Onde fica a estação?', meaning: 'Where is the station?' },
        { term: 'Quanto custa isso?', meaning: 'What is the price of this?' },
        { term: 'Pode falar mais devagar?', meaning: 'Can you speak slowly?' }
      ]
    },
    zh: {
      greetings: [
        { term: '你好', meaning: 'Hello' },
        { term: '早上好', meaning: 'Good morning' },
        { term: '你好吗？', meaning: 'How are you?' },
        { term: '非常感谢', meaning: 'Thank you very much' },
        { term: '明天见', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: '是', meaning: 'Yes' },
        { term: '不是', meaning: 'No' },
        { term: '请', meaning: 'Please' },
        { term: '对不起', meaning: 'Sorry' },
        { term: '水', meaning: 'Water' }
      ],
      sentences: [
        { term: '火车站在哪里？', meaning: 'Where is the station?' },
        { term: '这个多少钱？', meaning: 'What is the price of this?' },
        { term: '请说慢一点。', meaning: 'Please speak slowly.' }
      ]
    },
    ja: {
      greetings: [
        { term: 'こんにちは', meaning: 'Hello' },
        { term: 'おはようございます', meaning: 'Good morning' },
        { term: 'お元気ですか？', meaning: 'How are you?' },
        { term: 'ありがとうございます', meaning: 'Thank you very much' },
        { term: 'また明日', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: 'はい', meaning: 'Yes' },
        { term: 'いいえ', meaning: 'No' },
        { term: 'お願いします', meaning: 'Please' },
        { term: 'すみません', meaning: 'Sorry / Excuse me' },
        { term: '水', meaning: 'Water' }
      ],
      sentences: [
        { term: '駅はどこですか？', meaning: 'Where is the station?' },
        { term: 'これはいくらですか？', meaning: 'What is the price of this?' },
        { term: 'ゆっくり話してください。', meaning: 'Please speak slowly.' }
      ]
    },
    ko: {
      greetings: [
        { term: '안녕하세요', meaning: 'Hello' },
        { term: '좋은 아침이에요', meaning: 'Good morning' },
        { term: '잘 지내세요?', meaning: 'How are you?' },
        { term: '정말 감사합니다', meaning: 'Thank you very much' },
        { term: '내일 봐요', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: '네', meaning: 'Yes' },
        { term: '아니요', meaning: 'No' },
        { term: '부탁합니다', meaning: 'Please' },
        { term: '죄송합니다', meaning: 'Sorry' },
        { term: '물', meaning: 'Water' }
      ],
      sentences: [
        { term: '역이 어디에 있나요?', meaning: 'Where is the station?' },
        { term: '이거 얼마예요?', meaning: 'What is the price of this?' },
        { term: '천천히 말씀해 주세요.', meaning: 'Please speak slowly.' }
      ]
    },
    ar: {
      greetings: [
        { term: 'مرحباً', meaning: 'Hello' },
        { term: 'صباح الخير', meaning: 'Good morning' },
        { term: 'كيف حالك؟', meaning: 'How are you?' },
        { term: 'شكراً جزيلاً', meaning: 'Thank you very much' },
        { term: 'أراك غداً', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: 'نعم', meaning: 'Yes' },
        { term: 'لا', meaning: 'No' },
        { term: 'من فضلك', meaning: 'Please' },
        { term: 'آسف', meaning: 'Sorry' },
        { term: 'ماء', meaning: 'Water' }
      ],
      sentences: [
        { term: 'أين المحطة؟', meaning: 'Where is the station?' },
        { term: 'كم سعر هذا؟', meaning: 'What is the price of this?' },
        { term: 'من فضلك تحدث ببطء.', meaning: 'Please speak slowly.' }
      ]
    },
    ru: {
      greetings: [
        { term: 'Привет', meaning: 'Hello' },
        { term: 'Доброе утро', meaning: 'Good morning' },
        { term: 'Как дела?', meaning: 'How are you?' },
        { term: 'Большое спасибо', meaning: 'Thank you very much' },
        { term: 'До завтра', meaning: 'See you tomorrow' }
      ],
      everyday: [
        { term: 'Да', meaning: 'Yes' },
        { term: 'Нет', meaning: 'No' },
        { term: 'Пожалуйста', meaning: 'Please' },
        { term: 'Извините', meaning: 'Sorry / Excuse me' },
        { term: 'Вода', meaning: 'Water' }
      ],
      sentences: [
        { term: 'Где находится станция?', meaning: 'Where is the station?' },
        { term: 'Сколько это стоит?', meaning: 'What is the price of this?' },
        { term: 'Говорите, пожалуйста, медленнее.', meaning: 'Please speak slowly.' }
      ]
    }
  };

  function getPhrases(langCode) {
    return SHARED_PHRASES[langCode] || SHARED_PHRASES.en;
  }

  function getAllFlat(langCode) {
    const p = getPhrases(langCode);
    return [
      ...p.greetings.map(x => ({ ...x, group: 'greetings' })),
      ...p.everyday.map(x => ({ ...x, group: 'everyday' })),
      ...p.sentences.map(x => ({ ...x, group: 'sentences' }))
    ];
  }

  global.VSMotivationLanguages = {
    DATA: SHARED_PHRASES,
    getPhrases,
    getAllFlat
  };
})(window);
