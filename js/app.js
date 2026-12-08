/**
 * Datacrafter portfolio: rendering, hash routing, filtering, contact form and optional GitHub metadata.
 * Routes (plain #name so links work on any static host):
 *   #home, #expertise, #featured, #approach, #about, #contact  -> home page, scrolled to that section
 *   #projects                                                 -> all projects with filters
 *   #p-<project id>                                           -> case study page
 */
{
  const CFG = window.SITE_CONFIG || {};
  const PROJECTS = window.PROJECTS || [];
  const CATS = window.CATEGORIES || [];
  const app = document.getElementById('app');
  const HOME_SECTIONS = ['home', 'expertise', 'featured', 'approach', 'about', 'contact'];

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const repoUrl = p => `https://github.com/${CFG.githubUser}/${p.repo}`;
  const byId = id => PROJECTS.find(p => p.id === id);
  const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const RESULT_LABEL = { measured: 'Measured result', finding: 'Analytical finding', benefit: 'Potential benefit', illustrative: 'Illustrative' };

  const state = { filter: 'all', query: '', github: 'pending', formDraft: { name: '', email: '', company: '', message: '' } };
  let fanObserver = null;

  /* ---------- shared pieces ---------- */
  function visual(p, big) {
    const v = p.visual || {};
    if (v.kind === 'image') return `<img src="${esc(v.src)}" alt="${esc(v.alt)}" loading="lazy"><span class="vlabel">${esc(v.caption)}</span>`;
    if (v.kind === 'structure') return `<div class="struct">${v.pages.map(pg => `<div><b>${esc(pg.name)}</b>${pg.items.slice(0, big ? 6 : 3).map(i => `<span>${esc(i)}</span>`).join('')}</div>`).join('')}</div><span class="vlabel">${esc(v.caption)}</span>`;
    if (v.kind === 'flow') return `<div class="flowv">${v.steps.map(s => `<span>${esc(s)}</span>`).join('<span aria-hidden="true" style="border:0;padding:5px 0;background:none">&rarr;</span>')}</div><span class="vlabel">${esc(v.caption)}</span>`;
    return '';
  }

  function card(p) {
    const code = p.repoPublic
      ? `<a class="textlink" href="${repoUrl(p)}" rel="noopener">GitHub</a>`
      : `<span class="muted">Code private, walkthrough on request</span>`;
    const caseLink = p.case ? `<a class="textlink" href="#p-${esc(p.id)}">View case study</a>` : '';
    return `<article class="card">
      <div class="vis">${visual(p)}</div>
      <div class="body">
        <div class="tags">${p.tech.slice(0, 4).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <h3>${esc(p.title)}</h3>
        <p class="prob"><b>Problem:</b> ${esc(p.problem)}</p>
        <p class="sum">${esc(p.summary)}</p>
        <div class="acts">${caseLink}${code}</div>
      </div></article>`;
  }

  function setTitle(t, desc) {
    document.title = t ? `${t} | Datacrafter` : 'Datacrafter Portfolio';
    const m = document.querySelector('meta[name=description]');
    if (m && desc) m.setAttribute('content', desc);
  }

  function markNav(active) {
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }

  /* ---------- home ---------- */
  function renderHome() {
    const featured = PROJECTS.filter(p => p.featured);
    app.innerHTML = `
    <header class="band hero" id="home"><div class="wrap">
      <div class="top">
        <div>
          <p class="role">${esc(CFG.role)}</p>
          <h1>Turning Business Data into Intelligent Business Decisions.</h1>
        </div>
        <div>
          <p class="lede">I combine data analytics, supply-chain expertise and AI to help businesses understand performance, improve operations and make smarter decisions.</p>
          <div class="cta">
            <a class="btn solid" href="#projects">Explore My Projects</a>
            <a class="btn" href="#contact">Let's Work Together</a>
            <a class="textlink" href="https://github.com/${esc(CFG.githubUser)}" rel="noopener">View GitHub Profile</a>
          </div>
        </div>
      </div>
      <div class="board">
        <div>
          <h3>Demand forecast, one product family</h3>
          <p class="sub">24 months of actuals, 6-month forecast with an 80% range</p>
          <div class="fig"><svg id="fan" role="img" aria-label="Line chart of monthly sales with a dashed forecast and a widening uncertainty band"></svg></div>
        </div>
        <div>
          <h3>Raw-material requirement from that forecast</h3>
          <p class="sub">Next 3 months, demand multiplied through the bill of materials</p>
          <div class="rm" id="rm"></div>
          <p class="note">Illustrative output with synthetic data. It shows the kind of result the Sales Forecasting Agent produces.</p>
        </div>
      </div>
    </div></header>

    <section class="band facts" aria-label="Background"><div class="wrap">
      <p><b>Working supply chain planner</b>Production and material planning in battery manufacturing</p>
      <p><b>BSc, Industrial &amp; Production Engineering</b>BUET, 2024</p>
      <p><b>ISCEA CSCA certified</b>MITx Supply Chain Analytics in progress</p>
      <p><b>${PROJECTS.length} projects with source</b>Python, SQL, Power BI, ML and AI</p>
    </div></section>

    <section class="band" id="featured"><div class="wrap">
      <div class="sec-head"><div><h2>Featured projects</h2><p class="lede">Each one starts from a business problem. Results are labelled as measured, analytical finding or potential benefit.</p></div>
      <a class="btn" href="#projects">All ${PROJECTS.length} projects</a></div>
      <div class="grid">${featured.map(card).join('')}</div>
    </div></section>

    <section class="band alt" id="expertise"><div class="wrap">
      <div class="sec-head"><div><h2>Expertise</h2><p class="lede">What I can help with, and the operational knowledge behind it.</p></div></div>
      <div class="exp">
        <div><b>Supply chain analytics</b><p>Demand and supply balance, supplier lead times, shipping cost and service levels.</p></div>
        <div><b>Manufacturing analytics</b><p>Production and material planning, BOM explosion, raw-material requirements and capacity checks.</p></div>
        <div><b>Predictive analytics</b><p>SKU-level demand forecasts with backtesting, accuracy and bias tracking, and honest ranges.</p></div>
        <div><b>Business intelligence</b><p>Power BI and Excel reporting on a clean data model, with KPIs people agree on.</p></div>
        <div><b>Machine learning</b><p>Classification, regression and clustering, compared against simple baselines first.</p></div>
        <div><b>AI applications</b><p>LLM assistants that answer from your data through tools and never invent numbers.</p></div>
        <div><b>Data automation</b><p>Validated monthly uploads, SQL pipelines and APIs that replace manual report building.</p></div>
      </div>
    </div></section>

    <section class="band" id="approach"><div class="wrap">
      <div class="sec-head"><div><h2>My approach</h2></div></div>
      <div class="steps">
        <div><i>1</i><b>Understand the business problem</b><p>Agree the decision the work must support and how we will know it helped.</p></div>
        <div><i>2</i><b>Analyse and prepare the data</b><p>Check a sample export first and say plainly what it can and can't support.</p></div>
        <div><i>3</i><b>Develop the solution</b><p>Dashboards, forecasts or models, tested against simple baselines and shown to you early.</p></div>
        <div><i>4</i><b>Translate findings into decisions</b><p>Clear recommendations, documentation and a handover your team can run.</p></div>
      </div>
    </div></section>

    <section class="band tealband" id="about"><div class="wrap about">
      <h2>A planner who builds the tools planners need</h2>
      <div>
        <p>I'm Mehrab Atik. I trained as an industrial and production engineer at BUET and work in supply chain planning at a battery manufacturer, where I'm part of the team moving planning work into the ERP. I've done the monthly forecast reviews, the material shortage checks and the reports rebuilt by hand, and that is where my analytics work comes from.</p>
        <p>My projects cover Power BI reporting, SQL analysis, exploratory analysis, machine learning and a full forecasting system with an AI analyst. I'd rather give you a simple model you trust than a complex one you can't explain, and I'll tell you when your data isn't ready for what you're asking.</p>
      </div>
    </div></section>

    <section class="band contact" id="contact"><div class="wrap">
      <div>
        <h2>Let's discuss your project</h2>
        <p class="lede">Tell me what you're trying to decide and what data you have. I'll reply with whether I can help and how I'd approach it.</p>
        <div class="clinks">
          <a href="mailto:${esc(CFG.email)}">Email <span>${esc(CFG.email)}</span></a>
          <a href="${esc(CFG.linkedin)}" rel="noopener">LinkedIn <span>${esc(CFG.linkedin.replace('https://www.', ''))}</span></a>
          <a href="https://github.com/${esc(CFG.githubUser)}" rel="noopener">GitHub <span>github.com/${esc(CFG.githubUser)}</span></a>
        </div>
      </div>
      ${contactForm()}
    </div></section>`;
    drawBoard();
    bindForm();
  }

  /* ---------- illustrative board (synthetic data, seeded) ---------- */
  function drawBoard() {
    const rmEl = document.getElementById('rm');
    const svg = document.getElementById('fan');
    if (!rmEl || !svg) return;
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    const season = [.86, .9, 1.04, 1.12, 1.18, 1.08, .96, .9, .94, 1.02, 1.06, .94];
    const hist = []; const fc = [];
    for (let i = 0; i < 24; i++) hist.push(Math.round(1000 * (1 + .012 * i) * season[i % 12] * (.93 + rnd() * .14)));
    for (let h = 1; h <= 6; h++) { const i = 23 + h, m = 1000 * (1 + .012 * i) * season[i % 12], w = .07 + .025 * h; fc.push({ m, lo: m * (1 - w), hi: m * (1 + w) }); }
    const fmt = v => Math.round(v).toLocaleString('en-US');
    const bom = [{ n: 'Resin', u: 'kg', q: 1.2 }, { n: 'Packaging', u: 'pcs', q: 2 }, { n: 'Components', u: 'pcs', q: 6 }];
    const next3 = fc.slice(0, 3).map(f => f.m);
    const totals = bom.map(b => next3.map(m => m * b.q));
    const max = Math.max(...totals.map(t => t.reduce((a, c) => a + c, 0)));
    rmEl.innerHTML = bom.map((b, k) => { const t = totals[k], sum = t.reduce((a, c) => a + c, 0); return `<div><div class="name"><span>${b.n} <span style="color:#a3b3c8">(${b.u})</span></span><b>${fmt(sum)}</b></div><div class="track">${t.map(v => `<i style="width:${(v / max * 100).toFixed(1)}%"></i>`).join('')}</div></div>`; }).join('') + '<p class="sub">Each segment is one month.</p>';
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
      const L = 46, R = 12, T = 22, B = 26, n = 30, x = i => L + (W - L - R) * i / (n - 1);
      const top = Math.max(...fc.map(f => f.hi), ...hist) * 1.05, bot = 600, y = v => T + (H - T - B) * (1 - (v - bot) / (top - bot));
      let g = [800, 1000, 1200, 1400, 1600, 1800].filter(v => v < top).map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#1d3150"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('');
      const step = W < 520 ? 6 : 3;
      for (let i = 0; i < n; i += step) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${mon[i % 12]}</text>`;
      const band = [[23, hist[23], hist[23]], ...fc.map((f, k) => [24 + k, f.lo, f.hi])];
      g += `<path d="M${band.map(b => x(b[0]) + ',' + y(b[2])).join('L')}L${band.slice().reverse().map(b => x(b[0]) + ',' + y(b[1])).join('L')}Z" fill="#2cc5bd" opacity=".22"/>`;
      g += `<line x1="${x(23.5)}" x2="${x(23.5)}" y1="${T}" y2="${H - B}" stroke="#3a5274" stroke-dasharray="4 4"/>`;
      g += `<polyline points="${hist.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="#e8eef6" stroke-width="2.2"/>`;
      g += `<polyline points="${[[23, hist[23]], ...fc.map((f, k) => [24 + k, f.m])].map(p => x(p[0]) + ',' + y(p[1])).join(' ')}" fill="none" stroke="#2cc5bd" stroke-width="2.6" stroke-dasharray="6 4"/>`;
      g += `<text x="${x(1)}" y="${T - 6}" style="fill:#e8eef6">Actual</text><text x="${Math.min(x(24), W - R - 64)}" y="${T - 6}" style="fill:#2cc5bd">Forecast</text>`;
      svg.innerHTML = g;
    };
    if (fanObserver) fanObserver.disconnect();
    fanObserver = new ResizeObserver(draw); fanObserver.observe(svg); draw();
  }

  /* ---------- contact form ---------- */
  function contactForm() {
    const d = state.formDraft;
    return `<form class="cf" id="cf" novalidate>
      <h3>Send a message</h3>
      <div class="fld"><label for="cf-name">Name</label><input id="cf-name" name="name" autocomplete="name" value="${esc(d.name)}" required><span class="err" id="cf-name-err"></span></div>
      <div class="fld"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" value="${esc(d.email)}" required><span class="err" id="cf-email-err"></span></div>
      <div class="fld"><label for="cf-company">Company (optional)</label><input id="cf-company" name="company" autocomplete="organization" value="${esc(d.company)}"></div>
      <div class="fld"><label for="cf-message">What do you need help with?</label><textarea id="cf-message" name="message" required>${esc(d.message)}</textarea><span class="err" id="cf-message-err"></span></div>
      <button class="btn solid" type="submit" id="cf-submit">Send message</button>
      <div id="cf-out" aria-live="polite"></div>
    </form>`;
  }

  function bindForm() {
    const f = document.getElementById('cf'); if (!f) return;
    f.addEventListener('input', e => { if (e.target.name) state.formDraft[e.target.name] = e.target.value; });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const d = state.formDraft; const out = document.getElementById('cf-out');
      const errs = {
        name: d.name.trim() ? '' : 'Please enter your name.',
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()) ? '' : 'Please enter a valid email address.',
        message: d.message.trim().length >= 10 ? '' : 'Please write at least a sentence about your project.'
      };
      Object.entries(errs).forEach(([k, msg]) => { const inp = document.getElementById('cf-' + k); document.getElementById(`cf-${k}-err`).textContent = msg; inp.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
      const first = Object.keys(errs).find(k => errs[k]);
      if (first) { document.getElementById('cf-' + first).focus(); return; }
      const text = `Name: ${d.name}\nEmail: ${d.email}\nCompany: ${d.company || '-'}\n\n${d.message}`;
      if (!CFG.formEndpoint) {
        out.innerHTML = `<div class="form-msg warn"><p><b>Not sent.</b> This form isn't connected to a mail service yet. Your message is ready to copy; please email it to <b>${esc(CFG.email)}</b>.</p><button class="btn" type="button" id="cf-copy">Copy message</button></div>`;
        bindCopy(text); return;
      }
      const btn = document.getElementById('cf-submit'); btn.disabled = true; btn.textContent = 'Sending...';
      try {
        const res = await fetch(CFG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: d.name, email: d.email, company: d.company, message: d.message }) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        state.formDraft = { name: '', email: '', company: '', message: '' };
        f.reset();
        out.innerHTML = `<div class="form-msg ok"><p><b>Message sent.</b> Thank you. I usually reply within one working day.</p></div>`;
      } catch (err) {
        console.error('Contact form failed:', err);
        out.innerHTML = `<div class="form-msg bad"><p><b>Your message could not be sent</b> (${esc(err.message)}). Please copy it and email <b>${esc(CFG.email)}</b>.</p><button class="btn" type="button" id="cf-copy">Copy message</button></div>`;
        bindCopy(text);
      } finally { btn.disabled = false; btn.textContent = 'Send message'; }
    });
  }

  function bindCopy(text) {
    const b = document.getElementById('cf-copy'); if (!b) return;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; }
      catch (err) { b.textContent = 'Copy blocked: select the text in the form instead'; console.error('Clipboard refused:', err); }
    });
  }

  /* ---------- all projects ---------- */
  function renderProjects() {
    const counts = Object.fromEntries(CATS.map(c => [c.id, PROJECTS.filter(p => p.categories.includes(c.id)).length]));
    const cats = CATS.filter(c => counts[c.id] > 0);
    app.innerHTML = `<section class="band"><div class="wrap">
      <div class="sec-head"><div><h1 style="font-size:clamp(32px,4.4vw,48px)">Projects</h1><p class="lede">Featured case studies first, then dashboards, analysis and learning projects. Filter by area or search by tool.</p></div></div>
      <div class="filters" role="group" aria-label="Filter projects">
        <button class="chip" data-f="all" aria-pressed="${state.filter === 'all'}">All<small>${PROJECTS.length}</small></button>
        ${cats.map(c => `<button class="chip" data-f="${c.id}" aria-pressed="${state.filter === c.id}">${esc(c.label)}<small>${counts[c.id]}</small></button>`).join('')}
        <input class="search" id="q" type="search" placeholder="Search, e.g. SQL or forecasting" aria-label="Search projects" value="${esc(state.query)}">
      </div>
      <div id="plist"></div>
      <p class="status-line" id="ghstatus"></p>
    </div></section>`;
    app.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
      state.filter = b.dataset.f;
      app.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      drawList();
    }));
    document.getElementById('q').addEventListener('input', e => { state.query = e.target.value; drawList(); });
    drawList();
  }

  function drawList() {
    const q = state.query.trim().toLowerCase();
    const list = PROJECTS
      .filter(p => state.filter === 'all' || p.categories.includes(state.filter))
      .filter(p => !q || [p.title, p.summary, p.problem, p.industry, ...p.tech].join(' ').toLowerCase().includes(q))
      .sort((a, b) => (b.featured === true) - (a.featured === true));
    const el = document.getElementById('plist'); if (!el) return;
    el.innerHTML = list.length
      ? `<div class="grid">${list.map(card).join('')}</div>`
      : `<div class="empty"><p><b>No projects match${q ? ` "${esc(state.query)}"` : ''}.</b></p><p style="margin-top:8px">Try another area or clear the search.</p><button class="btn" type="button" id="clearf" style="margin-top:14px">Show all projects</button></div>`;
    const c = document.getElementById('clearf');
    if (c) c.addEventListener('click', () => { state.filter = 'all'; state.query = ''; renderProjects(); });
    const gs = document.getElementById('ghstatus');
    if (gs) gs.textContent = state.github === 'live' ? 'Last-updated dates are live from the GitHub API.' : state.github === 'failed' ? `Last-updated dates are from a snapshot taken ${CFG.snapshotDate} (live GitHub data could not be loaded).` : `Last-updated dates are from a snapshot taken ${CFG.snapshotDate}.`;
  }

  /* ---------- case study ---------- */
  function renderCase(p) {
    const c = p.case;
    const featured = PROJECTS.filter(x => x.featured && x.case);
    const i = featured.indexOf(p), prev = featured[(i - 1 + featured.length) % featured.length], next = featured[(i + 1) % featured.length];
    const li = arr => `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const usedTypes = [...new Set(c.results.map(r => r.type))];
    const source = p.repoPublic
      ? `<p>The full code, notebooks and files are on GitHub.</p><p style="margin-top:12px"><a class="btn" href="${repoUrl(p)}" rel="noopener">Open ${esc(p.repo)} on GitHub</a></p>`
      : `<p>The repository is private while a public version with synthetic demo data is prepared. A live walkthrough of the system is available on request.</p><p style="margin-top:12px"><a class="btn" href="#contact">Ask for a walkthrough</a></p>`;
    const visuals = c.visuals && c.visuals.length
      ? `<div class="gallery">${c.visuals.map(v => `<figure><img src="${esc(v.src)}" alt="${esc(v.caption)}" loading="lazy"><figcaption>${esc(v.caption)}. Real output from the project notebook, cropped to the chart.</figcaption></figure>`).join('')}</div>`
      : `<p>No screenshots are stored in this repository that this site can show, so the figure at the top is a ${p.visual.kind === 'flow' ? 'workflow diagram' : 'map of the report pages and visuals read from the .pbix file'}, not a screenshot.</p>`;
    const sections = [
      ['problem', 'Business problem', `<p>${esc(c.problem)}</p>`],
      ['objectives', 'Objectives', li(c.objectives)],
      ['data', 'Dataset and preparation', `<p>${esc(c.data)}</p><div style="margin-top:14px">${li(c.prep)}</div>`],
      ['method', 'Methodology', li(c.method)],
      ['implementation', 'Technical implementation', li(c.implementation)],
      ['results', 'Results and insights', `<div class="legend">${usedTypes.map(t => `<span class="badge b-${t}">${RESULT_LABEL[t]}</span>`).join('')}</div><ul class="res">${c.results.map(r => `<li><span class="badge b-${r.type}">${RESULT_LABEL[r.type]}</span><span>${esc(r.text)}</span></li>`).join('')}</ul>`],
      ['implications', 'Business implications', li(c.implications)],
      ['limitations', 'Limitations', li(c.limitations)],
      ['visuals', 'Visual evidence', visuals],
      ['source', 'Source code', source]
    ];
    app.innerHTML = `<article>
      <header class="band" style="padding-bottom:28px"><div class="wrap">
        <p class="crumb"><a href="#projects">Projects</a> / Case study</p>
        <div class="case-head">
          <div>
            <h1>${esc(p.title)}</h1>
            <p class="lede">${esc(p.summary)}</p>
          </div>
          <dl class="meta">
            <div><dt>Industry</dt><dd>${esc(p.industry)}</dd></div>
            <div><dt>Status</dt><dd>${esc(p.status)}</dd></div>
            <div><dt>Technologies</dt><dd><div class="tags">${p.tech.map(t => `<span>${esc(t)}</span>`).join('')}</div></dd></div>
            <div><dt>Repository</dt><dd>${p.repoPublic ? `<a class="textlink" style="min-height:0" href="${repoUrl(p)}" rel="noopener">${esc(p.repo)}</a>` : 'Private, walkthrough on request'}</dd></div>
            <div><dt>Live demo</dt><dd>None yet</dd></div>
            <div><dt>Last updated</dt><dd>${esc(fmtDate(p.updated))}</dd></div>
          </dl>
        </div>
        <div class="case-vis"><div class="vis" ${p.visual.kind === 'image' ? 'style="aspect-ratio:auto"' : ''}>${visual(p, true)}</div></div>
      </div></header>
      <div class="band" style="padding-top:12px"><div class="wrap case-body">
        <nav class="toc" aria-label="On this page">${sections.map(s => `<a href="#p-${esc(p.id)}" data-jump="sec-${s[0]}">${s[1]}</a>`).join('')}</nav>
        <div>${sections.map(s => `<section id="sec-${s[0]}"><h2>${s[1]}</h2>${s[2]}</section>`).join('')}
          <div class="pager"><a class="btn" href="#p-${esc(prev.id)}">&larr; ${esc(prev.title)}</a><a class="btn" href="#p-${esc(next.id)}">${esc(next.title)} &rarr;</a></div>
        </div>
      </div></div>
    </article>`;
    app.querySelectorAll('[data-jump]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
  }

  function renderNotFound(hash) {
    app.innerHTML = `<section class="band notfound"><div class="wrap"><h1 style="font-size:40px">Page not found</h1><p class="lede" style="margin:14px auto 24px">There is no page at "#${esc(hash)}". It may have been renamed.</p><div class="cta" style="justify-content:center"><a class="btn solid" href="#projects">See all projects</a><a class="btn" href="#home">Go to the home page</a></div></div></section>`;
  }

  /* ---------- router ---------- */
  let current = '';
  function route() {
    const hash = decodeURIComponent(location.hash.replace(/^#/, '')) || 'home';
    if (hash === 'app') { app.focus(); return; }
    if (HOME_SECTIONS.includes(hash)) {
      if (current !== 'home') { renderHome(); current = 'home'; setTitle('', 'Mehrab Atik (Datacrafter): supply chain and manufacturing analytics, forecasting, Power BI and AI.'); }
      markNav(hash === 'home' || hash === 'featured' ? '' : hash);
      const target = document.getElementById(hash);
      if (hash === 'home') window.scrollTo(0, 0); else if (target) target.scrollIntoView();
      return;
    }
    if (fanObserver) { fanObserver.disconnect(); fanObserver = null; }
    if (hash === 'projects') { renderProjects(); current = 'projects'; markNav('projects'); setTitle('Projects', 'Supply chain, forecasting, Power BI, SQL and machine learning projects by Mehrab Atik.'); }
    else if (hash.startsWith('p-') && byId(hash.slice(2)) && byId(hash.slice(2)).case) { const p = byId(hash.slice(2)); renderCase(p); current = hash; markNav('projects'); setTitle(p.title, p.summary); }
    else { renderNotFound(hash); current = '404'; markNav(''); setTitle('Not found'); }
    window.scrollTo(0, 0);
    const h1 = app.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }
  window.addEventListener('hashchange', route);
  document.getElementById('skiplink').addEventListener('click', e => { e.preventDefault(); app.focus(); });

  /* ---------- optional live GitHub metadata ---------- */
  async function loadGithub() {
    if (!CFG.liveGithub || !CFG.githubUser) return;
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(CFG.githubUser)}/repos?per_page=100`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
      const repos = await res.json();
      const map = new Map(repos.map(r => [r.name, r]));
      PROJECTS.forEach(p => { const r = map.get(p.repo); if (r && typeof r.pushed_at === 'string') p.updated = r.pushed_at.slice(0, 10); });
      state.github = 'live';
    } catch (err) {
      state.github = 'failed';
      console.warn('Live GitHub metadata unavailable, using snapshot dates:', err.message);
    }
    if (current === 'projects') drawList();
    else if (current.startsWith('p-')) { const p = byId(current.slice(2)); if (p) { const dd = app.querySelector('.meta div:last-child dd'); if (dd) dd.textContent = fmtDate(p.updated); } }
  }

  route();
  loadGithub();
}
