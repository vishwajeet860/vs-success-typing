/* Rewards, XP/Levels, Daily Missions, Badges & Web Audio Sound Effects */
(function (global) {
  'use strict';

  const BADGES = [
    { id: 'typing-master', name: 'Typing Master', icon: '⌨️', desc: 'Score 40+ with 90%+ accuracy' },
    { id: 'riddle-king', name: 'Riddle King', icon: '🧩', desc: 'Win a Paheli Riddle round' },
    { id: 'brain-champion', name: 'Brain Champion', icon: '🧠', desc: 'Win a Brain Quiz round' },
    { id: 'story-explorer', name: 'Story Explorer', icon: '🗺️', desc: 'Complete an Adventure Story chapter' },
    { id: 'boss-champion', name: 'Boss Champion', icon: '👑', desc: 'Defeat the Boss Battle' }
  ];

  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function isSoundEnabled() {
    const p = global.VSProfiles && global.VSProfiles.getActiveProfile();
    return p ? p.prefs.soundOn !== false : true;
  }

  function playTone(freq, duration, type, volume) {
    if (!isSoundEnabled()) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume || 0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio failures quietly
    }
  }

  function playSound(kind) {
    if (!isSoundEnabled()) return;
    switch (kind) {
      case 'correct':
        playTone(660, 0.055, 'triangle', 0.04);
        break;
      case 'wrong':
        playTone(190, 0.11, 'sawtooth', 0.04);
        break;
      case 'reward':
        playTone(523, 0.09, 'sine', 0.06);
        setTimeout(() => playTone(659, 0.10, 'sine', 0.06), 75);
        setTimeout(() => playTone(784, 0.16, 'sine', 0.06), 150);
        break;
      case 'click':
        playTone(440, 0.03, 'sine', 0.025);
        break;
      default:
        break;
    }
  }

  function xpForNextLevel(level) {
    return 100 + (level - 1) * 60;
  }

  function ensureDailyMissions(profile) {
    const today = global.VSProfiles.todayStr();
    if (!profile.dailyMissions || profile.dailyMissions.date !== today) {
      profile.dailyMissions = {
        date: today,
        bonusClaimed: false,
        goals: [
          { id: 'typing-1', label: 'Finish 1 Typing Mission', progress: 0, target: 1, done: false, rewardCoins: 25 },
          { id: 'acc-85', label: 'Hit 85%+ accuracy in a run', progress: 0, target: 1, done: false, rewardCoins: 30 },
          { id: 'quiz-1', label: 'Complete any Quiz / Story / Quest', progress: 0, target: 1, done: false, rewardCoins: 25 }
        ]
      };
    }
    return profile.dailyMissions;
  }

  function recordProgress({ xp = 0, coins = 0, badgeId = null, missionEvent = null }) {
    let leveledUp = false;
    let newBadge = null;
    let bonusAwarded = 0;

    global.VSProfiles.updateActiveProfile(p => {
      p.xp = (p.xp || 0) + xp;
      p.coins = (p.coins || 0) + coins;
      while (p.xp >= xpForNextLevel(p.level || 1)) {
        p.xp -= xpForNextLevel(p.level || 1);
        p.level = (p.level || 1) + 1;
        leveledUp = true;
      }

      if (badgeId && !p.badges.includes(badgeId)) {
        p.badges.push(badgeId);
        newBadge = BADGES.find(b => b.id === badgeId) || null;
      }

      if (missionEvent) {
        const dm = ensureDailyMissions(p);
        dm.goals.forEach(g => {
          if (g.done) return;
          if (g.id === missionEvent) {
            g.progress = Math.min(g.target, g.progress + 1);
            if (g.progress >= g.target) {
              g.done = true;
              p.coins += g.rewardCoins;
              bonusAwarded += g.rewardCoins;
            }
          }
        });
        if (!dm.bonusClaimed && dm.goals.every(g => g.done)) {
          dm.bonusClaimed = true;
          p.coins += 50;
          p.diamonds = (p.diamonds || 0) + 1;
          bonusAwarded += 50;
        }
      }
    });

    if (leveledUp || newBadge) playSound('reward');
    return { leveledUp, newBadge, bonusAwarded };
  }

  function renderDailyAndBadges(missionsEl, badgesEl) {
    const p = global.VSProfiles.getActiveProfile();
    if (!p) return;
    const dm = ensureDailyMissions(p);
    global.VSProfiles.updateActiveProfile(cur => { cur.dailyMissions = dm; });

    if (missionsEl) {
      missionsEl.innerHTML = dm.goals.map(g => `
        <div class="daily-mission-item ${g.done ? 'done' : ''}">
          <span>${g.done ? '✅' : '⬜'} ${g.label}</span>
          <span class="pill-tag ${g.done ? 'ok' : 'gold'}">+${g.rewardCoins}🪙</span>
        </div>
      `).join('') + `
        <div class="small muted" style="margin-top:6px;">
          ${dm.bonusClaimed
            ? '🎉 Daily Bonus Claimed (+50🪙, +1💎)!'
            : 'Complete all 3 goals for bonus +50🪙 & +1💎 · Streak: ' + (p.streak || 1) + ' day(s)'}
        </div>
      `;
    }

    if (badgesEl) {
      const unlocked = p.badges || [];
      badgesEl.innerHTML = BADGES.map(b => {
        const has = unlocked.includes(b.id);
        return `
          <div class="badge-tile ${has ? 'unlocked' : ''}" title="${b.desc}">
            <span class="badge-icon">${b.icon}</span>
            <strong>${b.name}</strong>
          </div>
        `;
      }).join('');
    }
  }

  global.VSRewards = {
    BADGES,
    xpForNextLevel,
    playSound,
    recordProgress,
    ensureDailyMissions,
    renderDailyAndBadges
  };
})(window);
