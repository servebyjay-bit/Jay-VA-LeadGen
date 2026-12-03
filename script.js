/* ===== SAMPLE SPREADSHEETS =====
   Paste a Google Sheets link between the quotes for each project (same order as the cards).
   In Google Sheets: Share > "Anyone with the link" > Viewer, then copy the link
   (or File > Share > Publish to web). Leave '' to keep the fictional sample table. */
const SHEET_LINKS = [
  '', // 1. B2B Lead Database
  '', // 2. LinkedIn Prospect Research
  '', // 3. Business Contact Research
  '', // 4. Lead Qualification & Organization
];
function embedUrl(u) {
  const m = u.match(/docs\.google\.com\/spreadsheets\/d\/(e\/)?([\w-]+)/);
  if (!m) return u;
  if (/\/pubhtml|\/pub\?/.test(u)) return u.includes('widget=') ? u : u + (u.includes('?') ? '&' : '?') + 'widget=true&headers=false';
  return 'https://docs.google.com/spreadsheets/d/' + (m[1] || '') + m[2] + '/preview';
}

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

const PROJECTS = [["B2B Lead Database", "A demonstration prospect database featuring researched business owners and decision-makers, organized by name, company, job title, LinkedIn profile, website, and location.", "Name|Job Title|Company|LinkedIn|Website|Location", "Elena Marquez|Founder & CEO|Brightline Logistics|in/sample-01|brightlinelogistics.example|Cebu, PH\nDaniel Reyes|Managing Director|Northgate Realty|in/sample-02|northgaterealty.example|Davao, PH\nPriya Nair|Head of Sales|Cloudwell Software|in/sample-03|cloudwell.example|Singapore\nMarcus Lee|Co-Founder|Peak Fitness Studio|in/sample-04|peakfit.example|Sydney, AU\nSofia Alvarez|Marketing Director|GreenLeaf Foods|in/sample-05|greenleaffoods.example|Manila, PH\nTom Becker|Owner|Becker Dental Group|in/sample-06|beckerdental.example|Austin, US\nAisha Khan|VP Operations|Orbit Freight|in/sample-07|orbitfreight.example|Dubai, AE\nJames Ortega|CEO|Solis Solar|in/sample-08|solissolar.example|Phoenix, US"], ["LinkedIn Prospect Research", "A targeted research exercise identifying professionals based on job titles, industries, and geographical requirements.", "Name|Job Title|Industry|Location|Profile|Match", "Liam Carter|Founder|SaaS|London, UK|in/sample-11|High\nHannah Cruz|Chief Marketing Officer|E-commerce|Manila, PH|in/sample-12|High\nOmar Haddad|Head of Growth|Fintech|Dubai, AE|in/sample-13|Medium\nGrace Tan|Operations Director|Logistics|Singapore|in/sample-14|High\nNoah Fischer|Managing Partner|Consulting|Berlin, DE|in/sample-15|Low\nIsabel Santos|Co-Founder|Health Tech|Cebu, PH|in/sample-16|Medium\nRyan Walker|VP Sales|Real Estate|Toronto, CA|in/sample-17|High"], ["Business Contact Research", "A business research exercise collecting publicly available company information, websites, contact details, and source references.", "Company|Website|Business Email|Phone|Industry|Source", "Brightline Logistics|brightlinelogistics.example|hello@brightlinelogistics.example|+63 32 555 0101|Logistics|Company website\nNorthgate Realty|northgaterealty.example|info@northgaterealty.example|+63 82 555 0142|Real Estate|Google Maps\nCloudwell Software|cloudwell.example|team@cloudwell.example|+65 5555 0133|Software|Company website\nPeak Fitness Studio|peakfit.example|contact@peakfit.example|+61 2 5555 0119|Fitness|Google Maps\nGreenLeaf Foods|greenleaffoods.example|sales@greenleaffoods.example|+63 2 5555 0170|Food & Beverage|Company website\nBecker Dental Group|beckerdental.example|office@beckerdental.example|+1 512 555 0188|Healthcare|Google Maps"], ["Lead Qualification & Organization", "A sample lead management spreadsheet demonstrating categorization, data cleaning, qualification notes, and follow-up tracking.", "Company|Contact|Fit|Qualification Notes|Next Step|Follow-up", "Brightline Logistics|Elena Marquez|Hot|Matches industry, size, and region|Send intro email|Dec 09\nCloudwell Software|Priya Nair|Hot|Decision-maker; active hiring|Connect on LinkedIn|Dec 10\nOrbit Freight|Aisha Khan|Warm|Right industry; contact unconfirmed|Verify email|Dec 12\nPeak Fitness Studio|Marcus Lee|Warm|Small team; possible fit|Review website|Dec 13\nSolis Solar|James Ortega|Cold|Outside target region|Park for later|Jan 05\nGreenLeaf Foods|Sofia Alvarez|Warm|Needs budget confirmation|Send follow-up|Dec 16"]];
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const badge = v => ({Hot:'hot',High:'ok',Warm:'mid',Medium:'mid',Cold:'low',Low:'low'}[v]) ? `<em class="${({Hot:'hot',High:'ok',Warm:'mid',Medium:'mid',Cold:'low',Low:'low'})[v]}">${v}</em>` : esc(v);
const box = document.getElementById('projects');
PROJECTS.forEach((p, i) => {
  const cols = p[2].split('|'), rows = p[3].split('\n').map(r => r.split('|'));
  const L = cols.map((_, k) => String.fromCharCode(65 + k));
  const el = document.createElement('article');
  el.className = 'proj';
  el.innerHTML = `<div><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p>
    <input type="search" placeholder="Filter this sheet..." aria-label="Filter ${esc(p[0])}"></div>
    <div class="xl"><div class="xl-s" tabindex="0" role="region" aria-label="${esc(p[0])} sample spreadsheet"><table>
    <thead><tr><th></th>${L.map(l => `<th>${l}</th>`).join('')}</tr>
    <tr><th>1</th>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r, n) => `<tr data-t="${esc(r.join(' ').toLowerCase())}"><th>${n + 2}</th>${r.map(c => `<td>${badge(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div><div class="xl-t"><b>Sheet1</b><span>Sample data (fictional)</span></div></div>`;
  box.appendChild(el);
  const link = (SHEET_LINKS[i] || '').trim();
  if (link) {
    el.querySelector('.xl').innerHTML = `<iframe src="${esc(embedUrl(link))}" title="${esc(p[0])} spreadsheet" loading="lazy"></iframe><div class="xl-t"><b>Sheet1</b><a href="${esc(link)}" target="_blank" rel="noopener">Open full spreadsheet</a></div>`;
    el.querySelector('input').remove();
    return;
  }
  el.querySelector('input').addEventListener('input', e => {
    const q = e.target.value.toLowerCase().trim();
    el.querySelectorAll('tbody tr').forEach(tr => tr.hidden = q && !tr.dataset.t.includes(q));
  });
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