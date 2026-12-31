// Etusivun loppu: kävijän yrityksen nimi ja ala tabletin näytöllä. alku.js hakee tämän latauksen jälkeen. Nimi ja ala jäävät välilehden muistiin (sessionStorage) yhteyslomaketta varten, eikä mitään lähetetä.
const $ = s => document.querySelector(s), juuri = document.documentElement, naytto = $('.naytto'), kehys = $('.kehys'), alue = $('.alue'), rauha = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ALAT = { // näkyvä nimi, nimen fontti ja suurin koko (cqw), kuvat
  ravintola: ['Ravintola', '600 40px Fraunces', 25, ['ai/kuura-ikkunapoyta']], kampaamo: ['Kampaamo', '600 40px "Familjen Grotesk"', 29, ['kortti/siru-pesu']], remontti: ['Remontti', '700 40px "Barlow Condensed"', 31, ['ai/sauma-ennen', 'ai/sauma-jalkeen']],
  muu: ['Muu ala', '700 40px NewTitle', 40, []] }; // ei minkään alan kuvaa: nimi isona ja kävijän kirjoittama ala sen alla
let muisti = {}; try { muisti = JSON.parse(sessionStorage.demo || '{}'); } catch { /* muisti estetty: sivu toimii ilman */ }
const muista = uusi => { Object.assign(muisti, uusi); try { sessionStorage.demo = JSON.stringify(muisti); } catch { /* sama */ } };

