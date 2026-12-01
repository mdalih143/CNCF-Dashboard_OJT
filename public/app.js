/* Frontend: hash-routed views; every number comes from the JSON API (/api/*). */
const $ = (s) => document.querySelector(s),
  S = { q: '', category: '', maturity: '', sort: 'stars', cmp: [], dashMode: 'overall' },
  CH = {};
const MC = { Graduated: '#2dd4bf', Incubating: '#fbbf24', Sandbox: '#a78bfa' },
  PAL = [
    '#2dd4bf',
    '#60a5fa',
    '#fbbf24',
    '#a78bfa',
    '#f472b6',
    '#fb923c',
    '#34d399',
    '#f87171',
    '#38bdf8',
    '#c084fc',
    '#facc15',
    '#4ade80',
    '#e879f9',
    '#22d3ee',
    '#fda4af',
  ];
const n = (v) => v.toLocaleString('en-US'),
  esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );
async function api(p) {
  const r = await fetch('/api/' + p);
  if (!r.ok) throw new Error(`API ${r.status} on /api/${p}`);
  return r.json();
}
const qs = () =>
  new URLSearchParams({
    q: S.q,
    category: S.category,
    maturity: S.maturity,
    sort: S.sort,
  }).toString();
const hue = (s) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
};
const logo = (p, z = 42) =>
  `<span class="logo" style="width:${z}px;height:${z}px;background:hsl(${hue(p.name)} 70% 62%)">${esc(p.name.slice(0, 2))}</span>`;
Chart.defaults.color = '#8fa0c4';
Chart.defaults.borderColor = '#25345a';
Chart.defaults.maintainAspectRatio = false;
function mk(id, type, labels, sets, o = {}) {
  CH[id] && CH[id].destroy();
  const el = document.getElementById(id);
  if (!el) return;
  CH[id] = new Chart(el, {
    type,
    data: { labels, datasets: sets },
    options: {
      indexAxis: o.h ? 'y' : 'x',
      scales: /doughnut/.test(type)
        ? {}
        : {
            y: {
              type: o.log ? 'logarithmic' : 'linear',
              beginAtZero: !o.log,
              stacked: !!o.stacked,
              grid: { color: '#25345a' },
            },
            x: { stacked: !!o.stacked, grid: { display: false } },
          },
      plugins: {
        legend: { display: sets.length > 1 || /doughnut/.test(type), position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (c) =>
              ` ${c.dataset.label || c.label}: ${n(c.parsed.y ?? c.parsed.x ?? c.parsed)}${o.suffix || ''}`,
          },
        },
      },
    },
  });
}
const ds = (label, data, color) => ({ label, data, backgroundColor: color, borderRadius: 4 });
const chartBox = (id, t) =>
  `<div class="box"><h2>${t}</h2><div class="chart"><canvas id="${id}"></canvas></div></div>`;
const err = (e) =>
  `<div class="box err">Could not load data: ${esc(e.message)}. Is the server running? <button onclick="route()">Retry</button></div>`;

