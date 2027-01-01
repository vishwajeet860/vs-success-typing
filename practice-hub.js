/* Practice Hub: Compactly organized into Typing, Learn, Play & Progress */
(function (global) {
  'use strict';

  let hubTab = 'typing'; // 'typing' | 'learn' | 'play' | 'progress'
  let activeTool = 'accuracy-gate';
  let activeTimer = null;

  const CONVERSATION_PACKS = {
    hotel: [
      { role: 'Guest', text: 'Hello, I have a reservation under the name Bisu.' },
      { role: 'Reception', text: 'Welcome! May I check your ID and booking code?' },
      { role: 'Guest', text: 'Sure, here it is. What time is breakfast served?' }
    ],
    college: [
      { role: 'Student', text: 'Good morning Professor, could you explain recursion with an example?' },
      { role: 'Professor', text: 'Certainly! Always identify the base case first so the loop terminates.' }
    ],
    interview: [
      { role: 'Interviewer', text: 'Tell me about a project you built recently.' },
      { role: 'Candidate', text: 'I built VS SUCCESS, a responsive typing trainer using HTML, CSS and modular JavaScript.' }
    ],
    directions: [
      { role: 'Traveler', text: 'Excuse me, where is the nearest railway station?' },
      { role: 'Local', text: 'Walk straight for two minutes, then turn left near the library.' }
    ]
  };

  const GRAMMAR_ITEMS = [
    { wrong: 'He go to college every day.', right: 'He goes to college every day.', note: 'Third-person singular (he/she) takes -es/-s.' },
    { wrong: 'I am learning coding since 2025.', right: 'I have been learning coding since 2025.', note: 'Use present perfect continuous with "since".' },
    { wrong: 'She dont like slow internet.', right: 'She doesn’t like slow internet.', note: 'Use "doesn’t" with she/he/it.' }
  ];

  function stopTool() {
    if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
  }

  function saveLabRecord(toolName, wpm, acc, note) {
    global.VSProfiles.updateActiveProfile(p => {
      p.labHistory = [{ date: global.VSProfiles.todayStr(), tool: toolName, wpm, acc, note }, ...(p.labHistory || [])].slice(0, 30);
    });
  }

  function render(container) {
    if (!container) return;
    stopTool();
    container.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">🎮 Practice Hub</h2>
            <p class="card-subtitle">Compactly organized into Typing, Learn, Play &amp; Progress</p>
          </div>
        </div>
        <div class="sub-tabs" role="tablist">
          <button type="button" class="chip-btn" role="tab" data-ph-tab="typing" aria-selected="${hubTab === 'typing'}">⌨️ Typing</button>
          <button type="button" class="chip-btn" role="tab" data-ph-tab="learn" aria-selected="${hubTab === 'learn'}">📘 Learn</button>
          <button type="button" class="chip-btn" role="tab" data-ph-tab="play" aria-selected="${hubTab === 'play'}">🕹️ Play</button>
          <button type="button" class="chip-btn" role="tab" data-ph-tab="progress" aria-selected="${hubTab === 'progress'}">📊 Progress</button>
        </div>
        <div id="phBody"></div>
      </div>
    `;

    container.querySelectorAll('[data-ph-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        hubTab = btn.getAttribute('data-ph-tab');
        global.VSVoiceLabels && global.VSVoiceLabels.speakLabel(`Practice Hub ${hubTab}`);
        if (hubTab === 'typing') activeTool = 'accuracy-gate';
        if (hubTab === 'learn') activeTool = 'tutor';
        if (hubTab === 'play') activeTool = 'race';
        if (hubTab === 'progress') activeTool = 'report';
        render(container);
      });
    });

    const body = container.querySelector('#phBody');
    if (hubTab === 'typing') renderTypingTab(body);
    else if (hubTab === 'learn') renderLearnTab(body);
    else if (hubTab === 'play') renderPlayTab(body);
    else renderProgressTab(body);
  }

  function renderTypingTab(body) {
    const tools = [
      { id: 'accuracy-gate', title: 'Accuracy Gate', desc: 'Must fix wrong letter before continuing' },
      { id: 'rhythm', title: 'Rhythm Trainer', desc: 'Target WPM with ahead/on/behind pace' },
      { id: 'punctuation', title: 'Punctuation Lab', desc: 'Capitals, symbols & code punctuation' },
      { id: 'lab-history', title: 'Lab History', desc: 'View best and recent hub sessions' }
    ];
    body.innerHTML = `
      <div class="grid-4" style="margin-bottom:12px;">
        ${tools.map(t => `<button type="button" class="select-card" data-pt="${t.id}" aria-pressed="${activeTool === t.id}"><span class="select-card-title">${t.title}</span><span class="select-card-desc">${t.desc}</span></button>`).join('')}
      </div>
      <div id="phToolBox"></div>
    `;
    body.querySelectorAll('[data-pt]').forEach(b => b.addEventListener('click', () => {
      stopTool();
      activeTool = b.getAttribute('data-pt');
      renderTypingTab(body);
    }));
    const box = body.querySelector('#phToolBox');
    if (activeTool === 'lab-history') {
      const hist = (global.VSProfiles.getActiveProfile() || {}).labHistory || [];
      box.innerHTML = `
        <div class="table-wrap"><table>
          <thead><tr><th>Date</th><th>Lab Tool</th><th>WPM</th><th>Accuracy</th><th>Notes</th></tr></thead>
          <tbody>${hist.length ? hist.map(h => `<tr><td>${h.date}</td><td>${h.tool}</td><td><strong>${h.wpm}</strong></td><td>${h.acc}%</td><td>${h.note || ''}</td></tr>`).join('') : '<tr><td colspan="5" class="muted" style="text-align:center;">No lab sessions recorded yet.</td></tr>'}</tbody>
        </table></div>`;
      return;
    }

    const prompt = activeTool === 'punctuation'
      ? 'const API = { ok: true, score: 98.5, note: "Hello, World!" }; // Check #1 @2026'
      : 'Focus calmly on every single letter so accuracy stays high and speed rises naturally.';

    box.innerHTML = `
      <div class="card" style="padding:14px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <strong>${tools.find(x => x.id === activeTool).title}</strong>
          ${activeTool === 'rhythm' ? '<label class="small muted">Target WPM: <input type="number" id="phTargetWpm" value="30" min="10" max="120" style="width:70px;display:inline-block;"></label>' : ''}
          <span class="pill-tag cyan" id="phPace">Ready</span>
        </div>
        <div class="typing-stage" id="phStage" style="min-height:85px;">${prompt}</div>
        <input type="text" class="typing-input-box" id="phInput" placeholder="Start typing (60s timed lab)..." autocomplete="off" spellcheck="false">
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="phStart">Start Lab</button>
          <span class="small muted" id="phStats">60s left · 0 WPM · 100% acc</span>
        </div>
      </div>
    `;

    const input = box.querySelector('#phInput');
    const stage = box.querySelector('#phStage');
    const stats = box.querySelector('#phStats');
    const pace = box.querySelector('#phPace');
    let start = 0, end = 0, active = false, totalTyped = 0, correct = 0;

    function finish(msg) {
      active = false; stopTool(); input.disabled = true;
      const mins = Math.max((Date.now() - start) / 60000, 1 / 60);
      const wpm = Math.round((correct / 5) / mins);
      const acc = totalTyped ? Math.round((correct / totalTyped) * 100) : 100;
      saveLabRecord(tools.find(x => x.id === activeTool).title, wpm, acc, msg);
      pace.textContent = msg;
      stats.textContent = `Done · ${wpm} WPM · ${acc}% acc`;
      global.VSRewards && global.VSRewards.recordProgress({ xp: 15, coins: 10 });
      global.VSApp && global.VSApp.refreshDashboard();
    }

    box.querySelector('#phStart').addEventListener('click', () => {
      stopTool(); active = true; input.disabled = false; input.value = ''; input.focus();
      start = Date.now(); end = start + 60000; totalTyped = 0; correct = 0;
      pace.textContent = 'Typing...';
      activeTimer = setInterval(() => {
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        if (left <= 0) finish('Time up');
      }, 300);
    });

    input.addEventListener('input', () => {
      if (!active) return;
      let val = input.value;
      if (activeTool === 'accuracy-gate') {
        const lastIdx = val.length - 1;
        if (lastIdx >= 0 && val[lastIdx] !== prompt[lastIdx]) {
          // Enforce correcting wrong letter before moving forward
          input.value = val.slice(0, -1);
          pace.textContent = 'Fix wrong key first!';
          global.VSRewards && global.VSRewards.playSound('wrong');
          return;
        }
      }
      totalTyped = val.length;
      correct = 0;
      let html = '';
      for (let i = 0; i < prompt.length; i++) {
        const ch = prompt[i];
        if (i < val.length) {
          if (val[i] === ch) { correct++; html += `<span class="ch ch-correct">${ch}</span>`; }
          else html += `<span class="ch ch-wrong">${ch}</span>`;
        } else if (i === val.length) html += `<span class="ch ch-current">${ch}</span>`;
        else html += `<span class="ch">${ch}</span>`;
      }
      stage.innerHTML = html;
      const mins = Math.max((Date.now() - start) / 60000, 1 / 60);
      const wpm = Math.round((correct / 5) / mins);
      const acc = totalTyped ? Math.round((correct / totalTyped) * 100) : 100;
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      stats.textContent = `${left}s left · ${wpm} WPM · ${acc}% acc`;
      if (activeTool === 'rhythm') {
        const tgt = Number(box.querySelector('#phTargetWpm').value) || 30;
        pace.textContent = wpm > tgt + 3 ? 'Ahead of pace' : wpm < tgt - 3 ? 'Behind pace' : 'On pace';
      }
      if (val.length >= prompt.length) finish('Completed');
    });
  }

  function renderLearnTab(body) {
    const tools = [
      { id: 'tutor', title: 'Local Tutor', desc: 'Rule-based suggestions (not online AI)' },
      { id: 'speaking', title: 'Speaking', desc: 'Phrase playback & speaking practice' },
      { id: 'listening', title: 'Listening Test', desc: 'Hear a phrase & pick the answer' },
      { id: 'grammar', title: 'Grammar Coach', desc: 'Common English error checks' },
      { id: 'revision', title: 'Smart Revision', desc: 'Review missed keys & due items' },
      { id: 'travel', title: 'Travel', desc: 'Station & ticket dialogues' },
      { id: 'conversation', title: 'Conversation', desc: 'Hotel, college, interview, directions' },
      { id: 'finger', title: 'Finger Training', desc: 'Visual home-row bump guide' }
    ];
    body.innerHTML = `
      <div class="grid-4" style="margin-bottom:12px;">
        ${tools.map(t => `<button type="button" class="select-card" data-pl="${t.id}" aria-pressed="${activeTool === t.id}"><span class="select-card-title">${t.title}</span><span class="select-card-desc">${t.desc}</span></button>`).join('')}
      </div>
      <div id="phLearnBox" class="card" style="padding:14px;"></div>
    `;
    body.querySelectorAll('[data-pl]').forEach(b => b.addEventListener('click', () => {
      activeTool = b.getAttribute('data-pl');
      renderLearnTab(body);
    }));
    const box = body.querySelector('#phLearnBox');

    if (activeTool === 'tutor') {
      box.innerHTML = `
        <strong>Rule-Based Practice Tutor (Local)</strong>
        <p class="small muted">Uses local rules only — not a connected cloud AI model.</p>
        <div class="chip-row" style="margin:8px 0;">
          <button type="button" class="btn btn-sm" id="tuSlow">My speed is low</button>
          <button type="button" class="btn btn-sm" id="tuErr">I make many mistakes</button>
          <button type="button" class="btn btn-sm" id="tuCode">Code typing help</button>
        </div>
        <div class="feedback-box ok" id="tuOut">Tap a question above for an instant local tip!</div>
      `;
      box.querySelector('#tuSlow').onclick = () => box.querySelector('#tuOut').textContent = 'Tip: Practice Learning Class → Home Row & Speed Lab (1 min) daily. Keep wrists relaxed and look at the screen, not the keys.';
      box.querySelector('#tuErr').onclick = () => box.querySelector('#tuOut').textContent = 'Tip: Switch to Accuracy Gate in Practice Hub. Slow down by 15% until accuracy stays above 92%.';
      box.querySelector('#tuCode').onclick = () => box.querySelector('#tuOut').textContent = 'Tip: Open Typing Arcade → Code Sprint and Punctuation Lab to drill brackets {}, semicolons ; and arrows =>.';
    } else if (activeTool === 'grammar') {
      box.innerHTML = `<strong>Grammar Coach · Common English Fixes</strong>` + GRAMMAR_ITEMS.map(g => `
        <div class="feedback-box" style="margin-top:8px;">
          <div style="color:var(--danger);">❌ ${g.wrong}</div>
          <div style="color:var(--accent);font-weight:700;">✅ ${g.right}</div>
          <div class="small muted">${g.note}</div>
        </div>
      `).join('');
    } else if (activeTool === 'listening') {
      const sample = global.VSMotivationLanguages.getAllFlat('en');
      const target = sample[Math.floor(Math.random() * sample.length)];
      const opts = [target, ...sample.filter(x => x.term !== target.term).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
      box.innerHTML = `
        <strong>Listening Test</strong>
        <p class="small muted">Listen using browser speech synthesis, then select the phrase you heard.</p>
        <button type="button" class="btn btn-cyan btn-sm" id="ltPlay">🔊 Play Phrase</button>
        <div class="quiz-options">${opts.map((o, i) => `<button type="button" class="quiz-opt" data-lt="${i}">${o.term}</button>`).join('')}</div>
        <div id="ltFb" style="margin-top:8px;"></div>
      `;
      box.querySelector('#ltPlay').onclick = () => {
        const res = global.VSVoiceLabels.speakText(target.term, 'en-US');
        if (!res.ok) global.VSApp.toast(res.reason, true);
      };
      box.querySelectorAll('[data-lt]').forEach(btn => btn.onclick = () => {
        const ok = opts[Number(btn.getAttribute('data-lt'))].term === target.term;
        btn.classList.add(ok ? 'is-correct' : 'is-wrong');
        box.querySelector('#ltFb').innerHTML = ok ? '<div class="feedback-box ok">✅ Correct listening!</div>' : `<div class="feedback-box err">❌ It was: ${target.term}</div>`;
        global.VSRewards.playSound(ok ? 'correct' : 'wrong');
      });
    } else if (activeTool === 'travel' || activeTool === 'conversation') {
      const keys = activeTool === 'travel' ? ['directions', 'hotel'] : Object.keys(CONVERSATION_PACKS);
      box.innerHTML = keys.map(k => `
        <div style="margin-bottom:10px;">
          <strong style="text-transform:capitalize;">${k}</strong>
          ${CONVERSATION_PACKS[k].map(line => `<div class="small" style="margin-top:4px;"><span class="pill-tag">${line.role}</span> ${line.text}</div>`).join('')}
        </div>
      `).join('');
    } else if (activeTool === 'finger') {
      box.innerHTML = global.VSLearning.renderKeyboardHTML('f');
    } else if (activeTool === 'revision') {
      const p = global.VSProfiles.getActiveProfile();
      box.innerHTML = `<strong>Smart Revision · Your Weak Keys</strong><div style="margin-top:8px;">${global.VSTypingInsights.renderHeatmapHTML(p)}</div>`;
    } else {
      box.innerHTML = `
        <strong>Speaking Practice</strong>
        <p class="small muted">Opens full Voice Practice inside Learning Studio (asks for mic permission only when you click Start Mic).</p>
        <button type="button" class="btn btn-primary btn-sm" id="goVoiceStudio">Open Learning Studio → Voice</button>
      `;
      box.querySelector('#goVoiceStudio').onclick = () => global.VSApp && global.VSApp.navigate('studio', 'voice');
    }
  }

  function renderPlayTab(body) {
    body.innerHTML = `
      <div class="grid-3" style="margin-bottom:12px;">
        <button type="button" class="select-card" id="phRaceBtn"><span class="select-card-title">🏁 30s Typing Race</span><span class="select-card-desc">Beat your local 30-second sprint pace</span></button>
        <button type="button" class="select-card" id="phBattleBtn"><span class="select-card-title">⚔️ 2-Player Battle (Same Device)</span><span class="select-card-desc">Two local turns on one laptop — offline</span></button>
        <button type="button" class="select-card" id="phShopBtn"><span class="select-card-title">💎 Reward Shop</span><span class="select-card-desc">Spend earned diamonds on avatars</span></button>
      </div>
      <div id="phPlayBox" class="card" style="padding:14px;">
        <div class="notice-bar info">Note: Rankings and 2-Player Battle are <strong>local to this browser/device</strong> — not a live worldwide multiplayer server.</div>
      </div>
    `;
    const box = body.querySelector('#phPlayBox');
    body.querySelector('#phRaceBtn').onclick = () => {
      stopTool();
      const text = 'Fast calm typing wins the thirty second sprint race every single time without errors.';
      box.innerHTML = `
        <strong>30s Typing Race (Local)</strong>
        <div class="typing-stage" style="min-height:70px;margin:8px 0;">${text}</div>
        <input type="text" class="typing-input-box" id="rcInp" placeholder="Type when ready..." autocomplete="off">
        <div style="margin-top:8px;display:flex;gap:8px;align-items:center;">
          <button type="button" class="btn btn-primary btn-sm" id="rcGo">Start 30s</button>
          <span class="small muted" id="rcStat">30s left</span>
        </div>
      `;
      const inp = box.querySelector('#rcInp');
      const stat = box.querySelector('#rcStat');
      box.querySelector('#rcGo').onclick = () => {
        stopTool(); inp.disabled = false; inp.value = ''; inp.focus();
        const start = Date.now(), end = start + 30000;
        activeTimer = setInterval(() => {
          const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
          const val = inp.value;
          let c = 0; for (let i = 0; i < val.length && i < text.length; i++) if (val[i] === text[i]) c++;
          const wpm = Math.round((c / 5) / Math.max((Date.now() - start) / 60000, 1 / 60));
          stat.textContent = `${left}s left · ${wpm} WPM`;
          if (left <= 0 || val.length >= text.length) {
            stopTool(); inp.disabled = true;
            saveLabRecord('30s Race', wpm, val.length ? Math.round(c / val.length * 100) : 100, 'Local Sprint');
            stat.textContent = `Finished! ${wpm} WPM`;
          }
        }, 250);
      };
    };
    body.querySelector('#phBattleBtn').onclick = () => global.VSApp && global.VSApp.navigate('studio', 'battle');
    body.querySelector('#phShopBtn').onclick = () => global.VSDiamonds.renderShop(box);
  }

  function renderProgressTab(body) {
    const p = global.VSProfiles.getActiveProfile();
    const bestWpm = p && p.dailyAggregates ? Object.values(p.dailyAggregates).reduce((m, d) => Math.max(m, d.bestWpm || 0), 0) : 0;
    const bestScore = p && p.dailyAggregates ? Object.values(p.dailyAggregates).reduce((m, d) => Math.max(m, d.bestScore || 0), 0) : 0;
    body.innerHTML = `
      <div class="grid-2" style="margin-bottom:12px;">
        <div class="certificate-box">
          <div class="small muted">VS SUCCESS · VISHWAJEET MAHESHWARI</div>
          <h3>Certificate of Achievement</h3>
          <div class="small muted">Awarded locally to</div>
          <div class="cert-name">${p ? p.name : 'Bisu'}</div>
          <div class="small">${p ? p.title : 'BTech CSE Student'} · Level ${p ? p.level : 1}</div>
          <div style="margin:12px 0;font-weight:700;">Best WPM: ${bestWpm} &nbsp;|&nbsp; Best Score: ${bestScore}</div>
          <div class="small muted">Date: ${global.VSProfiles.todayStr()} · Browser Local Record</div>
          <button type="button" class="btn btn-gold btn-sm no-print" style="margin-top:12px;" id="printCertBtn">🖨️ Print Certificate</button>
        </div>
        <div class="card">
          <h3 class="card-title" style="margin-bottom:8px;">Quick Progress Links</h3>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn" id="pgGoQuest">🌍 Open Language Quest</button>
            <button type="button" class="btn" id="pgGoReport">📋 Open Studio Report &amp; Local Ranking</button>
            <button type="button" class="btn" id="pgGoHistory">📈 Scroll to Daily History</button>
          </div>
        </div>
      </div>
    `;
    body.querySelector('#printCertBtn').onclick = () => window.print();
    body.querySelector('#pgGoQuest').onclick = () => global.VSApp.navigate('quest');
    body.querySelector('#pgGoReport').onclick = () => global.VSApp.navigate('studio', 'report');
    body.querySelector('#pgGoHistory').onclick = () => {
      global.VSApp.navigate('mission');
      setTimeout(() => {
        const el = document.getElementById('dailyHistorySection');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    };
  }

  global.VSPracticeHub = { render, stopTool };
})(window);
