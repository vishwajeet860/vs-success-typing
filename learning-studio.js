/* Learning Studio: Tutor, Report, 2P Battle, Voice Practice & Accessibility */
(function (global) {
  'use strict';

  let activeTab = 'tutor'; // 'tutor' | 'report' | 'battle' | 'voice' | 'access'
  let recognition = null;
  let micRunning = false;
  let voiceIdx = 0;

  // Battle state
  let battleTimer = null;

  const VOICE_PHRASES = [
    { text: 'Hello, my name is Bisu and I am learning computer science.', lang: 'en-US' },
    { text: 'Where is the railway station?', lang: 'en-US' },
    { text: 'नमस्ते, मैं रोज़ टाइपिंग का अभ्यास करता हूँ।', lang: 'hi-IN' },
    { text: 'Good morning, could you please speak slowly?', lang: 'en-US' }
  ];

  function stopMic() {
    if (recognition) {
      try { recognition.stop(); } catch {}
      recognition = null;
    }
    micRunning = false;
    global.VSVoiceLabels && global.VSVoiceLabels.setMicActive(false);
  }

  function render(container, initialTab) {
    if (!container) return;
    stopMic();
    if (battleTimer) { clearInterval(battleTimer); battleTimer = null; }
    if (initialTab) activeTab = initialTab;

    container.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">🛠️ Learning Studio &amp; Accessibility</h2>
            <p class="card-subtitle">Local Tutor, Report, Same-Device 2P Battle, Voice Mic Practice &amp; Access Controls</p>
          </div>
        </div>
        <div class="sub-tabs" role="tablist">
          <button type="button" class="chip-btn" role="tab" data-ls-tab="tutor" aria-selected="${activeTab === 'tutor'}">Tutor</button>
          <button type="button" class="chip-btn" role="tab" data-ls-tab="report" aria-selected="${activeTab === 'report'}">Report &amp; Ranking</button>
          <button type="button" class="chip-btn" role="tab" data-ls-tab="battle" aria-selected="${activeTab === 'battle'}">2P Battle</button>
          <button type="button" class="chip-btn" role="tab" data-ls-tab="voice" aria-selected="${activeTab === 'voice'}">Voice &amp; Mic</button>
          <button type="button" class="chip-btn" role="tab" data-ls-tab="access" aria-selected="${activeTab === 'access'}">Access</button>
        </div>
        <div id="lsBody"></div>
      </div>
    `;

    container.querySelectorAll('[data-ls-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-ls-tab');
        global.VSVoiceLabels && global.VSVoiceLabels.speakLabel(`Studio ${activeTab}`);
        render(container);
      });
    });

    const body = container.querySelector('#lsBody');
    if (activeTab === 'tutor') renderTutor(body);
    else if (activeTab === 'report') renderReport(body);
    else if (activeTab === 'battle') renderBattle(body);
    else if (activeTab === 'voice') renderVoice(body);
    else renderAccess(body);
  }

  function renderTutor(body) {
    body.innerHTML = `
      <div class="notice-bar info" style="margin-bottom:10px;">
        <strong>Local Rule-Based Tutor</strong> — responds immediately using built-in coaching rules (not a connected AI model).
      </div>
      <div class="grid-2">
        <div class="field">
          <label for="stTutorLang">Language</label>
          <select id="stTutorLang">
            <option value="en">English</option>
            <option value="hi">Hindi</option>
          </select>
        </div>
        <div class="field">
          <label for="stTutorQ">Ask about speed or accuracy</label>
          <input type="text" id="stTutorQ" placeholder="e.g. How to increase WPM? or Too many errors">
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="stTutorAsk" style="margin-top:8px;">Get Coaching Tip</button>
      <div class="feedback-box ok" id="stTutorAns" style="margin-top:10px;">Ask any question about typing speed, accuracy, posture, or CSE code typing.</div>
    `;
    body.querySelector('#stTutorAsk').onclick = () => {
      const q = body.querySelector('#stTutorQ').value.toLowerCase();
      const lang = body.querySelector('#stTutorLang').value;
      let ans = lang === 'hi'
        ? 'रोज़ 10 मिनट Learning Class में Home Row का अभ्यास करें। पहले शुद्धता (90%+) बनाएँ, गति अपने आप बढ़ेगी।'
        : 'Practice Home Row in Learning Class for 10 calm minutes daily. Aim for 90%+ accuracy before pushing speed.';
      if (/wpm|speed|fast|तेज|गति/.test(q)) {
        ans = lang === 'hi'
          ? 'गति बढ़ाने के लिए Speed Training Lab में 1-मिनट के सेट चलाएँ और कीबोर्ड देखने से बचें।'
          : 'To raise WPM: keep fingers lightly on ASDF/JKL;, run 1-minute Speed Lab sets, and read two words ahead.';
      } else if (/acc|error|wrong|mistake|गलती/.test(q)) {
        ans = lang === 'hi'
          ? 'गलतियाँ कम करने के लिए Practice Hub → Accuracy Gate और Typing Insights की 60s Key Drill चलाएँ।'
          : 'To fix errors: use Practice Hub → Accuracy Gate and drill your top missed keys in History & Key Practice.';
      } else if (/code|symbol|bracket/.test(q)) {
        ans = lang === 'hi'
          ? 'कोडिंग चिह्नों के लिए Typing Arcade → Code Sprint और Punctuation Lab चुनें।'
          : 'For code punctuation ({}, [], =>, ;), practice in Typing Arcade → Code Sprint and Punctuation Lab.';
      }
      body.querySelector('#stTutorAns').textContent = ans;
    };
  }

  function renderReport(body) {
    const profiles = global.VSProfiles.listProfiles();
    const ranked = profiles.map(p => {
      const best = p.dailyAggregates ? Object.values(p.dailyAggregates).reduce((m, d) => Math.max(m, d.bestScore || 0), 0) : 0;
      const bestWpm = p.dailyAggregates ? Object.values(p.dailyAggregates).reduce((m, d) => Math.max(m, d.bestWpm || 0), 0) : 0;
      return { name: p.name, level: p.level || 1, best, bestWpm, diamonds: p.diamonds || 0 };
    }).sort((a, b) => b.best - a.best);

    body.innerHTML = `
      <div class="notice-bar warn" style="margin-bottom:10px;">
        Local Ranking shows <strong>only profiles saved on this browser</strong> — it is NOT a worldwide online leaderboard.
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Player</th><th>Level</th><th>Best Score</th><th>Best WPM</th><th>Diamonds</th></tr></thead>
          <tbody>
            ${ranked.map((r, i) => `<tr><td>${i + 1}</td><td><strong>${r.name}</strong></td><td>Lv ${r.level}</td><td>${r.best}</td><td>${r.bestWpm}</td><td>💎 ${r.diamonds}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderBattle(body) {
    const sample = 'Learning to type accurately helps Bisu write clean code faster during college labs and interviews.';
    body.innerHTML = `
      <div class="notice-bar info" style="margin-bottom:10px;">
        Same-device offline 2-Player Battle: each player gets a <strong>30-second turn</strong> on this keyboard.
      </div>
      <div class="grid-2" style="margin-bottom:10px;">
        <div class="field"><label>Player 1 Name</label><input type="text" id="btP1" value="Bisu"></div>
        <div class="field"><label>Player 2 Name</label><input type="text" id="btP2" value="Friend"></div>
      </div>
      <div class="typing-stage" style="min-height:70px;margin-bottom:8px;">${sample}</div>
      <input type="text" class="typing-input-box" id="btInp" placeholder="Press Start Player 1 Turn..." disabled autocomplete="off">
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
        <button type="button" class="btn btn-primary btn-sm" id="btStart1">Start Turn 1 (30s)</button>
        <button type="button" class="btn btn-cyan btn-sm" id="btStart2" disabled>Start Turn 2 (30s)</button>
        <span class="small muted" id="btStat" style="align-self:center;">Waiting to start...</span>
      </div>
      <div id="btResult" style="margin-top:10px;"></div>
    `;

    let s1 = null, s2 = null;
    const inp = body.querySelector('#btInp');
    const stat = body.querySelector('#btStat');
    const resBox = body.querySelector('#btResult');

    function runTurn(playerNum, onFinish) {
      if (battleTimer) clearInterval(battleTimer);
      inp.value = ''; inp.disabled = false; inp.focus();
      const start = Date.now(), end = start + 30000;
      battleTimer = setInterval(() => {
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        stat.textContent = `Player ${playerNum} — ${left}s left`;
        if (left <= 0 || inp.value.length >= sample.length) {
          clearInterval(battleTimer); battleTimer = null; inp.disabled = true;
          let correct = 0;
          for (let i = 0; i < inp.value.length && i < sample.length; i++) if (inp.value[i] === sample[i]) correct++;
          const wpm = Math.round((correct / 5) / Math.max((Date.now() - start) / 60000, 1 / 60));
          const acc = inp.value.length ? Math.round(correct / inp.value.length * 100) : 0;
          onFinish({ wpm, acc, score: Math.round(wpm * acc / 100) });
        }
      }, 250);
    }

    body.querySelector('#btStart1').onclick = () => runTurn(1, r => {
      s1 = r;
      stat.textContent = `${body.querySelector('#btP1').value}: ${r.wpm} WPM, ${r.acc}% (Score ${r.score})`;
      body.querySelector('#btStart2').disabled = false;
    });
    body.querySelector('#btStart2').onclick = () => runTurn(2, r => {
      s2 = r;
      const n1 = body.querySelector('#btP1').value || 'Player 1';
      const n2 = body.querySelector('#btP2').value || 'Player 2';
      const winner = s1.score > s2.score ? n1 : s2.score > s1.score ? n2 : 'Draw!';
      resBox.innerHTML = `<div class="feedback-box ok"><strong>🏆 Result: ${winner}</strong> — ${n1}: ${s1.score} pts (${s1.wpm} WPM) vs ${n2}: ${s2.score} pts (${s2.wpm} WPM)</div>`;
      global.VSRewards.playSound('reward');
    });
  }

  function renderVoice(body) {
    const cur = VOICE_PHRASES[voiceIdx % VOICE_PHRASES.length];
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const supported = Boolean(SpeechRec);

    body.innerHTML = `
      <div class="notice-bar warn" style="margin-bottom:10px;">
        <strong>Privacy &amp; Accuracy Note:</strong> Microphone permission is requested ONLY when you click Start Mic.
        Browser speech recognition often sends audio to the browser vendor's online service. We show transcript matching only — <strong>never exact pronunciation scoring</strong>.
      </div>
      <div class="card" style="padding:14px;">
        <div class="small muted">Practice Phrase (${cur.lang})</div>
        <div style="font-size:1.25rem;font-weight:700;margin:8px 0;color:var(--accent);">${cur.text}</div>
        <label class="small" style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
          <input type="checkbox" id="vcOptIn" style="width:auto;"> I understand online browser speech recognition may be used if offline mode is unavailable.
        </label>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-cyan btn-sm" id="vcPlay">🔊 Play Phrase</button>
          <button type="button" class="btn btn-sm" id="vcNext">Next Phrase</button>
          <button type="button" class="btn btn-primary btn-sm" id="vcStart" ${supported ? '' : 'disabled'}>🎙️ Start Mic</button>
          <button type="button" class="btn btn-danger btn-sm" id="vcStop">Stop Mic</button>
          <button type="button" class="btn btn-sm" id="vcSettings">Mic Settings</button>
        </div>
        <div class="feedback-box" id="vcOut" style="margin-top:10px;">
          ${supported ? 'Click Play to listen, or opt in and Start Mic to speak.' : 'Speech recognition is unavailable in this browser (try Chrome/Edge on localhost or HTTPS).'}
        </div>
      </div>
    `;

    body.querySelector('#vcPlay').onclick = () => {
      const res = global.VSVoiceLabels.speakText(cur.text, cur.lang);
      if (!res.ok) global.VSApp.toast(res.reason, true);
    };
    body.querySelector('#vcNext').onclick = () => { stopMic(); voiceIdx++; renderVoice(body); };
    body.querySelector('#vcStop').onclick = () => { stopMic(); body.querySelector('#vcOut').textContent = 'Microphone stopped.'; };
    body.querySelector('#vcSettings').onclick = () => { stopMic(); global.VSMicSettings?.open(); };
    body.querySelector('#vcStart').onclick = () => {
      if (!supported) return;
      if (!body.querySelector('#vcOptIn').checked) {
        global.VSApp.toast('Please tick the opt-in box before starting online recognition.', true);
        return;
      }
      stopMic();
      try {
        recognition = new SpeechRec();
        recognition.lang = cur.lang;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        micRunning = true;
        global.VSVoiceLabels.setMicActive(true);
        body.querySelector('#vcOut').textContent = '🎙️ Listening... speak the phrase now.';
        recognition.onresult = e => {
          const transcript = e.results[0][0].transcript;
          body.querySelector('#vcOut').innerHTML = `<strong>Heard transcript:</strong> "${transcript}"<div class="small muted">Transcript match is for practice awareness only — not an exact pronunciation grade.</div>`;
        };
        recognition.onerror = e => {
          body.querySelector('#vcOut').textContent = `Microphone/recognition error: ${e.error}. Check permission or browser support.`;
          stopMic();
        };
        recognition.onend = () => stopMic();
        recognition.start();
      } catch {
        stopMic();
        body.querySelector('#vcOut').textContent = 'Could not start microphone in this browser environment.';
      }
    };
  }

  function renderAccess(body) {
    const p = global.VSProfiles.getActiveProfile();
    const prefs = (p && p.prefs) || {};
    body.innerHTML = `
      <div class="grid-2">
        <button type="button" class="select-card" id="axLarge" aria-pressed="${Boolean(prefs.largeText)}">
          <span class="select-card-title">🔠 Larger Text</span>
          <span class="select-card-desc">${prefs.largeText ? 'ON — Comfortable larger typography' : 'OFF — Standard compact size'}</span>
        </button>
        <button type="button" class="select-card" id="axContrast" aria-pressed="${Boolean(prefs.highContrast)}">
          <span class="select-card-title">◐ High Contrast Mode</span>
          <span class="select-card-desc">${prefs.highContrast ? 'ON — Crisp maximum contrast' : 'OFF — Standard dark navy theme'}</span>
        </button>
        <button type="button" class="select-card" id="axMotion" aria-pressed="${Boolean(prefs.reducedMotion)}">
          <span class="select-card-title">🌿 Reduced Motion</span>
          <span class="select-card-desc">${prefs.reducedMotion ? 'ON — Calm static backdrop' : 'OFF — Gentle world animations'}</span>
        </button>
        <button type="button" class="select-card" id="axVoice" aria-pressed="${Boolean(prefs.voiceLabelsOn)}">
          <span class="select-card-title">🗣️ Spoken Reading Labels</span>
          <span class="select-card-desc">${prefs.voiceLabelsOn ? 'ON — Speaks selected tab names' : 'OFF — Silent navigation'}</span>
        </button>
      </div>
      <div class="notice-bar info" style="margin-top:12px;">
        Keyboard Navigation: Press <strong>Tab</strong> to move focus (clear mint ring), <strong>Enter/Space</strong> to activate, and <strong>Escape</strong> to close any open dialog.
      </div>
    `;
    const toggle = (key, sel) => body.querySelector(sel).onclick = () => {
      global.VSProfiles.updateActiveProfile(cur => { cur.prefs[key] = !cur.prefs[key]; });
      global.VSApp.applyPreferences();
      renderAccess(body);
    };
    toggle('largeText', '#axLarge');
    toggle('highContrast', '#axContrast');
    toggle('reducedMotion', '#axMotion');
    toggle('voiceLabelsOn', '#axVoice');
  }

  global.VSLearningStudio = { render, stopMic };
})(window);