function controls(meta, sort = true) {
  return `<div class="bar"><select id="fc" aria-label="Category"><option value="">All categories</option>${meta.categories.map((c) => `<option ${S.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
<select id="fm" aria-label="Maturity"><option value="">All maturity levels</option>${meta.maturities.map((c) => `<option ${S.maturity === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
${sort ? `<select id="fs" aria-label="Sort"><option value="stars" ${S.sort == 'stars' ? 'selected' : ''}>Sort: GitHub stars</option><option value="adoption" ${S.sort == 'adoption' ? 'selected' : ''}>Sort: adoption score</option><option value="contributors" ${S.sort == 'contributors' ? 'selected' : ''}>Sort: contributors</option><option value="releases" ${S.sort == 'releases' ? 'selected' : ''}>Sort: releases</option><option value="name" ${S.sort == 'name' ? 'selected' : ''}>Sort: name (A–Z)</option></select>` : ''}
<button id="fr">Reset filters</button></div>`;
}
function bind(upd) {
  $('#fc').onchange = (e) => {
    S.category = e.target.value;
    upd();
  };
  $('#fm').onchange = (e) => {
    S.maturity = e.target.value;
    upd();
  };
  if ($('#fs'))
    $('#fs').onchange = (e) => {
      S.sort = e.target.value;
      upd();
    };
  $('#fr').onclick = () => {
    Object.assign(S, { q: '', category: '', maturity: '', sort: 'stars' });
    $('#gs').value = '';
    route();
  };
}

const V = {
  async dashboard() {
    const modeBar = (pills) => `<div class="dash-bar">
      <div class="dash-select-wrap">
        <label for="dash-mode">Dashboard View</label>
        <select id="dash-mode" aria-label="Select dashboard view">
          <option value="overall" ${S.dashMode === 'overall' ? 'selected' : ''}>Overall CNCF Dashboard</option>
          <option value="kubernetes" ${S.dashMode === 'kubernetes' ? 'selected' : ''}>Kubernetes Repository (kubernetes/kubernetes)</option>
        </select>
      </div>
      <div class="meta-pills">${pills}</div>
    </div>`;

    if (S.dashMode === 'kubernetes') {
      const [kd, all] = await Promise.all([api('kubernetes'), api('projects?sort=stars')]);
      const km = kd.meta,
        kp = kd.kpis,
        gradPeers = all.filter((p) => p.maturity === 'Graduated').slice(0, 6);
      const kpis = [
        ['GitHub stars', kp.stars],
        ['Forks', kp.forks],
        ['Contributors', kp.contributors],
        ['Releases', kp.releases],
        ['Commits', kp.commits],
        ['Open issues', kp.openIssues],
        ['Open PRs', kp.openPRs],
        ['CNCF adoption score', kd.project ? kd.project.adoption : 100],
      ];
      $('#view').innerHTML =
        modeBar(
          `<span class="pill">Repo: <b>${esc(km.repo)}</b></span><span class="pill">Language: <b>${esc(km.primaryLanguage)}</b></span><span class="pill">License: <b>${esc(km.license)}</b></span><span class="pill">Latest: <b>${esc(km.latestRelease)}</b></span>`,
        ) +
        `<div class="box k8s-hero">
          <div class="k8s-hero-main">
            <div class="row">${logo({ name: 'K8s' }, 48)}<div><h2>${esc(km.name)} — ${esc(km.tagline)}</h2><span class="tag ${km.maturity}">${km.maturity}</span> <span class="pill">${esc(km.category)}</span> <span class="pill">Founded <b>${km.founded}</b></span> <span class="pill">Graduated <b>${km.graduated}</b></span></div></div>
            <p>${esc(km.description)}</p>
            <div class="meta-pills"><span class="pill">SIGs: <b>${kp.sigs}</b></span><span class="pill">Subprojects: <b>${kp.subprojects}+</b></span><span class="pill">Watchers: <b>${n(kp.watchers)}</b></span></div>
          </div>
          <div class="k8s-hero-side">
            <div class="acts">
              <a href="${km.githubUrl}" target="_blank" rel="noopener">GitHub Repo</a>
              <a href="${km.websiteUrl}" target="_blank" rel="noopener">Website</a>
              <a href="${km.docsUrl}" target="_blank" rel="noopener">Docs</a>
            </div>
            <span class="repo-slug">${esc(km.repo)}</span>
          </div>
        </div>
        <div class="grid kpis">${kpis.map(([a, b]) => `<div class="box kpi"><div class="v">${n(b)}</div><div class="l">${a}</div></div>`).join('')}</div><br>
        <div class="grid two">
          ${chartBox('k1', 'Codebase language breakdown (%)')}
          ${chartBox('k2', 'Special Interest Group (SIG) activity share (%)')}
          ${chartBox('k3', 'Kubernetes vs rest of CNCF (GitHub stars share)')}
          ${chartBox('k4', 'Release enhancements by version (Alpha / Beta / Stable)')}
          ${chartBox('k5', 'Kubernetes ecosystem companions (adoption score 0–100)')}
          ${chartBox('k6', 'Kubernetes vs top Graduated projects (stars & contributors)')}
        </div><br>
        <div class="box" style="overflow:auto">
          <h2>Kubernetes Core Architecture &amp; Components</h2>
          <table>
            <tr><th>Component</th><th>Layer</th><th>Role in Cluster</th></tr>
            ${kd.components.map((c) => `<tr><td><b>${esc(c.name)}</b></td><td><span class="layer-badge">${esc(c.layer)}</span></td><td>${esc(c.role)}</td></tr>`).join('')}
          </table>
        </div>
        <p class="note" style="position:static;width:auto;margin-top:12px">${esc(km.snapshotNote)}</p>`;

      $('#dash-mode').onchange = (e) => {
        S.dashMode = e.target.value;
        V.dashboard();
      };

      mk(
        'k1',
        'doughnut',
        kd.languages.map((x) => x.name),
        [
          {
            data: kd.languages.map((x) => x.percent),
            backgroundColor: kd.languages.map((_, i) => PAL[i % PAL.length]),
            borderColor: '#121c32',
          },
        ],
        { suffix: '%' },
      );
      mk(
        'k2',
        'doughnut',
        kd.sigActivity.map((x) => x.sig),
        [
          {
            data: kd.sigActivity.map((x) => x.share),
            backgroundColor: kd.sigActivity.map((_, i) => PAL[(i + 2) % PAL.length]),
            borderColor: '#121c32',
          },
        ],
        { suffix: '%' },
      );
      const restStars = Math.max(0, kd.cncfTotals.stars - kp.stars);
      mk('k3', 'doughnut', ['Kubernetes', 'Other 38 CNCF Projects'], [
        {
          data: [kp.stars, restStars],
          backgroundColor: [PAL[0], PAL[1]],
          borderColor: '#121c32',
        },
      ]);
      mk(
        'k4',
        'bar',
        kd.releaseSeries.map((r) => r.version),
        [
          ds(
            'Alpha',
            kd.releaseSeries.map((r) => r.alpha),
            PAL[2],
          ),
          ds(
            'Beta',
            kd.releaseSeries.map((r) => r.beta),
            PAL[1],
          ),
          ds(
            'Stable',
            kd.releaseSeries.map((r) => r.stable),
            PAL[0],
          ),
        ],
        { stacked: true },
      );
      mk(
        'k5',
        'bar',
        kd.ecosystem.map((p) => p.name),
        [
          ds(
            'Adoption score',
            kd.ecosystem.map((p) => p.adoption),
            PAL[3],
          ),
        ],
        { h: 1 },
      );
      mk(
        'k6',
        'bar',
        gradPeers.map((p) => p.name),
        [
          ds(
            'Stars',
            gradPeers.map((p) => p.stars),
            PAL[0],
          ),
          ds(
            'Contributors',
            gradPeers.map((p) => p.contributors),
            PAL[4],
          ),
        ],
        { log: 1 },
      );
      return;
    }

    const [s, l] = await Promise.all([api('stats'), api('projects?sort=adoption')]);
    const gradCount = s.maturity.Graduated || 0,
      gradPct = s.projects ? Math.round((gradCount / s.projects) * 100) : 0,
      avgAdopt = l.length ? (l.reduce((t, p) => t + p.adoption, 0) / l.length).toFixed(1) : '0.0';
    const k = [
      ['CNCF projects', s.projects],
      ['GitHub stars', s.stars],
      ['Contributors', s.contributors],
      ['Releases', s.releases],
      ['Graduated projects', `${gradCount} (${gradPct}%)`],
      ['Avg adoption score', avgAdopt],
    ];
    $('#view').innerHTML =
      modeBar(
        `<span class="pill">Projects: <b>${s.projects}</b></span><span class="pill">Categories: <b>${Object.keys(s.categories).length}</b></span><span class="pill">Tip: Switch to <b>Kubernetes</b> for repo deep-dive</span>`,
      ) +
      `<div class="grid kpis">${k.map(([a, b]) => `<div class="box kpi"><div class="v">${typeof b === 'number' ? n(b) : b}</div><div class="l">${a}</div></div>`).join('')}</div><br>
 <div class="grid two">
   ${chartBox('c1', 'Project maturity distribution')}
   ${chartBox('c2', 'Category distribution (top categories)')}
   ${chartBox('c3', 'GitHub stars share by maturity level')}
   ${chartBox('c4', 'Adoption overview: top 10 by adoption score (0–100)')}
   ${chartBox('c5', 'Community engagement: average contributors & releases per project')}
   ${chartBox('c6', 'GitHub stars: top 10 projects')}
   ${chartBox('c7', 'Development activity: releases, top 10')}
   ${chartBox('c8', 'Community size: contributors, top 10')}
 </div>
 <p class="note" style="position:static;width:auto;margin-top:12px">Adoption score = 50% stars + 30% contributors + 20% releases, each normalised to the largest project. The dataset has no time series, so growth is shown as current community size and activity, not historical trend.</p>`;

    $('#dash-mode').onchange = (e) => {
      S.dashMode = e.target.value;
      V.dashboard();
    };

    mk('c1', 'doughnut', Object.keys(s.maturity), [
      {
        data: Object.values(s.maturity),
        backgroundColor: Object.keys(s.maturity).map((k) => MC[k]),
        borderColor: '#121c32',
      },
    ]);
    const catEntries = Object.entries(s.categories).sort((a, b) => b[1] - a[1]);
    const topCats = catEntries.slice(0, 7),
      otherCatSum = catEntries.slice(7).reduce((t, [, v]) => t + v, 0);
    if (otherCatSum) topCats.push(['Other', otherCatSum]);
    mk(
      'c2',
      'doughnut',
      topCats.map(([c]) => c),
      [
        {
          data: topCats.map(([, v]) => v),
          backgroundColor: topCats.map((_, i) => PAL[i % PAL.length]),
          borderColor: '#121c32',
        },
      ],
    );
    const mats = ['Graduated', 'Incubating', 'Sandbox'],
      starsByMat = mats.map((m) => l.filter((p) => p.maturity === m).reduce((t, p) => t + p.stars, 0));
    mk('c3', 'doughnut', mats, [
      {
        data: starsByMat,
        backgroundColor: mats.map((m) => MC[m]),
        borderColor: '#121c32',
      },
    ]);
    const t = l.slice(0, 10);
    mk(
      'c4',
      'bar',
      t.map((p) => p.name),
      [
        ds(
          'Adoption score',
          t.map((p) => p.adoption),
          PAL[0],
        ),
      ],
      { h: 1 },
    );
    const g = mats.map((m) => l.filter((p) => p.maturity === m)),
      av = (a, k) => (a.length ? Math.round(a.reduce((x, p) => x + p[k], 0) / a.length) : 0);
    mk('c5', 'bar', mats, [
      ds(
        'Avg contributors',
        g.map((a) => av(a, 'contributors')),
        PAL[1],
      ),
      ds(
        'Avg releases',
        g.map((a) => av(a, 'releases')),
        PAL[2],
      ),
    ]);
    const topStars = [...l].sort((a, b) => b.stars - a.stars).slice(0, 10);
    mk(
      'c6',
      'bar',
      topStars.map((p) => p.name),
      [
        ds(
          'Stars',
          topStars.map((p) => p.stars),
          PAL[4],
        ),
      ],
    );
    const r = [...l].sort((a, b) => b.releases - a.releases).slice(0, 10);
    mk(
      'c7',
      'bar',
      r.map((p) => p.name),
      [
        ds(
          'Releases',
          r.map((p) => p.releases),
          PAL[3],
        ),
      ],
    );
    const topContrib = [...l].sort((a, b) => b.contributors - a.contributors).slice(0, 10);
    mk(
      'c8',
      'bar',
      topContrib.map((p) => p.name),
      [
        ds(
          'Contributors',
          topContrib.map((p) => p.contributors),
          PAL[6],
        ),
      ],
      { h: 1 },
    );
  },

  async explorer() {
    const m = await api('meta');
    $('#view').innerHTML = controls(m) + '<div id="res"></div>';
    bind(V.exp2);
    V.exp2();
  },
  async exp2() {
    try {
      const l = await api('projects?' + qs());
      const totStars = l.reduce((t, p) => t + p.stars, 0),
        totContrib = l.reduce((t, p) => t + p.contributors, 0),
        avgAdopt = l.length ? (l.reduce((t, p) => t + p.adoption, 0) / l.length).toFixed(1) : '0.0',
        langCounts = l.reduce((m, p) => ((m[p.language || 'Go'] = (m[p.language || 'Go'] || 0) + 1), m), {}),
        topLang = Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
      $('#res').innerHTML =
        `<div class="summary-strip">
          <span><b>${l.length}</b> project${l.length == 1 ? '' : 's'}</span>
          <span>Total stars: <b>${n(totStars)}</b></span>
          <span>Contributors: <b>${n(totContrib)}</b></span>
          <span>Avg adoption: <b>${avgAdopt}</b></span>
          <span>Top language: <b>${esc(topLang)}</b></span>
        </div>` +
        (l.length
          ? `<div class="grid cards">${l
              .map((p) => {
                const slug = (p.repo || '').replace('https://github.com/', ''),
                  ratio = p.contributors ? Math.round(p.stars / p.contributors) : 0,
                  hl = (p.highlights || []).map((h) => `<span class="chip">${esc(h)}</span>`).join('');
                return `<div class="card">
                  <div class="row">${logo(p)}<div><b>${esc(p.name)}</b> <span class="tag ${p.maturity}">${p.maturity}</span><div class="repo-slug">${esc(slug)}</div></div></div>
                  <p>${esc(p.description)}</p>
                  <div class="meta-pills">
                    <span class="pill">${esc(p.category)}</span>
                    ${p.language ? `<span class="pill"><b>${esc(p.language)}</b></span>` : ''}
                    ${p.founded ? `<span class="pill">Since <b>${p.founded}</b></span>` : ''}
                    ${p.license ? `<span class="pill">${esc(p.license)}</span>` : ''}
                  </div>
                  ${hl ? `<div class="chips">${hl}</div>` : ''}
                  <div class="score-wrap">
                    <div class="score-head"><span>Adoption score</span><b>${p.adoption} / 100</b></div>
                    <div class="score-bar"><div class="score-fill" style="width:${Math.min(100, p.adoption)}%"></div></div>
                  </div>
                  <div class="nums"><span><b>${n(p.stars)}</b>stars</span><span><b>${n(p.contributors)}</b>contributors</span><span><b>${n(p.releases)}</b>releases</span><span><b>${n(ratio)}</b>stars/contrib</span></div>
                  <div class="acts"><button data-d="${esc(p.name)}">Details</button><button data-c="${esc(p.name)}">${S.cmp.includes(p.name) ? 'Remove from compare' : 'Compare'}</button><a href="${p.repo}" target="_blank" rel="noopener">GitHub</a>${p.website ? `<a href="${p.website}" target="_blank" rel="noopener">Website</a>` : ''}</div>
                </div>`;
              })
              .join('')}</div>`
          : '<div class="empty">No projects match these filters. Try resetting them.</div>');
      document.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => detail(b.dataset.d)));
      document.querySelectorAll('[data-c]').forEach(
        (b) =>
          (b.onclick = () => {
            toggle(b.dataset.c);
            V.exp2();
          }),
      );
    } catch (e) {
      $('#res').innerHTML = err(e);
    }
  },

  async analytics() {
    const m = await api('meta');
    $('#view').innerHTML = controls(m, false) + '<div id="res"></div>';
    bind(V.an2);
    V.an2();
  },
  async an2() {
    try {
      const l = await api('projects?' + qs());
      if (!l.length) {
        $('#res').innerHTML = '<div class="empty">No projects match these filters.</div>';
        return;
      }
      $('#res').innerHTML =
        `<div class="grid two">${chartBox('a1', 'Maturity distribution')}${chartBox('a2', 'Category distribution')}${chartBox('a3', 'GitHub stars (top 15)')}${chartBox('a4', 'Contributors (top 15)')}${chartBox('a5', 'Adoption overview (score, top 15)')}${chartBox('a6', 'Development activity: releases vs contributors (top 15)')}</div>`;
      const cnt = (k) => l.reduce((a, p) => ((a[p[k]] = (a[p[k]] || 0) + 1), a), {}),
        mt = cnt('maturity'),
        ct = cnt('category'),
        top = (k) => [...l].sort((a, b) => b[k] - a[k]).slice(0, 15),
        nm = (a) => a.map((p) => p.name);
      mk('a1', 'doughnut', Object.keys(mt), [
        {
          data: Object.values(mt),
          backgroundColor: Object.keys(mt).map((k) => MC[k]),
          borderColor: '#121c32',
        },
      ]);
      mk('a2', 'doughnut', Object.keys(ct), [
        {
          data: Object.values(ct),
          backgroundColor: Object.keys(ct).map((_, i) => PAL[i % PAL.length]),
          borderColor: '#121c32',
        },
      ]);
      let t = top('stars');
      mk('a3', 'bar', nm(t), [
        ds(
          'Stars',
          t.map((p) => p.stars),
          PAL[0],
        ),
      ]);
      t = top('contributors');
      mk('a4', 'bar', nm(t), [
        ds(
          'Contributors',
          t.map((p) => p.contributors),
          PAL[1],
        ),
      ]);
      t = top('adoption');
      mk('a5', 'bar', nm(t), [
        ds(
          'Adoption score',
          t.map((p) => p.adoption),
          PAL[2],
        ),
      ]);
      t = top('releases');
      mk('a6', 'bar', nm(t), [
        ds(
          'Releases',
          t.map((p) => p.releases),
          PAL[3],
        ),
        ds(
          'Contributors',
          t.map((p) => p.contributors),
          PAL[4],
        ),
      ]);
    } catch (e) {
      $('#res').innerHTML = err(e);
    }
  },

  async compare() {
    const l = await api('projects?sort=name&order=asc'),
      sel = S.cmp.map((x) => l.find((p) => p.name == x)).filter(Boolean);
    let h = `<div class="bar"><select id="add" aria-label="Add project"><option value="">Add a project…</option>${l
      .filter((p) => !S.cmp.includes(p.name))
      .map((p) => `<option>${esc(p.name)}</option>`)
      .join('')}</select>${S.cmp.length ? '<button id="clr">Clear all</button>' : ''}</div>`;
    if (sel.length < 2)
      h += `<div class="empty">Select at least two projects (up to 4) to compare. ${sel.length} selected.</div>`;
    else {
      const best = (k) => Math.max(...sel.map((p) => p[k])),
        row = (t, f) => `<tr><th>${t}</th>${sel.map((p) => `<td>${f(p)}</td>`).join('')}</tr>`,
        bc = (k) => (p) => `<span class="${p[k] == best(k) ? 'best' : ''}">${n(p[k])}</span>`;
      h += `<div class="box" style="overflow:auto"><table><tr><th></th>${sel.map((p) => `<th>${logo(p, 28)} ${esc(p.name)}</th>`).join('')}</tr>${row('Maturity', (p) => `<span class="tag ${p.maturity}">${p.maturity}</span>`)}${row('Category', (p) => esc(p.category))}${row('GitHub stars', bc('stars'))}${row('Contributors', bc('contributors'))}${row('Releases', bc('releases'))}${row('Adoption score', bc('adoption'))}</table><p class="note" style="position:static;width:auto">Highlighted = highest value in each row.</p></div><br>${chartBox('m1', 'Side-by-side comparison (log scale)')}`;
    }
    $('#view').innerHTML = h;
    $('#add').onchange = (e) => {
      if (e.target.value) toggle(e.target.value);
      V.compare();
    };
    if ($('#clr'))
      $('#clr').onclick = () => {
        S.cmp = [];
        badge();
        V.compare();
      };
    if (sel.length > 1)
      mk(
        'm1',
        'bar',
        sel.map((p) => p.name),
        [
          ds(
            'Stars',
            sel.map((p) => p.stars),
            PAL[0],
          ),
          ds(
            'Contributors',
            sel.map((p) => p.contributors),
            PAL[1],
          ),
          ds(
            'Releases',
            sel.map((p) => p.releases),
            PAL[2],
          ),
        ],
        { log: 1 },
      );
  },

  async monitoring() {
    const rows = [],
      ping = async (p) => {
        const t = performance.now();
        try {
          const r = await fetch('/api/' + p);
          return {
            p,
            ok: r.ok,
            code: r.status,
            ms: Math.round(performance.now() - t),
            j: r.ok ? await r.json() : null,
          };
        } catch (e) {
          return { p, ok: false, code: 'network error', ms: 0 };
        }
      };
    const R = await Promise.all(['health', 'meta', 'stats', 'projects'].map(ping)),
      h = R[0].j,
      m = R[1].j;
    $('#view').innerHTML =
      `<div class="grid two"><div class="box"><h2>Application health <span class="tag ok">Verified live</span></h2>${h ? `<p class="ok"><b>● ${h.status.toUpperCase()}</b></p><table><tr><th>Uptime</th><td>${h.uptimeSec}s</td></tr><tr><th>Server memory (RSS)</th><td>${h.memoryMB} MB</td></tr><tr><th>Node.js</th><td>${h.node} on ${h.platform}</td></tr><tr><th>Server time</th><td>${h.time}</td></tr></table>` : '<p class="err">● Health endpoint unreachable</p>'}</div>
 <div class="box"><h2>API availability <span class="tag ok">Verified live</span></h2><table><tr><th>Endpoint</th><th>Status</th><th>Latency</th></tr>${R.map((r) => `<tr><td>/api/${r.p}</td><td class="${r.ok ? 'ok' : 'err'}">${r.ok ? '● ' + r.code : '● ' + r.code}</td><td>${r.ms} ms</td></tr>`).join('')}</table><p class="note" style="position:static;width:auto">Measured from your browser just now.</p></div>
 <div class="box"><h2>Dataset information <span class="tag warn">Snapshot, not live</span></h2>${m ? `<table><tr><th>Projects</th><td>${m.count}</td></tr><tr><th>Dataset version</th><td>${m.version}</td></tr><tr><th>Snapshot date</th><td>${m.updated}</td></tr><tr><th>File last modified</th><td>${new Date(m.fileModified).toLocaleString()}</td></tr><tr><th>Source</th><td>${esc(m.source)}</td></tr><tr><th>Verified against GitHub</th><td class="warn">No</td></tr></table>` : '<p class="err">Unavailable</p>'}</div>
 <div class="box"><h2>What is real and what is not</h2><p><b class="ok">Verified live:</b> server health, uptime, memory, API status and latency.</p><p><b class="warn">Approximate snapshot:</b> every star, contributor and release count, and the project list itself. Edit <code>scripts/build-data.py</code> and rerun it to update the data.</p></div></div>`;
  },
};

function toggle(name) {
  const i = S.cmp.indexOf(name);
  if (i >= 0) S.cmp.splice(i, 1);
  else if (S.cmp.length < 4) S.cmp.push(name);
  else alert('You can compare up to 4 projects at once.');
  badge();
}
const badge = () => ($('#cc').textContent = S.cmp.length || '');
async function detail(name) {
  try {
    const p = await api('projects/' + encodeURIComponent(name));
    const m = $('#modal'),
      slug = (p.repo || '').replace('https://github.com/', ''),
      ratio = p.contributors ? Math.round(p.stars / p.contributors) : 0,
      hl = (p.highlights || []).map((h) => `<span class="chip">${esc(h)}</span>`).join('');
    m.hidden = false;
    m.innerHTML = `<div class="box" role="dialog" aria-label="${esc(p.name)}"><div class="row">${logo(p, 52)}<div><h1>${esc(p.name)}</h1><span class="tag ${p.maturity}">${p.maturity}</span> <span class="pill">${esc(p.category)}</span> <span class="repo-slug">${esc(slug)}</span></div></div><p>${esc(p.description)}</p>
 ${hl ? `<div class="chips">${hl}</div>` : ''}
 <div class="score-wrap"><div class="score-head"><span>CNCF adoption score</span><b>${p.adoption} / 100</b></div><div class="score-bar"><div class="score-fill" style="width:${Math.min(100, p.adoption)}%"></div></div></div>
 <table><tr><th>GitHub stars</th><td>${n(p.stars)}</td></tr><tr><th>Contributors</th><td>${n(p.contributors)}</td></tr><tr><th>Releases</th><td>${n(p.releases)}</td></tr><tr><th>Stars per contributor</th><td>${n(ratio)}</td></tr><tr><th>Primary language</th><td>${esc(p.language || '—')}</td></tr><tr><th>License</th><td>${esc(p.license || '—')}</td></tr><tr><th>Founded</th><td>${p.founded || '—'}</td></tr></table><br>
 <div class="acts"><a href="${p.repo}" target="_blank" rel="noopener">GitHub repository</a>${p.website ? `<a href="${p.website}" target="_blank" rel="noopener">Official website</a>` : ''}<button id="mcmp">${S.cmp.includes(p.name) ? 'Remove from compare' : 'Add to compare'}</button><button id="x">Close</button></div></div>`;
    $('#mcmp').onclick = () => {
      toggle(p.name);
      $('#mcmp').textContent = S.cmp.includes(p.name) ? 'Remove from compare' : 'Add to compare';
    };
    $('#x').onclick = () => (m.hidden = true);
    $('#x').focus();
  } catch (e) {
    alert(e.message);
  }
}

const TITLES = {
  dashboard: 'Dashboard',
  explorer: 'Project Explorer',
  analytics: 'Analytics',
  compare: 'Project Comparison',
  monitoring: 'Monitoring & System Info',
};
async function route() {
  const v = location.hash.slice(1) || 'dashboard';
  const k = V[v] ? v : 'dashboard';
  Object.values(CH).forEach((c) => c.destroy());
  $('#title').textContent = TITLES[k];
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.hash == '#' + k));
  $('#side').classList.remove('open');
  try {
    await V[k]();
  } catch (e) {
    $('#view').innerHTML = err(e);
  }
}
$('#gs').oninput = (e) => {
  S.q = e.target.value;
  if (location.hash !== '#explorer') location.hash = '#explorer';
  else V.exp2();
};
$('#menu').onclick = () => $('#side').classList.toggle('open');
$('#modal').onclick = (e) => {
  if (e.target.id == 'modal') e.target.hidden = true;
};
document.onkeydown = (e) => {
  if (e.key == 'Escape') $('#modal').hidden = true;
};
addEventListener('hashchange', route);
route();
