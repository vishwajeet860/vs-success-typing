/* Voice Labels & Safe Speech Synthesis Helper */
(function (global) {
  'use strict';

  let micActive = false;
  let intentionalAudioActive = false;

  function isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  function isEnabled() {
    const p = global.VSProfiles && global.VSProfiles.getActiveProfile();
    return Boolean(p && p.prefs && p.prefs.voiceLabelsOn);
  }

  function setMicActive(flag) {
    micActive = Boolean(flag);
    if (micActive && isSupported()) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  }

  function getBestVoice(langCode) {
    if (!isSupported()) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const lower = (langCode || 'en-US').toLowerCase();
    const prefix = lower.split('-')[0];
    return (
      voices.find(v => v.lang.toLowerCase() === lower) ||
      voices.find(v => v.lang.toLowerCase().startsWith(prefix)) ||
      voices.find(v => v.default) ||
      voices[0]
    );
  }

  /**
   * Speak a feature/tab label ONLY when Voice Labels is ON,
   * never interrupting microphone recording or intentional Listen/Play audio.
   */
  function speakLabel(text) {
    if (!text || !isEnabled() || micActive || intentionalAudioActive || !isSupported()) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).slice(0, 80));
      u.rate = 1.05;
      u.pitch = 1.0;
      const v = getBestVoice('en-US');
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech errors gracefully
    }
  }

  /**
   * Intentional speech playback (e.g. Language Quest, Voice Practice, Listening Test).
   */
  function speakText(text, langTag, onDone) {
    if (!text) return { ok: false, reason: 'No text provided.' };
    if (micActive) return { ok: false, reason: 'Microphone is active. Stop mic before playback.' };
    if (!isSupported()) return { ok: false, reason: 'Speech synthesis is unavailable in this browser.' };
    try {
      intentionalAudioActive = true;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = langTag || 'en-US';
      const v = getBestVoice(langTag || 'en-US');
      if (v) u.voice = v;
      u.rate = 0.94;
      u.onend = () => {
        intentionalAudioActive = false;
        if (typeof onDone === 'function') onDone(true);
      };
      u.onerror = () => {
        intentionalAudioActive = false;
        if (typeof onDone === 'function') onDone(false);
      };
      window.speechSynthesis.speak(u);
      return { ok: true, voiceName: v ? v.name : 'System default' };
    } catch {
      intentionalAudioActive = false;
      return { ok: false, reason: 'Unable to start speech playback on this device.' };
    }
  }

  function listVoicesCount() {
    if (!isSupported()) return 0;
    return (window.speechSynthesis.getVoices() || []).length;
  }

  global.VSVoiceLabels = {
    isSupported,
    isEnabled,
    setMicActive,
    speakLabel,
    speakText,
    getBestVoice,
    listVoicesCount
  };
})(window);
