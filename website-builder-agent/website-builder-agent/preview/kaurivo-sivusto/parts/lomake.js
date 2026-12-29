(function () { // Demopyyntö: lähetys FormSubmitilla ilman sivunvaihtoa. "Lähti" sanotaan vain, kun palvelu vahvistaa sen. Ilman JavaScriptiä lomake lähtee tavallisena lähetyksenä.
  const f = document.querySelector('form.ask'), nappi = f.querySelector('.btn'), tila = document.getElementById('tila'), nimi = nappi.textContent;
  try { // etusivun lopussa kirjoitettu nimi ja valittu ala (loppu.js): kävijä näkee ne ja voi muuttaa
    const { nimi, ala } = JSON.parse(sessionStorage.demo), a = f.elements.ala; f.elements.yritys.value ||= nimi || '';
    if (ala) { a.value ||= ala[0].toUpperCase() + ala.slice(1); a.disabled = a.parentNode.hidden = false; a.parentNode.nextElementSibling.style.gridColumn = '1/-1'; } // Yritys ja Ala rinnakkain, verkkosivu omalle rivilleen
  } catch { /* ei mitään muistissa */ }
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (nappi.disabled) return;
    const v = Object.fromEntries(new FormData(f)), kerro = h => { tila.innerHTML = h; tila.hidden = false; tila.focus(); tila.scrollIntoView({ block: 'nearest' }); }; // Firefoxin focus ei vieritä, jos viesti näkyy osittain
    nappi.disabled = true; nappi.textContent = 'Lähetetään…'; tila.hidden = true;
    try {
      const r = await fetch(f.action.replace('.co/', '.co/ajax/'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(v), signal: AbortSignal.timeout(20000) });
      if (!r.ok || String((await r.json()).success) !== 'true') throw 0;
      for (const x of [...f.children]) if (x !== tila) x.remove(); try { sessionStorage.removeItem('demo'); } catch { /* muisti estetty */ }
      kerro('Kiitos, pyyntösi lähti. Vastaan sinulle sähköpostilla.');
    } catch {
      nappi.disabled = false; nappi.textContent = nimi;
      const viesti = `Nimi: ${v.nimi}\nSähköposti: ${v.email}\nYritys: ${v.yritys}\n${v.ala ? `Ala: ${v.ala}\n` : ''}Nykyinen verkkosivu: ${v.nykyinen_sivu || '-'}\nKolme tärkeintä palvelua:\n${v.palvelut}`;
      kerro('Emme saaneet vahvistusta, että viesti lähti. Tekstisi on tallella: <a>lähetä se omasta sähköpostistasi</a>.');
      tila.querySelector('a').href = 'mailto:hello@kaurivo.com?subject=' + encodeURIComponent('Demopyyntö: ' + v.yritys) + '&body=' + encodeURIComponent(viesti);
    }
  });
})();
