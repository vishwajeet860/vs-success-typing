/* Typing Arcade: Word Catch, Code Sprint (safe text copy — never eval'd!), Weak Keys */
(function (global) {
  'use strict';

  const WORDS = ['array', 'stack', 'queue', 'graph', 'linux', 'cloud', 'build', 'debug', 'focus', 'speed', 'bytes', 'logic', 'input', 'shift', 'enter'];
  const CODE_SNIPPETS = [
    'const sum = (a, b) => a + b;',
    'if (score >= 90) { diamonds = 3; }',
    'for (let i = 0; i < n; i++) {}',
    'const arr = [1, 2, 3].map(x => x * 2);',
    '{"name": "Bisu", "goal": "CSE"};',
    'function ok(x) { return x !== null; }'
  ];

  let mode = 'word-catch'; // 'word-catch' | 'code-sprint' | 'weak-keys'
  let durationMin = 1;
  let timer = null;
  let endTime = 0;
  let running = false;
  let points = 0;
  let target = '';

  function stop() {
    running = false;
    if (timer) { clearInterval(timer); timer = null; }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function nextPrompt(profile) {
    if (mode === 'code-sprint') {
      return CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
    }
    if (mode === 'weak-keys') {
      const top = global.VSTypingInsights ? global.VSTypingInsights.getTopMissed(profile, 5).map(([k]) => (k === 'SPACE' ? 'e' : k)) : [];
      const letters = top.length ? top : ['f', 'j', 'k', 's', 'a'];
      let w = '';
      for (let i = 0; i < 5; i++) w += letters[Math.floor(Math.random() * letters.length)];
      return w;
    }
    return WORDS[Math.floor(Math.random() * WORDS.length)];
  }

  function render(container) {
    if (!container) return;
    stop();
    const profile = global.VSProfiles.getActiveProfile();
    const best = (profile && profile.arcadeBest) || 0;

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <div class="chip-row">
          <button type="button" class="chip-btn" data-arc-mode="word-catch" aria-pressed="${mode === 'word-catch'}">Word Catch</button>
          <button type="button" class="chip-btn" data-arc-mode="code-sprint" aria-pressed="${mode === 'code-sprint'}">Code Sprint</button>
          <button type="button" class="chip-btn" data-arc-mode="weak-keys" aria-pressed="${mode === 'weak-keys'}">Weak Keys</button>
        </div>
        <div class="chip-row">
          <button type="button" class="chip-btn" data-arc-min="1" aria-pressed="${durationMin === 1}">1 min</button>
          <button type="button" class="chip-btn" data-arc-min="3" aria-pressed="${durationMin === 3}">3 min</button>
          <button type="button" class="chip-btn" data-arc-min="5" aria-pressed="${durationMin === 5}">5 min</button>
        </div>
      </div>

      <div class="live-metrics">
        <div class="metric-box accent"><div class="metric-label">Time Left</div><div class="metric-value" id="arcTime">${durationMin}:00</div></div>
        <div class="metric-box cyan"><div class="metric-label">Points</div><div class="metric-value" id="arcPts">0</div></div>
        <div class="metric-box gold"><div class="metric-label">Best Points</div><div class="metric-value" id="arcBest">${best}</div></div>
        <div class="metric-box"><div class="metric-label">Daily Goal</div><div class="metric-value" id="arcGoal">100 pts</div></div>
      </div>

      <div class="typing-stage" id="arcPrompt" style="text-align:center;font-size:1.3rem;min-height:90px;display:grid;place-items:center;">
        Press Start Arcade (${mode === 'code-sprint' ? 'copies code safely as plain text' : 'press Enter or Space to catch'})
      </div>
      <input type="text" class="typing-input-box" id="arcInput" placeholder="${mode === 'code-sprint' ? 'Copy exact code snippet and press Enter...' : 'Type prompt and press Enter or Space...'}" disabled autocomplete="off" spellcheck="false">
      <div style="display:flex;gap:8px;margin:10px 0;">
        <button type="button" class="btn btn-primary btn-sm" id="arcStart">Start Arcade</button>
        <button type="button" class="btn btn-danger btn-sm" id="arcStop">Stop</button>
        <span class="small muted" id="arcMsg" style="align-self:center;"></span>
      </div>

      <div class="card" style="padding:12px;">
        <div class="small" style="font-weight:700;margin-bottom:6px;">Key Heatmap (Missed Keys)</div>
        ${global.VSTypingInsights ? global.VSTypingInsights.renderHeatmapHTML(profile) : ''}
      </div>
    `;

    container.querySelectorAll('[data-arc-mode]').forEach(b => b.addEventListener('click', () => { mode = b.getAttribute('data-arc-mode'); render(container); }));
    container.querySelectorAll('[data-arc-min]').forEach(b => b.addEventListener('click', () => { durationMin = Number(b.getAttribute('data-arc-min')); render(container); }));

    const promptEl = container.querySelector('#arcPrompt');
    const input = container.querySelector('#arcInput');
    const msgEl = container.querySelector('#arcMsg');

    function finish(text) {
      stop();
      input.disabled = true;
      if (points > best) {
        global.VSProfiles.updateActiveProfile(p => { p.arcadeBest = points; });
        container.querySelector('#arcBest').textContent = points;
      }
      global.VSRewards && global.VSRewards.recordProgress({ xp: Math.min(60, Math.round(points / 2)), coins: Math.round(points / 5) });
      global.VSRewards && global.VSRewards.playSound('reward');
      msgEl.textContent = `${text} Final Points: ${points}`;
      global.VSApp && global.VSApp.refreshDashboard();
    }

    container.querySelector('#arcStart').addEventListener('click', () => {
      stop();
      points = 0;
      running = true;
      endTime = Date.now() + durationMin * 60000;
      container.querySelector('#arcPts').textContent = '0';
      target = nextPrompt(profile);
      promptEl.textContent = target;
      input.value = ''; input.disabled = false; input.focus();
      msgEl.textContent = mode === 'code-sprint' ? 'Code Sprint active — code is NEVER executed.' : 'Catch the target!';
      timer = setInterval(() => {
        if (!running) return;
        const left = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        const m = Math.floor(left / 60), s = String(left % 60).padStart(2, '0');
        const el = container.querySelector('#arcTime');
        if (el) el.textContent = `${m}:${s}`;
        if (left <= 0) finish('Time up!');
      }, 250);
    });

    container.querySelector('#arcStop').addEventListener('click', () => {
      if (running) finish('Arcade stopped.');
    });

    input.addEventListener('keydown', e => {
      if (!running) return;
      const isSubmit = mode === 'code-sprint' ? e.key === 'Enter' : (e.key === 'Enter' || e.key === ' ');
      if (isSubmit) {
        e.preventDefault();
        const typed = input.value.trim();
        if (typed === target.trim()) {
          points += mode === 'code-sprint' ? 25 : 10;
          global.VSRewards && global.VSRewards.playSound('correct');
          msgEl.textContent = `Nice! +${mode === 'code-sprint' ? 25 : 10} pts`;
        } else {
          global.VSRewards && global.VSRewards.playSound('wrong');
          msgEl.textContent = `Missed! Expected: ${target}`;
        }
        container.querySelector('#arcPts').textContent = points;
        target = nextPrompt(profile);
        promptEl.textContent = target;
        input.value = '';
      }
    });
  }

  global.VSTypingArcade = { render, stop };
})(window);
