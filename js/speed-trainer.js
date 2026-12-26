/* Speed Training Lab: Adaptive Drills, 1/3/5 Min, Progress Levels & Recent Results */
(function (global) {
  'use strict';

  const DRILLS = {
    home: 'asdf jkl; sad dad lad fall ask flask glad half dash hall salad flash',
    words: 'time code data fast work read plan test mind calm goal step file line page team play book note star',
    sentences: 'Consistent calm typing improves both college notes and coding accuracy. Focus on difficult keys first and let speed grow naturally each week.'
  };

  let timer = null;
  let endTime = 0;
  let startTime = 0;
  let running = false;
  let selectedMin = 1;
  let drillType = 'home';
  let passage = '';
  let localMisses = {};

  function stop() {
    running = false;
    if (timer) { clearInterval(timer); timer = null; }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function buildDrillPassage(type, minutes) {
    const base = DRILLS[type] || DRILLS.home;
    const targetLen = minutes * 180;
    let out = base;
    while (out.length < targetLen) out += ' ' + base;
    return out;
  }

  function render(container) {
    if (!container) return;
    stop();
    const profile = global.VSProfiles.getActiveProfile();
    const recent = (profile && profile.speedLabRecent) || [];

    container.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:10px;">
        <div class="chip-row">
          <button type="button" class="chip-btn" data-st-type="home" aria-pressed="${drillType === 'home'}">Home-Row Adaptive</button>
          <button type="button" class="chip-btn" data-st-type="words" aria-pressed="${drillType === 'words'}">Common Words</button>
          <button type="button" class="chip-btn" data-st-type="sentences" aria-pressed="${drillType === 'sentences'}">Sentences</button>
        </div>
        <div class="chip-row">
          <button type="button" class="chip-btn" data-st-min="1" aria-pressed="${selectedMin === 1}">1 min</button>
          <button type="button" class="chip-btn" data-st-min="3" aria-pressed="${selectedMin === 3}">3 min</button>
          <button type="button" class="chip-btn" data-st-min="5" aria-pressed="${selectedMin === 5}">5 min</button>
        </div>
      </div>

      <div class="live-metrics">
        <div class="metric-box accent"><div class="metric-label">Time Left</div><div class="metric-value" id="stTime">${selectedMin}:00</div></div>
        <div class="metric-box cyan"><div class="metric-label">WPM</div><div class="metric-value" id="stWpm">0</div></div>
        <div class="metric-box gold"><div class="metric-label">Accuracy</div><div class="metric-value" id="stAcc">100%</div></div>
        <div class="metric-box"><div class="metric-label">Level Band</div><div class="metric-value" id="stBand">Starter</div></div>
      </div>

      <div class="typing-stage" id="stStage">Press Start Speed Drill to begin your ${selectedMin}-minute session.</div>
      <input type="text" class="typing-input-box" id="stInput" placeholder="Start drilling here..." disabled autocomplete="off" spellcheck="false">
      <div style="display:flex;gap:8px;margin:10px 0;">
        <button type="button" class="btn btn-primary btn-sm" id="stStart">Start Speed Drill</button>
        <button type="button" class="btn btn-danger btn-sm" id="stStop">Stop</button>
        <span class="small muted" id="stFeedback" style="align-self:center;"></span>
      </div>

      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Drill</th><th>WPM</th><th>Accuracy</th><th>Difficult Keys</th></tr></thead>
          <tbody>
            ${recent.length
              ? recent.slice(0, 6).map(r => `<tr><td>${r.date}</td><td>${r.type} (${r.min}m)</td><td><strong>${r.wpm}</strong></td><td>${r.acc}%</td><td>${r.hardKeys || 'None'}</td></tr>`).join('')
              : '<tr><td colspan="5" class="muted" style="text-align:center;">No Speed Lab results yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;

    container.querySelectorAll('[data-st-type]').forEach(b => b.addEventListener('click', () => { drillType = b.getAttribute('data-st-type'); render(container); }));
    container.querySelectorAll('[data-st-min]').forEach(b => b.addEventListener('click', () => { selectedMin = Number(b.getAttribute('data-st-min')); render(container); }));

    const stage = container.querySelector('#stStage');
    const input = container.querySelector('#stInput');
    const feedback = container.querySelector('#stFeedback');

    function paint() {
      const val = input.value;
      let correct = 0;
      let html = '';
      for (let i = 0; i < passage.length; i++) {
        const ch = escapeHtml(passage[i]);
        if (i < val.length) {
          if (val[i] === passage[i]) { correct++; html += `<span class="ch ch-correct">${ch}</span>`; }
          else html += `<span class="ch ch-wrong">${ch}</span>`;
        } else if (i === val.length) html += `<span class="ch ch-current">${ch}</span>`;
        else html += `<span class="ch">${ch}</span>`;
      }
      stage.innerHTML = html;
      const elapsedMin = Math.max((Date.now() - startTime) / 60000, 1 / 60);
      const wpm = Math.round((correct / 5) / elapsedMin);
      const acc = val.length ? Math.round((correct / val.length) * 100) : 100;
      container.querySelector('#stWpm').textContent = wpm;
      container.querySelector('#stAcc').textContent = `${acc}%`;
      container.querySelector('#stBand').textContent = wpm >= 55 ? 'Pro' : wpm >= 35 ? 'Fast' : wpm >= 20 ? 'Steady' : 'Starter';
    }

    function finish(reason) {
      stop();
      input.disabled = true;
      const val = input.value;
      let correct = 0;
      for (let i = 0; i < val.length && i < passage.length; i++) if (val[i] === passage[i]) correct++;
      const elapsedMin = Math.max((Date.now() - startTime) / 60000, 1 / 60);
      const wpm = Math.round((correct / 5) / elapsedMin);
      const acc = val.length ? Math.round((correct / val.length) * 100) : 0;
      const hardKeys = Object.entries(localMisses).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k).join(', ') || 'None';
      global.VSTypingInsights && global.VSTypingInsights.recordMissedKeys(localMisses);
      global.VSProfiles.updateActiveProfile(p => {
        p.speedLabRecent = [{ date: global.VSProfiles.todayStr(), type: drillType, min: selectedMin, wpm, acc, hardKeys }, ...(p.speedLabRecent || [])].slice(0, 15);
      });
      global.VSRewards && global.VSRewards.recordProgress({ xp: 20, coins: 12 });
      feedback.textContent = `${reason} ${wpm} WPM · ${acc}% · Hard keys: ${hardKeys}`;
      global.VSApp && global.VSApp.refreshDashboard();
      render(container);
    }

    container.querySelector('#stStart').addEventListener('click', () => {
      stop();
      localMisses = {};
      passage = buildDrillPassage(drillType, selectedMin);
      input.value = ''; input.disabled = false; input.focus();
      running = true;
      startTime = Date.now();
      endTime = startTime + selectedMin * 60000;
      feedback.textContent = 'Keep steady rhythm!';
      paint();
      timer = setInterval(() => {
        if (!running) return;
        const left = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        const m = Math.floor(left / 60), s = String(left % 60).padStart(2, '0');
        const el = container.querySelector('#stTime');
        if (el) el.textContent = `${m}:${s}`;
        if (left <= 0) finish('Time up!');
      }, 250);
    });

    container.querySelector('#stStop').addEventListener('click', () => {
      if (running) finish('Stopped.');
    });

    input.addEventListener('input', () => {
      if (!running) return;
      const val = input.value;
      const idx = val.length - 1;
      if (idx >= 0 && idx < passage.length && val[idx] !== passage[idx]) {
        const expected = passage[idx];
        localMisses[expected] = (localMisses[expected] || 0) + 1;
        global.VSRewards && global.VSRewards.playSound('wrong');
      } else if (idx >= 0) {
        global.VSRewards && global.VSRewards.playSound('correct');
      }
      paint();
      if (val.length >= passage.length) finish('Completed!');
    });
  }

  global.VSSpeedTrainer = { render, stop };
})(window);
