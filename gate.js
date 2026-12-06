/* Shared password gate. Same AES-GCM / PBKDF2 unlock as the team page.
   Preview (?preview=1) reads data/sample.json only and never touches the encrypted file. */
(function () {
  const b64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const seoulDay = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(d || new Date());
  function dayDiff(iso, todayIso) {
    const today = todayIso || seoulDay();
    const a = Date.parse(today + 'T00:00:00Z');
    const b = Date.parse(String(iso) + 'T00:00:00Z');
    if (!Number.isFinite(a) || !Number.isFinite(b)) return 9999;
    return Math.round((a - b) / 864e5);
  }
  const agoTxt = (n) => (n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + 'd ago');
  function kstWhen(iso) {
    const n = dayDiff(iso);
    if (n === 0) return 'Today, KST';
    if (n === 1) return 'Yesterday, KST';
    const label = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
    return label + ', KST';
  }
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
    let g = document.getElementById('gate');
    if (g) { const m = g.querySelector('.gm'); if (m && bad) m.textContent = 'That password did not work.'; return; }
    g = document.createElement('div'); g.id = 'gate'; g.className = 'gate';
    g.innerHTML = '<form><h1>Command Center</h1><p>Enter the password to continue.</p>' +
      '<label for="gp">Password</label><input id="gp" type="password" autocomplete="current-password">' +
      '<button type="submit">Open</button><p class="gm" role="alert">' + (bad ? 'That password did not work.' : '') + '</p></form>';
    document.body.appendChild(g);
    const inp = g.querySelector('#gp');
    inp.focus();
    g.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = inp.value; if (!pw) return;
      const ok = await unlock(enc, pw);
      if (!ok) { g.querySelector('.gm').textContent = 'That password did not work.'; inp.select(); return; }
      try { sessionStorage.setItem('cc_pw', pw); } catch (er) {}
      hideGate();
      tick();
    });
  }
  async function loadData() {
    const preview = new URLSearchParams(location.search).get('preview') === '1';
    if (preview) {
      const r = await fetch('data/sample.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return { __error: 'The sample file is missing.' };
      const data = await r.json();
      data.__preview = true;
      return data;
    }
    try {
      const re = await fetch('data/status.enc.json?t=' + Date.now(), { cache: 'no-store' });
      if (re.ok) {
        const enc = await re.json();
        if (enc && enc.ct) {
          let pw = ''; try { pw = sessionStorage.getItem('cc_pw') || ''; } catch (e) {}
          const got = pw ? await unlock(enc, pw) : null;
          if (!got) { try { sessionStorage.removeItem('cc_pw'); } catch (e) {} showGate(enc, !!pw); return null; }
          hideGate();
          return got;
        }
      }
    } catch (e) {}
    try {
      const r = await fetch('data/status.json?t=' + Date.now(), { cache: 'no-store' });
      if (r.ok) {
        const data = await r.json();
        if (data && data.locked) return null;
        return data;
      }
    } catch (e) {}
    return { __error: 'The board could not be loaded.' };
  }
  let render = function () {};
  async function tick() {
    const data = await loadData();
    if (!data) return;
    render(data);
  }
  function start(fn) {
    render = fn;
    tick();
    setInterval(() => { if (!document.hidden) tick(); }, 60000);
    document.addEventListener('visibilitychange', () => {
      document.body.classList.toggle('is-hidden', document.hidden);
      if (!document.hidden) tick();
    });
  }
  window.CC = { start, seoulDay, dayDiff, agoTxt, kstWhen };
})();
