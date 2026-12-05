/* Kaurivo V10: valikko, tekstin paljastus (maski), vierityksestä ohjattu --p, muokattava hinnasto, lomake. Ei ulkoisia pyyntöjä. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];

  // valikko (mobiili)
  const btn = document.querySelector('.menu-btn'), sheet = document.querySelector('.sheet');
  if (btn && sheet) {
    const set = on => { sheet.classList.toggle('on', on); btn.setAttribute('aria-expanded', on); btn.textContent = on ? 'Sulje' : 'Valikko'; };
    btn.addEventListener('click', () => set(!sheet.classList.contains('on')));
    sheet.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  // tekstilohkot: sisältö kääritään .rvi-elementtiin, jota siirretään kiinteän maskin (.rvt) takaa
  $('[data-rv]').forEach(el => { if (/^(H1|H2|H3|P)$/.test(el.tagName) || (el.tagName === 'A' && !el.classList.contains('btn'))) { const w = document.createElement('span'); w.className = 'rvi'; while (el.firstChild) w.appendChild(el.firstChild); el.appendChild(w); el.classList.add('rvt'); } });
  // tekstin paljastus: ryhmän lapset porrastetaan indeksillä (<= 5 x 60 ms)
  $('[data-rvg]').forEach(g => $('[data-rv]', g).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 5))));
  const targets = $('[data-rv], .wipe');
  // clip-path-maskattu kohde ei näy IntersectionObserverille, joten mitataan itse (rAF-kevennetty)
  let pend = targets.slice();
  const reveal = () => { const vh = innerHeight; pend = pend.filter(e => { const r = e.getBoundingClientRect(); if (r.top < vh * .94 && r.bottom > 0) { e.classList.add('in'); return false; } return true; }); if (!pend.length) { removeEventListener('scroll', rq); removeEventListener('resize', rq); } };
  let rt = false; const rq = () => { if (!rt) { rt = true; requestAnimationFrame(() => { rt = false; reveal(); }); } };
  if (RM) targets.forEach(e => e.classList.add('in')); else { addEventListener('scroll', rq, { passive: true }); addEventListener('resize', rq); reveal(); }

  // --p suoraan vierityksestä (lineaarinen, ei tasoitusta)
  const prog = $('[data-prog]');
  if (prog.length) {
    let tick = false;
    const upd = () => { tick = false; const vh = innerHeight;
      for (const el of prog) { const r = el.getBoundingClientRect();
        const p = el.dataset.prog === 'stick' ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
        el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4)); } };
    const req = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    if (RM) prog.forEach(el => el.style.setProperty('--p', 1)); else { addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd(); }
  }

  // yläpalkki mukautuu taustaan: vaalea osio -> paperinsävy, tumma -> ink (läpinäkymätön)
  const top = document.querySelector('.top');
  if (top) {
    const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
    const tone = () => { for (let el = document.elementFromPoint(innerWidth / 2, 70); el && el !== document.documentElement; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor, m = c.match(/[\d.]+/g) || []; if (c !== 'rgba(0, 0, 0, 0)' && (m.length < 4 || +m[3] > .5)) { top.classList.toggle('light', lum(c) > .5); return; } } };
    let tt = false; const tq = () => { if (!tt) { tt = true; requestAnimationFrame(() => { tt = false; tone(); }); } };
    addEventListener('scroll', tq, { passive: true }); addEventListener('resize', tq); tone();
  }
  // muokattava hinta: Tab/napautus valitsee koko arvon
  $('.panel [contenteditable]').forEach(el => el.addEventListener('focus', () => { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }));

  // lomake: avaa valmiiksi täytetyn sähköpostiviestin (mitään ei lähetetä ennen kuin lähetät sen omasta sähköpostistasi)
  const f = document.querySelector('form.form');
  if (f) f.addEventListener('submit', e => { e.preventDefault();
    const v = n => (f.elements[n]?.value || '').trim();
    const body = `Nimi: ${v('nimi')}\nSähköposti: ${v('email')}\nYritys: ${v('yritys')}\nNykyinen verkkosivu: ${v('sivu') || '-'}\n\nKolme tärkeintä palvelua:\n${v('palvelut')}\n`;
    location.href = `mailto:hello@kaurivo.com?subject=${encodeURIComponent('Demopyyntö: ' + v('yritys'))}&body=${encodeURIComponent(body)}`; });
})();
