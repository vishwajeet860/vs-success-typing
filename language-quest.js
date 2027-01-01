/* Language Quest: 12 Languages, 3 Lesson Groups, Word Match & Spaced-Review Smart Practice */
(function (global) {
  'use strict';

  let selectedLang = 'es';
  let activeGroup = 'greetings'; // 'greetings' | 'everyday' | 'sentences'
  let questMode = 'learn';       // 'learn' | 'typing' | 'match' | 'smart'
  let smartFilter = 'mixed';     // 'mixed' | 'typing' | 'listening' | 'meaning'

  // Smart session state
  let smartQueue = [];
  let smartAnswered = 0;
  let smartCorrect = 0;
  let smartCurrent = null;

  // Match state
  let matchLeftSelected = null;
  let matchedTerms = new Set();

  function getLangState(profile, code) {
    const lq = (profile && profile.languageQuest) || {};
    return lq[code] || { xp: 0, reviews: {} };
  }

  function updateReview(langCode, term, isCorrect) {
    global.VSProfiles.updateActiveProfile(p => {
      if (!p.languageQuest) p.languageQuest = {};
      if (!p.languageQuest[langCode]) p.languageQuest[langCode] = { xp: 0, reviews: {} };
      const state = p.languageQuest[langCode];
      const cur = state.reviews[term] || { level: 0, dueDate: global.VSProfiles.todayStr() };
      const nextLvl = isCorrect ? Math.min(5, cur.level + 1) : 0;
      const daysAhead = isCorrect ? [1, 2, 4, 7, 14, 30][nextLvl] : 0;
      const dt = new Date();
      dt.setDate(dt.getDate() + daysAhead);
      state.reviews[term] = {
        level: nextLvl,
        dueDate: global.VSProfiles.todayStr(dt)
      };
      if (isCorrect) state.xp = (state.xp || 0) + 10;
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function render(container) {
    if (!container) return;
    const profile = global.VSProfiles.getActiveProfile();
    const langMeta = global.VSLanguages.get(selectedLang);
    const lState = getLangState(profile, selectedLang);
    const dueCount = Object.values(lState.reviews || {}).filter(r => r.dueDate <= global.VSProfiles.todayStr()).length;
    const pct = Math.min(100, Math.round(((lState.xp || 0) % 100)));

    container.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">🌍 Language Quest</h2>
            <p class="card-subtitle">Learn everyday phrases in 12 languages with spaced review, typing &amp; word matching</p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label for="lqLangSel" class="small muted">Language:</label>
            <select id="lqLangSel" style="width:auto;min-width:140px;">
              ${global.VSLanguages.LIST.map(l => `<option value="${l.code}" ${l.code === selectedLang ? 'selected' : ''}>${l.name}</option>`).join('')}
            </select>
            <span class="pill-tag gold">XP: ${lState.xp || 0}</span>
            <span class="pill-tag cyan">Due Review: ${dueCount}</span>
          </div>
        </div>

        <div class="progress-track" title="Quest Level Progress">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>

        <div class="sub-tabs" role="tablist">
          <button type="button" class="chip-btn" role="tab" data-lq-mode="learn" aria-selected="${questMode === 'learn'}">Lessons (MCQ + Voice)</button>
          <button type="button" class="chip-btn" role="tab" data-lq-mode="typing" aria-selected="${questMode === 'typing'}">Typing Check</button>
          <button type="button" class="chip-btn" role="tab" data-lq-mode="match" aria-selected="${questMode === 'match'}">Word Match</button>
          <button type="button" class="chip-btn" role="tab" data-lq-mode="smart" aria-selected="${questMode === 'smart'}">Smart Practice (8 Q)</button>
        </div>

        ${langMeta.rtl ? '<div class="ime-notice">RTL (Right-to-Left) layout enabled for Arabic.</div>' : ''}
        ${langMeta.ime ? `<div class="ime-notice">${langMeta.hint}</div>` : ''}

        <div id="lqBody"></div>
      </div>
    `;

    container.querySelector('#lqLangSel').addEventListener('change', e => {
      selectedLang = e.target.value;
      matchLeftSelected = null;
      matchedTerms.clear();
      smartQueue = [];
      render(container);
    });
    container.querySelectorAll('[data-lq-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        questMode = btn.getAttribute('data-lq-mode');
        global.VSVoiceLabels && global.VSVoiceLabels.speakLabel(btn.textContent);
        render(container);
      });
    });

    const body = container.querySelector('#lqBody');
    const phrasesObj = global.VSMotivationLanguages.getPhrases(selectedLang);

    if (questMode === 'learn') renderLearn(body, langMeta, phrasesObj);
    else if (questMode === 'typing') renderTyping(body, langMeta, phrasesObj);
    else if (questMode === 'match') renderMatch(body, langMeta, phrasesObj);
    else renderSmart(body, langMeta, container);
  }

  function renderLearn(body, langMeta, phrasesObj) {
    const items = phrasesObj[activeGroup] || phrasesObj.greetings;
    body.innerHTML = `
      <div class="chip-row" style="margin-bottom:12px;">
        <button type="button" class="chip-btn" data-lq-grp="greetings" aria-pressed="${activeGroup === 'greetings'}">Greetings</button>
        <button type="button" class="chip-btn" data-lq-grp="everyday" aria-pressed="${activeGroup === 'everyday'}">Everyday Words</button>
        <button type="button" class="chip-btn" data-lq-grp="sentences" aria-pressed="${activeGroup === 'sentences'}">Useful Sentences</button>
      </div>
      <div class="grid-2">
        ${items.map((item, idx) => `
          <div class="card" style="padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong style="font-size:1.05rem;" dir="${langMeta.rtl ? 'rtl' : 'ltr'}">${escapeHtml(item.term)}</strong>
              <button type="button" class="btn btn-sm btn-cyan" data-lq-speak="${idx}">🔊 Play</button>
            </div>
            <div class="small muted" style="margin-top:4px;">${escapeHtml(item.meaning)}</div>
          </div>
        `).join('')}
      </div>
      <p class="small muted" style="margin-top:10px;">Speech playback uses your device's installed browser voices; availability varies by browser &amp; OS.</p>
    `;

    body.querySelectorAll('[data-lq-grp]').forEach(b => b.addEventListener('click', () => {
      activeGroup = b.getAttribute('data-lq-grp');
      renderLearn(body, langMeta, phrasesObj);
    }));
    body.querySelectorAll('[data-lq-speak]').forEach(b => b.addEventListener('click', () => {
      const it = items[Number(b.getAttribute('data-lq-speak'))];
      const res = global.VSVoiceLabels.speakText(it.term, langMeta.speechLang);
      if (!res.ok) global.VSApp && global.VSApp.toast(res.reason, true);
    }));
  }

  function renderTyping(body, langMeta, phrasesObj) {
    const all = [...phrasesObj.greetings, ...phrasesObj.everyday, ...phrasesObj.sentences];
    const target = all[Math.floor(Math.random() * all.length)];
    body.innerHTML = `
      <div class="card" style="padding:14px;">
        <div class="small muted">Meaning: <strong>${escapeHtml(target.meaning)}</strong></div>
        <div style="display:flex;align-items:center;gap:10px;margin:8px 0;">
          <div style="font-size:1.35rem;font-weight:800;color:var(--accent);" dir="${langMeta.rtl ? 'rtl' : 'ltr'}">${escapeHtml(target.term)}</div>
          <button type="button" class="btn btn-sm btn-cyan" id="lqTypSpeak">🔊</button>
        </div>
        <input type="text" id="lqTypInput" dir="${langMeta.rtl ? 'rtl' : 'ltr'}" placeholder="Type the phrase above..." autocomplete="off">
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button type="button" class="btn btn-primary btn-sm" id="lqTypCheck">Check Answer</button>
          <button type="button" class="btn btn-sm" id="lqTypNext">Next Phrase</button>
        </div>
        <div id="lqTypFeedback" style="margin-top:8px;"></div>
      </div>
    `;
    body.querySelector('#lqTypSpeak').addEventListener('click', () => {
      const res = global.VSVoiceLabels.speakText(target.term, langMeta.speechLang);
      if (!res.ok) global.VSApp && global.VSApp.toast(res.reason, true);
    });
    body.querySelector('#lqTypCheck').addEventListener('click', () => {
      const typed = body.querySelector('#lqTypInput').value.trim();
      const fb = body.querySelector('#lqTypFeedback');
      const ok = typed.toLowerCase() === target.term.trim().toLowerCase();
      updateReview(langMeta.code, target.term, ok);
      global.VSRewards && global.VSRewards.playSound(ok ? 'correct' : 'wrong');
      fb.innerHTML = ok
        ? '<div class="feedback-box ok">✅ Exact match! +10 Quest XP (spaced review updated).</div>'
        : `<div class="feedback-box err">❌ Expected: <strong>${escapeHtml(target.term)}</strong></div>`;
      global.VSApp && global.VSApp.refreshDashboard();
    });
    body.querySelector('#lqTypNext').addEventListener('click', () => renderTyping(body, langMeta, phrasesObj));
  }

  function renderMatch(body, langMeta, phrasesObj) {
    const all = [...phrasesObj.greetings, ...phrasesObj.everyday].slice(0, 6);
    const rightShuffled = all.slice().sort(() => Math.random() - 0.5);
    matchLeftSelected = null;
    matchedTerms.clear();

    body.innerHTML = `
      <p class="small muted" style="margin-top:0;">Tap a <strong>${langMeta.name}</strong> phrase on the left, then its matching English meaning on the right.</p>
      <div class="match-grid">
        <div style="display:flex;flex-direction:column;gap:8px;" id="lqMatchLeft">
          ${all.map((it, i) => `<button type="button" class="match-btn" data-left="${escapeHtml(it.term)}" dir="${langMeta.rtl ? 'rtl' : 'ltr'}">${escapeHtml(it.term)}</button>`).join('')}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;" id="lqMatchRight">
          ${rightShuffled.map(it => `<button type="button" class="match-btn" data-right="${escapeHtml(it.term)}">${escapeHtml(it.meaning)}</button>`).join('')}
        </div>
      </div>
      <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;">
        <span class="small" id="lqMatchStatus">Matched: 0 / ${all.length}</span>
        <button type="button" class="btn btn-sm" id="lqMatchReset">Shuffle New Round</button>
      </div>
    `;

    body.querySelectorAll('[data-left]').forEach(btn => btn.addEventListener('click', () => {
      if (btn.disabled) return;
      body.querySelectorAll('[data-left]').forEach(b => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      matchLeftSelected = btn.getAttribute('data-left');
    }));

    body.querySelectorAll('[data-right]').forEach(btn => btn.addEventListener('click', () => {
      if (btn.disabled || !matchLeftSelected) return;
      const rightTerm = btn.getAttribute('data-right');
      const leftBtn = Array.from(body.querySelectorAll('[data-left]')).find(b => b.getAttribute('data-left') === matchLeftSelected);
      if (rightTerm === matchLeftSelected) {
        matchedTerms.add(rightTerm);
        btn.disabled = true; btn.classList.add('is-matched');
        if (leftBtn) { leftBtn.disabled = true; leftBtn.classList.remove('is-selected'); leftBtn.classList.add('is-matched'); }
        global.VSRewards && global.VSRewards.playSound('correct');
        updateReview(langMeta.code, rightTerm, true);
        matchLeftSelected = null;
        const st = body.querySelector('#lqMatchStatus');
        st.textContent = `Matched: ${matchedTerms.size} / ${all.length}`;
        if (matchedTerms.size === all.length) {
          global.VSRewards && global.VSRewards.recordProgress({ xp: 25, coins: 15, missionEvent: 'quiz-1' });
          global.VSRewards && global.VSRewards.playSound('reward');
          st.textContent = '🎉 All matched! +25 XP & +15 Coins!';
          global.VSApp && global.VSApp.refreshDashboard();
        }
      } else {
        global.VSRewards && global.VSRewards.playSound('wrong');
        global.VSApp && global.VSApp.toast('Not a match — try again!', true);
      }
    }));

    body.querySelector('#lqMatchReset').addEventListener('click', () => renderMatch(body, langMeta, phrasesObj));
  }

  function startSmartSession(langMeta) {
    const all = global.VSMotivationLanguages.getAllFlat(langMeta.code);
    const shuffled = all.slice().sort(() => Math.random() - 0.5);
    smartQueue = [];
    for (let i = 0; i < 8; i++) {
      const item = shuffled[i % shuffled.length];
      let qType = smartFilter;
      if (qType === 'mixed') qType = ['meaning', 'typing', 'listening'][i % 3];
      smartQueue.push({ item, qType, revisited: false });
    }
    smartAnswered = 0;
    smartCorrect = 0;
    smartCurrent = smartQueue.shift();
  }

  function renderSmart(body, langMeta, rootContainer) {
    if (!smartCurrent && smartAnswered === 0) {
      body.innerHTML = `
        <div class="card" style="padding:14px;">
          <h3 class="card-title" style="margin-bottom:6px;">Smart Practice · 8-Question Spaced Review</h3>
          <p class="small muted">Mistakes are revisited automatically after a couple of questions. Review levels &amp; due dates save per language.</p>
          <div class="chip-row" style="margin:10px 0;">
            ${['mixed', 'meaning', 'typing', 'listening'].map(m =>
              `<button type="button" class="chip-btn" data-sp-mode="${m}" aria-pressed="${smartFilter === m}">${m[0].toUpperCase() + m.slice(1)}</button>`
            ).join('')}
          </div>
          <button type="button" class="btn btn-primary" id="lqSmartStart">Start 8-Question Session</button>
        </div>
      `;
      body.querySelectorAll('[data-sp-mode]').forEach(b => b.addEventListener('click', () => { smartFilter = b.getAttribute('data-sp-mode'); renderSmart(body, langMeta, rootContainer); }));
      body.querySelector('#lqSmartStart').addEventListener('click', () => { startSmartSession(langMeta); renderSmart(body, langMeta, rootContainer); });
      return;
    }

    if (!smartCurrent) {
      const pct = smartAnswered ? Math.round((smartCorrect / smartAnswered) * 100) : 0;
      global.VSRewards && global.VSRewards.recordProgress({ xp: 30, coins: 20, missionEvent: 'quiz-1' });
      global.VSApp && global.VSApp.refreshDashboard();
      body.innerHTML = `
        <div class="card" style="text-align:center;padding:18px;">
          <h3>🎉 Smart Practice Complete!</h3>
          <p>Score: <strong>${smartCorrect} / ${smartAnswered}</strong> (${pct}%) · +30 XP, +20 Coins</p>
          <button type="button" class="btn btn-primary" id="lqSmartAgain">Start Another Session</button>
        </div>
      `;
      body.querySelector('#lqSmartAgain').addEventListener('click', () => {
        smartAnswered = 0; smartCorrect = 0; smartCurrent = null;
        renderSmart(body, langMeta, rootContainer);
      });
      return;
    }

    const { item, qType } = smartCurrent;
    const all = global.VSMotivationLanguages.getAllFlat(langMeta.code);
    const distractors = all.filter(x => x.term !== item.term).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [item, ...distractors].sort(() => Math.random() - 0.5);

    body.innerHTML = `
      <div class="card" style="padding:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="pill-tag cyan">Mode: ${qType.toUpperCase()}</span>
          <span class="small muted">Answered: ${smartAnswered} · Remaining: ${smartQueue.length + 1}</span>
        </div>
        ${qType === 'listening'
          ? `<div style="margin-bottom:10px;"><button type="button" class="btn btn-cyan" id="spListenBtn">🔊 Play Audio Prompt</button> <span class="small muted">Choose the matching meaning.</span></div>`
          : `<div style="font-size:1.35rem;font-weight:800;margin:8px 0;color:var(--accent);" dir="${langMeta.rtl ? 'rtl' : 'ltr'}">${qType === 'typing' ? escapeHtml(item.meaning) : escapeHtml(item.term)}</div>`
        }
        ${qType === 'typing'
          ? `<input type="text" id="spTypInp" dir="${langMeta.rtl ? 'rtl' : 'ltr'}" placeholder="Type the ${langMeta.name} phrase...">
             <div style="margin-top:8px;"><button type="button" class="btn btn-primary btn-sm" id="spTypSub">Submit</button></div>`
          : `<div class="quiz-options">${opts.map((o, i) => `<button type="button" class="quiz-opt" data-sp-opt="${i}">${escapeHtml(o.meaning)}</button>`).join('')}</div>`
        }
        <div id="spFb" style="margin-top:8px;"></div>
      </div>
    `;

    const listenBtn = body.querySelector('#spListenBtn');
    if (listenBtn) listenBtn.addEventListener('click', () => {
      const res = global.VSVoiceLabels.speakText(item.term, langMeta.speechLang);
      if (!res.ok) global.VSApp && global.VSApp.toast(res.reason, true);
    });

    function handleAnswer(ok) {
      smartAnswered++;
      if (ok) smartCorrect++;
      else if (!smartCurrent.revisited) {
        // Revisit mistake after 2 questions
        smartQueue.splice(Math.min(2, smartQueue.length), 0, { ...smartCurrent, revisited: true });
      }
      updateReview(langMeta.code, item.term, ok);
      global.VSRewards && global.VSRewards.playSound(ok ? 'correct' : 'wrong');
      const fb = body.querySelector('#spFb');
      fb.innerHTML = ok
        ? `<div class="feedback-box ok">✅ Correct! <button type="button" class="btn btn-sm btn-primary" id="spNext" style="margin-left:8px;">Next</button></div>`
        : `<div class="feedback-box err">❌ Correct answer: <strong>${escapeHtml(item.term)}</strong> (${escapeHtml(item.meaning)}). Will revisit soon! <button type="button" class="btn btn-sm btn-primary" id="spNext" style="margin-left:8px;">Next</button></div>`;
      fb.querySelector('#spNext').addEventListener('click', () => {
        smartCurrent = smartQueue.shift() || null;
        renderSmart(body, langMeta, rootContainer);
      });
    }

    if (qType === 'typing') {
      body.querySelector('#spTypSub').addEventListener('click', () => {
        const val = body.querySelector('#spTypInp').value.trim().toLowerCase();
        handleAnswer(val === item.term.trim().toLowerCase());
      });
    } else {
      body.querySelectorAll('[data-sp-opt]').forEach(btn => btn.addEventListener('click', () => {
        const picked = opts[Number(btn.getAttribute('data-sp-opt'))];
        body.querySelectorAll('[data-sp-opt]').forEach(x => x.disabled = true);
        const ok = picked.term === item.term;
        btn.classList.add(ok ? 'is-correct' : 'is-wrong');
        handleAnswer(ok);
      }));
    }
  }

  global.VSLanguageQuest = { render };
})(window);
