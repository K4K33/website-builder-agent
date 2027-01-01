// Etusivun loppu: kävijän yrityksen nimi ja ala tabletin näytöllä, ei verkkosivun pohjaa eikä kuvia. alku.js hakee tämän latauksen jälkeen. Nimi ja ala jäävät välilehden muistiin (sessionStorage) yhteyslomaketta varten, eikä mitään lähetetä.
const $ = s => document.querySelector(s), juuri = document.documentElement, naytto = $('.naytto'), kehys = $('.kehys'), alue = $('.alue'), rauha = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LAUSE = 'Teemme demon juuri sinun alasi mukaan.';
let muisti = {}; try { muisti = JSON.parse(sessionStorage.demo || '{}'); } catch { /* muisti estetty: sivu toimii ilman */ }
const muista = uusi => { Object.assign(muisti, uusi); try { sessionStorage.demo = JSON.stringify(muisti); } catch { /* sama */ } };

const aloita = () => {
  $('.oma').innerHTML = `<label class="vain-lukija" for="oma">Yrityksesi nimi</label><input id="oma" maxlength="80" autocomplete="organization" autocapitalize="words" spellcheck="false" enterkeyhint="next">`;
  $('.alat').innerHTML = `<label for="ala">Mikä alasi on?</label><input id="ala" maxlength="60" autocomplete="off" enterkeyhint="done">`;
  naytto.innerHTML = `<p class="n-iso"><b>${LAUSE}</b></p><p class="n-nimi"><b></b></p><p class="n-ala"><b></b></p><p class="n-lause"><b>${LAUSE}</b></p>`;
  const kentta = $('#oma'), alaKentta = $('#ala'), nimi = $('.n-nimi'), ala = $('.n-ala');

  // Suurin koko (cqw), jolla teksti mahtuu näytön leveyteen ja annettuun korkeuteen. Pitkä sana katkeaa vasta, kun koko olisi alle pienimmän.
  const mahduta = (tila, suurin, pienin, korkeus) => {
    const t = tila.firstChild, raja = korkeus / 100 * naytto.clientWidth, mahtuu = k => { tila.style.fontSize = k + 'cqw'; return t.scrollWidth <= t.clientWidth && t.offsetHeight <= raja; };
    let a = pienin, b = suurin; tila.classList.remove('katkeaa'); if (mahtuu(b)) return; if (!mahtuu(a)) { tila.classList.add('katkeaa'); if (mahtuu(a)) return; [a, b] = [a * .375, a]; }
    for (let i = 0; i < 7; i++) { const k = (a + b) / 2; if (mahtuu(k)) a = k; else b = k; } mahtuu(a);
  };
  const sovita = () => {
    const n = (muisti.nimi || '').trim(), a = (muisti.ala || '').trim();
    nimi.firstChild.textContent = n; ala.firstChild.textContent = a.charAt(0).toUpperCase() + a.slice(1); naytto.classList.toggle('alkoi', !!(n || a)); // ennen kirjoittamista lause täyttää näytön
    if (n) mahduta(nimi, 40, 8, 68); if (a) mahduta(ala, n ? 11 : 20, 5, n ? 29 : 60); // pelkkä ala saa olla isompi
  };
  kentta.value = muisti.nimi || ''; alaKentta.value = muisti.ala || '';
  for (const [k, avain] of [[kentta, 'nimi'], [alaKentta, 'ala']]) { k.addEventListener('input', () => { muista({ [avain]: k.value }); sovita(); }); k.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) k === kentta ? alaKentta.focus({ preventScroll: true }) : k.blur(); }); }
  sovita(); new ResizeObserver(sovita).observe(naytto); document.fonts.addEventListener('loadingdone', sovita);

  // Puhelimen näppäimistö: kentät siirtyvät ruudun yläreunaan ja koko tabletti niiden ja näppäimistön väliin, vaakatasossa kenttien viereen.
  const v = window.visualViewport; if (!v) return; let auki = false, kello, kohde = kentta; const reunat = e => e.getBoundingClientRect(), vieressa = () => reunat(alue).left > reunat(kentta).right;
  const paikka = () => { const f = auki && vieressa() && kohde.closest('.f'); return f ? reunat(f) : { top: reunat(kentta).top, bottom: reunat(alaKentta).bottom }; }; // allekkain kentät kulkevat yhdessä
  const kohdista = () => { // kentät näkyviin; näppäimistön sulkeuduttua pois valikon alta
    const k = paikka(), yla = auki ? v.offsetTop + 12 : $('.bar').offsetHeight + 12;
    const siirto = auki && vieressa() ? Math.max(0, k.bottom + 12 - v.offsetTop - v.height) || Math.min(0, k.top - yla) : auki ? k.top - yla : k.bottom > 0 ? Math.min(0, k.top - yla) : 0; if (Math.abs(siirto) > 6) scrollBy({ top: siirto, behavior: rauha ? 'auto' : 'smooth' });
  };
  const sijoita = () => {
    if (!auki) { kehys.style.transform = ''; return; }
    const p = reunat(kehys.parentNode), x = alue.offsetLeft, h = alue.offsetHeight, y = p.top + kehys.offsetTop + alue.offsetTop, yla = p.left + x > reunat(kentta).right ? v.offsetTop + 8 : paikka().bottom + 10, ala = v.offsetTop + v.height - 8, s = Math.min(1, Math.max(.2, (ala - yla) / h));
    kehys.style.transformOrigin = `${x + alue.offsetWidth / 2}px ${alue.offsetTop}px`; kehys.style.transform = `translateY(${Math.min(Math.max(y, yla), ala - h * s) - y}px) scale(${s})`;
  };
  const nappaimisto = () => { // 100lvh on aina ruudun suurin korkeus: osoitepalkki vie siitä alle 160 px, näppäimistö enemmän
    const a = document.activeElement, nyt = (a === kentta || a === alaKentta) && v.scale < 1.1 && kehys.offsetHeight - v.height > 160, vaihtui = nyt !== auki || nyt && a !== kohde; clearTimeout(kello); if (nyt) { kohde = a; kello = setTimeout(kohdista, 350); }
    if (vaihtui) { auki = nyt; juuri.classList.toggle('kirjoittaa', auki); kohdista(); } sijoita();
  };
  v.addEventListener('resize', nappaimisto); v.addEventListener('scroll', sijoita); addEventListener('scroll', () => { if (auki) sijoita(); }, { passive: true }); for (const k of [kentta, alaKentta]) { k.addEventListener('focus', nappaimisto); k.addEventListener('blur', () => setTimeout(nappaimisto)); }
};
document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'loppu.css', onload: aloita }));
