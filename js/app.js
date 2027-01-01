/* VS SUCCESS — VISHWAJEET MAHESHWARI Main Application Engine */
(function (global) {
  'use strict';

  const WIN_THRESHOLDS = {
    easy: { minWpm: 12, minAcc: 65 },
    normal: { minWpm: 22, minAcc: 75 },
    hard: { minWpm: 32, minAcc: 85 }
  };

  let activeSection = 'home';
  let activeGameMode = 'typing'; // 'typing' | 'paheli' | 'story' | 'brain' | 'boss'

  // Typing Mission state (strict wall-clock deadline immune to background tab throttling)
  let missionRunning = false;
  let missionFinished = false;
  let missionId = null;
  let missionPassage = '';
  let missionStartMs = 0;
  let missionEndMs = 0;
  let missionDurationSec = 60;
  let missionTimer = null;
  let missionMissMap = {};
  let isComposing = false;
  let lastTypedLen = 0;

  // Quiz / Story / Boss state
  let quizIndex = 0;
  let quizCorrect = 0;
  let quizPool = [];
  let selectedStoryWorldIdx = 0;
  let quizFinishId = null;

  // Auth modal state
  let authMode = 'login';   // 'login' | 'signup'
  let authMethod = 'mobile'; // 'mobile' | 'email'

  function $(id) { return document.getElementById(id); }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function toast(message, isErr) {
    const box = $('toastBox');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isErr ? ' err' : '');
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => { el.remove(); }, 3600);
  }

  function spawnWorldParticles() {
    const wrap = $('worldParticles');
    if (!wrap) return;
    wrap.innerHTML = '';
    const count = 28;
    for (let i = 0; i < count; i++) {
      const d = document.createElement('div');
      d.className = 'world-particle';
      const size = 2 + Math.random() * 6;
      d.style.width = `${size}px`;
      d.style.height = `${size}px`;
      d.style.left = `${Math.random() * 100}%`;
      d.style.top = `${Math.random() * 100}%`;
      d.style.setProperty('--dur', `${8 + Math.random() * 14}s`);
      d.style.animationDelay = `${-Math.random() * 12}s`;
      wrap.appendChild(d);
    }
  }

  function setWorld(worldId) {
    const valid = ['space', 'jungle', 'neon-city', 'ocean'].includes(worldId) ? worldId : 'space';
    document.body.setAttribute('data-world', valid);
    document.querySelectorAll('[data-world-btn]').forEach(b => {
      b.setAttribute('aria-pressed', b.getAttribute('data-world-btn') === valid ? 'true' : 'false');
    });
    if (global.VSProfiles.getActiveProfile()) {
      global.VSProfiles.updateActiveProfile(p => { p.world = valid; });
    }
    spawnWorldParticles();
  }

  function applyPreferences() {
    const p = global.VSProfiles.getActiveProfile();
    const prefs = (p && p.prefs) || { soundOn: true, voiceLabelsOn: false, reducedMotion: false, largeText: false, highContrast: false };

    document.body.classList.toggle('reduced-motion', Boolean(prefs.reducedMotion));
    document.body.classList.toggle('a11y-large', Boolean(prefs.largeText));
    document.body.classList.toggle('a11y-contrast', Boolean(prefs.highContrast));

    const sBtn = $('soundToggleBtn');
    const vBtn = $('voiceLabelsBtn');
    if (sBtn) {
      const on = prefs.soundOn !== false;
      sBtn.setAttribute('aria-pressed', String(on));
      sBtn.textContent = on ? '🔊 Sound On' : '🔇 Sound Off';
    }
    if (vBtn) {
      const on = Boolean(prefs.voiceLabelsOn);
      vBtn.setAttribute('aria-pressed', String(on));
      vBtn.textContent = on ? '🗣️ Voice Labels On' : '🗣️ Voice Labels Off';
    }

    setWorld((p && p.world) || 'space');
  }

  function refreshDashboard() {
    const p = global.VSProfiles.getActiveProfile();
    const banner = $('exitedBanner');
    if (!p) {
      if (banner) banner.style.display = 'flex';
      $('dashName').textContent = 'No Profile';
      $('dashTitle').textContent = 'Exited';
      $('dashAvatar').textContent = '👤';
      $('dashCoins').textContent = '0';
      $('dashDiamonds').textContent = '0';
      $('dashStreak').textContent = '0d';
      $('dashLives').textContent = '0/5';
      $('dashLevelText').textContent = 'Lv —';
      $('dashXpText').textContent = '0/0 XP';
      $('dashXpFill').style.width = '0%';
      return;
    }

    if (banner) banner.style.display = 'none';
    $('dashGreeting').textContent = `${global.VSProfiles.nowGreeting()}, ${p.name}`;
    $('dashName').textContent = p.name;
    $('dashTitle').textContent = p.title || 'Learner';
    $('dashAvatar').textContent = p.avatar || '🚀';
    $('dashCoins').textContent = p.coins || 0;
    $('dashDiamonds').textContent = p.diamonds || 0;
    $('dashStreak').textContent = `${p.streak || 1}d`;
    $('dashLives').textContent = `${p.lives ?? 5}/${p.maxLives || 5}`;

    const need = global.VSRewards.xpForNextLevel(p.level || 1);
    const pct = Math.min(100, Math.round(((p.xp || 0) / need) * 100));
    $('dashLevelText').textContent = `Lv ${p.level || 1}`;
    $('dashXpText').textContent = `${p.xp || 0}/${need} XP`;
    $('dashXpFill').style.width = `${pct}%`;

    const bossTag = $('bossStatusTag');
    if (bossTag) {
      const unlockLv = global.VSStoryPaths.BOSS_UNLOCK_LEVEL;
      bossTag.textContent = (p.level || 1) >= unlockLv ? 'Boss Battle Unlocked!' : `Boss unlocks at Lv ${unlockLv}`;
      bossTag.className = (p.level || 1) >= unlockLv ? 'pill-tag ok' : 'pill-tag cyan';
    }

    global.VSRewards.renderDailyAndBadges($('dailyMissionsBox'), $('badgesBox'));
    global.VSDailyHistory.render($('dailyHistorySection'));
  }

  function openModal(id) {
    const m = $(id);
    if (m) m.classList.add('is-open');
  }
  function closeModal(id) {
    const m = $(id);
    if (m) m.classList.remove('is-open');
  }
  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop.is-open').forEach(m => m.classList.remove('is-open'));
  }

  function addPageIntro(section) {
    const config = {
      mission: ['PRACTICE & MEASURE', 'Typing Master', 'Build your typing speed with focused sessions, live accuracy and clear progress.'],
      studio: ['LEARN & GROW', 'Learning Studio', 'Explore lessons, language practice and guided learning tools in one focused space.'],
      dictionary: ['SPEAK & UNDERSTAND', 'Voice Practice', 'Use your microphone, speech recognition, translation and dictionary tools.'],
      hub: ['THINK & PLAY', 'Brain Games', 'Challenge your thinking with quizzes, riddles, stories and skill-building games.'],
      dashboard: ['YOUR PERSONAL SPACE', 'User Dashboard', 'Manage your profile and see your rewards, activity and learning progress.'],
      learning: ['GUIDED LEARNING', 'Learning Class', 'Practice language and typing fundamentals step by step.'],
      quest: ['LANGUAGE ADVENTURE', 'Language Quest', 'Learn through themed challenges and interactive activities.'],
      shop: ['REWARDS', 'Rewards & Plans', 'Review your earned rewards, avatars and available plans.']
    };
    const panel = $('panel-' + section);
    const data = config[section];
    if (!panel || !data || panel.querySelector('.page-intro')) return;
    const intro = document.createElement('header');
    intro.className = 'page-intro';
    intro.innerHTML = `<div><span class="eyebrow">${data[0]}</span><h1>${data[1]}</h1><p>${data[2]}</p></div><span class="page-mark">VS</span>`;
    panel.insertBefore(intro, panel.firstChild);
  }

  function navigate(section, subArg) {
    // Stop active background drills cleanly when leaving
    global.VSLearning && global.VSLearning.stopAll();
    global.VSPracticeHub && global.VSPracticeHub.stopTool();
    global.VSLearningStudio && global.VSLearningStudio.stopMic();

    if (section === 'history-jump') {
      navigate('mission');
      setTimeout(() => {
        const el = $('dailyHistorySection');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }

    activeSection = section;
    document.querySelectorAll('.nav-tab').forEach(t => {
      const match = t.getAttribute('data-nav') === section;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });
    document.querySelectorAll('.panel').forEach(p => {
      p.classList.toggle('is-active', p.id === `panel-${section}`);
    });

    const labelMap = {
      home: 'Home', mission: 'Typing Master', learning: 'Learning Class', hub: 'Brain Games',
      quest: 'Language Quest', studio: 'Learning Studio', dictionary: 'Voice Practice',
      dashboard: 'User Dashboard', shop: 'Rewards and Plans'
    };
    global.VSVoiceLabels && global.VSVoiceLabels.speakLabel(labelMap[section] || section);

    if (section === 'learning') global.VSLearning.render($('panel-learning'), subArg);
    else if (section === 'hub') global.VSPracticeHub.render($('panel-hub'));
    else if (section === 'quest') global.VSLanguageQuest.render($('panel-quest'));
    else if (section === 'studio') global.VSLearningStudio.render($('panel-studio'), subArg);
    else if (section === 'dictionary') global.VSDictionary.render($('panel-dictionary'));
    else if (section === 'shop') {
      global.VSDiamonds.renderShop($('shopMount'));
      global.VSPlans.renderPlans($('plansMount'));
    }
    else if (section === 'mission' || section === 'dashboard') refreshDashboard();
    addPageIntro(section);
  }

  /* ---- MAIN TYPING MISSION ENGINE ---- */
  function formatClock(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function populateLanguageSelect() {
    const sel = $('languageSelect');
    if (!sel) return;
    sel.innerHTML = global.VSLanguages.LIST.map(l =>
      `<option value="${l.code}" ${l.code === 'en' ? 'selected' : ''}>${l.name}</option>`
    ).join('');
    sel.addEventListener('change', () => {
      const lang = global.VSLanguages.get(sel.value);
      $('langHintBox').textContent = lang.hint;
      $('tmStage').setAttribute('dir', lang.rtl ? 'rtl' : 'ltr');
      $('tmInput').setAttribute('dir', lang.rtl ? 'rtl' : 'ltr');
      if (!missionRunning) resetMission();
    });
  }

  function stopMissionTimer() {
    if (missionTimer) {
      clearInterval(missionTimer);
      missionTimer = null;
    }
  }

  function computeStats(val, elapsedSec) {
    let correct = 0;
    let wrong = 0;
    const len = Math.min(val.length, missionPassage.length);
    for (let i = 0; i < len; i++) {
      if (val[i] === missionPassage[i]) correct++;
      else wrong++;
    }
    // Any extra chars beyond passage count as wrong
    if (val.length > missionPassage.length) {
      wrong += (val.length - missionPassage.length);
    }
    const typed = val.length;
    const elapsedMin = Math.max(elapsedSec / 60, 1 / 60);
    const wpm = (correct / 5) / elapsedMin;
    const accuracy = typed > 0 ? (correct / typed) * 100 : 100;
    const progress = missionPassage.length > 0 ? Math.min(100, (len / missionPassage.length) * 100) : 0;
    const score = Math.round(wpm * (accuracy / 100));
    return { correct, wrong, typed, wpm, accuracy, progress, score };
  }

  function paintStage(val) {
    const stage = $('tmStage');
    let html = '';
    for (let i = 0; i < missionPassage.length; i++) {
      const ch = escapeHtml(missionPassage[i]);
      if (i < val.length) {
        html += val[i] === missionPassage[i]
          ? `<span class="ch ch-correct">${ch}</span>`
          : `<span class="ch ch-wrong">${ch}</span>`;
      } else if (i === val.length) {
        html += `<span class="ch ch-current">${ch}</span>`;
      } else {
        html += `<span class="ch">${ch}</span>`;
      }
    }
    stage.innerHTML = html;
    // Keep current underline scrolled into view softly
    const cur = stage.querySelector('.ch-current');
    if (cur && cur.scrollIntoView) {
      const top = cur.offsetTop;
      if (top > stage.scrollTop + stage.clientHeight - 40 || top < stage.scrollTop) {
        stage.scrollTop = Math.max(0, top - 60);
      }
    }
  }

  function resetMission() {
    stopMissionTimer();
    missionRunning = false;
    missionFinished = false;
    missionMissMap = {};
    lastTypedLen = 0;
    const mins = Number($('durationSelect').value) || 1;
    missionDurationSec = mins * 60;
    $('tmTimeLeft').textContent = formatClock(missionDurationSec);
    $('tmWpm').textContent = '0';
    $('tmAcc').textContent = '100%';
    $('tmProgress').textContent = '0%';
    $('tmTimeBar').style.width = '100%';
    $('tmTimeBar').classList.remove('warn');
    const inp = $('tmInput');
    inp.value = '';
    inp.disabled = true;
    $('tmStage').textContent = 'Click Start Mission to generate your passage and begin!';
    $('tmStage').classList.remove('is-focused');
    $('tmStatusText').textContent = 'Ready';
  }

  function startMission() {
    if (!global.VSProfiles.getActiveProfile()) {
      toast('Please select/create a profile or Login first!', true);
      openModal('profileModal');
      return;
    }
    stopMissionTimer();
    const mins = Number($('durationSelect').value) || 1;
    const diff = $('difficultySelect').value || 'easy';
    const langCode = $('languageSelect').value || 'en';
    const lang = global.VSLanguages.get(langCode);

    missionId = 'tm-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    missionDurationSec = mins * 60;
    missionPassage = global.VSLanguages.generatePassage(langCode, diff, mins);
    missionMissMap = {};
    lastTypedLen = 0;
    missionFinished = false;
    missionRunning = true;
    missionStartMs = Date.now();
    missionEndMs = missionStartMs + missionDurationSec * 1000;

    $('tmStage').setAttribute('dir', lang.rtl ? 'rtl' : 'ltr');
    $('tmInput').setAttribute('dir', lang.rtl ? 'rtl' : 'ltr');
    $('tmStage').classList.add('is-focused');
    const inp = $('tmInput');
    inp.value = '';
    inp.disabled = false;
    inp.focus();
    $('tmStatusText').textContent = `Running (${mins} min · ${diff} · ${lang.name})`;

    paintStage('');
    tickMission();
    missionTimer = setInterval(tickMission, 150);
  }

  function tickMission() {
    if (!missionRunning || missionFinished) return;
    const now = Date.now();
    const remainingSec = Math.max(0, (missionEndMs - now) / 1000);
    const elapsedSec = Math.min(missionDurationSec, Math.max(0.1, (now - missionStartMs) / 1000));
    const stats = computeStats($('tmInput').value, elapsedSec);

    $('tmTimeLeft').textContent = formatClock(remainingSec);
    $('tmWpm').textContent = Math.round(stats.wpm);
    $('tmAcc').textContent = `${stats.typed ? Math.round(stats.accuracy) : 100}%`;
    $('tmProgress').textContent = `${Math.round(stats.progress)}%`;

    const pctLeft = (remainingSec / missionDurationSec) * 100;
    const bar = $('tmTimeBar');
    bar.style.width = `${pctLeft}%`;
    bar.classList.toggle('warn', pctLeft < 20);

    if (now >= missionEndMs) {
      finishMission('Time Up — Deadline Reached');
    }
  }

  function finishMission(reason) {
    if (missionFinished) return;
    missionFinished = true;
    missionRunning = false;
    stopMissionTimer();

    const inp = $('tmInput');
    inp.disabled = true; // Freeze input immediately
    inp.blur();
    $('tmStage').classList.remove('is-focused');

    const now = Date.now();
    const timeUsedSec = Math.min(missionDurationSec, Math.max(1, (Math.min(now, missionEndMs) - missionStartMs) / 1000));
    const stats = computeStats(inp.value, timeUsedSec);
    const diff = $('difficultySelect').value || 'easy';
    const langCode = $('languageSelect').value || 'en';
    const thresh = WIN_THRESHOLDS[diff] || WIN_THRESHOLDS.easy;
    const won = stats.typed > 0 && Math.round(stats.wpm) >= thresh.minWpm && stats.accuracy >= thresh.minAcc;

    // Freeze live display values
    const wpmRounded = Math.round(stats.wpm);
    const accDisplay = stats.typed ? Number(stats.accuracy.toFixed(1)) : 0;
    const score = Math.round(wpmRounded * (accDisplay / 100));
    const timePct = Math.round((timeUsedSec / missionDurationSec) * 100);

    $('tmWpm').textContent = wpmRounded;
    $('tmAcc').textContent = `${accDisplay}%`;
    $('tmProgress').textContent = `${Math.round(stats.progress)}%`;
    $('tmTimeLeft').textContent = formatClock(Math.max(0, missionDurationSec - timeUsedSec));
    $('tmStatusText').textContent = reason;

    // Record missed keys
    global.VSTypingInsights.recordMissedKeys(missionMissMap);

    // Coins, XP & Daily Missions
    const coinsEarned = won ? (diff === 'hard' ? 40 : diff === 'normal' ? 30 : 20) : Math.max(5, Math.round(score / 4));
    const xpEarned = Math.max(10, Math.round(score * 1.2 + (won ? 20 : 0)));
    const badgeId = (wpmRounded >= 40 && accDisplay >= 90) ? 'typing-master' : null;
    const diamondRes = global.VSDiamonds.awardForMission({
      finishId: missionId,
      mode: 'typing',
      accuracy: accDisplay,
      won
    });

    global.VSRewards.recordProgress({ xp: xpEarned, coins: coinsEarned, badgeId, missionEvent: 'typing-1' });
    if (accDisplay >= 85 && stats.typed >= 10) {
      global.VSRewards.recordProgress({ missionEvent: 'acc-85' });
    }
    if (!won) {
      global.VSProfiles.updateActiveProfile(p => { p.lives = Math.max(0, (p.lives ?? 5) - 1); });
    }

    global.VSDailyHistory.recordSession({
      id: missionId,
      mode: 'typing',
      lang: langCode,
      difficulty: diff,
      durationSec: missionDurationSec,
      timeUsedSec: Math.round(timeUsedSec),
      wpm: wpmRounded,
      accuracy: accDisplay,
      score,
      correctChars: stats.correct,
      wrongChars: stats.wrong,
      typedChars: stats.typed,
      diamondsEarned: diamondRes.awarded
    });

    global.VSRewards.playSound(won || diamondRes.awarded > 0 ? 'reward' : 'wrong');
    refreshDashboard();

    // Show Result Dialog
    $('resModalTitle').textContent = won ? `🎉 Mission Won! (${reason})` : `Mission Finished (${reason})`;
    $('resGiftArea').style.display = coinsEarned > 0 ? 'flex' : 'none';
    $('resBody').innerHTML = `
      <div class="live-metrics">
        <div class="metric-box cyan"><div class="metric-label">Speed</div><div class="metric-value">${wpmRounded} WPM</div></div>
        <div class="metric-box gold"><div class="metric-label">Accuracy</div><div class="metric-value">${accDisplay}%</div></div>
        <div class="metric-box accent"><div class="metric-label">Score</div><div class="metric-value">${score}</div></div>
        <div class="metric-box"><div class="metric-label">Time Used</div><div class="metric-value">${Math.round(timeUsedSec)}s</div></div>
      </div>
      <div class="grid-2 small" style="margin-bottom:10px;color:var(--text-secondary);">
        <div>Time Progress: <strong>${timePct}%</strong> (${Math.round(timeUsedSec)}s / ${missionDurationSec}s)</div>
        <div>Win Target (${diff}): <strong>${thresh.minWpm} WPM &amp; ${thresh.minAcc}%</strong></div>
        <div>Correct chars: <strong style="color:var(--accent);">${stats.correct}</strong></div>
        <div>Wrong chars: <strong style="color:var(--danger);">${stats.wrong}</strong></div>
        <div>Typed chars: <strong>${stats.typed}</strong></div>
        <div>Coins &amp; XP: <strong style="color:var(--gold);">+${coinsEarned}🪙, +${xpEarned} XP</strong></div>
      </div>
      <div class="notice-bar info">
        💎 Diamonds awarded: <strong>+${diamondRes.awarded}</strong> · New balance: <strong>${diamondRes.balance}💎</strong>
        <div class="small muted">${diamondRes.reason}</div>
      </div>
    `;
    openModal('resultModal');
  }

  /* ---- GAME MODES: PAHELI, STORY, BRAIN QUIZ, BOSS BATTLE ---- */
  function setGameMode(mode) {
    activeGameMode = mode;
    document.querySelectorAll('[data-game-mode]').forEach(b => {
      b.setAttribute('aria-pressed', b.getAttribute('data-game-mode') === mode ? 'true' : 'false');
    });
    const tArea = $('typingModeArea');
    const qArea = $('quizModeArea');
    if (mode === 'typing') {
      tArea.style.display = 'block';
      qArea.style.display = 'none';
      return;
    }

    stopMissionTimer();
    missionRunning = false;
    tArea.style.display = 'none';
    qArea.style.display = 'block';

    const p = global.VSProfiles.getActiveProfile();
    if (mode === 'boss' && (!p || (p.level || 1) < global.VSStoryPaths.BOSS_UNLOCK_LEVEL)) {
      qArea.innerHTML = `
        <div class="notice-bar warn">
          👑 <strong>Boss Battle Locked</strong> — reach Level <strong>${global.VSStoryPaths.BOSS_UNLOCK_LEVEL}</strong> (currently Lv ${p ? p.level : 1}) by finishing Typing Missions or Quizzes to unlock!
        </div>
      `;
      return;
    }

    quizFinishId = `${mode}-${Date.now()}`;
    quizIndex = 0;
    quizCorrect = 0;

    if (mode === 'paheli') {
      quizPool = global.VSStoryPaths.PAHELI_RIDDLES.slice().sort(() => Math.random() - 0.5).slice(0, 4);
      renderQuizStep(qArea, '🧩 Paheli Riddles', 'riddle-king');
    } else if (mode === 'brain') {
      quizPool = global.VSStoryPaths.BRAIN_QUIZ.slice().sort(() => Math.random() - 0.5).slice(0, 4);
      renderQuizStep(qArea, '🧠 Brain Quiz', 'brain-champion');
    } else if (mode === 'boss') {
      quizPool = global.VSStoryPaths.BOSS_QUESTIONS.slice().sort(() => Math.random() - 0.5);
      renderQuizStep(qArea, '👑 Boss Battle', 'boss-champion');
    } else if (mode === 'story') {
      renderStoryWorldPicker(qArea);
    }
  }

  function renderStoryWorldPicker(qArea) {
    const worlds = global.VSStoryPaths.STORY_WORLDS;
    qArea.innerHTML = `
      <h3 class="card-title" style="margin-bottom:8px;">🗺️ Adventure Story Worlds</h3>
      <div class="grid-3">
        ${worlds.map((w, i) => `
          <button type="button" class="select-card" data-sw="${i}">
            <span class="select-card-title">${w.title}</span>
            <span class="select-card-desc">${w.desc} (${w.chapters.length} chapters)</span>
          </button>
        `).join('')}
      </div>
    `;
    qArea.querySelectorAll('[data-sw]').forEach(btn => {
      btn.onclick = () => {
        selectedStoryWorldIdx = Number(btn.getAttribute('data-sw'));
        quizPool = worlds[selectedStoryWorldIdx].chapters;
        quizIndex = 0;
        quizCorrect = 0;
        quizFinishId = `story-${Date.now()}`;
        renderQuizStep(qArea, `🗺️ ${worlds[selectedStoryWorldIdx].title}`, 'story-explorer');
      };
    });
  }

  function renderQuizStep(qArea, heading, badgeId) {
    if (quizIndex >= quizPool.length) {
      const won = quizCorrect >= Math.ceil(quizPool.length * 0.6);
      const dRes = global.VSDiamonds.awardForMission({ finishId: quizFinishId, mode: activeGameMode, won });
      const res = global.VSRewards.recordProgress({
        xp: won ? 45 : 15,
        coins: won ? 35 : 10,
        badgeId: won ? badgeId : null,
        missionEvent: 'quiz-1'
      });
      global.VSRewards.playSound(won ? 'reward' : 'wrong');
      refreshDashboard();
      qArea.innerHTML = `
        <div class="card" style="text-align:center;">
          <h3>${won ? '🎉 Round Won!' : 'Keep Practicing!'} — ${heading}</h3>
          <p>Correct: <strong>${quizCorrect} / ${quizPool.length}</strong> · 💎 +${dRes.awarded} (Balance: ${dRes.balance})</p>
          <p class="small muted">${dRes.reason}${res.newBadge ? ` · 🏅 Unlocked: ${res.newBadge.name}!` : ''}</p>
          <button type="button" class="btn btn-primary btn-sm" id="qzAgain">Play Another Round</button>
        </div>
      `;
      qArea.querySelector('#qzAgain').onclick = () => setGameMode(activeGameMode);
      return;
    }

    const item = quizPool[quizIndex];
    const p = global.VSProfiles.getActiveProfile();
    qArea.innerHTML = `
      <div class="card" style="padding:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>${heading}</strong>
          <span class="small muted">Q ${quizIndex + 1}/${quizPool.length} · Lives: ${p ? p.lives : 5}</span>
        </div>
        ${item.story ? `<div class="notice-bar info" style="margin-bottom:8px;"><strong>${item.title}</strong><br>${item.story}</div>` : ''}
        <div style="font-size:1.05rem;font-weight:700;margin-bottom:8px;">${item.q}</div>
        <div class="quiz-options">
          ${item.options.map((opt, idx) => `<button type="button" class="quiz-opt" data-qopt="${idx}">${opt}</button>`).join('')}
        </div>
        <div id="qzFeedback"></div>
        <div style="display:flex;justify-content:space-between;margin-top:10px;">
          <button type="button" class="btn btn-sm btn-danger" id="qzStop">Stop Round</button>
          <button type="button" class="btn btn-sm btn-primary" id="qzNext" disabled>Next Question →</button>
        </div>
      </div>
    `;

    qArea.querySelectorAll('[data-qopt]').forEach(btn => {
      btn.onclick = () => {
        const picked = Number(btn.getAttribute('data-qopt'));
        qArea.querySelectorAll('[data-qopt]').forEach(b => b.disabled = true);
        const ok = picked === item.answer;
        btn.classList.add(ok ? 'is-correct' : 'is-wrong');
        if (!ok) {
          const rightBtn = qArea.querySelector(`[data-qopt="${item.answer}"]`);
          if (rightBtn) rightBtn.classList.add('is-correct');
          global.VSProfiles.updateActiveProfile(cur => { cur.lives = Math.max(0, (cur.lives ?? 5) - 1); });
          refreshDashboard();
        } else {
          quizCorrect++;
        }
        global.VSRewards.playSound(ok ? 'correct' : 'wrong');
        qArea.querySelector('#qzFeedback').innerHTML = `<div class="feedback-box ${ok ? 'ok' : 'err'}">${ok ? '✅ Correct!' : '❌ Wrong!'} ${item.explain}</div>`;
        qArea.querySelector('#qzNext').disabled = false;
      };
    });

    qArea.querySelector('#qzNext').onclick = () => { quizIndex++; renderQuizStep(qArea, heading, badgeId); };
    qArea.querySelector('#qzStop').onclick = () => setGameMode('typing');
  }

  /* ---- PROFILE MODAL ---- */
  function renderProfileModal() {
    const list = global.VSProfiles.listProfiles();
    const activeId = global.VSProfiles.getActiveId();
    const area = $('profileListArea');
    area.innerHTML = `<div class="grid-2">` + list.map(p => `
      <button type="button" class="select-card" data-pick-prof="${p.id}" aria-pressed="${p.id === activeId}">
        <span class="select-card-title">${p.avatar || '🚀'} ${escapeHtml(p.name)} ${p.id === activeId ? '· Active' : ''}</span>
        <span class="select-card-desc">Lv ${p.level || 1} · 🪙${p.coins || 0} · 💎${p.diamonds || 0} · ${p.authMethod === 'mobile' ? '📱 ' + p.contact : p.authMethod === 'email' ? '📧 ' + p.contact : 'Local Profile'}</span>
      </button>
    `).join('') + `</div>`;

    area.querySelectorAll('[data-pick-prof]').forEach(btn => {
      btn.onclick = () => {
        global.VSProfiles.selectProfile(btn.getAttribute('data-pick-prof'));
        applyPreferences();
        refreshDashboard();
        renderProfileModal();
        toast('Profile switched!');
      };
    });
  }

  /* ---- AUTH MODAL (Mobile & Email Login / Sign Up) ---- */
  function updateAuthUI() {
    $('authTabLogin').setAttribute('aria-pressed', String(authMode === 'login'));
    $('authTabSignup').setAttribute('aria-pressed', String(authMode === 'signup'));
    $('authMethodMobile').setAttribute('aria-pressed', String(authMethod === 'mobile'));
    $('authMethodEmail').setAttribute('aria-pressed', String(authMethod === 'email'));

    const isSignup = authMode === 'signup';
    $('authNameWrap').style.display = isSignup ? 'flex' : 'none';
    $('authTitleWrap').style.display = isSignup ? 'flex' : 'none';
    $('authSubmitBtn').textContent = isSignup ? 'Create Account Locally' : 'Login Locally';
    $('authContactLabel').textContent = authMethod === 'mobile' ? 'Mobile Number / मोबाइल नंबर' : 'Email ID / ईमेल आईडी';
    const inp = $('authContact');
    inp.type = authMethod === 'mobile' ? 'tel' : 'email';
    inp.placeholder = authMethod === 'mobile' ? 'e.g. 9876543210' : 'e.g. bisu@example.com';
    $('authMsg').textContent = '';
  }

  /* ---- BIND EVENTS ---- */
  function init() {
    populateLanguageSelect();
    applyPreferences();
    refreshDashboard();

    // World buttons
    document.querySelectorAll('[data-world-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        setWorld(btn.getAttribute('data-world-btn'));
        global.VSVoiceLabels.speakLabel(`${btn.textContent.trim()} world`);
      });
    });

    // Sound & Voice Labels toggles
    $('soundToggleBtn').addEventListener('click', () => {
      global.VSProfiles.updateActiveProfile(p => { p.prefs.soundOn = p.prefs.soundOn === false; });
      applyPreferences();
      global.VSRewards.playSound('click');
    });
    $('voiceLabelsBtn').addEventListener('click', () => {
      global.VSProfiles.updateActiveProfile(p => { p.prefs.voiceLabelsOn = !p.prefs.voiceLabelsOn; });
      applyPreferences();
      global.VSVoiceLabels.speakLabel('Voice Labels On');
    });

    // Main nav
    document.querySelectorAll('[data-nav]').forEach(link => {
      link.addEventListener('click', () => navigate(link.getAttribute('data-nav')));
    });

    // Game modes
    document.querySelectorAll('[data-game-mode]').forEach(btn => {
      btn.addEventListener('click', () => setGameMode(btn.getAttribute('data-game-mode')));
    });

    // Typing controls
    $('durationSelect').addEventListener('change', () => { if (!missionRunning) resetMission(); });
    $('difficultySelect').addEventListener('change', () => { if (!missionRunning) resetMission(); });
    $('tmStartBtn').addEventListener('click', startMission);
    $('tmResetBtn').addEventListener('click', resetMission);

    $('tmHintBtn').addEventListener('click', () => {
      const p = global.VSProfiles.getActiveProfile();
      if (!p || (p.coins || 0) < 10) { toast('Need 10 coins for a hint.', true); return; }
      global.VSProfiles.updateActiveProfile(cur => { cur.coins -= 10; });
      refreshDashboard();
      const next = missionRunning && $('tmInput').value.length < missionPassage.length
        ? `Next letter is "${missionPassage[$('tmInput').value.length]}".`
        : 'Keep fingers anchored on F and J bumps and look ahead!';
      toast(`💡 Hint (-10🪙): ${next}`);
    });

    $('tmExtraLifeBtn').addEventListener('click', () => {
      const p = global.VSProfiles.getActiveProfile();
      if (!p || (p.coins || 0) < 15) { toast('Need 15 coins for +1 life.', true); return; }
      if ((p.lives || 0) >= (p.maxLives || 5)) { toast('Lives are already full!'); return; }
      global.VSProfiles.updateActiveProfile(cur => { cur.coins -= 15; cur.lives = Math.min(cur.maxLives || 5, (cur.lives || 0) + 1); });
      refreshDashboard();
      global.VSRewards.playSound('reward');
      toast('❤️ Restored +1 life (-15🪙)!');
    });

    const tmInput = $('tmInput');
    tmInput.addEventListener('compositionstart', () => { isComposing = true; });
    tmInput.addEventListener('compositionend', () => {
      isComposing = false;
      handleTypingInput();
    });
    tmInput.addEventListener('input', handleTypingInput);

    function handleTypingInput() {
      if (!missionRunning || missionFinished) return;
      if (Date.now() >= missionEndMs) {
        finishMission('Time Up — Deadline Reached');
        return;
      }
      const val = tmInput.value;
      if (!isComposing && val.length > lastTypedLen) {
        const idx = val.length - 1;
        if (idx < missionPassage.length) {
          if (val[idx] === missionPassage[idx]) {
            global.VSRewards.playSound('correct');
          } else {
            global.VSRewards.playSound('wrong');
            const expected = missionPassage[idx];
            missionMissMap[expected] = (missionMissMap[expected] || 0) + 1;
          }
        }
      }
      lastTypedLen = val.length;
      paintStage(val);

      if (!isComposing && val.length >= missionPassage.length) {
        finishMission('Passage Completed!');
      }
    }

    // Handle background tab returning past deadline
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && missionRunning && Date.now() >= missionEndMs) {
        finishMission('Time Up — Deadline Reached');
      }
    });

    // Result Modal actions
    $('resReplayBtn').addEventListener('click', () => { closeModal('resultModal'); startMission(); });
    $('resHistoryBtn').addEventListener('click', () => { closeModal('resultModal'); navigate('history-jump'); });
    $('resKeyPracticeBtn').addEventListener('click', () => {
      closeModal('resultModal');
      navigate('learning', 'insights');
    });

    // Profile Modal
    const openProf = () => { renderProfileModal(); openModal('profileModal'); };
    $('manageProfileBtn').addEventListener('click', openProf);
    $('bannerProfileBtn').addEventListener('click', openProf);
    $('createProfBtn').addEventListener('click', () => {
      const res = global.VSProfiles.createProfile($('newProfName').value, $('newProfTitle').value);
      if (!res.ok) return toast(res.error, true);
      $('newProfName').value = ''; $('newProfTitle').value = '';
      applyPreferences(); refreshDashboard(); renderProfileModal();
      toast(`Created & switched to ${res.profile.name}!`);
    });
    $('editProfBtn').addEventListener('click', () => {
      const res = global.VSProfiles.editActiveProfile($('newProfName').value, $('newProfTitle').value);
      if (!res.ok) return toast(res.error, true);
      refreshDashboard(); renderProfileModal();
      toast('Profile updated!');
    });
    $('exitProfBtn').addEventListener('click', () => {
      global.VSProfiles.exitProfile();
      refreshDashboard();
      renderProfileModal();
      toast('Exited active profile.');
    });

    // Auth Modal (Login / Sign Up with Mobile & Email)
    const openAuth = () => { updateAuthUI(); openModal('authModal'); };
    $('openAuthBtn').addEventListener('click', openAuth);
    $('bannerAuthBtn').addEventListener('click', openAuth);
    $('authTabLogin').addEventListener('click', () => { authMode = 'login'; updateAuthUI(); });
    $('authTabSignup').addEventListener('click', () => { authMode = 'signup'; updateAuthUI(); });
    $('authMethodMobile').addEventListener('click', () => { authMethod = 'mobile'; updateAuthUI(); });
    $('authMethodEmail').addEventListener('click', () => { authMethod = 'email'; updateAuthUI(); });

    $('authForm').addEventListener('submit', async e => {
      e.preventDefault();
      const msgEl = $('authMsg');
      const payload = {
        name: $('authName').value,
        method: authMethod,
        contact: $('authContact').value,
        password: $('authPassword').value,
        title: $('authTitle').value
      };
      const res = authMode === 'signup'
        ? await global.VSProfiles.signUp(payload)
        : await global.VSProfiles.login(payload);

      if (!res.ok) {
        msgEl.style.color = 'var(--danger)';
        msgEl.textContent = res.error;
        return;
      }
      msgEl.style.color = 'var(--accent)';
      msgEl.textContent = authMode === 'signup' ? 'Account created locally!' : 'Logged in locally!';
      $('authPassword').value = '';
      applyPreferences();
      refreshDashboard();
      global.VSRewards.playSound('reward');
      toast(`Welcome, ${res.profile.name}!`);
      setTimeout(() => closeModal('authModal'), 500);
    });

    // Deploy guide
    $('openDeployGuideBtn').addEventListener('click', () => openModal('deployModal'));

    // Modal close buttons + backdrop click + Escape key
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', e => { if (e.target === bd) bd.classList.remove('is-open'); });
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeAllModals();
    });

    resetMission();
  }

  // Expose safe testing & coordination API
  global.VSApp = {
    toast,
    refreshDashboard,
    applyPreferences,
    navigate,
    openModal,
    closeModal,
    setWorld,
    startMission,
    resetMission,
    finishMission
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
