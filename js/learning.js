/* Learning Class: Continuous Row/Word/Sentence/Fluency Lessons + Visual Keyboard + Word Sprint */
(function (global) {
  'use strict';

  const LESSONS = [
    { id: 'home-row', title: 'Home Row', hindi: 'मुख्य पंक्ति', keys: 'asdfghjkl;', desc: 'A S D F G H J K L ; with raised bumps on F & J.' },
    { id: 'top-row', title: 'Top Row', hindi: 'ऊपरी पंक्ति', keys: 'qwertyuiop', desc: 'Q W E R T Y U I O P reach from home row.' },
    { id: 'bottom-row', title: 'Bottom Row', hindi: 'निचली पंक्ति', keys: 'zxcvbnm,./', desc: 'Z X C V B N M , . / downward finger curls.' },
    { id: 'words', title: 'Words', hindi: 'छोटे शब्द', keys: null, desc: 'Short everyday & BTech CSE practice words.' },
    { id: 'sentences', title: 'Sentences', hindi: 'वाक्य', keys: null, desc: 'Short clean sentences with spaces and punctuation.' },
    { id: 'fluency', title: 'Fluency', hindi: 'प्रवाह अभ्यास', keys: null, desc: 'Smooth continuous paragraph-style flow drills.' }
  ];

  const WORDS_POOL = [
    'code', 'data', 'loop', 'node', 'java', 'home', 'keys', 'fast', 'calm', 'time',
    'file', 'link', 'page', 'byte', 'hash', 'sort', 'tree', 'list', 'grid', 'work',
    'team', 'play', 'read', 'good', 'mind', 'goal', 'step', 'text', 'line', 'word',
    'plan', 'test', 'save', 'open', 'type', 'book', 'note', 'desk', 'hand', 'star'
  ];

  const SENTENCE_POOL = [
    'Keep fingers light on the home row.',
    'Daily calm practice builds true speed.',
    'Bisu codes neatly and checks every line.',
    'Accuracy always comes before fast typing.',
    'Good posture keeps your hands relaxed.'
  ];

  const KB_ROWS = [
    [
      { k: 'q', f: 'lp' }, { k: 'w', f: 'lr' }, { k: 'e', f: 'lm' }, { k: 'r', f: 'li' }, { k: 't', f: 'li' },
      { k: 'y', f: 'ri' }, { k: 'u', f: 'ri' }, { k: 'i', f: 'rm' }, { k: 'o', f: 'rr' }, { k: 'p', f: 'rp' }
    ],
    [
      { k: 'a', f: 'lp' }, { k: 's', f: 'lr' }, { k: 'd', f: 'lm' }, { k: 'f', f: 'li', bump: true }, { k: 'g', f: 'li' },
      { k: 'h', f: 'ri' }, { k: 'j', f: 'ri', bump: true }, { k: 'k', f: 'rm' }, { k: 'l', f: 'rr' }, { k: ';', f: 'rp' }
    ],
    [
      { k: 'Shift', label: 'L-Shift', cls: 'wider', f: 'lp', id: 'shift-l' },
      { k: 'z', f: 'lp' }, { k: 'x', f: 'lr' }, { k: 'c', f: 'lm' }, { k: 'v', f: 'li' }, { k: 'b', f: 'li' },
      { k: 'n', f: 'ri' }, { k: 'm', f: 'ri' }, { k: ',', f: 'rm' }, { k: '.', f: 'rr' }, { k: '/', f: 'rp' },
      { k: 'Shift', label: 'R-Shift', cls: 'wider', f: 'rp', id: 'shift-r' }
    ],
    [
      { k: ' ', label: 'SPACE', cls: 'space', f: 'th' }
    ]
  ];

  const FINGER_NAMES = {
    lp: 'Left Pinky', lr: 'Left Ring', lm: 'Left Middle', li: 'Left Index',
    ri: 'Right Index', rm: 'Right Middle', rr: 'Right Ring', rp: 'Right Pinky', th: 'Thumb'
  };

  let activeLessonId = 'home-row';
  let caseMode = 'lower'; // 'lower' | 'upper' | 'mixed'
  let subTab = 'class';   // 'class' | 'sprint' | 'speed-lab' | 'arcade' | 'insights'
  let running = false;
  let lineText = '';
  let setsCompleted = 0;
  let totalCorrect = 0;
  let totalTyped = 0;
  let startTime = 0;
  let elapsedTimer = null;

  // Word Sprint state
  let sprintRunning = false;
  let sprintTimer = null;
  let sprintEnd = 0;
  let sprintWords = [];
  let sprintIdx = 0;
  let sprintScore = 0;
  let sprintMistakes = 0;

  function applyCase(str) {
    if (caseMode === 'upper') return str.toUpperCase();
    if (caseMode === 'mixed') {
      return str.split('').map((c, i) => (i % 3 === 0 ? c.toUpperCase() : c.toLowerCase())).join('');
    }
    return str.toLowerCase();
  }

  function generateSet(lessonId) {
    const lesson = LESSONS.find(l => l.id === lessonId) || LESSONS[0];
    if (lesson.keys) {
      const chars = lesson.keys.split('');
      const groups = [];
      for (let g = 0; g < 8; g++) {
        let s = '';
        for (let i = 0; i < 4; i++) {
          s += chars[Math.floor(Math.random() * chars.length)];
        }
        groups.push(s);
      }
      return applyCase(groups.join(' '));
    }
    if (lessonId === 'words') {
      const arr = [];
      for (let i = 0; i < 9; i++) arr.push(WORDS_POOL[Math.floor(Math.random() * WORDS_POOL.length)]);
      return applyCase(arr.join(' '));
    }
    if (lessonId === 'sentences') {
      return applyCase(SENTENCE_POOL[Math.floor(Math.random() * SENTENCE_POOL.length)]);
    }
    // Fluency
    const s1 = SENTENCE_POOL[Math.floor(Math.random() * SENTENCE_POOL.length)];
    const s2 = SENTENCE_POOL[Math.floor(Math.random() * SENTENCE_POOL.length)];
    return applyCase(`${s1} ${s2}`);
  }

  function getKeyMeta(char) {
    const lower = (char || '').toLowerCase();
    for (const row of KB_ROWS) {
      for (const item of row) {
        if (item.k === lower) return item;
      }
    }
    return null;
  }

  function renderKeyboardHTML(nextChar) {
    const meta = getKeyMeta(nextChar);
    const needsShift = nextChar && nextChar !== nextChar.toLowerCase() && /[A-Z]/.test(nextChar);
    const targetLower = nextChar ? nextChar.toLowerCase() : '';
    const useRightShift = needsShift && meta && meta.f.startsWith('l');
    const useLeftShift = needsShift && meta && meta.f.startsWith('r');

    const rows = KB_ROWS.map(row => `
      <div class="kb-row">
        ${row.map(item => {
          const isTarget = nextChar !== '' && item.k === targetLower && item.k !== 'Shift';
          const isShift = (item.id === 'shift-r' && useRightShift) || (item.id === 'shift-l' && useLeftShift);
          const classes = ['kb-key', item.cls || '', item.bump ? 'home-bump' : '', isTarget ? 'is-next' : '', isShift ? 'is-shift-next' : ''].filter(Boolean).join(' ');
          return `<div class="${classes}" data-finger="${item.f}">${item.label || item.k.toUpperCase()}</div>`;
        }).join('')}
      </div>
    `).join('');

    const fingerMsg = nextChar === ''
      ? 'Press Start to see next key guidance.'
      : nextChar === ' '
        ? 'Press <strong>SPACE</strong> using your <strong>Thumb</strong>.'
        : meta
          ? `Next Key: <strong>${escapeHtml(nextChar)}</strong> · Finger: <strong>${FINGER_NAMES[meta.f]}</strong>${needsShift ? ` + <strong>${useRightShift ? 'Right Shift' : 'Left Shift'}</strong>` : ''}`
          : `Next Key: <strong>${escapeHtml(nextChar)}</strong>`;

    return `
      <div class="keyboard-wrap">
        <div style="text-align:center;font-size:0.82rem;margin-bottom:8px;color:var(--text-secondary);">${fingerMsg}</div>
        ${rows}
        <div class="finger-legend">
          <span><i class="finger-dot" style="background:#fb7185"></i>L-Pinky</span>
          <span><i class="finger-dot" style="background:#fbbf24"></i>L-Ring</span>
          <span><i class="finger-dot" style="background:#34d399"></i>L-Middle</span>
          <span><i class="finger-dot" style="background:#38bdf8"></i>L-Index (F bump)</span>
          <span><i class="finger-dot" style="background:#2dd4bf"></i>R-Index (J bump)</span>
          <span><i class="finger-dot" style="background:#a3e635"></i>R-Middle</span>
          <span><i class="finger-dot" style="background:#f59e0b"></i>R-Ring</span>
          <span><i class="finger-dot" style="background:#f43f5e"></i>R-Pinky</span>
          <span><i class="finger-dot" style="background:#94a3b8"></i>Thumb (Space)</span>
        </div>
      </div>
    `;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function stopAll() {
    running = false;
    sprintRunning = false;
    if (elapsedTimer) { clearInterval(elapsedTimer); elapsedTimer = null; }
    if (sprintTimer) { clearInterval(sprintTimer); sprintTimer = null; }
    global.VSSpeedTrainer && global.VSSpeedTrainer.stop();
    global.VSTypingArcade && global.VSTypingArcade.stop();
    global.VSTypingInsights && global.VSTypingInsights.stopDrill();
  }

  function render(container, initialSubTab) {
    if (!container) return;
    stopAll();
    if (initialSubTab) subTab = initialSubTab;

    container.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">📚 Learning Class &amp; Training</h2>
            <p class="card-subtitle">Finger guidance, continuous drills, Word Sprint, Speed Lab, Typing Arcade &amp; Key Practice</p>
          </div>
        </div>
        <div class="sub-tabs" role="tablist">
          <button type="button" class="chip-btn" role="tab" data-lc-tab="class" aria-selected="${subTab === 'class'}">Visual Keyboard &amp; Lessons</button>
          <button type="button" class="chip-btn" role="tab" data-lc-tab="sprint" aria-selected="${subTab === 'sprint'}">Word Sprint (60s)</button>
          <button type="button" class="chip-btn" role="tab" data-lc-tab="speed-lab" aria-selected="${subTab === 'speed-lab'}">Speed Training Lab</button>
          <button type="button" class="chip-btn" role="tab" data-lc-tab="arcade" aria-selected="${subTab === 'arcade'}">Typing Arcade</button>
          <button type="button" class="chip-btn" role="tab" data-lc-tab="insights" aria-selected="${subTab === 'insights'}">History &amp; Key Practice</button>
        </div>
        <div id="lcBody"></div>
      </div>
    `;

    container.querySelectorAll('[data-lc-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        subTab = btn.getAttribute('data-lc-tab');
        global.VSVoiceLabels && global.VSVoiceLabels.speakLabel(btn.textContent);
        render(container);
      });
    });

    const body = container.querySelector('#lcBody');
    if (subTab === 'class') renderClassLesson(body);
    else if (subTab === 'sprint') renderWordSprint(body);
    else if (subTab === 'speed-lab') global.VSSpeedTrainer && global.VSSpeedTrainer.render(body);
    else if (subTab === 'arcade') global.VSTypingArcade && global.VSTypingArcade.render(body);
    else if (subTab === 'insights') global.VSTypingInsights && global.VSTypingInsights.renderInsightsPanel(body, false);
  }

  function renderClassLesson(body) {
    const profile = global.VSProfiles.getActiveProfile();
    const completed = (profile && profile.completedLessons) || [];

    body.innerHTML = `
      <div class="grid-3" style="margin-bottom:12px;">
        ${LESSONS.map(l => `
          <button type="button" class="select-card" data-lesson-id="${l.id}" aria-pressed="${activeLessonId === l.id}">
            <div class="select-card-title">${l.title} <span class="muted small">(${l.hindi})</span> ${completed.includes(l.id) ? '✅' : ''}</div>
            <div class="select-card-desc">${l.desc}</div>
          </button>
        `).join('')}
      </div>

      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <div class="chip-row">
          <span class="small muted">Case:</span>
          <button type="button" class="chip-btn" data-case="lower" aria-pressed="${caseMode === 'lower'}">lowercase</button>
          <button type="button" class="chip-btn" data-case="upper" aria-pressed="${caseMode === 'upper'}">UPPERCASE</button>
          <button type="button" class="chip-btn" data-case="mixed" aria-pressed="${caseMode === 'mixed'}">Mixed</button>
        </div>
        <div class="chip-row">
          <button type="button" class="btn btn-primary btn-sm" id="lcStartBtn">Start Continuous Practice</button>
          <button type="button" class="btn btn-sm" id="lcRestartBtn">Restart</button>
          <button type="button" class="btn btn-danger btn-sm" id="lcStopBtn">Stop</button>
        </div>
      </div>

      <div class="live-metrics">
        <div class="metric-box accent"><div class="metric-label">WPM</div><div class="metric-value" id="lcWpm">0</div></div>
        <div class="metric-box gold"><div class="metric-label">Accuracy</div><div class="metric-value" id="lcAcc">100%</div></div>
        <div class="metric-box cyan"><div class="metric-label">Elapsed</div><div class="metric-value" id="lcTime">0s</div></div>
        <div class="metric-box"><div class="metric-label">Sets Done</div><div class="metric-value" id="lcSets">0</div></div>
      </div>

      <div class="typing-stage" id="lcStage" style="min-height:80px;">Press "Start Continuous Practice" to begin. The next set loads automatically until you press Stop!</div>
      <input type="text" class="typing-input-box" id="lcInput" placeholder="Type here after starting..." disabled autocomplete="off" spellcheck="false">
      <div id="lcKeyboard">${renderKeyboardHTML('')}</div>
    `;

    body.querySelectorAll('[data-lesson-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeLessonId = btn.getAttribute('data-lesson-id');
        global.VSVoiceLabels && global.VSVoiceLabels.speakLabel(LESSONS.find(l => l.id === activeLessonId).title);
        stopAll();
        renderClassLesson(body);
      });
    });

    body.querySelectorAll('[data-case]').forEach(btn => {
      btn.addEventListener('click', () => {
        caseMode = btn.getAttribute('data-case');
        stopAll();
        renderClassLesson(body);
      });
    });

    const input = body.querySelector('#lcInput');
    const stage = body.querySelector('#lcStage');
    const kbWrap = body.querySelector('#lcKeyboard');

    function paintLine() {
      const val = input.value;
      let html = '';
      for (let i = 0; i < lineText.length; i++) {
        const ch = escapeHtml(lineText[i]);
        if (i < val.length) {
          html += val[i] === lineText[i] ? `<span class="ch ch-correct">${ch}</span>` : `<span class="ch ch-wrong">${ch}</span>`;
        } else if (i === val.length) {
          html += `<span class="ch ch-current">${ch}</span>`;
        } else {
          html += `<span class="ch">${ch}</span>`;
        }
      }
      stage.innerHTML = html;
      const nextCh = val.length < lineText.length ? lineText[val.length] : '';
      kbWrap.innerHTML = renderKeyboardHTML(nextCh);
    }

    function begin() {
      stopAll();
      running = true;
      setsCompleted = 0;
      totalCorrect = 0;
      totalTyped = 0;
      startTime = Date.now();
      lineText = generateSet(activeLessonId);
      input.value = '';
      input.disabled = false;
      input.focus();
      body.querySelector('#lcSets').textContent = '0';
      paintLine();

      elapsedTimer = setInterval(() => {
        if (!running) return;
        const sec = Math.floor((Date.now() - startTime) / 1000);
        const el = body.querySelector('#lcTime');
        if (el) el.textContent = `${sec}s`;
      }, 500);
    }

    body.querySelector('#lcStartBtn').addEventListener('click', begin);
    body.querySelector('#lcRestartBtn').addEventListener('click', begin);
    body.querySelector('#lcStopBtn').addEventListener('click', () => {
      running = false;
      if (elapsedTimer) { clearInterval(elapsedTimer); elapsedTimer = null; }
      input.disabled = true;
      global.VSApp && global.VSApp.toast(`Stopped after ${setsCompleted} continuous set(s).`);
    });

    input.addEventListener('input', () => {
      if (!running) return;
      const val = input.value;
      const idx = val.length - 1;
      if (idx >= 0 && idx < lineText.length) {
        if (val[idx] === lineText[idx]) global.VSRewards && global.VSRewards.playSound('correct');
        else global.VSRewards && global.VSRewards.playSound('wrong');
      }

      let curCorrect = 0;
      for (let i = 0; i < val.length && i < lineText.length; i++) {
        if (val[i] === lineText[i]) curCorrect++;
      }
      const c = totalCorrect + curCorrect;
      const t = totalTyped + val.length;
      const elapsedMin = Math.max((Date.now() - startTime) / 60000, 1 / 60);
      body.querySelector('#lcWpm').textContent = Math.round((c / 5) / elapsedMin);
      body.querySelector('#lcAcc').textContent = `${t ? Math.round((c / t) * 100) : 100}%`;

      if (val.length >= lineText.length) {
        totalCorrect += curCorrect;
        totalTyped += val.length;
        setsCompleted += 1;
        body.querySelector('#lcSets').textContent = setsCompleted;
        global.VSProfiles.updateActiveProfile(p => {
          if (!p.completedLessons.includes(activeLessonId)) p.completedLessons.push(activeLessonId);
        });
        global.VSRewards && global.VSRewards.recordProgress({ xp: 8, coins: 5 });
        // Continuous next set!
        lineText = generateSet(activeLessonId);
        input.value = '';
      }
      paintLine();
    });
  }

  function renderWordSprint(body) {
    const profile = global.VSProfiles.getActiveProfile();
    const best = (profile && profile.bestSprint) || 0;

    body.innerHTML = `
      <div class="notice-bar info" style="margin-bottom:10px;">
        <strong>Word Sprint (60s)</strong>: Press <strong>Space</strong> to submit each highlighted word. Best Sprint: <strong>${best} words</strong>.
      </div>
      <div class="live-metrics">
        <div class="metric-box accent"><div class="metric-label">Time Left</div><div class="metric-value" id="wsTime">60s</div></div>
        <div class="metric-box cyan"><div class="metric-label">Words</div><div class="metric-value" id="wsScore">0</div></div>
        <div class="metric-box"><div class="metric-label">Mistakes</div><div class="metric-value" id="wsMiss">0</div></div>
        <div class="metric-box gold"><div class="metric-label">Best</div><div class="metric-value" id="wsBest">${best}</div></div>
      </div>
      <div class="typing-stage" id="wsStage" style="min-height:95px;">Click Start Word Sprint to begin!</div>
      <input type="text" class="typing-input-box" id="wsInput" placeholder="Type current word and press Space..." disabled autocomplete="off" spellcheck="false">
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button type="button" class="btn btn-primary" id="wsStart">Start Word Sprint</button>
        <button type="button" class="btn btn-danger" id="wsStop">Stop</button>
      </div>
    `;

    const stage = body.querySelector('#wsStage');
    const input = body.querySelector('#wsInput');

    function drawWords() {
      const slice = sprintWords.slice(sprintIdx, sprintIdx + 14);
      stage.innerHTML = slice.map((w, i) =>
        i === 0 ? `<span class="ch-current" style="padding:2px 6px;margin-right:8px;display:inline-block;">${w}</span>`
                : `<span style="margin-right:8px;color:var(--text-muted);display:inline-block;">${w}</span>`
      ).join('');
    }

    function finishSprint(msg) {
      sprintRunning = false;
      if (sprintTimer) { clearInterval(sprintTimer); sprintTimer = null; }
      input.disabled = true;
      let newBest = best;
      if (sprintScore > best) {
        newBest = sprintScore;
        global.VSProfiles.updateActiveProfile(p => { p.bestSprint = sprintScore; });
      }
      body.querySelector('#wsBest').textContent = newBest;
      global.VSRewards && global.VSRewards.recordProgress({ xp: sprintScore * 2, coins: sprintScore });
      global.VSRewards && global.VSRewards.playSound('reward');
      global.VSApp && global.VSApp.refreshDashboard();
      global.VSApp && global.VSApp.toast(`${msg} Final Score: ${sprintScore} words (${sprintMistakes} mistakes).`);
    }

    body.querySelector('#wsStart').addEventListener('click', () => {
      stopAll();
      sprintWords = Array.from({ length: 120 }, () => WORDS_POOL[Math.floor(Math.random() * WORDS_POOL.length)]);
      sprintIdx = 0; sprintScore = 0; sprintMistakes = 0;
      sprintRunning = true;
      sprintEnd = Date.now() + 60000;
      body.querySelector('#wsScore').textContent = '0';
      body.querySelector('#wsMiss').textContent = '0';
      input.value = ''; input.disabled = false; input.focus();
      drawWords();
      sprintTimer = setInterval(() => {
        if (!sprintRunning) return;
        const left = Math.max(0, Math.ceil((sprintEnd - Date.now()) / 1000));
        const el = body.querySelector('#wsTime');
        if (el) el.textContent = `${left}s`;
        if (left <= 0) finishSprint('Word Sprint Complete!');
      }, 250);
    });

    body.querySelector('#wsStop').addEventListener('click', () => {
      if (sprintRunning) finishSprint('Sprint stopped.');
    });

    input.addEventListener('keydown', e => {
      if (!sprintRunning) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        const typed = input.value.trim();
        if (!typed) return;
        if (typed === sprintWords[sprintIdx]) {
          sprintScore++;
          global.VSRewards && global.VSRewards.playSound('correct');
        } else {
          sprintMistakes++;
          global.VSRewards && global.VSRewards.playSound('wrong');
        }
        sprintIdx++;
        input.value = '';
        body.querySelector('#wsScore').textContent = sprintScore;
        body.querySelector('#wsMiss').textContent = sprintMistakes;
        drawWords();
      }
    });
  }

  global.VSLearning = { LESSONS, render, stopAll, renderKeyboardHTML };
})(window);
