/* Overview. Renders the JSON from gate.js. Pills only open links. */
(function () {
  const COLOR = {
    'true-north': '#7EB6FF', 'qualoo-education': '#8FD66A', 'qualoo-admin': '#8FD66A', 'qualoo-workstream': '#8FD66A',
    'lfg': '#F08AB6', 'web3-weekly': '#B8A6F2', 'personal': '#C9B6FF', 'other': '#C9CDD4',
    'True North': '#7EB6FF', 'Qualoo': '#8FD66A', 'LFG': '#F08AB6', 'Web3 Weekly': '#B8A6F2', 'Personal': '#C9B6FF', 'Board': '#C9CDD4'
  };
  const TAGLINES = {
    'Status doc': 'Append-only status file',
    'Living Playbook': 'The True North playbook',
    'True North Academy': 'Lessons and the academy',
    'Qualoo Pipeline': 'Partner pipeline sheet',
    'Qualoo Outreach Hub': 'Outreach workspace',
    'Web3 Weekly': 'The weekly issue',
    'LFG Founders': 'Founders prototype',
    'X profile': 'Nick on X',
    'LinkedIn profile': 'Nick on LinkedIn'
  };
  const PIPELINE = 'https://docs.google.com/spreadsheets/d/1Q_HWi2d6hIY9R0BrN7jd87Cvsee1X-6ahDOlVAgnx4Y/edit';
  const HUB = 'https://qualoo-outreach-hub.vercel.app/';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const inWindow = (iso) => { const d = CC.dayDiff(iso); return d >= -7 && d <= 7; };
  const safeUrl = (u) => /^https?:\/\//i.test(String(u || '')) ? String(u) : '';
  const urlKey = (u) => { try { const x = new URL(u); return x.origin + x.pathname.replace(/\/$/, '') + x.search; } catch (e) { return u; } };

  function greeting(now) {
    const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: 'numeric', hourCycle: 'h23' }).format(now));
    const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    return part + ', Nick';
  }
  function longDate(now) {
    return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Seoul' }).format(now) + ' · Seoul';
  }
  function shownMoves(focus) {
    const out = [];
    (focus || []).forEach((f) => {
      if (!inWindow(f.date) || out.length >= 3) return;
      out.push(f);
    });
    return out;
  }
  function shownWaiting(projects, moves) {
    const names = new Set(moves.map((m) => m.project));
    const texts = new Set(moves.map((m) => m.text));
    return (projects || []).filter((p) => (p.status === 'Waiting' || p.status === 'Decide') && !names.has(p.name) && !(p.next && texts.has(p.next)));
  }
  function isQuiet(p) {
    return (p.status === 'Active' || p.status === 'Building') && CC.dayDiff(p.date) > 3;
  }
  function quoteOf(text) {
    const t = String(text || '');
    if (t.length <= 72) return t;
    const cut = t.slice(0, 72);
    const sp = cut.lastIndexOf(' ');
    return (sp > 60 ? cut.slice(0, sp) : cut).trim() + '…';
  }
  function clause(n, one, many) {
    if (!n) return '';
    return n + ' ' + (n === 1 ? one : many);
  }

  function orbit() {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cx = 180, cy = 110, A = 100, B = 150;
    const pts = [];
    for (let i = 0; i <= 140; i++) {
      const t = Math.PI / 2 + (2 * Math.PI * i) / 140;
      const s = Math.sin(t), c = Math.cos(t), k = 1 + s * s;
      pts.push([cx + (A * c) / k, cy + (B * s * c) / k]);
    }
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
    let left = pts[0], right = pts[0], top = pts[0], bottom = pts[0];
    pts.forEach((p) => {
      if (p[0] < left[0]) left = p;
      if (p[0] > right[0]) right = p;
      if (p[1] < top[1]) top = p;
      if (p[1] > bottom[1]) bottom = p;
    });
    const chips = [
      { g: 'N', name: 'True North', color: '#7EB6FF', x: left[0] - 26, y: left[1] },
      { g: 'Q', name: 'Qualoo', color: '#8FD66A', x: bottom[0], y: bottom[1] + 28 },
      { g: 'L', name: 'LFG', color: '#F08AB6', x: right[0] + 26, y: right[1] },
      { g: 'P', name: 'Personal', color: '#C9B6FF', x: top[0], y: top[1] - 28 }
    ];
    let ticks = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r1 = 36, r2 = i % 6 === 0 ? 42 : 39;
      ticks += `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>`;
    }
    const chip = chips.map((c) => `<g class="chip"><circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="16" fill="rgba(14,16,22,0.82)" stroke="${c.color}" stroke-width="1.5"/><text x="${c.x.toFixed(1)}" y="${(c.y + 4).toFixed(1)}" text-anchor="middle" fill="#F5F6F8" font-size="12" font-weight="600" font-family="Inter, sans-serif">${c.g}</text></g>`).join('');
    return `<svg class="orbit${calm ? ' calm' : ''}" viewBox="0 0 360 230" role="img" aria-label="True North, Qualoo, LFG and Personal">
      <defs><radialGradient id="coreglow"><stop offset="0" stop-color="#FFD60A" stop-opacity="0.55"/><stop offset="1" stop-color="#FFD60A" stop-opacity="0"/></radialGradient></defs>
      <path d="${d}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.25"/>
      <path class="sweep" d="${d}" fill="none" stroke="#F5F6F8" stroke-width="1.6" stroke-linecap="round" pathLength="1"/>
      <circle class="glow" cx="${cx}" cy="${cy}" r="48" fill="url(#coreglow)"/>
      ${ticks}
      <circle cx="${cx}" cy="${cy}" r="28" fill="rgba(14,16,22,0.78)" stroke="rgba(255,255,255,0.4)" stroke-width="1.25"/>
      <path d="${mini(cx, cy)}" fill="none" stroke="#F5F6F8" stroke-width="1.4" stroke-linecap="round"/>
      ${chip}
    </svg>`;
  }
  function mini(cx, cy) {
    const A = 16, B = 22;
    let d = '';
    for (let i = 0; i <= 60; i++) {
      const t = Math.PI / 2 + (2 * Math.PI * i) / 60;
      const s = Math.sin(t), c = Math.cos(t), k = 1 + s * s;
      d += (i ? 'L' : 'M') + (cx + (A * c) / k).toFixed(1) + ',' + (cy + (B * s * c) / k).toFixed(1);
    }
    return d;
  }

  function linksOf(data) {
    const out = (data.links || []).map((l) => Object.assign({}, l));
    const have = new Set(out.map((l) => urlKey(l.url)));
    const add = (link) => { const u = safeUrl(link.url); if (!u || have.has(urlKey(u))) return; have.add(urlKey(u)); out.push(Object.assign({}, link, { url: u })); };
    if (data.doc) add({ label: 'Status doc', url: data.doc, project: 'Command Center', brand: 'Board' });
    add({ label: 'Qualoo Pipeline', url: PIPELINE, project: 'Qualoo', brand: 'Qualoo' });
    add({ label: 'Qualoo Outreach Hub', url: HUB, project: 'Qualoo', brand: 'Qualoo' });
    return out.filter((l) => safeUrl(l.url));
  }
  function groupOf(link) {
    const b = link.brand || '';
    if (b === 'True North') return 'True North';
    if (b === 'Web3 Weekly' || b === 'LFG') return 'Web3 Weekly / LFG';
    if (b === 'Qualoo') return 'Qualoo';
    if (b === 'Personal') return 'Personal';
    return 'Board';
  }
  const GROUP_COLOR = { 'True North': '#7EB6FF', 'Web3 Weekly / LFG': '#F08AB6', 'Qualoo': '#8FD66A', 'Personal': '#C9B6FF', 'Board': '#C9CDD4' };
  const GROUP_ORDER = ['True North', 'Web3 Weekly / LFG', 'Qualoo', 'Personal', 'Board'];

  function rowHtml(p) {
    const col = COLOR[p.cluster] || '#C9CDD4';
    const bits = [];
    if (p.num) bits.push(esc(p.num));
    if (p.due) bits.push('due ' + esc(CC.kstWhen(p.due).replace(', KST', '')));
    if (p.date) bits.push(esc(CC.agoTxt(CC.dayDiff(p.date))));
    return `<article class="lane-row" id="lane-${slug(p.name)}" style="--accent:${col}" data-project="${esc(p.name)}">
      <div class="row-top"><i class="dot" style="background:${col}"></i><h3>${esc(p.name)}</h3><span class="status">${esc(p.status)}</span></div>
      ${p.next ? `<p>${esc(p.next)}</p>` : ''}
      ${bits.length ? `<p class="meta">${bits.join(' · ')}</p>` : ''}
    </article>`;
  }
  function draftHtml(item) {
    const url = safeUrl(item.link);
    const full = String(item.text || '');
    const short = quoteOf(full);
    const linkedin = item.channel === 'linkedin';
    const label = item.kind === 'post' ? 'Post' : 'Reply';
    const pill = url ? `<a class="pill ${linkedin ? 'pill-in' : 'pill-x'}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>` : '';
    const more = full && full !== short
      ? `<button type="button" class="text-btn expand" aria-expanded="false">Show full draft</button><p class="full" hidden>${esc(full)}</p>` : '';
    const quote = esc(short);
    const head = item.handle
      ? `<div class="draft-top"><span class="handle">${esc(item.handle)}</span>${pill}</div><p class="quote">${quote}</p>`
      : `<div class="draft-top"><p class="quote">${quote}</p>${pill}</div>`;
    return `<article class="draft">${head}${more}</article>`;
  }
  function countLine(drafts, replies, scheduled) {
    const parts = [clause(replies, 'reply this week', 'replies this week'), clause(scheduled, 'scheduled post', 'scheduled posts')].filter(Boolean);
    if (!drafts && !parts.length) return '';
    const hero = drafts ? `<span class="hero" data-count="${drafts}">0</span><div><p style="margin:0">${drafts === 1 ? 'draft waiting' : 'drafts waiting'}</p>${parts.length ? `<p class="meta" style="margin:4px 0 0">${esc(parts.join(' · '))}</p>` : ''}</div>` : `<p style="margin:0">${esc(parts.join(' · '))}</p>`;
    return `<div class="hero-line">${hero}</div>`;
  }

  let delay = 0;
  function card(inner, attrs) {
    const d = delay;
    delay = Math.min(delay + 40, 360);
    return `<section class="card" style="animation-delay:${d}ms"${attrs ? ' ' + attrs : ''}>${inner}</section>`;
  }

  function render(data) {
    if (data.__error) {
      document.getElementById('app').innerHTML = `<p class="empty">${esc(data.__error)}</p>`;
      return;
    }
    const key = JSON.stringify(data);
    if (key === render.last) return;
    render.last = key;
    window.__ccData = data;
    delay = 0;
    const projects = data.projects || [];
    const byName = {};
    projects.forEach((p) => { byName[p.name] = p; });
    const moves = shownMoves(data.focus || []);
    const waiting = shownWaiting(projects, moves);
    const quiet = projects.filter(isQuiet);
    const proof = projects.filter((p) => (p.status === 'Active' || p.status === 'Building' || p.status === 'Reopen') && (p.shipped || p.next));
    const items = ((data.personal_brand || {}).items) || [];
    const drafts = items.filter((i) => i.state === 'draft');
    const scheduled = items.filter((i) => i.state === 'scheduled');
    const posted = items.filter((i) => i.state === 'posted' && i.kind === 'reply');
    const repliesWeek = posted.filter((i) => inWindow(i.date)).length;
    const xDrafts = drafts.filter((i) => i.channel !== 'linkedin').slice(0, 5);
    const liDrafts = drafts.filter((i) => i.channel === 'linkedin');
    const metrics = (data.metrics || []).filter((m) => m && m.value !== '' && m.value != null);

    const moveHtml = moves.length ? `<div class="moves">${moves.map((m) => {
      const p = byName[m.project];
      const col = p ? (COLOR[p.cluster] || '#FFD60A') : '#FFD60A';
      return `<a class="move" href="#lane-${slug(m.project)}"><i class="dot" style="background:${col}"></i><span><strong>${esc(m.project)}</strong><span class="move-text">${esc(m.text)}</span></span></a>`;
    }).join('')}</div>` : '<p class="empty">Nothing set for this week.</p>';

    const waitHtml = waiting.length ? card(`<h2 class="kicker">Waiting on Nick</h2>${waiting.map(rowHtml).join('')}`, 'data-section="waiting"') : '';

    const clusters = [
      ['true-north', 'True North', ''],
      ['qualoo-education', 'Qualoo education', ''],
      ['qualoo-workstream', 'Qualoo', 'Live workstream'],
      ['lfg', 'LFG', ''],
      ['web3-weekly', 'Web3 Weekly', '']
    ];
    const laneCards = [];
    clusters.forEach(([id, title, kicker]) => {
      const rows = projects.filter((p) => p.cluster === id);
      if (!rows.length) return;
      laneCards.push(card(`<h2 class="kicker">${esc(title)}</h2>${kicker ? `<p class="subkicker">${esc(kicker)}</p>` : ''}${rows.map(rowHtml).join('')}`, `data-cluster="${id}"`));
    });
    const admin = projects.filter((p) => p.cluster === 'qualoo-admin');
    if (admin.length) {
      const col = COLOR['qualoo-admin'];
      const title = admin.length > 1 ? 'Finance and company follow-ups' : admin[0].name;
      const steps = admin.map((p) => p.next).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
      const anchors = admin.map((p) => `<span id="lane-${slug(p.name)}"></span>`).join('');
      const adminCard = card(`<h2 class="kicker">Qualoo admin</h2><article class="lane-row" id="lane-qualoo-admin" style="--accent:${col}" data-project="Qualoo admin">${anchors}<div class="row-top"><i class="dot" style="background:${col}"></i><h3>${esc(title)}</h3></div>${steps}</article>`, 'data-cluster="qualoo-admin"');
      const edu = laneCards.findIndex((h) => h.indexOf('data-cluster="qualoo-education"') !== -1);
      laneCards.splice(edu === -1 ? laneCards.length : edu + 1, 0, adminCard);
    }

    const xSched = scheduled.filter((i) => i.channel !== 'linkedin');
    const liSched = scheduled.filter((i) => i.channel === 'linkedin');
    const schedHtml = (list) => list.length ? `<h3 class="kicker" style="margin-top:16px">Scheduled</h3>${list.map((i) => {
      const url = safeUrl(i.link);
      return `<article class="draft"><p class="quote">${esc(i.text)}</p><p class="meta">${esc(CC.kstWhen(i.date))}${url ? ` · <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open</a>` : ''}</p></article>`;
    }).join('')}` : '';
    const xCount = xDrafts.length ? ` · ${xDrafts.length}` : '';
    const liCount = liDrafts.length ? ` · ${liDrafts.length}` : '';
    const xPanel = (xDrafts.length ? xDrafts.map(draftHtml).join('') : '<p class="empty">No drafts today.</p>') + schedHtml(xSched);
    const liReplies = liDrafts.filter((i) => i.kind !== 'post');
    const liPosts = liDrafts.filter((i) => i.kind === 'post');
    let liBody = '';
    if (!liDrafts.length) liBody = '<p class="empty">No drafts today.</p>';
    else {
      if (liReplies.length && liPosts.length) liBody += '<h3 class="kicker">Replies</h3>';
      liBody += liReplies.map(draftHtml).join('');
      if (liPosts.length && liReplies.length) liBody += '<h3 class="kicker" style="margin-top:16px">Posts</h3>';
      liBody += liPosts.map(draftHtml).join('');
    }
    const postedHtml = posted.slice(0, 3).map((i) => {
      const url = safeUrl(i.link);
      const label = `${i.handle ? i.handle + ' ' : ''}${i.text}`;
      const inner = url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : esc(label);
      return `<li class="posted"><span class="meta">${esc(CC.kstWhen(i.date))}</span><span>${inner}</span></li>`;
    }).join('');
    const brand = card(`<h2 class="kicker">Personal brand</h2>${countLine(drafts.length, repliesWeek, scheduled.length)}
      <div class="seg" role="tablist" data-on="0">
        <span class="seg-glider" aria-hidden="true"></span>
        <button type="button" role="tab" id="tab-x" aria-selected="true" aria-controls="panel-x">X${esc(xCount)}</button>
        <button type="button" role="tab" id="tab-li" aria-selected="false" aria-controls="panel-li" tabindex="-1">LinkedIn${esc(liCount)}</button>
      </div>
      <div id="panel-x" role="tabpanel" aria-labelledby="tab-x">${xPanel}</div>
      <div id="panel-li" role="tabpanel" aria-labelledby="tab-li" hidden>${liBody + schedHtml(liSched)}</div>
      <hr class="divider">
      <h3 class="kicker">Posted</h3>
      ${postedHtml ? `<ul class="posted-list">${postedHtml}</ul>` : '<p class="empty">No replies yet.</p>'}`, 'data-section="brand"');

    const latestItems = data.latest || [];
    const latest = card(`<h2 class="kicker">Latest</h2>${latestItems.length ? latestItems.map((item) => {
      const col = COLOR[item.brand] || '#C9CDD4';
      const url = safeUrl(item.url);
      const title = url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(item.title)}</a>` : esc(item.title);
      return `<article class="lane-row" style="--accent:${col}"><div class="row-top"><i class="dot" style="background:${col}"></i><h3>${title}</h3></div><p class="meta">${esc(item.brand)} · ${esc(CC.kstWhen(item.date))}</p></article>`;
    }).join('') : '<p class="empty">Nothing new yet.</p>'}`, 'data-section="latest"');

    const proofHtml = card(`<h2 class="kicker">Proof of work</h2>${proof.length ? proof.map((p) => {
      const col = COLOR[p.cluster] || '#C9CDD4';
      return `<article class="lane-row" style="--accent:${col}"><div class="row-top"><i class="dot" style="background:${col}"></i><h3>${esc(p.name)}</h3></div>${p.shipped ? `<p>Shipped: ${esc(p.shipped)}</p>` : ''}${p.next ? `<p>Next: ${esc(p.next)}</p>` : ''}</article>`;
    }).join('') : '<p class="empty">No active lanes.</p>'}`, 'data-section="proof"');

    const quietHtml = quiet.length ? card(`<h2 class="kicker">Gone quiet</h2>${quiet.map(rowHtml).join('')}`, 'data-section="quiet"') : '';

    const grouped = {};
    linksOf(data).forEach((l) => { const g = groupOf(l); (grouped[g] = grouped[g] || []).push(l); });
    const linkHtml = GROUP_ORDER.filter((g) => grouped[g] && grouped[g].length).map((g) => {
      const col = GROUP_COLOR[g];
      const tiles = grouped[g].map((l) => {
        const rim = COLOR[l.brand] || col;
        const tag = TAGLINES[l.label] || l.project || l.brand || 'Open';
        const letter = esc((l.label || '?').trim().charAt(0).toUpperCase());
        return `<a class="tile" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
          <span class="tile-preview" style="background:linear-gradient(160deg, rgba(14,16,22,0.2), ${rim})"></span>
          <span class="tile-icon" style="--rim:${rim}">${letter}</span>
          <span class="tile-name">${esc(l.label)}</span>
          <span class="tile-tag">${esc(tag)}</span>
          <span class="pill">Open</span>
        </a>`;
      }).join('');
      return `<h3 class="group-label"><i class="dot" style="background:${col}"></i>${esc(g)}</h3><div class="swipe">${tiles}</div>`;
    }).join('');

    const metricHtml = metrics.length ? `<div class="metrics" data-section="metrics">${metrics.map((m) => {
      const num = /^-?\d+(\.\d+)?$/.test(String(m.value).trim());
      const value = num ? `<b data-count="${esc(String(m.value).trim())}">0</b>` : `<b>${esc(m.value)}</b>`;
      return `<div class="metric">${value}<span>${esc(m.name)}</span></div>`;
    }).join('')}</div>` : '';

    const now = new Date();
    const updated = data.updated ? `Refreshed ${esc(String(data.updated).replace('T', ' ').slice(11, 16) || '')} Seoul time` : '';
    document.getElementById('app').innerHTML = `
      ${data.__preview ? '<p class="banner">Sample data · not the live board</p>' : ''}
      <div class="hero-grid">
        <div>
          <h1>${esc(greeting(now))}</h1>
          <p class="lede">${esc(longDate(now))}</p>
          <p class="stamp" id="stamp">${updated}</p>
          ${metricHtml}
        </div>
        <div class="orbit-wrap">${orbit()}</div>
      </div>
      <div class="stack" style="margin-top:16px">
        <div class="grid-2">
          ${card(`<h2 class="kicker">Nick's moves</h2>${moveHtml}`, 'data-section="moves"')}
          ${brand}
        </div>
        ${waitHtml}
        <div class="lanes" data-section="lanes">${laneCards.join('')}</div>
        <div class="grid-2">${latest}${proofHtml}</div>
        ${quietHtml}
        ${card(`<h2 class="kicker">Quick links</h2>${linkHtml || '<p class="empty">No links yet.</p>'}`, 'data-section="links"')}
      </div>`;
    bind(document.getElementById('app'));
    document.querySelectorAll('[data-count]').forEach(countUp);
    if (!render.booted) { bootSearch(); render.booted = true; }
  }

  function countUp(el) {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = String(target); return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 400);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1 && !document.hidden) requestAnimationFrame(step);
      else el.textContent = String(target);
    };
    requestAnimationFrame(step);
  }

  function bind(root) {
    const seg = root.querySelector('.seg');
    if (!seg) return;
    const tabs = [...seg.querySelectorAll('[role="tab"]')];
    const select = (i) => {
      seg.dataset.on = String(i);
      tabs.forEach((t, n) => {
        const on = n === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
    seg.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const cur = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
      const next = e.key === 'ArrowRight' ? (cur + 1) % tabs.length : (cur - 1 + tabs.length) % tabs.length;
      select(next); tabs[next].focus();
    });
    root.querySelectorAll('.expand').forEach((btn) => btn.addEventListener('click', () => {
      const full = btn.nextElementSibling;
      const open = full.hasAttribute('hidden');
      if (open) full.removeAttribute('hidden'); else full.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Hide full draft' : 'Show full draft';
    }));
  }

  function bootSearch() {
    if (bootSearch.done) return;
    bootSearch.done = true;
    const box = document.getElementById('search');
    const input = document.getElementById('q');
    const list = document.getElementById('q-list');
    const openBtn = document.getElementById('open-search');
    let on = -1;
    const index = () => {
      const data = window.__ccData || {};
      const rows = [];
      (data.projects || []).forEach((p) => rows.push({ label: p.name, hint: p.brand + ' · ' + p.status, href: '#lane-' + slug(p.name) }));
      (data.archive || []).forEach((p) => rows.push({ label: p.name, hint: 'Archive · ' + (p.tag || p.status), href: 'archive.html' + (location.search || '') + '#' + slug(p.name) }));
      linksOf(data).forEach((l) => rows.push({ label: l.label, hint: l.brand || 'Link', href: l.url, external: true }));
      return rows;
    };
    const paint = () => {
      const q = input.value.trim().toLowerCase();
      const rows = index().filter((r) => !q || (r.label + ' ' + r.hint).toLowerCase().includes(q)).slice(0, 12);
      on = rows.length ? 0 : -1;
      list.innerHTML = rows.map((r, i) => `<li class="${i === on ? 'is-on' : ''}"><a href="${esc(r.href)}"${r.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(r.label)}<small>${esc(r.hint)}</small></a></li>`).join('') || '<li><span class="meta" style="display:block;padding:10px 12px">Nothing matches.</span></li>';
    };
    const open = () => { box.hidden = false; paint(); input.focus(); input.select(); };
    const close = () => { box.hidden = true; };
    openBtn.addEventListener('click', open);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    input.addEventListener('input', paint);
    input.addEventListener('keydown', (e) => {
      const items = [...list.querySelectorAll('a')];
      if (e.key === 'Escape') { e.preventDefault(); close(); openBtn.focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        on = e.key === 'ArrowDown' ? (on + 1) % items.length : (on - 1 + items.length) % items.length;
        items.forEach((a, i) => a.parentNode.classList.toggle('is-on', i === on));
      } else if (e.key === 'Enter' && items[on]) { e.preventDefault(); items[on].click(); if (items[on].getAttribute('href').charAt(0) === '#') close(); }
    });
    list.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a.getAttribute('href').charAt(0) === '#') close(); });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); box.hidden ? open() : close(); }
      else if (e.key === 'Escape' && !box.hidden) { close(); openBtn.focus(); }
    });
  }

  function boot() { if (boot.done) return; boot.done = true; CC.start(render); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
