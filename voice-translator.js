(() => {
  function mount(root) {
    if (!root) return;
    const find = id => root.querySelector('#' + id);
    const status = find('voiceTranslateStatus');
    const transcript = find('voiceTranscript');
    const output = find('voiceTranslation');
    const start = find('voiceTranslateStart');
    const stop = find('voiceTranslateStop');
    const replay = find('voiceTranslateSpeak');
    const consent = find('voiceTranslateConsent');
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let source = 'hi', recognition = null, controller = null, generation = 0;
    let translated = '', targetVoice = 'en-US';
    function micActive(value) { window.VSVoiceLabels?.setMicActive(value); }
    function stopAll() {
      generation++;
      if (controller) controller.abort();
      controller = null;
      const old = recognition;
      recognition = null;
      if (old) { old.onend = null; old.onerror = null; old.onresult = null; try { old.abort(); } catch {} }
      micActive(false);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      start.disabled = !SpeechRec;
      stop.disabled = true;
    }
    function speak() {
      if (!translated || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(translated);
      utterance.lang = targetVoice;
      utterance.onerror = () => { status.textContent = 'आवाज़ चल नहीं सकी। अनुवाद नीचे पढ़ सकते हैं।'; };
      window.speechSynthesis.speak(utterance);
    }
    async function translate(text, language, current) {
      if (current !== generation || !root.isConnected) return;
      status.textContent = 'अनुवाद हो रहा है…';
      const to = language === 'hi' ? 'en' : 'hi';
      targetVoice = to === 'hi' ? 'hi-IN' : 'en-US';
      if (text.length > 500) {
        status.textContent = 'यह वाक्य बहुत लंबा है। कृपया छोटे वाक्य बोलें।';
        stop.disabled = true;
        start.disabled = false;
        return;
      }
      controller = new AbortController();
      const timeout = setTimeout(() => controller?.abort(), 15000);
      try {
        const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text)
          + '&langpair=' + encodeURIComponent(language + '|' + to);
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error('Translation unavailable');
        const data = await response.json();
        if (current !== generation) return;
        if (Number(data.responseStatus) !== 200 || !data.responseData?.translatedText) throw new Error('Translation unavailable');
        translated = String(data.responseData.translatedText);
        output.value = translated;
        replay.disabled = !('speechSynthesis' in window);
        status.textContent = '✅ अनुवाद तैयार है।';
        speak();
      } catch {
        if (current === generation) status.textContent = 'अनुवाद नहीं हो सका। इंटरनेट जाँचें या बाद में दोबारा कोशिश करें।';
      } finally {
        clearTimeout(timeout);
        if (current === generation) {
          controller = null;
          start.disabled = !SpeechRec;
          stop.disabled = true;
        }
      }
    }
    root.querySelectorAll('[data-voice-lang]').forEach(button => {
      button.onclick = () => {
        stopAll();
        source = button.dataset.voiceLang;
        root.querySelectorAll('[data-voice-lang]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        status.textContent = 'भाषा चुनी गई। Start Speaking दबाएँ।';
        translated = '';
        replay.disabled = true;
        transcript.value = output.value = '';
      };
    });
    find('voiceTranslateText').onclick = () => {
      const text = transcript.value.trim();
      if (!text) { status.textContent = 'पहले बोलें या टेक्स्ट बॉक्स में लिखें।'; return; }
      if (!consent.checked) { status.textContent = 'ऑनलाइन अनुवाद के लिए सहमति बॉक्स चुनें।'; return; }
      stopAll();
      translated = '';
      replay.disabled = true;
      output.value = '';
      translate(text, source, generation);
    };
    transcript.addEventListener('input', () => {
      if (recognition || controller) stopAll();
      translated = '';
      output.value = '';
      replay.disabled = true;
      status.textContent = 'टेक्स्ट बदला गया। अनुवाद करें दबाएँ।';
    });
    if (!SpeechRec || !window.isSecureContext) {
      start.disabled = true;
      status.textContent = 'इस ब्राउज़र में speech recognition उपलब्ध नहीं है। HTTPS पर Chrome/Edge आज़माएँ।';
      return;
    }
    start.onclick = async () => {
      if (!consent.checked) {
        status.textContent = 'Start Speaking से पहले ऊपर वाला सहमति बॉक्स ☑ टिक करें। Speech recognition में आवाज़ ऑनलाइन सेवा तक जा सकती है।';
        consent.focus();
        return;
      }
      stopAll();
      const current = generation;
      if (!navigator.mediaDevices?.getUserMedia) {
        status.textContent = 'इस ब्राउज़र में माइक उपलब्ध नहीं है। वेबसाइट सीधे Chrome या Edge में खोलें।';
        return;
      }
      start.disabled = true;
      stop.disabled = false;
      status.textContent = '🎙️ ब्राउज़र में Microphone के लिए Allow चुनें…';
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        stream.getTracks().forEach(track => track.stop());
        if (current !== generation || !root.isConnected) return;
      } catch (error) {
        if (current !== generation) return;
        start.disabled = false;
        stop.disabled = true;
        const messages = {
          NotAllowedError: 'माइक की अनुमति नहीं मिली। Chrome में पता बार के पास Site settings → Microphone → Allow करें।',
          NotFoundError: 'माइक नहीं मिली। लैपटॉप की Sound settings में माइक जाँचें।',
          NotReadableError: 'माइक उपलब्ध नहीं है। दूसरे ऐप में माइक बंद करके दोबारा कोशिश करें।'
        };
        status.textContent = messages[error.name] || 'माइक नहीं खुली। वेबसाइट सीधे Chrome में खोलकर फिर कोशिश करें।';
        return;
      }
      translated = '';
      replay.disabled = true;
      transcript.value = output.value = '';
      try {
        const rec = new SpeechRec();
        recognition = rec;
        const language = source;
        rec.lang = language === 'hi' ? 'hi-IN' : 'en-US';
        rec.interimResults = true;
        rec.continuous = false;
        let received = false;
        rec.onstart = () => { status.textContent = '🎙️ अब बोलें…'; };
        rec.onresult = event => {
          if (current !== generation || !root.isConnected) return;
          let partial = '', final = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (result.isFinal) final += result[0].transcript;
            else partial += result[0].transcript;
          }
          transcript.value = final || partial;
          if (final.trim() && !received) {
            received = true;
            try { rec.stop(); } catch {}
            micActive(false);
            translate(final.trim(), language, current);
          }
        };
        rec.onerror = event => {
          if (current !== generation) return;
          const errors = {
            'not-allowed': 'माइक की अनुमति नहीं मिली। साइट की Microphone सेटिंग में Allow करें।',
            'audio-capture': 'माइक नहीं मिली। Mic Settings में टेस्ट करें।',
            'no-speech': 'आवाज़ नहीं मिली। दोबारा Start Speaking दबाएँ।',
            'network': 'Speech service से संपर्क नहीं हुआ। इंटरनेट जाँचें और Chrome में दोबारा कोशिश करें।',
            'language-not-supported': 'चुनी हुई भाषा इस ब्राउज़र की Speech service में उपलब्ध नहीं है। दूसरी भाषा चुनें।',
            'service-not-allowed': 'ब्राउज़र ने speech service की अनुमति नहीं दी।'
          };
          status.textContent = errors[event.error] || 'Speech recognition रुक गई। फिर कोशिश करें।';
          start.disabled = false;
          stop.disabled = true;
          micActive(false);
        };
        rec.onend = () => {
          if (current !== generation) return;
          recognition = null;
          micActive(false);
          if (!received) {
            start.disabled = false;
            stop.disabled = true;
            if (status.textContent.includes('अब बोलें')) status.textContent = 'कोई वाक्य नहीं मिला। फिर Start Speaking दबाएँ।';
          }
        };
        micActive(true);
        start.disabled = true;
        stop.disabled = false;
        status.textContent = 'माइक की अनुमति की प्रतीक्षा…';
        rec.start();
      } catch {
        stopAll();
        status.textContent = 'माइक शुरू नहीं हुई। Mic Settings और ब्राउज़र अनुमति जाँचें।';
      }
    };
    stop.onclick = () => { stopAll(); status.textContent = 'माइक और अनुवाद रोक दिया गया।'; };
    replay.onclick = speak;
    window.addEventListener('pagehide', stopAll, { once: true });
  }
  window.VSVoiceTranslator = { mount };
})();