const aloita = () => {
  $('.oma').innerHTML = `<label class="vain-lukija" for="oma">Yrityksesi nimi</label><input id="oma" maxlength="80" autocomplete="organization" autocapitalize="words" spellcheck="false" enterkeyhint="done">`;
  $('.alat').innerHTML = `<span role="radiogroup" aria-label="Yrityksesi ala">${Object.entries(ALAT).map(([a, [nimi]]) => `<span class="ala"><input class="vain-lukija" type="radio" name="ala" id="ala-${a}" value="${a}"><label class="btn" for="ala-${a}">${nimi}</label></span>`).join('')}</span><span class="kysy"><span><span class="f"><label for="muu">Mikä alasi on?</label><input id="muu" maxlength="60" autocomplete="off" enterkeyhint="done"></span></span></span>`;
  naytto.innerHTML = '<i class="n-palkki"></i><i class="n-rivit"></i><div class="n-kuva"><i class="n-viiva"></i></div><div class="n-nappi"></div><div class="n-nimi"><span><b></b></span></div><div class="n-ala"><span><b></b></span></div>';
  const kentta = $('#oma'), kuva = $('.n-kuva'), nappi = $('.n-nappi'), nimi = $('.n-nimi'), teksti = $('.n-nimi b'), alaKentta = $('#muu'), alaTila = $('.n-ala'), alaTeksti = $('.n-ala b'), tekstit = [teksti, alaTeksti]; let vuoro = 0;

  // Suurin koko, jolla teksti mahtuu paikkaansa. Pitkä sana katkeaa vasta, kun koko olisi alle pienimmän (cqw).
  const mahduta = (tila, t, pienin, suurin) => {
    const mahtuu = k => { tila.style.fontSize = k + 'cqw'; return t.scrollWidth <= t.clientWidth && t.offsetHeight <= tila.clientHeight; };
    let a = pienin, b = suurin; tila.classList.remove('katkeaa'); if (mahtuu(b)) return; if (!mahtuu(a)) { tila.classList.add('katkeaa'); if (mahtuu(a)) return; [a, b] = [a * .375, a]; }
    for (let i = 0; i < 7; i++) { const k = (a + b) / 2; if (mahtuu(k)) a = k; else b = k; } mahtuu(a);
  };
  const sovita = () => {
    teksti.textContent = (muisti.nimi || '').trim() || 'Yrityksesi nimi'; nimi.classList.toggle('pohja', !(muisti.nimi || '').trim()); mahduta(nimi, teksti, 8, ALAT[nimi.dataset.ala]?.[2] || 32);
    const ala = (muisti.muu || '').trim() || 'Alasi'; alaTeksti.textContent = ala[0].toUpperCase() + ala.slice(1); if (nimi.dataset.ala === 'muu') mahduta(alaTila, alaTeksti, 5, 11);
  };
  // Palat lähtevät heti (loppu.css), kuvat tulevat esiin ladattuina, ja nimi vaihtaa kirjasintaan maskin takana.
  const rakenna = async (ala, heti = rauha) => {
    const oma = ++vuoro, [, fontti, , kuvat] = ALAT[ala], lisaa = (e, src) => { const i = Object.assign(new Image(), { src, alt: '', className: ala }); e.append(i); return i; };
    $('.alat').classList.toggle('auki', ala === 'muu');
    if (!$('.naytto .' + ala)) {
      const uudet = kuvat.map(k => lisaa(kuva, `img/${k}.webp`)); kuva.append($('.n-viiva')); uudet.push(lisaa(nappi, `img/mockup/loppu-${ala}.webp`));
      if (ala === 'remontti') { const i = lisaa(kuva, 'img/mockup/loppu-ennen-jalkeen.webp'); i.classList.add('n-parit'); uudet.push(i); }
      Promise.allSettled(uudet.map(i => i.decode())).then(() => uudet.forEach(i => i.classList.add('valmis')));
    }
    naytto.offsetWidth; naytto.dataset.ala = ala;
    const pois = heti || tekstit.map(t => t.animate({ transform: 'translateY(-125%)' }, { duration: 200, easing: 'cubic-bezier(.3,0,.8,.7)', fill: 'forwards' }))[0].finished;
    await Promise.allSettled([pois, Promise.race([document.fonts.load(fontti, teksti.textContent), new Promise(r => setTimeout(r, 1200))])]); if (oma !== vuoro) return;
    nimi.dataset.ala = ala; sovita(); tekstit.forEach((t, i) => { t.getAnimations().forEach(a => a.cancel()); if (!heti) t.animate({ transform: ['translateY(125%)', 'none'] }, { duration: 560, delay: 130 + i * 90, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' }); }); // nappi ehtii pois nimen alta
  };
  kentta.value = muisti.nimi || ''; alaKentta.value = muisti.muu || ''; if (ALAT[muisti.ala]) { $('#ala-' + muisti.ala).checked = true; rakenna(muisti.ala, true); }
  for (const [k, avain] of [[kentta, 'nimi'], [alaKentta, 'muu']]) { k.addEventListener('input', () => { muista({ [avain]: k.value }); sovita(); }); k.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) k.blur(); }); }
  let osoitin; $('.alat').addEventListener('pointerdown', () => { osoitin = true; }); $('.alat').addEventListener('keydown', () => { osoitin = false; });
  $('.alat').addEventListener('change', e => { if (e.target.name !== 'ala') return; muista({ ala: e.target.value }); rakenna(e.target.value); if (e.target.value === 'muu' && osoitin) { const kohdista = () => alaKentta.focus({ preventScroll: true }); kohdista(); setTimeout(kohdista); } }); // nuolinäppäimillä kohdistus jää valintoihin; WebKit voi palauttaa sen valintaan heti napautuksen jälkeen, siksi kahdesti (iPhone avaa näppäimistön vain ensimmäisestä)
  sovita(); new ResizeObserver(sovita).observe(naytto); document.fonts.addEventListener('loadingdone', sovita);

  // Puhelimen näppäimistö: nimikenttä siirtyy ruudun yläreunaan ja koko tabletti sen ja näppäimistön väliin, vaakatasossa kentän viereen. Alan kenttä on tabletin alla, joten se jää näppäimistön päälle ja tabletti sen yläpuolelle.
  const v = window.visualViewport; if (!v) return; let auki = false, kello, kohde = kentta; const paikka = () => (kohde === kentta ? kentta : kohde.closest('.f')).getBoundingClientRect();
  const kohdista = () => { // kenttä näkyviin; näppäimistön sulkeuduttua pois valikon alta
    const k = paikka(), yla = auki ? v.offsetTop + 12 : $('.bar').offsetHeight + 12, rinnalla = alue.getBoundingClientRect().left > k.right;
    const siirto = auki && !rinnalla && kohde === alaKentta ? k.bottom + 12 - v.offsetTop - v.height : auki && rinnalla ? Math.max(0, k.bottom + 12 - v.offsetTop - v.height) || Math.min(0, k.top - yla) : auki ? k.top - yla : k.bottom > 0 ? Math.min(0, k.top - yla) : 0; if (Math.abs(siirto) > 6) scrollBy({ top: siirto, behavior: rauha ? 'auto' : 'smooth' });
  };
  const sijoita = () => {
    if (!auki) { kehys.style.transform = ''; return; }
    const k = paikka(), p = kehys.parentNode.getBoundingClientRect(), x = alue.offsetLeft, h = alue.offsetHeight, y = p.top + kehys.offsetTop + alue.offsetTop, alla = kohde === alaKentta, rinnalla = p.left + x > k.right, yla = rinnalla || alla ? v.offsetTop + 8 : k.bottom + 10, ala = alla && !rinnalla ? k.top - 10 : v.offsetTop + v.height - 8, s = Math.min(1, Math.max(.2, (ala - yla) / h));
    kehys.style.transformOrigin = `${x + alue.offsetWidth / 2}px ${alue.offsetTop}px`; kehys.style.transform = `translateY(${Math.min(Math.max(y, yla), ala - h * s) - y}px) scale(${s})`;
  };
  const nappaimisto = () => { // 100lvh on aina ruudun suurin korkeus: osoitepalkki vie siitä alle 160 px, näppäimistö enemmän
    const a = document.activeElement, nyt = (a === kentta || a === alaKentta) && v.scale < 1.1 && kehys.offsetHeight - v.height > 160; clearTimeout(kello); if (nyt) kohde = a; juuri.classList.toggle('kirjoittaa-alaa', nyt && a === alaKentta); if (nyt) kello = setTimeout(kohdista, 350);
    if (nyt !== auki) { auki = nyt; juuri.classList.toggle('kirjoittaa', auki); kohdista(); } sijoita();
  };
  v.addEventListener('resize', nappaimisto); v.addEventListener('scroll', sijoita); addEventListener('scroll', () => { if (auki) sijoita(); }, { passive: true }); for (const k of [kentta, alaKentta]) { k.addEventListener('focus', nappaimisto); k.addEventListener('blur', () => setTimeout(nappaimisto)); }
};
document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'loppu.css', onload: aloita }));
