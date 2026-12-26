/* Offline English/Hindi Dictionary + Optional Online MyMemory Translator + Mic Dictation */
(function (global) {
  'use strict';

  const OFFLINE_DICT = {
    'success': 'सफलता — achievement of an aim or goal',
    'practice': 'अभ्यास — repeated exercise to improve skill',
    'typing': 'टाइपिंग — writing text using a keyboard',
    'accuracy': 'शुद्धता / सटीकता — correctness without errors',
    'speed': 'गति — rate of moving or typing (WPM)',
    'keyboard': 'कीबोर्ड / कुंजीपटल — keys used for input',
    'student': 'विद्यार्थी — a person who studies',
    'computer': 'कंप्यूटर / संगणक — electronic machine for data',
    'code': 'कोड — instructions written for software',
    'algorithm': 'एल्गोरिथ्म — step-by-step problem-solving procedure',
    'memory': 'स्मृति / मेमोरी — storage or recall',
    'focus': 'ध्यान / एकाग्रता — clear concentrated attention',
    'patience': 'धैर्य — calm steady persistence',
    'hello': 'नमस्ते — polite greeting',
    'water': 'पानी / जल — drinking water',
    'station': 'स्टेशन — railway or bus stop',
    'price': 'कीमत / मूल्य — cost of an item',
    'help': 'मदद / सहायता — assistance',
    'book': 'किताब / पुस्तक — written pages for reading',
    'time': 'समय — clock duration',
    'morning': 'सुबह / प्रातः — early part of the day',
    'friend': 'मित्र / दोस्त — companion',
    'error': 'त्रुटि / गलती — mistake or bug',
    'debug': 'डीबग — find and fix errors in code',
    'network': 'नेटवर्क — connected computers/devices',
    'सफलता': 'Success — achieving your target',
    'अभ्यास': 'Practice — daily repeated effort',
    'शुद्धता': 'Accuracy — typing with few mistakes',
    'गति': 'Speed — pace of work or typing',
    'नमस्ते': 'Hello — respectful greeting',
    'पानी': 'Water',
    'धन्यवाद': 'Thank you',
    'मदद': 'Help / Assistance',
    'स्टेशन': 'Station',
    'कीमत': 'Price / Cost'
  };

  let direction = 'en|hi';

  const offlineIndex = new Map();
  const normalizeWord = value => String(value || '').normalize('NFC').trim()
    .toLowerCase().replace(/\s+/g, ' ').replace(/^[.,!?।]+|[.,!?।]+$/g, '').trim();
  function addPair(word, meaning) {
    const key = normalizeWord(word);
    if (!key) return;
    if (!offlineIndex.has(key)) offlineIndex.set(key, new Set());
    offlineIndex.get(key).add(meaning);
  }
  const commonPairs = [
    ['हाथी','elephant'], ['पानी','water'], ['किताब','book'], ['घर','house'],
    ['कुत्ता','dog'], ['बिल्ली','cat'], ['पक्षी','bird'], ['पेड़','tree'],
    ['सूरज','sun'], ['चाँद','moon'], ['आग','fire'], ['हवा','air'],
    ['मछली','fish'], ['शेर','lion'], ['बाघ','tiger'], ['घोड़ा','horse'],
    ['गाय','cow'], ['बकरी','goat'], ['बच्चा','child'], ['दोस्त','friend'],
    ['प्यार','love'], ['खाना','food'], ['दूध','milk'], ['फल','fruit'],
    ['स्कूल','school'], ['शिक्षक','teacher'], ['छात्र','student'],
    ['समय','time'], ['दिन','day'], ['रात','night'], ['सुबह','morning'],
    ['काम','work'], ['मदद','help'], ['सफलता','success'], ['अभ्यास','practice'],
    ['गति','speed'], ['सटीकता','accuracy'], ['टाइपिंग','typing'],
    ['भाषा','language'], ['शब्द','word'], ['नाम','name'], ['प्यार','affection'],
    ['नमस्ते','hello'], ['धन्यवाद','thank you'], ['पृथ्वी','earth'],
    ['नदी','river'], ['समुद्र','sea'], ['पहाड़','mountain'], ['फूल','flower'],
    ['लाल','red'], ['नीला','blue'], ['हरा','green'], ['सफेद','white'],
    ['काला','black'], ['अच्छा','good'], ['बुरा','bad'], ['बड़ा','big'], ['छोटा','small']
  ];
  for (const [hi, en] of [...commonPairs, ...(global.VSOfflinePairs || [])]) {
    addPair(hi, en);
    addPair(en, hi);
  }
  function lookupOffline(word) {
    const clean = normalizeWord(word);
    const matches = offlineIndex.get(clean);
    if (matches?.size) return [...matches].slice(0, 12).join(' · ');
    return OFFLINE_DICT[clean] || null;
  }

  function render(container) {
    if (!container) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    container.innerHTML = `
      <section class="card" id="voiceTranslator" style="margin-bottom:14px;">
        <h2 class="card-title">🎙️ Voice Translator</h2>
        <p class="small muted">हिंदी बोलें और English सुनें, या English बोलें और हिंदी सुनें। बोलने की भाषा चुनें।</p>
        <div class="chip-row" style="margin:10px 0;">
          <button type="button" class="chip-btn" data-voice-lang="hi" aria-pressed="true">हिंदी → English</button>
          <button type="button" class="chip-btn" data-voice-lang="en" aria-pressed="false">English → हिंदी</button>
        </div>
        <label class="small" style="display:flex;gap:8px;align-items:flex-start;">
          <input id="voiceTranslateConsent" type="checkbox" style="width:auto;">
          <span>मैं सहमत हूँ कि ब्राउज़र की speech service आवाज़ और MyMemory अनुवाद के लिए लिखा हुआ टेक्स्ट ऑनलाइन भेज सकती है।</span>
        </label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;">
          <button type="button" class="btn btn-primary" id="voiceTranslateStart">🎙️ Start Speaking</button>
          <button type="button" class="btn" id="voiceTranslateStop" disabled>Stop</button>
          <button type="button" class="btn" id="voiceTranslateSpeak" disabled>🔊 फिर सुनें</button>
        </div>
        <p id="voiceTranslateStatus" role="status" aria-live="polite">भाषा चुनें और Start Speaking दबाएँ।</p>
        <label for="voiceTranscript"><strong>🎙️ आपकी आवाज़ का टेक्स्ट / लिखें</strong></label>
        <textarea id="voiceTranscript" rows="5" placeholder="Start Speaking दबाएँ और बोलें, या यहाँ खुद लिखें।" style="width:100%;margin:8px 0 12px;"></textarea>
        <button type="button" class="btn btn-primary" id="voiceTranslateText">🌐 टेक्स्ट का अनुवाद करें</button>
        <label for="voiceTranslation" style="display:block;margin-top:12px;"><strong>🌐 अनुवाद</strong></label>
        <textarea id="voiceTranslation" rows="5" readonly placeholder="अनुवाद यहाँ दिखेगा।" style="width:100%;margin:8px 0;"></textarea>
        <details><summary>माइक नहीं चल रही?</summary>
          <p>Chrome या Edge में वेबसाइट खोलें। पता बार के पास Site settings में Microphone को Allow करें। ऊपर Mic Settings से माइक टेस्ट करें। अनुवाद के लिए इंटरनेट चाहिए।</p>
        </details>
      </section>
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">📖 Translator &amp; Dictionary</h2>
            <p class="card-subtitle">English या हिंदी शब्द खोजें। ऑफलाइन अर्थ के लिए इंटरनेट नहीं चाहिए जब शब्द-संग्रह डाउनलोड हो जाए।</p>
          </div>
          <div class="chip-row">
            <button type="button" class="chip-btn" id="dictDirEnHi" aria-pressed="${direction === 'en|hi'}">English → Hindi</button>
            <button type="button" class="chip-btn" id="dictDirHiEn" aria-pressed="${direction === 'hi|en'}">Hindi → English</button>
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <input type="text" id="dictInput" placeholder="Enter a word or sentence (e.g. success, accuracy, सफलता)..." style="flex:1;min-width:220px;">
          <button type="button" class="btn btn-primary btn-sm" id="dictOfflineBtn">Offline Lookup</button>
          <button type="button" class="btn btn-cyan btn-sm" id="dictOnlineBtn">Translate Online (MyMemory)</button>
          <button type="button" class="btn btn-sm" id="dictMicBtn" ${SpeechRec ? '' : 'disabled'}>🎙️ Dictate</button>
          <button type="button" class="btn btn-sm" id="dictClearBtn">Clear</button>
        </div>

        <div class="notice-bar warn" style="margin-bottom:10px;">
          <strong>Privacy Notice:</strong> Offline lookup stays 100% in your browser with no internet.
          Clicking <strong>Translate Online</strong> sends your entered text to the external <code>MyMemory</code> translation service (subject to rate limits &amp; max 500 chars).
        </div>

        <div class="feedback-box" id="dictResult">Type a word above or select text on the page and click Offline Lookup.</div>
        <p class="small muted">शब्द-संग्रह <a href="https://en.wiktionary.org/" target="_blank" rel="noopener">Wiktionary contributors</a> से, <a href="https://kaikki.org/dictionary/Hindi/index.html" target="_blank" rel="noopener">Kaikki</a> द्वारा निकाला गया। <a href="./DICTIONARY-LICENSE.md">लाइसेंस और स्रोत</a></p>

        <div style="margin-top:12px;">
          <div class="small muted" style="margin-bottom:6px;">Quick Offline Words:</div>
          <div class="chip-row">
            ${['success', 'accuracy', 'practice', 'algorithm', 'debug', 'सफलता', 'अभ्यास', 'नमस्ते'].map(w =>
              `<button type="button" class="chip-btn" data-quick-word="${w}">${w}</button>`
            ).join('')}
          </div>
        </div>
      </div>
    `;

    const input = container.querySelector('#dictInput');
    const out = container.querySelector('#dictResult');
    global.VSVoiceTranslator?.mount(container.querySelector('#voiceTranslator'));

    container.querySelector('#dictDirEnHi').onclick = () => { direction = 'en|hi'; render(container); };
    container.querySelector('#dictDirHiEn').onclick = () => { direction = 'hi|en'; render(container); };
    container.querySelector('#dictClearBtn').onclick = () => { input.value = ''; out.className = 'feedback-box'; out.textContent = 'Cleared.'; };

    container.querySelectorAll('[data-quick-word]').forEach(b => b.onclick = () => {
      input.value = b.getAttribute('data-quick-word');
      container.querySelector('#dictOfflineBtn').click();
    });

    container.querySelector('#dictOfflineBtn').onclick = () => {
      const text = input.value.trim() || (window.getSelection ? window.getSelection().toString().trim() : '');
      if (!text) { out.className = 'feedback-box err'; out.textContent = 'Please type or select a word first.'; return; }
      input.value = text;
      const res = lookupOffline(text);
      if (res) {
        out.className = 'feedback-box ok';
        out.textContent = '📖 ऑफलाइन अर्थ — ' + res;
      } else {
        out.className = 'feedback-box';
        out.textContent = `"${text}" is not in the compact offline word list. You can try Translate Online (MyMemory) if connected to the internet.`;
      }
    };
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); container.querySelector('#dictOfflineBtn').click(); }
    });

    container.querySelector('#dictOnlineBtn').onclick = async () => {
      const text = input.value.trim();
      if (!text) { out.className = 'feedback-box err'; out.textContent = 'Enter text to translate.'; return; }
      if (text.length > 500) { out.className = 'feedback-box err'; out.textContent = 'Input exceeds 500 characters. Please shorten your text for MyMemory.'; return; }
      out.className = 'feedback-box';
      out.textContent = 'Sending to MyMemory translation API...';
      try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(direction)}`;
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        const translated = data && data.responseData && data.responseData.translatedText;
        if (!translated) throw new Error('Empty translation response');
        out.className = 'feedback-box ok';
        out.innerHTML = `<strong>Online Translation (MyMemory):</strong> ${translated}`;
      } catch (err) {
        out.className = 'feedback-box err';
        out.textContent = `Online translation failed or rate-limited (${err.message}). Offline dictionary remains available.`;
      }
    };

    container.querySelector('#dictMicBtn').onclick = () => {
      if (!SpeechRec) return;
      try {
        const rec = new SpeechRec();
        rec.lang = direction.startsWith('hi') ? 'hi-IN' : 'en-US';
        global.VSVoiceLabels.setMicActive(true);
        out.textContent = '🎙️ Listening for dictation...';
        rec.onresult = e => {
          input.value = e.results[0][0].transcript;
          out.textContent = 'Dictated! Click Offline Lookup or Translate Online.';
        };
        rec.onerror = () => { out.textContent = 'Mic error or permission denied.'; global.VSVoiceLabels.setMicActive(false); };
        rec.onend = () => global.VSVoiceLabels.setMicActive(false);
        rec.start();
      } catch {
        global.VSVoiceLabels.setMicActive(false);
        out.textContent = 'Could not start speech dictation on this device.';
      }
    };
  }

  global.VSDictionary = { render, lookupOffline };
})(window);
