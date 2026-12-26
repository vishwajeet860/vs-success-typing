/* Free ₹0 vs Proposed Premium ₹49/month (Local Interest / Demo Only) */
(function (global) {
  'use strict';

  function renderPlans(container) {
    if (!container) return;
    const p = global.VSProfiles.getActiveProfile();
    const interest = p ? (p.prefs.interestPlan || 'free') : 'free';

    container.innerHTML = `
      <div class="grid-2">
        <div class="card" style="${interest === 'free' ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
          <div class="card-head">
            <h3 class="card-title">Free Plan · ₹0</h3>
            <span class="pill-tag ok">Active Now</span>
          </div>
          <p class="small muted">Everything in VS SUCCESS works free in your browser.</p>
          <ul class="small" style="padding-left:18px;margin:8px 0 12px;color:var(--text-secondary);">
            <li>Typing Mission (1–15 min), 12 Languages</li>
            <li>Learning Class, Visual Keyboard &amp; Speed Lab</li>
            <li>Practice Hub, Arcade &amp; Language Quest</li>
            <li>Local Profiles, Daily History &amp; Certificates</li>
          </ul>
          <button type="button" class="btn btn-sm ${interest === 'free' ? 'btn-primary' : ''}" data-plan-choice="free">
            ${interest === 'free' ? 'Selected (Active)' : 'Choose Free'}
          </button>
        </div>

        <div class="card" style="${interest === 'premium-demo' ? 'border-color:var(--gold);background:var(--gold-soft);' : ''}">
          <div class="card-head">
            <h3 class="card-title">Proposed Premium · ₹49/month</h3>
            <span class="pill-tag gold">Local Interest / Demo Only</span>
          </div>
          <p class="small muted">Planned future option — <strong>no payment is collected</strong> and no subscription is active.</p>
          <ul class="small" style="padding-left:18px;margin:8px 0 12px;color:var(--text-secondary);">
            <li>Planned cloud sync across laptop &amp; mobile</li>
            <li>Planned live global leaderboard &amp; friend rooms</li>
            <li>Planned AI feedback &amp; PDF exam reports</li>
          </ul>
          <button type="button" class="btn btn-sm btn-gold" data-plan-choice="premium-demo">
            ${interest === 'premium-demo' ? 'Interest Saved Locally ✓' : 'Register Local Interest (Demo)'}
          </button>
        </div>
      </div>
      <div class="notice-bar warn" style="margin-top:10px;">
        ⚠️ Note: Premium ₹49/month is only a local demo preference stored in this browser. No bank, UPI, card or online subscription exists here.
      </div>
    `;

    container.querySelectorAll('[data-plan-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const choice = btn.getAttribute('data-plan-choice');
        global.VSProfiles.updateActiveProfile(cur => {
          cur.prefs.interestPlan = choice;
        });
        global.VSRewards && global.VSRewards.playSound('click');
        global.VSApp && global.VSApp.toast(
          choice === 'premium-demo'
            ? 'Saved local interest in proposed Premium ₹49/month (demo only — no payment).'
            : 'Free ₹0 plan selected.'
        );
        renderPlans(container);
      });
    });
  }

  global.VSPlans = { renderPlans };
})(window);
