const btn = document.querySelector('.menu-btn');
const links = document.getElementById('links');
btn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
});
links.addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    links.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }
});
document.getElementById('yr').textContent = new Date().getFullYear();

/* ===== SAMPLE WORK SPREADSHEETS (LIVE FROM GOOGLE SHEETS) =====
   Paste your Google Sheets link between the quotes below, one per card (same order as the cards).
   The card then shows your sheet live, in the same spreadsheet design. Edit the sheet in Google and
   the website updates the next time it is opened.
   In Google Sheets: Share > General access > "Anyone with the link" > Viewer, then copy the link.
   (A "Publish to web" link also works.) Row 1 of your sheet is used as the column headings.
   Leave a link empty ('') to keep the fictional sample table written in index.html. */
const SHEET_LINKS = [
  'https://docs.google.com/spreadsheets/d/1T5Pe6_eDd25-eybk5fPw0fK-sT5HnJvugTRfWlOiIPk/edit?usp=sharing', // Card 1: B2B Lead Database
  'https://docs.google.com/spreadsheets/d/1T5Pe6_eDd25-eybk5fPw0fK-sT5HnJvugTRfWlOiIPk/edit?usp=sharing', // Card 2: LinkedIn Prospect Research
  'https://docs.google.com/spreadsheets/d/1T5Pe6_eDd25-eybk5fPw0fK-sT5HnJvugTRfWlOiIPk/edit?usp=sharing', // Card 3: Business Contact Research
  'https://docs.google.com/spreadsheets/d/1T5Pe6_eDd25-eybk5fPw0fK-sT5HnJvugTRfWlOiIPk/edit?usp=sharing', // Card 4: Lead Qualification & Organization
];

