/* Command Center team: standalone page. Data comes from data/status.json */
const gg = () => window.G;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /* ===== Team constellation v3: the real infinity-pencil is the architecture; bots sit on its loops ===== */
  const drawTeamPencil = function (box, ctx) {
    const SVN = 'http://www.w3.org/2000/svg';
    const S = (tag, at, text) => { const e = document.createElementNS(SVN, tag); for (const k in at) e.setAttribute(k, at[k]); if (text !== undefined) e.textContent = text; return e; };
    const wrap = (s, n) => { const w = String(s).split(' '), out = []; let cur = ''; w.forEach((x) => { if ((cur + ' ' + x).trim().length > n && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) out.push(cur); return out; };
    box.replaceChildren();
    const calm = still();
    const COL = { ops: '#5EC8D8', voice: '#B8A6F2', qualoo: '#8FD66A', lfg: '#F08AB6' };
    const CL = [
      { k: 'ops', name: 'Priorities & Ops', bots: ['Systems Lead', 'Chief Health & Life Officer'], q: 'UL' },
      { k: 'voice', name: 'Voice & Offers', bots: ['Social Media Manager', 'Newsletter Writer', 'Product Marketer'], q: 'UR' },
      { k: 'qualoo', name: 'Qualoo', bots: ['Qualoo Director Desk', 'Qualoo Partner Research', 'Qualoo Design Lead'], q: 'LL' },
      { k: 'lfg', name: 'LFG', bots: ['LFG Engineering Lead', 'Critiquito', 'LFG Prototype Designer'], q: 'LR' }
    ];
    const ROLE = { 'Nick': 'Founder', 'Chief of Staff': 'Single point of contact', 'Systems Lead': 'Builds the bot factory', 'Chief Health & Life Officer': 'Health and life', 'Social Media Manager': 'X and LinkedIn', 'Newsletter Writer': 'Web3Weekly and updates', 'Product Marketer': 'Positioning and messaging', 'Qualoo Director Desk': 'Education, AI and comms', 'Qualoo Partner Research': 'ISPs, networks, partners', 'Qualoo Design Lead': 'Visual system', 'LFG Engineering Lead': 'Builds LFG Founders', 'Critiquito': 'LFG design critique', 'LFG Prototype Designer': 'Prototypes' };
    const LEAD = new Set(['Systems Lead', 'Social Media Manager', 'Qualoo Director Desk', 'LFG Engineering Lead']);
    const clusterOf = (n) => (CL.find((c) => c.bots.includes(n)) || {}).k;
    const nick = ctx.nick, cos = 'Chief of Staff';

    const W = 1200, H = 680, C = [600, 346];
    /* lemniscate fitted to Nick's logo (logo px -> stage px) */
    const A = 445, B = 453, CX = C[0] - 2, CY = C[1];
    const Q = (t) => { const s = Math.sin(t), c = Math.cos(t), k = 1 + s * s; return [CX + A * c / k, CY + B * s * c / k]; };
    const f1 = (p) => p[0].toFixed(1) + ',' + p[1].toFixed(1);
    /* quadrant arc parameter s: 0 at the outer tip, PI/2 at Nick. */
    const QT = { UR: (s) => -s, LR: (s) => s, UL: (s) => Math.PI - s, LL: (s) => Math.PI + s };
    const arc = (q, s0, s1, n) => { let d = ''; for (let i = 0; i <= (n || 60); i++) d += (i ? 'L' : 'M') + f1(Q(QT[q](s0 + (s1 - s0) * i / (n || 60)))); return d; };
    const SS = [1.06, 0.66, 0.3];
    const pos = {}, sOf = {}, qOf = {};
    pos[nick] = [CX, CY]; pos[cos] = [CX, CY - 128];
    CL.forEach((c) => c.bots.forEach((b, j) => { sOf[b] = SS[j]; qOf[b] = c.q; pos[b] = Q(QT[c.q](SS[j])); }));

    const sc = box.clientWidth ? box.clientWidth / W : 1;
    const K = Math.min(1.25, Math.max(0.9, 1 / sc)), F13 = 13 / sc, F11 = 11 / sc;
    const svg = S('svg', { class: 'net2 net3' + (calm ? ' calm' : ''), viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Command Center team: Nick, the Chief of Staff and four clusters of bots on the infinity pencil' });
    svg.style.width = '100%'; svg.style.height = 'auto'; svg.style.display = 'block';
    const uid = Math.random().toString(36).slice(2, 7);
    const defs = S('defs', {});
    defs.append(
      (() => { const g = S('radialGradient', { id: 'bg' + uid, cx: '50%', cy: '48%', r: '70%' }); g.append(S('stop', { offset: '0', 'stop-color': '#131B2E' }), S('stop', { offset: '0.6', 'stop-color': '#0A0F1B' }), S('stop', { offset: '1', 'stop-color': '#05070D' })); return g; })(),
      (() => { const g = S('radialGradient', { id: 'nk' + uid }); g.append(S('stop', { offset: '0', 'stop-color': '#FFD60A', 'stop-opacity': 0.22 }), S('stop', { offset: '1', 'stop-color': '#FFD60A', 'stop-opacity': 0 })); return g; })(),
      (() => { const f = S('filter', { id: 'gl' + uid, x: '-20%', y: '-20%', width: '140%', height: '140%' }); f.append(S('feGaussianBlur', { stdDeviation: 5 })); return f; })(),
      (() => { const f = S('filter', { id: 'gs' + uid, x: '-100%', y: '-100%', width: '300%', height: '300%' }); f.append(S('feGaussianBlur', { stdDeviation: 2.4 })); return f; })()
    );
    const css = S('style', {}, `.net3 .nd{cursor:pointer;outline:none}.net3 .lb{fill:#fff;font-weight:600}.net3 .lr{fill:#A7B0C0}.net3 .ct{letter-spacing:.16em;font-weight:600}
.net3 .draw{stroke-dasharray:1 2;stroke-dashoffset:1;animation:t3d 2.6s cubic-bezier(.5,0,.2,1) forwards}
.net3 .nd,.net3 .ct{animation:t3i .9s ease both}
.net3.calm .draw{animation:none;stroke-dashoffset:0}.net3.calm .nd,.net3.calm .ct{animation:none}
.net3 .nd{transition:opacity .35s}.net3.hv .nd:not(.hot){opacity:.32}.net3.hv .arc:not(.hot){opacity:.25}
.net3 .nd .halo{transition:opacity .35s;opacity:0}.net3 .nd:hover .halo,.net3 .nd:focus-visible .halo,.net3 .nd.sel .halo{opacity:1}
.net3 .nd.stale image{opacity:.62}
@keyframes t3d{to{stroke-dashoffset:0}}@keyframes t3i{from{opacity:0}to{opacity:1}}`);
    svg.append(defs, css);
    svg.append(S('rect', { x: 0, y: 0, width: W, height: H, rx: 26, fill: `url(#bg${uid})` }));
    /* fine dust grid */
    const dust = S('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 46; i++) {
      const x = 30 + rnd() * (W - 60), y = 30 + rnd() * (H - 60), r = 0.6 + rnd() * 1.1, o = 0.12 + rnd() * 0.28;
      const c = S('circle', { cx: x.toFixed(0), cy: y.toFixed(0), r: r.toFixed(2), fill: '#B9C6E8', opacity: o.toFixed(2) });
      if (!calm) { c.append(S('animate', { attributeName: 'cy', values: `${y.toFixed(0)};${(y - 26).toFixed(0)};${y.toFixed(0)}`, dur: (14 + rnd() * 14).toFixed(1) + 's', repeatCount: 'indefinite', begin: (-rnd() * 20).toFixed(1) + 's' })); c.append(S('animate', { attributeName: 'opacity', values: `${o.toFixed(2)};${(o * 0.2).toFixed(2)};${o.toFixed(2)}`, dur: (6 + rnd() * 8).toFixed(1) + 's', repeatCount: 'indefinite', begin: (-rnd() * 8).toFixed(1) + 's' })); }
      dust.append(c);
    }
    svg.append(dust);

    /* the logo itself */
    const IW = 1040, IH = IW * 643 / 1400, LOGO = 'assets/pencil.png';
    const lg = S('g', { class: 'pc', 'aria-hidden': 'true' });
    lg.append(S('image', { href: LOGO, x: C[0] - IW / 2, y: C[1] - IH / 2, width: IW, height: IH, opacity: 0.13, preserveAspectRatio: 'xMidYMid meet' }));
    const wk = Math.min(1, (ctx.week || 0) / 10);
    if (wk > 0) {
      const cid = 'pw' + uid, cp = S('clipPath', { id: cid }); cp.append(S('rect', { x: C[0] - IW / 2, y: C[1] - IH / 2, width: IW * wk, height: IH }));
      lg.append(cp, S('image', { href: LOGO, x: C[0] - IW / 2, y: C[1] - IH / 2, width: IW, height: IH, opacity: 0.4, preserveAspectRatio: 'xMidYMid meet', 'clip-path': `url(#${cid})` }));
    }
    svg.append(lg);

    /* light in the pencil: one lit arc per cluster, drawn in sequence */
    const arcs = S('g', { fill: 'none', 'stroke-linecap': 'round', 'aria-hidden': 'true' });
    CL.forEach((c, i) => {
      const d = arc(c.q, 0.05, Math.PI / 2 - 0.2, 70), dl = (0.5 + i * 0.5).toFixed(1) + 's';
      const g = S('g', { class: 'arc', 'data-k': c.k });
      const glow = S('path', { d, stroke: COL[c.k], 'stroke-width': 9, opacity: 0.32, pathLength: 1, filter: `url(#gl${uid})`, class: 'draw' });
      const ln = S('path', { d, stroke: COL[c.k], 'stroke-width': 2, opacity: 0.85, pathLength: 1, class: 'draw' });
      glow.style.animationDelay = dl; ln.style.animationDelay = dl;
      g.append(glow, ln); arcs.append(g);
    });
    svg.append(arcs);

    /* Nick's qi: slow ripples from the crossover */
    const [nx, ny] = pos[nick];
    svg.append(S('circle', { cx: nx, cy: ny, r: 150, fill: `url(#nk${uid})`, 'pointer-events': 'none' }));
    if (!calm) {
      const rp = S('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
      [0, 1, 2].forEach((j) => { const c = S('circle', { cx: nx, cy: ny, r: 56, fill: 'none', stroke: '#FFD60A', 'stroke-width': 1 }); const b = (-j * 2.4).toFixed(1) + 's'; c.append(S('animate', { attributeName: 'r', values: '56;150', dur: '7.2s', begin: b, repeatCount: 'indefinite', calcMode: 'spline', keyTimes: '0;1', keySplines: '.2 .6 .3 1' }), S('animate', { attributeName: 'opacity', values: '.5;0', dur: '7.2s', begin: b, repeatCount: 'indefinite' })); rp.append(c); });
      svg.append(rp);
    }

    /* comets: one slow traversal of the whole figure eight (left loop one way, right loop the other) */
    if (!calm) {
      const full = (() => { let d = ''; const n = 400; for (let i = 0; i <= n; i++) d += (i ? 'L' : 'M') + f1(Q(Math.PI / 2 + 2 * Math.PI * i / n)); return d; })();
      const cm = S('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
      [0, 1].forEach((j) => { for (let k = 0; k < 7; k++) { const c = S('circle', { r: (3.4 - k * 0.38).toFixed(2), fill: '#DCE6FF', opacity: (0.9 - k * 0.12).toFixed(2) }); if (k === 0) c.setAttribute('filter', `url(#gs${uid})`); c.append(S('animateMotion', { dur: '28s', begin: (-(j * 14) - k * 0.16).toFixed(2) + 's', repeatCount: 'indefinite', path: full })); cm.append(c); } });
      svg.append(cm);
    }

    /* reports: packets run along the pencil toward Nick; faster and brighter the fresher the bot */
    const act = (bot) => { const i = ctx.info ? ctx.info(bot) : null, d = i && i.days !== null && i.days !== undefined ? i.days : null; return d === null ? { dur: 12, o: 0.28 } : d <= 1 ? { dur: 4.2, o: 1 } : d <= 3 ? { dur: 6.4, o: 0.8 } : { dur: 10, o: 0.42 }; };
    if (!calm) {
      const fl = S('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
      CL.forEach((c, ci) => c.bots.forEach((b, j) => {
        /* from this bot inward to the next one (or to Nick for the lead) */
        const sFrom = sOf[b], sTo = j === 0 ? Math.PI / 2 - 0.05 : sOf[c.bots[j - 1]];
        const d = arc(c.q, sFrom, sTo, 40), a = act(b);
        const dot = S('circle', { r: 2.6, fill: COL[c.k], opacity: a.o, filter: `url(#gs${uid})` }), dot2 = S('circle', { r: 1.7, fill: '#fff', opacity: a.o });
        [dot, dot2].forEach((x) => x.append(S('animateMotion', { dur: a.dur + 's', begin: (-(ci * 1.3 + j * 0.9)).toFixed(1) + 's', repeatCount: 'indefinite', path: d })));
        fl.append(dot, dot2);
      }));
      const nd = 'M' + f1(pos[cos]) + 'L' + f1(pos[nick]);
      const g = S('circle', { r: 2.6, fill: '#FFD60A', filter: `url(#gs${uid})` }); g.append(S('animateMotion', { dur: '3.6s', repeatCount: 'indefinite', path: nd, keyPoints: '1;0', keyTimes: '0;1', calcMode: 'linear' })); fl.append(g);
      svg.append(fl);
    }
    svg.append(S('path', { d: 'M' + f1(pos[cos]) + 'L' + f1(pos[nick]), fill: 'none', stroke: '#FFD60A', 'stroke-opacity': 0.4, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }));

    /* nodes */
    window.__teamSel = window.__teamSel || {};
    const cap = box.parentNode.querySelector('.tp') || (() => { const d = document.createElement('div'); d.className = 'tp'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); box.after(d); return d; })();
    const copyTxt = async (text, btn, label) => {
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (err) { try { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { ok = false; } }
      btn.textContent = ok ? 'Copied · paste into the bot' : 'Copy blocked here';
      setTimeout(() => { btn.textContent = label; }, 2200);
    };
    const show = (name) => {
      window.__teamSel.name = name;
      const inf = ctx.info ? ctx.info(name) : null;
      cap.replaceChildren();
      const E2 = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
      const src = name === nick ? ctx.nickImg : ctx.img[name];
      if (src) { const im = E2('img', 'tp-av'); im.src = src; im.alt = ''; cap.append(im); }
      const bd = E2('div', 'tp-b');
      const hd = E2('div', 'tp-h'); hd.append(E2('b', '', name), E2('span', 'tp-r', ROLE[name])); bd.append(hd);
      if (name === nick) { const n = ctx.waiting || 0; if (n) bd.append(E2('p', 'tp-w', n === 1 ? '1 decision waiting on you' : n + ' decisions waiting on you')); }
      else if (inf && inf.text) {
        bd.append(E2('span', 'tp-lab', 'Working on'), E2('p', 'tp-w', inf.text));
        const pm = /^(\d+)\/(\d+)$/.exec(String(inf.num));
        if (pm && Number(pm[2])) { const bar = E2('div', 'tp-bar'); const f = E2('i'); f.style.width = Math.min(100, 100 * Number(pm[1]) / Number(pm[2])) + '%'; bar.append(f); bd.append(bar); }
        bd.append(E2('div', 'tp-m', [inf.num != null ? String(inf.num) : '', inf.when].filter(Boolean).join(' · ')));
      }
      if (inf && inf.su) { const su = inf.su; bd.append(E2('div', 'tp-su', [su.delta > 0 ? '+' + su.delta + ' milestone' + (su.delta > 1 ? 's' : '') + ' last update' : 'No new milestone last update', 'Blocked: ' + (su.status === 'Waiting' ? 'waiting on someone' : inf.need ? 'your decision' : 'nothing')].join(' · '))); }
      if (inf && inf.task) { const tb = E2('div', 'tp-task'); tb.append(E2('span', 'tp-lab', 'Your task'), E2('p', 'tp-w', inf.task.text)); bd.append(tb); }
      if (inf && inf.need) { const nb = E2('div', 'tp-need'); nb.append(E2('span', 'tp-lab', 'Waiting on you'), E2('p', 'tp-w', inf.need.question)); if (inf.need.rec) nb.append(E2('span', 'tp-m', 'Recommends: ' + inf.need.rec)); bd.append(nb); }
      if (name !== nick) {
        const cl = (CL.find((c) => c.bots.includes(name)) || {}).name || '';
        const prompt = `Status check, ${name} (${ROLE[name]}).\nAdd to the Command Center Status doc now:\n1) DATE | ${name} | STATUS | DONE/TOTAL | NEXT STEP | ${name} | ${cl}\n2) Only if you need Nick to decide: DATE | NEEDS | ${name} | QUESTION | YOUR RECOMMENDATION | ${name}\nSTATUS is Active, Building, Waiting or Done. DONE/TOTAL counts milestones, never 0/0. NEXT STEP is one sentence under 120 characters.`;
        const lab = inf && inf.text ? 'Copy check-in prompt' : 'Ask for a status line';
        const btn = E2('button', 'tp-copy', lab); btn.type = 'button'; btn.addEventListener('click', () => copyTxt(prompt, btn, lab)); bd.append(btn);
      }
      const x = E2('button', 'tp-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
      x.addEventListener('click', () => { cap.hidden = true; window.__teamSel.name = ''; for (const n of svg.querySelectorAll('.nd')) n.classList.remove('sel'); });
      cap.append(bd, x);
      cap.hidden = false;
      for (const n of svg.querySelectorAll('.nd')) n.classList.toggle('sel', n.dataset.n === name);
    };
    if (!document.getElementById('tc-css')) {
      const st = document.createElement('style'); st.id = 'tc-css';
      st.textContent = `.tc-strip{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 10px;padding:10px 14px;border-radius:14px;background:#0B101C;color:#C9D2E3;font-size:13px}
.tc-t{font-weight:500}.tc-btn{appearance:none;border:1px solid rgba(255,255,255,.28);background:transparent;color:#fff;font-weight:600;font-size:13px;font-family:inherit;padding:8px 14px;border-radius:999px;cursor:pointer;min-height:36px}
.tc-btn:hover{background:rgba(255,255,255,.1)}.tc-btn:focus-visible{outline:2px solid #FFD60A;outline-offset:2px}
.net3.fc .nd:not(.infc){opacity:.22}.net3.fc .arc:not(.infc){opacity:.15}.net3 .ct.on{text-decoration:underline}.net3 .nd.quiet{opacity:.5}.net3 .nd.quiet .lb{fill:#B7BFCD}
.tp-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.tp-act button{appearance:none;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#fff;font-weight:600;font-size:13px;font-family:inherit;padding:9px 14px;border-radius:999px;cursor:pointer;min-height:36px}
.tp-act .y{background:#FFD60A;color:#14161a;border-color:#FFD60A}.tp-in{flex:1 1 180px;min-width:0;padding:9px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;font-size:13px;font-family:inherit}`;
      document.head.append(st);
    }
    /* one-click actions inside the bot panel: approve, decline, task */
    const extras = (name) => {
      const bd = cap.querySelector('.tp-b'), G = gg();
      if (!bd || name === nick || !G || !G.today) return;
      const inf = ctx.info ? ctx.info(name) : null;
      const send = async (line, btn, label, after) => {
        let ok = false;
        try { await navigator.clipboard.writeText(line); ok = true; } catch (err) { try { const ta = document.createElement('textarea'); ta.value = line; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { ok = false; } }
        btn.textContent = ok ? 'Copied · paste at the bottom of the doc' : 'Copy blocked: ' + line;
        if (G.DOC) window.open(G.DOC, '_blank', 'noopener');
        setTimeout(() => { btn.textContent = label; if (after && ok) after(); }, ok ? 2200 : 6000);
      };
      const row = document.createElement('div'); row.className = 'tp-act';
      if (inf && inf.need) {
        const u = inf.need;
        [['Approve', 'Approved', 'y'], ['Decline', 'Declined', '']].forEach(([lab, verdict, cl]) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = lab; if (cl) b.className = cl;
          b.addEventListener('click', () => send(`${G.today()} | ANSWERED | ${u.bot || name} | ${verdict}: ${verdict === 'Approved' ? (u.rec || u.question) : u.question} | Nick`, b, lab, () => { window.__needsDone = window.__needsDone || {}; window.__needsDone[(u.bot || name) + '|' + u.question] = 1; last = ''; load(); }));
          row.append(b);
        });
      }
      const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'tp-in'; inp.placeholder = 'Give ' + name + ' a task'; inp.maxLength = 160; inp.setAttribute('aria-label', 'Task for ' + name);
      const tb = document.createElement('button'); tb.type = 'button'; tb.textContent = 'Copy task';
      const go = () => { const text = inp.value.replace(/\|/g, '/').replace(/\s+/g, ' ').trim(); if (!text) { inp.focus(); return; } send(`${G.today()} | TASK | ${name} | ${text} | Nick`, tb, 'Copy task', () => { inp.value = ''; }); };
      tb.addEventListener('click', go); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      row.append(inp, tb);
      const cp = bd.querySelector('.tp-copy'); if (cp) cp.before(row); else bd.append(row);
    };
    const nodes = S('g', {});
    let order = 0;
    const mk = (name, r, kind) => {
      const [x, y] = pos[name], k = clusterOf(name), lead = LEAD.has(name);
      const g = S('g', { class: 'nd' + (kind === 'nick' ? ' nick' : ''), transform: `translate(${x.toFixed(1)},${y.toFixed(1)})`, tabindex: '0', role: 'button', 'aria-label': `${name}, ${ROLE[name]}`, 'data-n': name });
      g.style.animationDelay = (calm ? 0 : 1.2 + order++ * 0.16).toFixed(2) + 's';
      const src = kind === 'nick' ? ctx.nickImg : ctx.img[name], lfg = k === 'lfg';
      g.append(S('circle', { r: r + 7, class: 'halo', fill: 'none', stroke: kind === 'nick' ? '#FFD60A' : COL[k], 'stroke-opacity': 0.55, 'stroke-width': 6, filter: `url(#gl${uid})` }));
      g.append(S('circle', { r: r + 3, fill: '#0A0F1B' }));
      g.append(S('circle', { r, fill: '#12151B' }));
      if (src) {
        const cid = 'tc' + Math.random().toString(36).slice(2, 8), cp = S('clipPath', { id: cid }); cp.append(S('circle', { r })); g.append(cp);
        g.append(S('image', { href: src, x: -r, y: -r, width: 2 * r, height: 2 * r, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#${cid})` }));
      } else g.append(S('text', { y: 5, 'text-anchor': 'middle', fill: '#fff', 'font-size': F13, 'font-weight': 700 }, name.split(' ').slice(0, 2).map((w) => w[0]).join('')));
      if (kind === 'nick') g.append(S('circle', { r: r + 1, class: 'nick-ring', fill: 'none', stroke: '#FFD60A', 'stroke-width': 2 }));
      else g.append(S('circle', { r: r + 0.5, fill: 'none', stroke: lfg ? '#EEF1F6' : COL[k], 'stroke-opacity': lfg ? 1 : 0.7, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }));
      g.append(S('circle', { r: r + 9, class: 'focus', fill: 'none' }));
      const inf = ctx.info ? ctx.info(name) : null;
      if (inf && inf.days !== null && inf.days !== undefined) { if (inf.days > 3) g.classList.add('stale'); g.append(S('circle', { cx: r * 0.72, cy: r * 0.72, r: 5, fill: inf.days > 3 ? '#FF9F43' : '#34C759', stroke: '#0A0F1B', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' })); }
      if (inf && inf.need) g.append(S('circle', { cx: r * 0.72, cy: -r * 0.72, r: 6, fill: '#fff', stroke: '#0A0F1B', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }));
      const nm = wrap(name, 16), ro = wrap(ROLE[name], 20), LH = F13 * 1.2, RH = F11 * 1.22, tall = nm.length * LH + ro.length * RH;
      let anchor = 'middle', lx = 0, y0;
      const upper = kind === 'nick' || name === cos || /^U/.test(qOf[name] || '');
      if (kind === 'nick') { y0 = r + 14 + LH * 0.5; }
      else if (lead) { const side = (qOf[name] === 'UL' || qOf[name] === 'LL') ? -1 : 1; anchor = side < 0 ? 'end' : 'start'; lx = side * (r + 14); y0 = -tall / 2 + LH * 0.85 + (/^U/.test(qOf[name]) ? 16 : -16); }
      else if (name === cos) { y0 = -(r + 10) - tall + LH; }
      else y0 = upper ? -(r + 12) - tall + LH * 0.9 : r + 12 + LH * 0.85;
      nm.forEach((t, i) => g.append(S('text', { x: lx, y: (y0 + i * LH).toFixed(1), 'text-anchor': anchor, class: 'lb', 'font-size': F13 }, t)));
      ro.forEach((t, i) => g.append(S('text', { x: lx, y: (y0 + nm.length * LH + (i + 0.1) * RH).toFixed(1), 'text-anchor': anchor, class: 'lr', 'font-size': F11 }, t)));
      const on = () => { svg.classList.add('hv'); g.classList.add('hot'); const c = clusterOf(name); for (const a of svg.querySelectorAll('.arc')) a.classList.toggle('hot', a.dataset.k === c); for (const n of svg.querySelectorAll('.nd')) if (clusterOf(n.dataset.n) === c || n.dataset.n === nick) n.classList.add('hot'); };
      const off = () => { svg.classList.remove('hv'); for (const n of svg.querySelectorAll('.hot')) n.classList.remove('hot'); };
      g.addEventListener('pointerenter', on); g.addEventListener('pointerleave', off); g.addEventListener('focus', on); g.addEventListener('blur', off);
      if (inf && inf.days !== null && inf.days !== undefined && inf.days >= 30) g.classList.add('quiet');
      g.addEventListener('click', () => { show(name); extras(name); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') setTimeout(() => extras(name), 0); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(name); } });
      nodes.append(g);
    };
    mk(nick, 48 * K, 'nick');
    mk(cos, 28 * K, 'bot');
    CL.forEach((c) => c.bots.forEach((b) => mk(b, (LEAD.has(b) ? 36 : 28) * K, 'bot')));
    /* cluster names, set outside each loop */
    const TT = { ops: [-330, -292], voice: [330, -292], qualoo: [-330, 300], lfg: [330, 300] };
    const botOrder = [cos].concat(CL.reduce((a, c) => a.concat(c.bots), []));
    /* cluster focus: click a cluster name to isolate it */
    const focusCluster = (k) => {
      window.__teamFocus = window.__teamFocus === k ? '' : k;
      const f = window.__teamFocus;
      svg.classList.toggle('fc', !!f);
      for (const n of svg.querySelectorAll('.nd')) n.classList.toggle('infc', !!f && (clusterOf(n.dataset.n) === f || n.dataset.n === nick));
      for (const a of svg.querySelectorAll('.arc')) a.classList.toggle('infc', !!f && a.dataset.k === f);
      for (const t of svg.querySelectorAll('.ct')) t.classList.toggle('on', !!f && t.dataset.k === f);
      if (!f) { cap.hidden = true; return; }
      const c = CL.find((x) => x.k === f);
      cap.replaceChildren();
      const E3 = (t, cl, x) => { const e = document.createElement(t); if (cl) e.className = cl; if (x !== undefined) e.textContent = x; return e; };
      const bd = E3('div', 'tp-b'), hd = E3('div', 'tp-h'); hd.append(E3('b', '', c.name), E3('span', 'tp-r', c.bots.length + ' bots'));
      bd.append(hd);
      c.bots.forEach((b) => { const i = ctx.info ? ctx.info(b) : null; bd.append(E3('div', 'tp-su', b + ' · ' + (i && i.text ? (i.num != null ? i.num + ' · ' : '') + i.text + ' · ' + i.when : 'no line yet'))); });
      const x = E3('button', 'tp-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => focusCluster(f));
      cap.append(bd, x); cap.hidden = false;
    };
    CL.forEach((c) => { const t = S('text', { x: C[0] + TT[c.k][0], y: C[1] + TT[c.k][1], 'text-anchor': 'middle', class: 'ct', fill: COL[c.k], 'font-size': F11, 'data-k': c.k, tabindex: '0', role: 'button', 'aria-label': c.name + ', focus this cluster' }, c.name.toUpperCase()); t.style.cursor = 'pointer'; t.addEventListener('click', () => focusCluster(c.k)); t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focusCluster(c.k); } }); nodes.append(t); });
    svg.append(nodes);

    /* since you last looked: changed lines since the last visit on this device */
    if (window.__teamChanged === undefined) {
      window.__teamChanged = [];
      let seen = {}; try { seen = JSON.parse(localStorage.getItem('cc_team_seen') || '{}'); } catch (e) { seen = {}; }
      const cur = {}, had = Object.keys(seen).length > 0;
      botOrder.forEach((n) => { const i = ctx.info ? ctx.info(n) : null; if (i && i.sig) { cur[n] = i.sig; if (had && seen[n] !== i.sig) window.__teamChanged.push(n); } });
      if (Object.keys(cur).length) { try { localStorage.setItem('cc_team_seen', JSON.stringify(cur)); } catch (e) { /* storage unavailable */ } }
    }
    const changed = window.__teamChanged || [];
    if (!calm) changed.forEach((n) => { const nd = svg.querySelector('.nd[data-n="' + n.replace(/"/g, '') + '"]'); if (!nd) return; const col = COL[clusterOf(n)] || '#FFD60A', r0 = LEAD.has(n) ? 36 * K : 28 * K; const ring = S('circle', { r: r0 + 4, fill: 'none', stroke: col, 'stroke-width': 2 }); ring.append(S('animate', { attributeName: 'r', values: `${r0 + 4};${r0 + 34}`, dur: '2.2s', repeatCount: '5' }), S('animate', { attributeName: 'opacity', values: '.9;0', dur: '2.2s', repeatCount: '5' })); nd.prepend(ring); });
    const quiet = botOrder.filter((n) => { const i = ctx.info ? ctx.info(n) : null; return i && i.days !== null && i.days !== undefined && i.days >= 30; });
    const strip = box.parentNode.querySelector('.tc-strip') || (() => { const d = document.createElement('div'); d.className = 'tc-strip'; box.before(d); return d; })();
    strip.replaceChildren();
    const parts = [];
    parts.push(changed.length ? changed.length + (changed.length === 1 ? ' bot' : ' bots') + ' updated since your last visit' : 'Nothing new since your last visit');
    if (ctx.waiting) parts.push(ctx.waiting + (ctx.waiting === 1 ? ' decision' : ' decisions') + ' waiting on you');
    if (quiet.length) parts.push(quiet.length + ' quiet for 30+ days');
    const sp = document.createElement('span'); sp.className = 'tc-t'; sp.textContent = parts.join(' · ');
    const sb = document.createElement('button'); sb.type = 'button'; sb.className = 'tc-btn';
    let si = -1; const lab = () => { sb.textContent = si < 0 ? 'Run standup' : si >= botOrder.length - 1 ? 'Finish standup' : 'Next · ' + (si + 2) + '/' + botOrder.length; };
    lab();
    sb.addEventListener('click', () => { si += 1; if (si >= botOrder.length) { si = -1; lab(); cap.hidden = true; window.__teamSel.name = ''; for (const n of svg.querySelectorAll('.nd')) n.classList.remove('sel'); return; } const nm = botOrder[si]; show(nm); extras(nm); lab(); });
    strip.append(sp, sb);
    box.append(svg);
    if (window.__teamFocus) { const k = window.__teamFocus; window.__teamFocus = ''; focusCluster(k); }
    else if (window.__teamSel.name) { show(window.__teamSel.name); extras(window.__teamSel.name); } else cap.hidden = true;
  };

const AV = { 'Chief of Staff':'chief-of-staff','Systems Lead':'systems-lead','Chief Health & Life Officer':'chief-health-life-officer','Social Media Manager':'social-media-manager','Newsletter Writer':'newsletter-writer','Product Marketer':'product-marketer','Qualoo Director Desk':'qualoo-director-desk','Qualoo Partner Research':'qualoo-partner-research','Qualoo Design Lead':'qualoo-design-lead','LFG Engineering Lead':'lfg-engineering-lead','Critiquito':'critiquito-lfg-design-lead','LFG Prototype Designer':'lfg-prototype-designer' };
const img = {}; Object.keys(AV).forEach((n) => { img[n] = 'assets/avatars/' + AV[n] + '.png'; });

/* narrow screens: stacked list instead of the figure */
const COLS = { ops: '#5EC8D8', voice: '#B8A6F2', qualoo: '#8FD66A', lfg: '#F08AB6' };
const GROUPS = [
  ['ops', 'Priorities & Ops', ['Systems Lead', 'Chief Health & Life Officer']],
  ['voice', 'Voice & Offers', ['Social Media Manager', 'Newsletter Writer', 'Product Marketer']],
  ['qualoo', 'Qualoo', ['Qualoo Director Desk', 'Qualoo Partner Research', 'Qualoo Design Lead']],
  ['lfg', 'LFG', ['LFG Engineering Lead', 'Critiquito', 'LFG Prototype Designer']]
];
const ROLES = { 'Chief of Staff': 'Single point of contact', 'Systems Lead': 'Builds the bot factory', 'Chief Health & Life Officer': 'Health and life', 'Social Media Manager': 'X and LinkedIn', 'Newsletter Writer': 'Web3Weekly and updates', 'Product Marketer': 'Positioning and messaging', 'Qualoo Director Desk': 'Education, AI and comms', 'Qualoo Partner Research': 'ISPs, networks, partners', 'Qualoo Design Lead': 'Visual system', 'LFG Engineering Lead': 'Builds LFG Founders', 'Critiquito': 'LFG design critique', 'LFG Prototype Designer': 'Prototypes' };
function drawStack(el, data) {
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const row = (n, col) => {
    const i = (data.bots && data.bots[n]) || null;
    const sub = i ? esc(i.text || '') + (i.num ? ' · ' + esc(i.num) : '') + (i.when ? ' · ' + esc(i.when) : '') : esc(ROLES[n] || '');
    return '<div class="sk-r" style="--c:' + col + '"><img src="' + (img[n] || 'assets/nick.png') + '" alt=""><div><b>' + esc(n) + '</b><span>' + sub + '</span></div></div>';
  };
  el.innerHTML = '<div class="sk"><div class="sk-top"><img src="assets/nick.png" alt=""><div><b>Nick</b><span>Founder' + (data.waiting ? ' · ' + data.waiting + ' decision' + (data.waiting === 1 ? '' : 's') + ' waiting' : '') + '</span></div></div>' +
    row('Chief of Staff', '#E8C468') +
    GROUPS.map((g) => '<h2 style="color:' + COLS[g[0]] + '">' + g[1] + '</h2>' + g[2].map((n) => row(n, COLS[g[0]])).join('')).join('') + '</div>';
}

const box = document.getElementById('team');
const stamp = document.getElementById('stamp');
let last = '';
const seoulDay = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(d || new Date());
const dayDiff = (iso) => Math.round((Date.parse(seoulDay() + 'T00:00:00Z') - Date.parse(iso + 'T00:00:00Z')) / 864e5);
const agoTxt = (n) => (n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + 'd ago');

/* password gate: data/status.enc.json is AES-GCM encrypted (PBKDF2-SHA256); nothing readable is served without the password */
const b64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
async function unlock(enc, pw) {
  try {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(enc.salt), iterations: enc.iter || 200000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.ct));
    return JSON.parse(new TextDecoder().decode(buf));
  } catch (e) { return null; }
}
function hideGate() { const g = document.getElementById('gate'); if (g) g.remove(); }
function showGate(enc, bad) {
  last = '';
  let g = document.getElementById('gate');
  if (g) { const m = g.querySelector('.gm'); if (m && bad) m.textContent = 'That password did not work.'; return; }
  g = document.createElement('div'); g.id = 'gate';
  g.style.cssText = 'position:fixed;inset:0;z-index:99;background:#0b0d12;display:flex;align-items:center;justify-content:center;padding:24px';
  g.innerHTML = '<form style="width:100%;max-width:320px;font:14px system-ui,sans-serif;color:#e8eaf0"><h1 style="font-size:18px;font-weight:600;margin:0 0 6px">Command Center</h1>' +
    '<p style="margin:0 0 16px;color:#aab0bd">Enter the password to continue.</p>' +
    '<label for="gp" style="display:block;margin-bottom:6px">Password</label>' +
    '<input id="gp" type="password" autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:1px solid #6b7385;background:#141821;color:#fff;font-size:16px">' +
    '<button type="submit" style="margin-top:12px;width:100%;padding:10px 12px;border:0;border-radius:8px;background:#E8C468;color:#14110a;font-size:15px;font-weight:600;cursor:pointer">Open</button>' +
    '<p class="gm" role="alert" style="min-height:20px;margin:10px 0 0;color:#ff9c9c">' + (bad ? 'That password did not work.' : '') + '</p></form>';
  document.body.appendChild(g);
  const f = g.querySelector('form'), inp = g.querySelector('#gp');
  inp.focus();
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = inp.value; if (!pw) return;
    const ok = await unlock(enc, pw);
    if (!ok) { g.querySelector('.gm').textContent = 'That password did not work.'; inp.select(); return; }
    try { sessionStorage.setItem('cc_pw', pw); } catch (er) {}
    load();
  });
}
async function load() {
  let data = { bots: {}, waiting: 0, week: 0 };
  try {
    const preview = new URLSearchParams(location.search).get('preview') === '1';
    if (preview) {
      const rp = await fetch('data/sample.json?t=' + Date.now(), { cache: 'no-store' });
      if (rp.ok) data = await rp.json();
    } else {
      const re = await fetch('data/status.enc.json?t=' + Date.now(), { cache: 'no-store' });
      if (re.ok) {
        const enc = await re.json();
        let pw = ''; try { pw = sessionStorage.getItem('cc_pw') || ''; } catch (e) {}
        const got = pw ? await unlock(enc, pw) : null;
        if (!got) { try { sessionStorage.removeItem('cc_pw'); } catch (e) {} showGate(enc, !!pw); return; }
        hideGate(); data = got;
      } else { const r = await fetch('data/status.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) data = await r.json(); }
    }
  } catch (e) {}
  window.G = { today: () => seoulDay(), DOC: data.doc || '' };
  const key = JSON.stringify(data);
  stamp.textContent = 'Refreshed ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Seoul' }) + ' Seoul time';
  const mode = innerWidth < 760 ? 's' : 'w';
  if (key + mode === last) return;
  last = key + mode;
  const answered = window.__needsDone || {};
  const info = (n) => {
    const b = data.bots && data.bots[n]; if (!b) return null;
    const days = b.date ? dayDiff(b.date) : null;
    let need = b.need || null; if (need && (dayDiff(need.date || seoulDay()) > 14 || answered[(need.bot || n) + '|' + need.question])) need = null;
    return { sig: b.sig || '', text: b.text || '', num: b.num != null ? b.num : null, days, when: days === null ? '' : agoTxt(days), need, su: b.su || null, task: b.task || null };
  };
  if (innerWidth < 760) { drawStack(box, Object.assign({}, data, { bots: Object.fromEntries(Object.keys(data.bots || {}).map((n) => [n, Object.assign({}, data.bots[n], { when: info(n).when })])) })); return; }
  drawTeamPencil(box, { nick: 'Nick', nickImg: 'assets/nick.png', img, waiting: Object.keys(data.bots || {}).filter((n) => info(n) && info(n).need).length, week: data.week || 0, info });
}
load();
setInterval(load, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });

addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(() => { if (last.slice(-1) !== (innerWidth < 760 ? 's' : 'w')) { last = ''; load(); } }, 200); });
