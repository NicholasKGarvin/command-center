/* Archive. Completed is the default. Each item keeps its Done or Killed tag. */
(function () {
  const COLOR = { 'true-north': '#7EB6FF', 'qualoo-education': '#8FD66A', 'qualoo-admin': '#8FD66A', 'qualoo-workstream': '#8FD66A', 'lfg': '#F08AB6', 'web3-weekly': '#B8A6F2', 'personal': '#C9B6FF', 'other': '#C9CDD4' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function itemHtml(p) {
    const col = COLOR[p.cluster] || '#C9CDD4';
    const tag = p.tag || p.status;
    return `<article class="card archive-item" id="${slug(p.name)}" style="animation-delay:40ms">
      <div class="row-top"><i class="dot" style="background:${col}"></i><h2 class="item-name">${esc(p.name)}</h2><span class="status">${esc(tag)}</span></div>
      ${p.next ? `<p>${esc(p.next)}</p>` : ''}
      <p class="meta">${esc(p.brand || '')}${p.date ? ' · ' + esc(CC.kstWhen(p.date)) : ''}</p>
    </article>`;
  }

  function render(data) {
    const root = document.getElementById('app');
    if (data.__error) { root.innerHTML = `<p class="empty">${esc(data.__error)}</p>`; return; }
    const key = JSON.stringify(data) + location.hash;
    if (key === render.last) return;
    render.last = key;
    const items = data.archive || [];
    const done = items.filter((p) => (p.tag || p.status) === 'Done');
    const killed = items.filter((p) => (p.tag || p.status) === 'Killed');
    const start = location.hash === '#killed' ? 1 : 0;
    const list = (rows, empty) => rows.length ? rows.map(itemHtml).join('') : `<p class="empty">${empty}</p>`;
    root.innerHTML = `
      ${data.__preview ? '<p class="banner">Sample data · not the live board</p>' : ''}
      <h1>Archive</h1>
      <div class="seg" role="tablist" data-on="${start}" style="max-width:360px;margin:16px 0">
        <span class="seg-glider" aria-hidden="true"></span>
        <button type="button" role="tab" id="tab-done" aria-selected="${start === 0 ? 'true' : 'false'}" aria-controls="panel-done">Completed${done.length ? ' · ' + done.length : ''}</button>
        <button type="button" role="tab" id="tab-killed" aria-selected="${start === 1 ? 'true' : 'false'}" aria-controls="panel-killed" tabindex="${start === 1 ? '0' : '-1'}">Killed${killed.length ? ' · ' + killed.length : ''}</button>
      </div>
      <div id="panel-done" role="tabpanel" aria-labelledby="tab-done" class="stack" ${start === 1 ? 'hidden' : ''}>${list(done, 'Nothing completed.')}</div>
      <div id="panel-killed" role="tabpanel" aria-labelledby="tab-killed" class="stack" ${start === 0 ? 'hidden' : ''}>${list(killed, 'Nothing killed.')}</div>`;
    const seg = root.querySelector('.seg');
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
      history.replaceState(null, '', i === 1 ? '#killed' : '#completed');
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
    seg.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const cur = Number(seg.dataset.on) || 0;
      const dest = e.key === 'ArrowRight' ? (cur + 1) % 2 : (cur - 1 + 2) % 2;
      select(dest); tabs[dest].focus();
    });
    if (location.hash && location.hash !== '#killed' && location.hash !== '#completed') {
      const el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView();
    }
  }
  function boot() { if (boot.done) return; boot.done = true; CC.start(render); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
