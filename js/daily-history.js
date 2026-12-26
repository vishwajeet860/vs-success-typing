/* Daily Typing History (Independent Daily Maxima + SVG Chart + Table) */
(function (global) {
  'use strict';

  const MAX_SESSIONS = 80;
  let currentMetric = 'score'; // 'score' | 'wpm' | 'accuracy'
  let currentRange = '7';      // '7' | '30' | 'all'

  function recordSession(session) {
    const today = global.VSProfiles.todayStr();
    global.VSProfiles.updateActiveProfile(p => {
      const entry = {
        id: session.id || ('s-' + Date.now()),
        date: today,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: session.mode || 'typing',
        lang: session.lang || 'en',
        difficulty: session.difficulty || 'easy',
        durationSec: session.durationSec || 60,
        timeUsedSec: session.timeUsedSec || 0,
        wpm: Math.round(session.wpm || 0),
        accuracy: Number((session.accuracy || 0).toFixed(1)),
        score: Math.round(session.score || 0),
        correctChars: session.correctChars || 0,
        wrongChars: session.wrongChars || 0,
        typedChars: session.typedChars || 0,
        diamondsEarned: session.diamondsEarned || 0
      };
      p.sessions = [entry, ...(p.sessions || [])].slice(0, MAX_SESSIONS);

      // Update independent daily maxima (preserved even when old sessions are trimmed)
      if (!p.dailyAggregates) p.dailyAggregates = {};
      const agg = p.dailyAggregates[today] || {
        date: today,
        bestScore: 0,
        bestWpm: 0,
        bestAccuracy: 0,
        sessionsCount: 0
      };
      agg.bestScore = Math.max(agg.bestScore || 0, entry.score);
      agg.bestWpm = Math.max(agg.bestWpm || 0, entry.wpm);
      agg.bestAccuracy = Math.max(agg.bestAccuracy || 0, entry.accuracy);
      agg.sessionsCount = (agg.sessionsCount || 0) + 1;
      p.dailyAggregates[today] = agg;
    });
  }

  function getSortedDays(profile) {
    const aggs = (profile && profile.dailyAggregates) || {};
    return Object.values(aggs).sort((a, b) => a.date.localeCompare(b.date));
  }

  function filterDays(days, range) {
    if (range === 'all') return days;
    const n = Number(range) || 7;
    return days.slice(-n);
  }

  function buildSvgChart(days, metric) {
    if (!days.length) {
      return '<div style="display:grid;place-items:center;height:100%;color:var(--text-muted);font-size:0.86rem;">Complete a Typing Mission to see your Daily History chart here.</div>';
    }
    const W = 720, H = 190, padL = 42, padR = 18, padT = 18, padB = 30;
    const vals = days.map(d => metric === 'wpm' ? d.bestWpm : metric === 'accuracy' ? d.bestAccuracy : d.bestScore);
    const maxVal = Math.max(metric === 'accuracy' ? 100 : 20, Math.max(...vals) * 1.15);
    const minVal = 0;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const stepX = days.length > 1 ? plotW / (days.length - 1) : 0;

    const pts = days.map((d, i) => {
      const x = days.length > 1 ? padL + i * stepX : padL + plotW / 2;
      const v = vals[i];
      const y = padT + plotH - ((v - minVal) / (maxVal - minVal || 1)) * plotH;
      return { x, y, v, date: d.date };
    });

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = pts.length > 1
      ? `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${padT + plotH} L${pts[0].x.toFixed(1)},${padT + plotH} Z`
      : '';

    const color = metric === 'wpm' ? '#38bdf8' : metric === 'accuracy' ? '#fbbf24' : '#34d399';
    const unit = metric === 'accuracy' ? '%' : '';

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map(t => {
      const y = padT + plotH - t * plotH;
      const lbl = Math.round(minVal + t * (maxVal - minVal));
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="4 4"/>
              <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#94a3b8">${lbl}${unit}</text>`;
    }).join('');

    const dots = pts.map(p => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${color}" stroke="#0b1120" stroke-width="2">
        <title>${p.date}: ${p.v}${unit}</title>
      </circle>
      <text x="${p.x.toFixed(1)}" y="${p.y - 9}" text-anchor="middle" font-size="10" fill="${color}" font-weight="700">${Math.round(p.v)}</text>
    `).join('');

    const labelStep = Math.max(1, Math.ceil(days.length / 8));
    const xLabels = pts.filter((_, i) => i % labelStep === 0 || i === pts.length - 1).map(p => `
      <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#94a3b8">${p.date.slice(5)}</text>
    `).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily ${metric} history chart">
        ${gridLines}
        ${areaPath ? `<path d="${areaPath}" fill="${color}" opacity="0.12"/>` : ''}
        ${pts.length > 1 ? `<path d="${linePath}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
        ${dots}
        ${xLabels}
      </svg>
    `;
  }

  function render(container) {
    if (!container) return;
    const profile = global.VSProfiles.getActiveProfile();
    const allDays = getSortedDays(profile);
    const filtered = filterDays(allDays, currentRange);
    const today = global.VSProfiles.todayStr();

    const highestScore = allDays.reduce((m, d) => Math.max(m, d.bestScore || 0), 0);
    const bestWpm = allDays.reduce((m, d) => Math.max(m, d.bestWpm || 0), 0);
    const todayAgg = profile && profile.dailyAggregates ? profile.dailyAggregates[today] : null;
    const todayBest = todayAgg ? todayAgg.bestScore : 0;

    // Change from previous recorded day
    let prevDiffText = '—';
    const prevDays = allDays.filter(d => d.date < today);
    if (todayAgg && prevDays.length) {
      const prev = prevDays[prevDays.length - 1];
      const diff = todayAgg.bestScore - prev.bestScore;
      prevDiffText = (diff >= 0 ? `+${diff}` : `${diff}`) + ` vs ${prev.date.slice(5)}`;
    } else if (allDays.length >= 2) {
      const last = allDays[allDays.length - 1];
      const prev = allDays[allDays.length - 2];
      const diff = last.bestScore - prev.bestScore;
      prevDiffText = (diff >= 0 ? `+${diff}` : `${diff}`) + ` vs ${prev.date.slice(5)}`;
    }

    container.innerHTML = `
      <div class="card-head">
        <div>
          <h2 class="card-title">📈 Daily Typing History</h2>
          <p class="card-subtitle">Each metric (Score, WPM, Accuracy) stores its independent daily maximum · दैनिक सर्वश्रेष्ठ स्कोर</p>
        </div>
        <div class="chip-row">
          <button type="button" class="chip-btn" data-hist-metric="score" aria-pressed="${currentMetric === 'score'}">Score</button>
          <button type="button" class="chip-btn" data-hist-metric="wpm" aria-pressed="${currentMetric === 'wpm'}">WPM</button>
          <button type="button" class="chip-btn" data-hist-metric="accuracy" aria-pressed="${currentMetric === 'accuracy'}">Accuracy</button>
          <span style="width:8px;"></span>
          <button type="button" class="chip-btn" data-hist-range="7" aria-pressed="${currentRange === '7'}">7 Days</button>
          <button type="button" class="chip-btn" data-hist-range="30" aria-pressed="${currentRange === '30'}">30 Days</button>
          <button type="button" class="chip-btn" data-hist-range="all" aria-pressed="${currentRange === 'all'}">All</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:12px;">
        <div class="metric-box accent">
          <div class="metric-label">Highest Score</div>
          <div class="metric-value">${highestScore}</div>
        </div>
        <div class="metric-box cyan">
          <div class="metric-label">Best WPM</div>
          <div class="metric-value">${bestWpm}</div>
        </div>
        <div class="metric-box gold">
          <div class="metric-label">Today's Best</div>
          <div class="metric-value">${todayBest}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">vs Prev Day</div>
          <div class="metric-value" style="font-size:1rem;">${prevDiffText}</div>
        </div>
      </div>

      <div class="chart-box">${buildSvgChart(filtered, currentMetric)}</div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Best Score</th>
              <th>Best WPM</th>
              <th>Best Accuracy</th>
              <th>Sessions</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length
              ? filtered.slice().reverse().map(d => `
                <tr>
                  <td>${d.date}</td>
                  <td><strong>${d.bestScore}</strong></td>
                  <td>${d.bestWpm} WPM</td>
                  <td>${Number(d.bestAccuracy).toFixed(1)}%</td>
                  <td>${d.sessionsCount || 1}</td>
                </tr>
              `).join('')
              : '<tr><td colspan="5" class="muted" style="text-align:center;">No recorded days yet. Finish a Typing Mission to start tracking!</td></tr>'}
          </tbody>
        </table>
      </div>
      <p class="small muted" style="margin:8px 0 0;">
        Stored in browser <code>localStorage</code> for the active profile only (specific to this browser &amp; site origin; not automatically shared across devices).
      </p>
    `;

    container.querySelectorAll('[data-hist-metric]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentMetric = btn.getAttribute('data-hist-metric');
        global.VSVoiceLabels && global.VSVoiceLabels.speakLabel(`History chart ${currentMetric}`);
        render(container);
      });
    });
    container.querySelectorAll('[data-hist-range]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentRange = btn.getAttribute('data-hist-range');
        render(container);
      });
    });
  }

  global.VSDailyHistory = { recordSession, render, getSortedDays };
})(window);
