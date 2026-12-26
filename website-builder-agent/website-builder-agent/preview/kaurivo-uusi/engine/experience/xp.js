// Vierityskokemus (moduuli H, 8.12.2026). Klassinen skripti, ei riippuvuuksia, ei brändin sanoja.
// Merkinnät sivulla:
//   [data-xp="rise|mask|lines"]  paljastuu kerran, kun se tulee näkyviin, ja jää valmiiksi (luokka xp-in, ei poisteta koskaan)
//   [data-xp-line] > .xp-fill + [data-xp-step]  pystyaikajana: viiva täyttyy kerran vaiheiden mukana eikä tyhjene
//     (merkintä data-depicts="eteneminen: …" viivassa; omistaja 9.12.: täyttyvä viiva kertoo, missä vaiheessa kävijä on)
//   [data-count-from="300"]  luku laskee kerran (2 s) HTML:ssä olevaan lopulliseen arvoon
//   [data-intro] svg [data-intro-mark] + [data-logo] svg  logo piirtyy, täyttyy, lentää yläpalkin logoon ja vaihtuu siihen;
//     laskeutumiskohtaan kultainen rengas ja kipinät (logon K tiivistyy yläpalkkiin)
//   Jokainen liike kuvaa jotain: data-depicts="kuva|sivu|muutos|teksti|logo: mitä" elementissä tai sen esivanhemmassa (experience.test k).
//   body[data-bar-flip] + [data-tone=light]  html.xp-bar-light, kun vaalea osio on yläpalkin kohdalla
// <head>-skripti lisää html.xp-js (ei reduced motionilla) ja html.xp-intro: aina kun sivu ladataan sivuston ulkopuolelta tai
// uudelleen (ei, kun kävijä palaa etusivulle sivuston sisältä); ?intro=1 pakottaa introon testiä varten.
// Päätös 9.12., kun document.referrer puuttuu (Referrer-Policy: no-referrer, selain tyhjentää sen, osoite kirjoitettu,
// kirjanmerkki): intro näytetään, paitsi jos tämä skripti merkitsi juuri sisäisen linkin klikkauksen (sessionStorage
// 'xp-nav', aikaleima, kertakäyttöinen, voimassa 10 s). Muuten intro toistuisi jokaisella sisäisellä siirtymällä
// sivustolla, jonka referrer-käytäntö on tiukka, ja se on kävijälle haitta. Head-skripti lukee ja poistaa merkin
// jokaisella latauksella, joten myöhempi uusi saapuminen samassa välilehdessä näyttää intron taas.
(() => {
  const H = document.documentElement, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { sessionStorage.removeItem('xp-nav'); } catch (_) {} // myös sivuilla ilman introa: vanha merkki ei jää odottamaan
  // sisäinen siirtymä: tavallinen klikkaus saman sivuston toiselle sivulle (ei uutta välilehteä, ei pelkkää #-ankkuria)
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    try { sessionStorage.setItem('xp-nav', String(Date.now())); } catch (_) {} }, true);
  // [data-card-fx]: kosketusnäytöllä napautus vaihtaa kortin tilan; linkkikortissa napautus avaa linkin eikä vaihda tilaa
  if (matchMedia('(hover: none)').matches) addEventListener('click', e => { const c = e.target.closest?.('[data-card-fx]'); if (c && !c.closest('a[href]') && !c.querySelector('a[href]')) c.classList.toggle('is-fx'); });
  // laskeutumisen rengas ja kipinät yläpalkin logon kohdalle (b = laskeutumislaatikko, keskipiste cx, cy)
  const burstAt = (logo, b, why) => { const host = logo.closest('[data-logo]'), hr = host.getBoundingClientRect(), B = 700, box = document.createElement('span');
    box.className = 'xp-burst'; box.setAttribute('aria-hidden', 'true'); box.setAttribute('data-motion-exception', why); box.setAttribute('data-depicts', 'logo: logon K tiivistyy yläpalkkiin');
    box.style.left = (b.cx - hr.left) + 'px'; box.style.top = (b.cy - hr.top) + 'px'; host.append(box);
    const ring = document.createElement('i'); ring.className = 'xp-ring'; box.append(ring);
    ring.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(7)', opacity: 0 }], { duration: B, easing: 'cubic-bezier(.1,.7,.2,1)' });
    for (let i = 0; i < 14; i++) { const sp = document.createElement('i'); sp.className = 'xp-spark'; box.append(sp);
      const rot = i / 14 * 360 + Math.random() * 12, dist = 26 + Math.random() * 40;
      sp.animate([{ transform: `rotate(${rot}deg) translateY(0)`, opacity: 1 }, { transform: `rotate(${rot}deg) translateY(-${dist}px) scaleY(.2)`, opacity: 0 }], { duration: B - 60, easing: 'cubic-bezier(.1,.7,.2,1)', fill: 'forwards' }); }
    setTimeout(() => box.remove(), B + 50); };

  // signature-tyyppi scrub (kierros 13): tila lasketaan aina scrollY:stä (ei aikaa, ei vierityksen kaappausta, ei palautusvirhettä).
  // Sijainti etenee lineaarisesti ja koko pienenee ease-outilla, joten merkki ei osu alla olevaan tekstiin. Rengas soi kerran,
  // kun edistyminen saavuttaa 1 alaspäin vieritettäessä; ylös vieritys palauttaa merkin (data-motion-exception="scrub").
  const sc = document.querySelector('[data-scrub]'), sk = sc && sc.querySelector('svg'), slogo = document.querySelector('[data-logo] svg');
  if (sc && sk && slogo && !rm && H.classList.contains('xp-js')) {
    let g = null, prev = null, fired = false, sq = false;
    const measure = () => { const y = scrollY; sk.style.cssText = ''; H.classList.remove('xp-landed');
      const r = sk.getBoundingClientRect(), sr = sc.getBoundingClientRect(), l = slogo.getBoundingClientRect(), barB = (document.querySelector('[role="banner"]') || sc).getBoundingClientRect().bottom;
      g = { x: r.left, y: r.top + y, w: r.width, h: r.height, l, phase: Math.max(1, Math.min(innerHeight * 1.5, sr.bottom + y - barB)) };
      Object.assign(sk.style, { position: 'fixed', left: g.x + 'px', top: '0px', width: g.w + 'px', height: g.h + 'px' }); };
    const frame = () => { sq = false; if (!g) measure(); g.l = slogo.getBoundingClientRect(); const p = Math.min(1, Math.max(0, scrollY / g.phase)), e = 1 - Math.pow(1 - p, 2);
      const s = 1 + (g.l.width / g.w - 1) * e, tx = (g.l.left - g.x) * p, ty = g.y + (g.l.top - g.y) * p;
      sk.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
      H.classList.toggle('xp-landed', p >= 1);
      if (p >= 1 && prev !== null && prev < 1 && !fired) { fired = true; burstAt(slogo, { cx: g.l.left + g.l.width / 2, cy: g.l.top + g.l.height / 2 }, 'scrub'); }
      prev = p; window.__scrub = { p, phase: g.phase, fired }; };
    const req = () => { if (!sq) { sq = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', () => { g = null; req(); });
    frame();
  }
  const els = [...document.querySelectorAll('[data-xp]')];
  const steps = [...document.querySelectorAll('[data-xp-step]')];
  const lines = [...document.querySelectorAll('[data-xp-line]')].map(l => ({ l, fill: l.querySelector('.xp-fill'), max: 0 }));
  const counts = [...document.querySelectorAll('[data-count-from]')];
  let started = false;
  // kierros 4: paljastus odottaa, että elementin kuvat ovat ladattu ja purettu (ei tyhjää kehystä nousuun); virhe ei jumita
  const imgsOf = e => e.tagName === 'IMG' ? [e] : [...e.querySelectorAll('img')];
  const show = e => { if (e.classList.contains('xp-in') || e.dataset.xpWait) return;
    const wait = imgsOf(e).filter(i => !i.complete); if (!wait.length) { e.classList.add('xp-in'); return; }
    e.dataset.xpWait = '1'; wait.forEach(i => { i.loading = 'eager'; });
    Promise.all(wait.map(i => new Promise(ok => { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); }).then(() => i.decode?.().catch(() => {}))))
      .then(() => { delete e.dataset.xpWait; e.classList.add('xp-in'); }); };
  // laiskat kuvat latautumaan jo 1,5 ruutua ennen paljastusta, ettei nopea vieritys ehdi kuvan edelle
  const warm = vh => { for (const e of els) if (!e.classList.contains('xp-in')) { const r = e.getBoundingClientRect(); if (r.top < vh * 2.5) imgsOf(e).forEach(i => { if (i.loading === 'lazy') i.loading = 'eager'; }); } };
  if (rm || !H.classList.contains('xp-js')) { els.forEach(show); steps.forEach(show); }
  // luku lähtöarvoon vain, jos se lasketaan
  const finals = counts.map(c => c.textContent);
  if (!rm && H.classList.contains('xp-js')) counts.forEach(c => { c.textContent = c.dataset.countFrom; });
  const fmt = (n, like) => like.includes(' ') || like.includes(' ') ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n);
  const count = (c, i) => { if (c.dataset.counted) return; c.dataset.counted = 1; const to = parseInt(finals[i].replace(/\D/g, ''), 10), from = +c.dataset.countFrom, t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 2000), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); c.textContent = k < 1 ? fmt(v, finals[i]) : finals[i]; if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f); };
  const tick = () => {
    if (!started) return; const vh = innerHeight; warm(vh);
    for (const e of els) if (!e.classList.contains('xp-in')) { const r = e.getBoundingClientRect(); if (r.top < vh && (r.bottom > 0 || r.top < 0)) show(e); }
    for (const L of lines) { const lr = L.l.getBoundingClientRect(), still = rm || !H.classList.contains('xp-js');
      for (const s of L.l.querySelectorAll('[data-xp-step]')) { const r = s.getBoundingClientRect(); if (still || r.top < vh * .8) { show(s); L.max = Math.max(L.max, r.top - lr.top + r.height * .5); } }
      if (L.fill) L.fill.style.setProperty('--xp-h', Math.min(L.max, lr.height) + 'px'); }
    counts.forEach((c, i) => { const r = c.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) { if (rm || !H.classList.contains('xp-js')) return; count(c, i); } });
  };
  let q = false; const onScroll = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; tick(); flip(); }); } };
  // yläpalkki tummaksi tekstiksi vaalean osion kohdalla
  const bar = document.querySelector('[role="banner"]'), lights = document.body.hasAttribute('data-bar-flip') ? [...document.querySelectorAll('[data-tone="light"]')] : [];
  const flip = () => { if (!bar || !lights.length) return; const y = bar.getBoundingClientRect().height / 2; H.classList.toggle('xp-bar-light', lights.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; })); };
  const begin = () => { if (started) return; started = true; H.classList.remove('xp-intro'); window.__intro = { phase: 'done' }; tick(); flip(); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  flip();

  // intro
  const it = document.querySelector('[data-intro]'), k = it && it.querySelector('svg'), marks = it ? [...it.querySelectorAll('[data-intro-mark]')] : [];
  const logo = document.querySelector('[data-logo] svg');
  if (!it || !H.classList.contains('xp-intro') || rm || !k || !logo || !k.animate) { begin(); return; }
  window.__intro = { phase: 'running' };
  // kierros 11: uudelleenlatauksessa selaimen palauttama vierityskohta ei ole kävijän vieritys eikä saa ohittaa introa
  try { history.scrollRestoration = 'manual'; } catch (_) {} if (scrollY) scrollTo(0, 0);
  // kierros 4: intro väistyy heti, kun kävijä vierittää tai painaa näppäintä; vieritetty sisältö ei jää paljastumatta
  const skip = () => { if (started) return; ['wheel', 'touchmove', 'keydown', 'scroll'].forEach(t => removeEventListener(t, skip));
    it.getAnimations({ subtree: true }).forEach(a => a.finish()); it.style.display = 'none'; begin(); };
  ['wheel', 'touchmove', 'keydown', 'scroll'].forEach(t => addEventListener(t, skip, { passive: true }));
  // laskeutuminen: kultainen rengas ja kipinät yläpalkin logon kohdalla (omistaja 9.12.); data-depicts kertoo, mitä ne kuvaavat
  const burst = b => burstAt(logo, b, 'intro');
  const D = +it.dataset.draw || 1400, F = +it.dataset.fly || 800;
  const box = list => { const rs = list.map(e => e.getBoundingClientRect()); const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)), r = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom)); return { l, t, w: r - l, h: b - t, cx: (l + r) / 2, cy: (t + b) / 2 }; };
  const ink = getComputedStyle(marks[0]).stroke;
  marks.forEach(m => { m.animate([{ strokeDashoffset: 1900 }, { strokeDashoffset: 0 }], { duration: D, delay: 100, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' });
    m.animate([{ fill: 'transparent', stroke: ink }, { fill: ink, stroke: 'transparent' }], { duration: 600, delay: D - 200 + 100, easing: 'ease', fill: 'forwards' }); });
  setTimeout(() => { if (started) return;
    const a = box(marks), b = box([...logo.querySelectorAll('path')]), kr = k.getBoundingClientRect(), s = b.w / a.w;
    k.style.transformOrigin = `${a.cx - kr.left}px ${a.cy - kr.top}px`;
    const tx = b.cx - a.cx, ty = b.cy - a.cy;
    it.animate([{ backgroundColor: getComputedStyle(it).backgroundColor }, { backgroundColor: 'transparent' }], { duration: F * .9, easing: 'ease-in-out', fill: 'forwards' });
    const fl = k.animate([{ transform: 'none' }, { transform: `translate(${tx * .9}px,${ty * .9}px) scale(${s * 1.35})`, offset: .8 }, { transform: `translate(${tx}px,${ty}px) scale(${s})` }], { duration: F, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    fl.onfinish = () => requestAnimationFrame(() => { if (started) return; // yksi ruutu loppuasennossa, sitten vaihto oikeaan logoon
      H.classList.remove('xp-intro'); it.style.display = 'none';
      burst(b);
      begin();
    });
  }, D + 500);
})();
