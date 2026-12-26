/* Diamond Rewards, Daily Shared Cap (5/day), Idempotency & Avatar Shop */
(function (global) {
  'use strict';

  const DAILY_LIMIT = 5;
  const awardedIds = new Set();

  const AVATARS = [
    { id: 'rocket', icon: '🚀', name: 'Star Pilot', cost: 0 },
    { id: 'ninja', icon: '🥷', name: 'Key Ninja', cost: 4 },
    { id: 'owl', icon: '🦉', name: 'Night Scholar', cost: 5 },
    { id: 'bot', icon: '🤖', name: 'CSE Droid', cost: 6 },
    { id: 'tiger', icon: '🐯', name: 'Speed Tiger', cost: 8 },
    { id: 'dragon', icon: '🐉', name: 'Code Dragon', cost: 12 },
    { id: 'crown', icon: '👑', name: 'Typing Monarch', cost: 15 },
    { id: 'comet', icon: '☄️', name: 'Hyper Comet', cost: 18 }
  ];

  function calcTypingDiamonds(accuracy) {
    const acc = Number(accuracy) || 0;
    if (acc >= 90) return 3;
    if (acc >= 75) return 2;
    if (acc > 50) return 1;
    return 0; // <= 50% awards zero
  }

  function getTodayCount(profile) {
    const today = global.VSProfiles.todayStr();
    const log = (profile && profile.diamondLog) || { date: today, count: 0 };
    return log.date === today ? (log.count || 0) : 0;
  }

  /**
   * Award diamonds safely for a finished mission.
   * Uses finishId to prevent double-awarding the same finish.
   */
  function awardForMission({ finishId, mode, accuracy, won }) {
    if (!finishId || awardedIds.has(finishId)) {
      return { awarded: 0, reason: 'Already rewarded for this finish.', capped: false, balance: currentBalance() };
    }
    const profile = global.VSProfiles.getActiveProfile();
    if (!profile) {
      return { awarded: 0, reason: 'No active profile selected.', capped: false, balance: 0 };
    }

    let base = 0;
    if (mode === 'typing') {
      base = calcTypingDiamonds(accuracy);
      if (base === 0) {
        awardedIds.add(finishId);
        return {
          awarded: 0,
          reason: 'Accuracy must be above 50% to earn diamonds (≤50% = 0💎).',
          capped: false,
          balance: profile.diamonds || 0
        };
      }
    } else if (won) {
      base = 3;
    } else {
      awardedIds.add(finishId);
      return {
        awarded: 0,
        reason: 'Win the mission to earn 3 diamonds.',
        capped: false,
        balance: profile.diamonds || 0
      };
    }

    const today = global.VSProfiles.todayStr();
    const count = getTodayCount(profile);
    if (count >= DAILY_LIMIT) {
      awardedIds.add(finishId);
      return {
        awarded: 0,
        reason: `Daily limit reached (${DAILY_LIMIT}/${DAILY_LIMIT} reward events used today).`,
        capped: true,
        balance: profile.diamonds || 0
      };
    }

    let newBalance = profile.diamonds || 0;
    global.VSProfiles.updateActiveProfile(p => {
      if (!p.diamondLog || p.diamondLog.date !== today) {
        p.diamondLog = { date: today, count: 0 };
      }
      p.diamondLog.count += 1;
      p.diamonds = (p.diamonds || 0) + base;
      newBalance = p.diamonds;
    });

    awardedIds.add(finishId);
    return {
      awarded: base,
      reason: `Earned ${base} diamond${base === 1 ? '' : 's'}! (${count + 1}/${DAILY_LIMIT} daily rewards used)`,
      capped: false,
      balance: newBalance,
      usedToday: count + 1
    };
  }

  function currentBalance() {
    const p = global.VSProfiles.getActiveProfile();
    return p ? (p.diamonds || 0) : 0;
  }

  function buyOrEquip(avatarId) {
    const item = AVATARS.find(a => a.id === avatarId);
    if (!item) return { ok: false, error: 'Avatar not found.' };
    const profile = global.VSProfiles.getActiveProfile();
    if (!profile) return { ok: false, error: 'Please select or create a profile first.' };

    const owned = profile.ownedAvatars || ['🚀'];
    if (owned.includes(item.icon)) {
      global.VSProfiles.updateActiveProfile(p => { p.avatar = item.icon; });
      return { ok: true, equipped: true, item };
    }
    if ((profile.diamonds || 0) < item.cost) {
      return { ok: false, error: `Need ${item.cost} diamonds (you have ${profile.diamonds || 0}).` };
    }
    global.VSProfiles.updateActiveProfile(p => {
      p.diamonds = (p.diamonds || 0) - item.cost;
      p.ownedAvatars = Array.from(new Set([...(p.ownedAvatars || ['🚀']), item.icon]));
      p.avatar = item.icon;
    });
    return { ok: true, purchased: true, item };
  }

  function renderShop(container) {
    if (!container) return;
    const p = global.VSProfiles.getActiveProfile();
    const balance = p ? (p.diamonds || 0) : 0;
    const used = p ? getTodayCount(p) : 0;
    const owned = p ? (p.ownedAvatars || ['🚀']) : ['🚀'];
    const current = p ? p.avatar : '🚀';

    container.innerHTML = `
      <div class="notice-bar info" style="margin-bottom:12px;">
        💎 Balance: <strong>${balance} Diamonds</strong> &nbsp;·&nbsp;
        Daily reward events used: <strong>${used}/${DAILY_LIMIT}</strong>.
        <div class="small muted" style="margin-top:4px;">
          Typing accuracy rule: ≤50% → 0💎, &gt;50% → 1💎, ≥75% → 2💎, ≥90% → 3💎. Other winning missions → 3💎.
          Shared cap of <strong>${DAILY_LIMIT} reward events per day</strong> across all modes to encourage steady daily practice.
        </div>
      </div>
      <div class="grid-4">
        ${AVATARS.map(av => {
          const isOwned = owned.includes(av.icon);
          const isEq = current === av.icon;
          return `
            <div class="card" style="padding:12px;text-align:center;${isEq ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
              <div style="font-size:2rem;line-height:1.1;">${av.icon}</div>
              <div style="font-weight:700;font-size:0.86rem;margin-top:4px;">${av.name}</div>
              <div class="small muted" style="margin-bottom:8px;">${isOwned ? 'Owned' : `💎 ${av.cost} Diamonds`}</div>
              <button type="button" class="btn btn-sm ${isEq ? 'btn-primary' : 'btn-cyan'}" data-avatar-id="${av.id}" ${isEq ? 'disabled' : ''}>
                ${isEq ? 'Equipped' : isOwned ? 'Equip' : 'Unlock'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-avatar-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = buyOrEquip(btn.getAttribute('data-avatar-id'));
        if (!res.ok) {
          global.VSApp && global.VSApp.toast(res.error, true);
          return;
        }
        global.VSRewards && global.VSRewards.playSound('reward');
        global.VSApp && global.VSApp.toast(res.purchased ? `Unlocked & equipped ${res.item.name}!` : `Equipped ${res.item.name}!`);
        global.VSApp && global.VSApp.refreshDashboard();
        renderShop(container);
      });
    });
  }

  global.VSDiamonds = {
    DAILY_LIMIT,
    AVATARS,
    calcTypingDiamonds,
    getTodayCount,
    awardForMission,
    renderShop
  };
})(window);