const BADGES = new Map(Object.entries({ Hot: 'hot', High: 'ok', Warm: 'mid', Medium: 'mid', Cold: 'low', Low: 'low' }));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cellHtml = v => BADGES.has(v) ? `<em class="${BADGES.get(v)}">${esc(v)}</em>` : esc(v);
const colName = n => { let s = ''; for (n++; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };

function sheetInfo(u) {
  const m = u.match(/spreadsheets\/d\/(e\/)?([\w-]+)/);
  if (!m) return null;
  return { pub: !!m[1], id: m[2], gid: (u.match(/[#?&]gid=(\d+)/) || [])[1] };
}
function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); f = ''; rows.push(row); row = []; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
}
/* 1st try: CSV download. 2nd try: Google's script-tag (JSONP) feed, which also works where fetch is blocked. */
async function getRowsCSV(s) {
  const g = s.gid ? `&gid=${s.gid}` : '';
  const urls = s.pub
    ? [`https://docs.google.com/spreadsheets/d/e/${s.id}/pub?output=csv${g}`]
    : [`https://docs.google.com/spreadsheets/d/${s.id}/gviz/tq?tqx=out:csv${g}`, `https://docs.google.com/spreadsheets/d/${s.id}/export?format=csv${g}`];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      const text = await res.text();
      if (res.ok && !/^\s*</.test(text)) return parseCSV(text);
    } catch (e) { /* try the next way */ }
  }
  throw new Error('CSV not available');
}
function getRowsJSONP(s) {
  return new Promise((resolve, reject) => {
    if (s.pub) return reject(new Error('Published links use CSV'));
    const cb = '__sheet' + Math.random().toString(36).slice(2);
    const sc = document.createElement('script');
    const done = () => { delete window[cb]; sc.remove(); };
    window[cb] = d => {
      done();
      if (!d || d.status !== 'ok') return reject(new Error('Sheet is not public'));
      const t = d.table, v = c => c == null ? '' : String(c.f != null ? c.f : (c.v != null ? c.v : ''));
      resolve([t.cols.map(c => c.label || ''), ...t.rows.map(r => t.cols.map((_, k) => v(r.c[k])))]);
    };
    sc.onerror = () => { done(); reject(new Error('Could not reach Google')); };
    sc.src = `https://docs.google.com/spreadsheets/d/${s.id}/gviz/tq?headers=1&tqx=responseHandler:${cb}` + (s.gid ? `&gid=${s.gid}` : '');
    document.head.appendChild(sc);
  });
}
async function loadSheet(el, link) {
  const s = sheetInfo(link);
  const label = el.querySelector('.xl-t span');
  if (!s) { console.warn('Not a Google Sheets link:', link); return; }
  label.textContent = 'Loading sheet...';
  try {
    let rows;
    try { rows = await getRowsCSV(s); } catch (e) { rows = await getRowsJSONP(s); }
    rows = rows.filter(r => r.some(c => String(c).trim() !== ''));
    if (!rows.length) throw new Error('Sheet is empty');
    const width = Math.max(...rows.map(r => r.reduce((w, c, k) => String(c).trim() !== '' ? k + 1 : w, 0)));
    const fit = r => Array.from({ length: width }, (_, k) => String(r[k] || '').trim());
    const head = fit(rows[0]), body = rows.slice(1, 501).map(fit);
    el.querySelector('table').innerHTML =
      `<thead><tr><th></th>${head.map((_, k) => `<th>${colName(k)}</th>`).join('')}</tr>` +
      `<tr><th>1</th>${head.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>` +
      `<tbody>${body.map((r, n) => `<tr><th>${n + 2}</th>${r.map(c => `<td>${cellHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    label.outerHTML = `<a href="${esc(link)}" target="_blank" rel="noopener">Open full spreadsheet</a>`;
    el.querySelector('.xl-s').setAttribute('aria-label', el.querySelector('h3').textContent + ' spreadsheet');
  } catch (err) {
    label.textContent = 'Sample data (fictional)';
    console.warn('Could not load the Google Sheet for "' + el.querySelector('h3').textContent + '". Check that sharing is set to "Anyone with the link" (Viewer). Showing the sample table instead.', err);
  }
}
document.querySelectorAll('#projects .proj').forEach((el, i) => {
  el.querySelector('input').addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    el.querySelectorAll('tbody tr').forEach(tr => {
      const t = [...tr.querySelectorAll('td')].map(td => td.textContent).join(' ').toLowerCase();
      tr.hidden = !!q && !t.includes(q);
    });
  });
  const link = (SHEET_LINKS[i] || '').trim();
  if (link) loadSheet(el, link);
});

/* soft scroll reveal */
(() => {
  const sel = 'section:not(.hero) h2, .sub, .prose > *, .sheet, .record, .trust li, article, .steps li, .proj, .tools li, .faq details, .note, .req, .cinfo, .skills > div, .stack li, .stack-h, .goal, .cgrid > div:first-child > p';
  const els = [...document.querySelectorAll(sel)];
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  const seen = new Map();
  els.forEach(el => {
    const p = el.parentElement, n = seen.get(p) || 0;
    seen.set(p, n + 1);
    el.classList.add('rv');
    el.style.transitionDelay = Math.min(n, 5) * 70 + 'ms';
    io.observe(el);
  });
})();
/* interest form -> Calendly (name, email and note are pre-filled) */
const CALENDLY = 'https://calendly.com/getintouchwithjay/quick-discovery-call';
document.getElementById('req').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const q = new URLSearchParams({ name: f.get('name').trim(), email: f.get('email').trim() });
  const note = (f.get('notes') || '').trim();
  if (note) q.set('a1', note);
  const url = CALENDLY + '?' + q.toString();
  const w = window.open(url, '_blank');
  if (w) w.opener = null; else location.href = url;
});
/* smooth FAQ accordion */
document.querySelectorAll('.faq details').forEach(d => {
  const s = d.querySelector('summary'), p = d.querySelector('p');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let anim = null, isOpen = d.open;
  d.classList.toggle('is-open', isOpen);
  s.addEventListener('click', e => {
    e.preventDefault();
    if (reduce.matches) { d.open = !d.open; d.classList.toggle('is-open', d.open); return; }
    const from = d.offsetHeight;
    if (anim) anim.cancel();
    isOpen = !isOpen;
    d.classList.toggle('is-open', isOpen);
    d.style.overflow = 'hidden';
    let to;
    if (isOpen) {
      d.open = true;
      to = d.offsetHeight;
      p.animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 420, delay: 70, easing: 'ease-out', fill: 'backwards' });
    } else {
      to = s.offsetHeight + (d.offsetHeight - d.clientHeight);
    }
    const open = isOpen;
    anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 420, easing: 'cubic-bezier(.22,.8,.2,1)' });
    anim.onfinish = () => { d.open = open; d.style.overflow = ''; anim = null; };
  });
});