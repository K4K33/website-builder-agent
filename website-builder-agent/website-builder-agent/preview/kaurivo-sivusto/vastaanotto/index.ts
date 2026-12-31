// Kaurivo.comin demopyynnöt (Supabase-funktio kaurivo-demo-request): tallentaa pyynnön tauluun kaurivo_demo_requests ja lähettää sen sähköpostina Zohon kautta.
// Kiitos sanotaan vasta, kun Zoho on ottanut viestin vastaan. Muuten kävijä saa ohjeen kirjoittaa suoraan, ja tallennettu pyyntö lähtee seuraavan onnistuneen mukana.
// Vastaus on pelkkää tekstiä: parts/lomake.js katsoo vain onnistumisen, ja ilman JavaScriptiä kävijä lukee lauseen itse. Testi: node tools/vastaanotto.test.mjs
const SIVU = 'https://kaurivo.com', POSTI = 'hello@kaurivo.com', AVAIN = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const KIITOS = 'Kiitos, pyyntösi lähti. Vastaan sinulle sähköpostilla.', EI = `Emme saaneet vahvistusta, että viesti lähti. Kirjoita suoraan osoitteeseen ${POSTI}.`;

const vastaa = (status, teksti) => new Response(teksti, { status, headers: { 'Access-Control-Allow-Origin': SIVU } });
const virhe = e => console.error('Demopyyntö:', e.message); // lokiin ei kirjata pyynnön tietoja
const nimet = () => { // salaisuuksien nimet vianhakuun, ei arvoja; vieras nimi vain lasketaan, koska salasana on voitu liittää nimikenttään
  const omat = Object.entries(Deno.env.toObject()).filter(([n]) => !/^(SUPABASE_|SB_|DENO_)/.test(n)), tuttu = ([n]) => /smtp|sala|zoho/i.test(n);
  return `samannimisiä: ${omat.filter(tuttu).map(([n, a]) => `[${encodeURI(n)}]${a ? '' : ' tyhjä'}`).join(', ') || 'ei yhtään'}, muita: ${omat.filter(x => !tuttu(x)).length}${omat.some(([, a]) => a.trim() === 'SMTP_SALASANA') ? ', nimi ja arvo vaihtuneet' : ''}`;
};
const sitten = min => new Date(Date.now() - min * 6e4).toISOString();

async function taulu(haku, o = {}) {
  const r = await fetch(Deno.env.get('SUPABASE_URL') + '/rest/v1/kaurivo_demo_requests' + haku, { ...o, headers: { apikey: AVAIN, Authorization: 'Bearer ' + AVAIN, 'Content-Type': 'application/json', ...o.headers }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw Error('tietokanta ' + r.status);
  return r;
}

async function vastaanota(req) {
  const teksti = await req.text(), f = new URLSearchParams(teksti), k = nimi => (f.get(nimi) ?? '').trim();
  if (teksti.length > 40000) return vastaa(413, EI);
  const tiedot = { name: k('nimi'), email: k('email').toLowerCase(), company: k('yritys'), industry: k('ala') || null, website: k('nykyinen_sivu') || null, services: k('palvelut') }; // pakolliset kentät ja pituudet tarkistaa taulu
  if (k('_honey') || !/^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/.test(tiedot.email)) return vastaa(422, EI); // piilokentän täyttää vain robotti
  // shortcut: 30 pyyntöä tunnissa koko sivustolta ja 3 samasta osoitteesta; nosta, jos oikeita pyyntöjä tulee enemmän
  const tunnissa = await (await taulu(`?select=email&created_at=gte.${sitten(60)}&limit=30`)).json();
  if (tunnissa.length >= 30 || tunnissa.filter(x => x.email === tiedot.email).length >= 3) return vastaa(429, EI);
  const [rivi] = await (await taulu('', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(tiedot) })).json();
  await laheta(rivi);
  EdgeRuntime.waitUntil(jaaneet().catch(virhe));
  return vastaa(201, KIITOS);
}

async function laheta(r) {
  await sahkoposti(r);
  await taulu(`?id=eq.${r.id}`, { method: 'PATCH', body: JSON.stringify({ emailed_at: new Date().toISOString() }) });
}

async function jaaneet() { // aiemmin lähettämättä jääneet; alle kahden minuutin ikäistä lähettää vielä oma pyyntönsä
  for (const r of await (await taulu(`?emailed_at=is.null&created_at=lt.${sitten(2)}&order=created_at&limit=20`)).json()) await laheta(r).catch(virhe);
}

async function sahkoposti(r) {
  const salasana = Deno.env.get('SMTP_SALASANA'), b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  if (!salasana) throw Error(`SMTP_SALASANA puuttuu; ${nimet()}`);
  const teksti = `Nimi: ${r.name}\nSähköposti: ${r.email}\nYritys: ${r.company}\n${r.industry ? `Ala: ${r.industry}\n` : ''}Nykyinen verkkosivu: ${r.website ?? '-'}\nKolme tärkeintä palvelua:\n${r.services}\n\nSaapui ${new Date(r.created_at).toLocaleString('fi-FI', { timeZone: 'Europe/Helsinki' })}`;
  const viesti = [`From: Kaurivon lomake <${POSTI}>`, `To: ${POSTI}`, /^[\x21-\x7e]+$/.test(r.email) ? `Reply-To: ${r.email}` : [], `Subject: =?UTF-8?B?${b64('Demopyyntö Kaurivon sivuilta')}?=`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${r.id}@kaurivo.com>`,
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', b64(teksti).replace(/.{76}/g, '$&\r\n'), '.'].flat().join('\r\n');
  const yhteys = await Deno.connectTls({ hostname: 'smtp.zoho.eu', port: 465 }), kello = setTimeout(() => yhteys.close(), 12000); // Supabase estää portit 25 ja 587; lomake odottaa 20 s
  const lue = yhteys.readable.getReader(), kirjoita = yhteys.writable.getWriter(), purku = new TextDecoder();
  const sano = rivi => kirjoita.write(new TextEncoder().encode(rivi + '\r\n'));
  const odota = async koodi => { // vastaus voi olla monirivinen; viimeisessä rivissä koodin perässä on välilyönti
    let v = ''; while (!/^\d{3} .*\r\n/m.test(v)) { const { value, done } = await lue.read(); if (done) throw Error('sähköpostiyhteys katkesi'); v += purku.decode(value, { stream: true }); }
    if (!v.startsWith(koodi)) throw Error(`sähköpostipalvelin vastasi ${v.slice(0, 3)}, piti olla ${koodi}`);
  };
  try {
    await odota('220');
    for (const [rivi, koodi] of [['EHLO kaurivo.com', '250'], ['AUTH PLAIN ' + b64(`\0${POSTI}\0${salasana}`), '235'], [`MAIL FROM:<${POSTI}>`, '250'], [`RCPT TO:<${POSTI}>`, '250'], ['DATA', '354'], [viesti, '250']]) { await sano(rivi); await odota(koodi); }
    await sano('QUIT').catch(() => {}); // viesti on jo otettu vastaan
  } finally { clearTimeout(kello); try { yhteys.close(); } catch { /* jo kiinni */ } }
}

Deno.serve(async req => {
  try { return req.method !== 'POST' ? vastaa(405, EI) : req.headers.get('origin') !== SIVU ? vastaa(403, EI) : await vastaanota(req); } catch (e) { virhe(e); return vastaa(503, EI); }
});
