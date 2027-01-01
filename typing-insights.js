/* Session History, Missed-Key Heatmap & Targeted 60s Key Practice Drill */
(function (global) {
  'use strict';

  let drillTimer = null;
  let drillEndTime = 0;
  let drillTarget = '';
  let drillStartTime = 0;
  let drillRunning = false;

  function recordMissedKeys(charMap) {
    if (!charMap) return;
    const keys = Object.keys(charMap);
    if (!keys.length) return;
    global.VSProfiles.updateActiveProfile(p => {
      if (!p.missedKeys) p.missedKeys = {};
      keys.forEach(k => {
        const ch = k === ' ' ? 'SPACE' : k.toLowerCase();
        p.missedKeys[ch] = (p.missedKeys[ch] || 0) + (charMap[k] || 0);
      });
    });
  }

  function getTopMissed(profile, limit) {
    const mk = (profile && profile.missedKeys) || {};
    return Object.entries(mk)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit || 10);
  }

  function buildWeakKeyDrillText(profile) {
    const top = getTopMissed(profile, 6).map(([k]) => (k === 'SPACE' ? 'a' : k)).filter(k => /^[a-z0-9;,./'[\]-]$/.test(k));
    const seed = top.length ? top : ['a', 's', 'd', 'f', 'j', 'k', 'l'];
    const chunks = [];
    for (let i = 0; i < 42; i++) {
      let w = '';
      for (let j = 0; j < 4; j++) {
        w += seed[Math.floor(Math.random() * seed.length)];
      }
      chunks.push(w);
    }
    return chunks.join(' ');
  }

  function renderHeatmapHTML(profile) {
    const top = getTopMissed(profile, 18);
    if (!top.length) {
      return '<p class="small muted">No missed keys recorded yet. Start typing to build your heatmap!</p>';
    }
    const max = top[0][1] || 1;
    return `<div class="heatmap-grid">` + top.map(([k, count]) => {
      const ratio = count / max;
      const cls = ratio > 0.65 ? 'high' : ratio > 0.3 ? 'med' : 'low';
      return `<div class="heat-cell ${cls}" title="${count} mistake(s)">${escapeHtml(k)} <span class="small" style="opacity:0.8">×${count}</span></div>`;
    }).join('') + `</div>`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderInsightsPanel(container, autoStartDrill) {
    if (!container) return;
    stopDrill();
    const profile = global.VSProfiles.getActiveProfile();
    const sessions = (profile && profile.sessions) || [];

    container.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-head">
            <h3 class="card-title">🔥 Weak Keys Heatmap</h3>
            <button type="button" class="btn btn-sm btn-primary" id="insStartDrill">Start 60s Key Drill</button>
          </div>
          ${renderHeatmapHTML(profile)}
          <div id="insDrillBox" style="margin-top:12px;display:none;">
            <div class="live-metrics">
              <div class="metric-box accent"><div class="metric-label">Time Left</div><div class="metric-value" id="insTime">60s</div></div>
              <div class="metric-box cyan"><div class="metric-label">WPM</div><div class="metric-value" id="insWpm">0</div></div>
              <div class="metric-box gold"><div class="metric-label">Accuracy</div><div class="metric-value" id="insAcc">100%</div></div>
              <div class="metric-box"><div class="metric-label">Errors</div><div class="metric-value" id="insErr">0</div></div>
            </div>
            <div class="typing-stage" id="insStage" style="min-height:95px;font-size:1.05rem;"></div>
            <input type="text" class="typing-input-box" id="insInput" placeholder="Type the targeted key groups here..." autocomplete="off" spellcheck="false">
            <div style="margin-top:8px;display:flex;gap:8px;">
              <button type="button" class="btn btn-sm btn-danger" id="insStopDrill">Stop Drill</button>
              <span class="small muted" id="insDrillStatus" style="align-self:center;"></span>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">🕒 Recent Sessions (${sessions.length})</h3>
          <div class="table-wrap" style="max-height:290px;overflow-y:auto;">
            <table>
              <thead><tr><th>Date</th><th>Lang / Diff</th><th>WPM</th><th>Acc</th><th>Score</th></tr></thead>
              <tbody>
                ${sessions.length
                  ? sessions.slice(0, 20).map(s => `
                    <tr>
                      <td>${s.date.slice(5)} <span class="muted small">${s.time || ''}</span></td>
                      <td>${s.lang.toUpperCase()} · ${s.difficulty}</td>
                      <td><strong>${s.wpm}</strong></td>
                      <td>${s.accuracy}%</td>
                      <td>${s.score}</td>
                    </tr>
                  `).join('')
                  : '<tr><td colspan="5" class="muted" style="text-align:center;">No sessions yet.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const startBtn = container.querySelector('#insStartDrill');
    const stopBtn = container.querySelector('#insStopDrill');
    if (startBtn) startBtn.addEventListener('click', () => startDrill(container));
    if (stopBtn) stopBtn.addEventListener('click', () => {
      stopDrill();
      const st = container.querySelector('#insDrillStatus');
      if (st) st.textContent = 'Drill stopped.';
    });
    if (autoStartDrill) startDrill(container);
  }

  function startDrill(container) {
    stopDrill();
    const profile = global.VSProfiles.getActiveProfile();
    drillTarget = buildWeakKeyDrillText(profile);
    const box = container.querySelector('#insDrillBox');
    const stage = container.querySelector('#insStage');
    const input = container.querySelector('#insInput');
    const status = container.querySelector('#insDrillStatus');
    if (!box || !stage || !input) return;

    box.style.display = 'block';
    input.value = '';
    input.disabled = false;
    input.focus();
    status.textContent = 'Focus on your weak keys calmly!';
    drillRunning = true;
    drillStartTime = Date.now();
    drillEndTime = drillStartTime + 60000;

    function updateStage() {
      const val = input.value;
      let correct = 0, wrong = 0;
      let html = '';
      for (let i = 0; i < drillTarget.length; i++) {
        const ch = escapeHtml(drillTarget[i]);
        if (i < val.length) {
          if (val[i] === drillTarget[i]) {
            correct++;
            html += `<span class="ch ch-correct">${ch}</span>`;
          } else {
            wrong++;
            html += `<span class="ch ch-wrong">${ch}</span>`;
          }
        } else if (i === val.length) {
          html += `<span class="ch ch-current">${ch}</span>`;
        } else {
          html += `<span class="ch">${ch}</span>`;
        }
      }
      stage.innerHTML = html;
      const elapsedMin = Math.max((Date.now() - drillStartTime) / 60000, 1 / 60);
      const wpm = Math.round((correct / 5) / elapsedMin);
      const acc = val.length ? Math.round((correct / val.length) * 100) : 100;
      container.querySelector('#insWpm').textContent = wpm;
      container.querySelector('#insAcc').textContent = `${acc}%`;
      container.querySelector('#insErr').textContent = wrong;

      if (val.length >= drillTarget.length) {
        finishDrill(container, wpm, acc, wrong, 'Passage completed!');
      }
    }

    input.oninput = () => {
      if (!drillRunning) return;
      if (Date.now() >= drillEndTime) {
        const val = input.value;
        let correct = 0, wrong = 0;
        for (let i = 0; i < val.length && i < drillTarget.length; i++) {
          if (val[i] === drillTarget[i]) correct++; else wrong++;
        }
        const wpm = Math.round(correct / 5);
        const acc = val.length ? Math.round((correct / val.length) * 100) : 0;
        finishDrill(container, wpm, acc, wrong, '60s drill complete!');
        return;
      }
      updateStage();
    };

    updateStage();
    drillTimer = setInterval(() => {
      if (!drillRunning) return;
      const left = Math.max(0, Math.ceil((drillEndTime - Date.now()) / 1000));
      const el = container.querySelector('#insTime');
      if (el) el.textContent = `${left}s`;
      if (left <= 0) {
        const val = input.value;
        let correct = 0, wrong = 0;
        for (let i = 0; i < val.length && i < drillTarget.length; i++) {
          if (val[i] === drillTarget[i]) correct++; else wrong++;
        }
        const wpm = Math.round(correct / 5);
        const acc = val.length ? Math.round((correct / val.length) * 100) : 0;
        finishDrill(container, wpm, acc, wrong, '60s time up!');
      }
    }, 250);
  }

  function finishDrill(container, wpm, acc, wrong, msg) {
    stopDrill();
    const input = container.querySelector('#insInput');
    const st = container.querySelector('#insDrillStatus');
    if (input) input.disabled = true;
    if (st) st.textContent = `${msg} Final: ${wpm} WPM, ${acc}% accuracy, ${wrong} errors.`;
    global.VSRewards && global.VSRewards.recordProgress({ xp: 15, coins: 10 });
    global.VSRewards && global.VSRewards.playSound('reward');
    global.VSApp && global.VSApp.refreshDashboard();
  }

  function stopDrill() {
    drillRunning = false;
    if (drillTimer) {
      clearInterval(drillTimer);
      drillTimer = null;
    }
  }

  global.VSTypingInsights = {
    recordMissedKeys,
    getTopMissed,
    renderHeatmapHTML,
    renderInsightsPanel,
    stopDrill
  };
})(window);
