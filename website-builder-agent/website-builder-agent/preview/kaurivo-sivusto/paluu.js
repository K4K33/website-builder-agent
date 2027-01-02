// Esimerkkisivujen "Takaisin Kaurivoon": palaa selaimen historiassa sivulle, jolta kävijä tuli, samaan kohtaan (site.js tallentaa kohdan). Jokainen demon sisäinen linkki lisää historiaan askeleen, joten askeleet lasketaan.
// Suoraan demoon tulleella linkki vie etusivulle, kuten ilman JavaScriptiäkin.
(() => {
  const a = document.querySelector('.fic a'); if (!a || window.frameElement) return; // Palvelut-sivun upotuksessa linkkiä ei ole; vieraan sivun kehyksessä (esikatselu) paluu toimii
  let nyt = history.state?.paluu ? history.state : null;
  if (!nyt) try { const paluu = sessionStorage.paluu; sessionStorage.removeItem('paluu'); if (paluu) history.replaceState(nyt = { paluu, askel: 1, osoite: location.href }, ''); } catch { /* muisti estetty: linkki vie etusivulle */ }
  if (!nyt) return;
  a.href = nyt.paluu;
  const merkitse = () => { // uusi kohta demossa on uusi askel; selaimen takaisin-painikkeella askel on jo merkitty
    if (history.state?.paluu) { nyt = history.state; return; }
    nyt = { ...nyt, askel: nyt.askel + (location.href !== nyt.osoite), osoite: location.href }; history.replaceState(nyt, '');
  };
  addEventListener('popstate', merkitse); addEventListener('hashchange', merkitse);
  a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || history.length >= 50) return; // shortcut: selain muistaa 50 askelta, sen yli palataan sivulle mutta sen alkuun
    e.preventDefault(); history.go(-nyt.askel);
  });
})();
