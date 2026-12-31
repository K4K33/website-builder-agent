// Vastaanottofunktion testi ilman verkkoa: tietokanta ja sähköpostipalvelin ovat jäljitelmiä. Ajo: node tools/vastaanotto.test.mjs
import assert from 'node:assert/strict';
const env = { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_ROLE_KEY: 'avain' }, enc = new TextEncoder(), dec = new TextDecoder(), avattu = s => dec.decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
let palvele, tausta, rivit, postit, kantavika, smtpvika; const lokit = [], ajastin = setTimeout;
globalThis.setTimeout = (f, ms) => ajastin(f, ms / 100); // aikaraja 12 s → 0,12 s
console.error = (...a) => lokit.push(a.join(' '));
globalThis.EdgeRuntime = { waitUntil: p => { tausta = p; } };
globalThis.fetch = async (osoite, { method = 'GET', body } = {}) => {
  if (kantavika) return new Response('{}', { status: 500 });
  const h = new URL(osoite).searchParams, v = body && JSON.parse(body), kopio = x => Response.json(x.map(r => ({ ...r })));
  if (method === 'PATCH') { Object.assign(rivit.find(r => 'eq.' + r.id === h.get('id')), v); return new Response(null, { status: 204 }); }
  if (method === 'POST') { if (!v.name || !v.company || !v.services || v.services.length > 5000) return new Response('{}', { status: 400 }); rivit.push({ id: 'id' + rivit.length, created_at: new Date().toISOString(), emailed_at: null, ...v }); return kopio(rivit.slice(-1)); }
  const [ehto, raja] = [h.get('created_at').slice(0, 3), h.get('created_at').slice(h.get('created_at').indexOf('.') + 1)];
  return kopio(rivit.filter(r => ehto === 'gte' ? r.created_at >= raja : r.created_at < raja && !r.emailed_at).slice(0, +h.get('limit')));
};
function posti() { // vastaa kuin smtp.zoho.eu 30.12.2026; tervehdys kahdessa palassa ja EHLO monirivisenä
  let o, puskuri = '', data = false; const s = x => o.enqueue(enc.encode(x));
  return { readable: new ReadableStream({ start(c) { o = c; if (smtpvika !== 'hiljaa') { s('220 smtp.zoho.eu SMTP Ser'); s('ver ready\r\n'); } } }), close() { try { o.close(); } catch { /* jo kiinni */ } },
    writable: new WritableStream({ write(p) { puskuri += dec.decode(p);
      if (data) { if (puskuri.endsWith('\r\n.\r\n')) { postit.push(puskuri.slice(0, -5)); puskuri = ''; data = false; s('250 Message received\r\n'); } return; }
      const rivi = puskuri.trim(); puskuri = '';
      if (rivi.startsWith('EHLO')) s('250-smtp.zoho.eu Hello\r\n250-AUTH LOGIN PLAIN\r\n250 SIZE 53477376\r\n'); else if (rivi.startsWith('AUTH')) s(smtpvika || avattu(rivi.slice(11)) !== '\0hello@kaurivo.com\0sala' ? '535 Authentication Failed\r\n' : '235 Authentication Successful\r\n');
      else if (rivi === 'DATA') { data = true; s('354 Ok Send data ending with <CRLF>.<CRLF>\r\n'); } else if (/^(MAIL FROM|RCPT TO):<hello@kaurivo\.com>$/.test(rivi)) s('250 ok\r\n'); else if (rivi !== 'QUIT') s('500 tuntematon\r\n'); } }) };
}
globalThis.Deno = { env: { get: n => env[n], toObject: () => ({ ...env }) }, serve: f => { palvele = f; }, connectTls: async ({ hostname, port }) => { assert.deepEqual([hostname, port], ['smtp.zoho.eu', 465]); return posti(); } };
await import('../vastaanotto/index.ts');

const KIITOS = [201, 'Kiitos, pyyntösi lähti. Vastaan sinulle sähköpostilla.', 'https://kaurivo.com'];
const hyva = { nimi: 'Äiti Örmälä', email: 'Aiti@Yritys.fi', yritys: 'Örmälän "Kampaamo" & Co', ala: 'Kampaamo', nykyinen_sivu: 'yritys.fi', palvelut: 'Leikkaus 45 €\r\nVärjäys\r\n.\r\nKampaus', _honey: '' };
const pyyda = async (muutos = {}, { method = 'POST', origin = 'https://kaurivo.com' } = {}) => { tausta = null; const r = await palvele(new Request('https://x.test/kaurivo-demo-request', { method, headers: origin ? { origin } : {}, ...(method === 'POST' && { body: new URLSearchParams({ ...hyva, ...muutos }) }) })); await tausta; return [r.status, await r.text(), r.headers.get('access-control-allow-origin')]; };
const ei = async (koodi, ...a) => { const [s, t] = await pyyda(...a); assert.equal(s, koodi, JSON.stringify(a)); assert.match(t, /^Emme saaneet vahvistusta.+hello@kaurivo\.com\.$/); };
const testi = async (nimi, f) => { rivit = []; postit = []; lokit.length = 0; kantavika = smtpvika = false; env.SMTP_SALASANA = 'sala'; await f(); console.log('PASS', nimi); };

await testi('pyyntö tallentuu, sähköpostissa on kaikki tiedot ja kävijä saa kiitoksen', async () => {
  assert.deepEqual(await pyyda(), KIITOS);
  const { id, created_at, emailed_at, ...r } = rivit[0]; assert.ok(emailed_at); assert.equal(rivit.length, 1);
  assert.deepEqual(r, { name: hyva.nimi, email: 'aiti@yritys.fi', company: hyva.yritys, industry: 'Kampaamo', website: 'yritys.fi', services: hyva.palvelut });
  const [otsake, runko] = postit[0].split('\r\n\r\n'); assert.equal(postit.length, 1); assert.ok(postit[0].split('\r\n').every(x => x.length <= 200 && /^[\x20-\x7e]*$/.test(x)));
  assert.match(otsake, /^From: Kaurivon lomake <hello@kaurivo\.com>\r\nTo: hello@kaurivo\.com\r\nReply-To: aiti@yritys\.fi\r\n/); assert.equal(avattu(otsake.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)[1]), 'Demopyyntö Kaurivon sivuilta');
  const t = avattu(runko); for (const x of [hyva.nimi, 'aiti@yritys.fi', hyva.yritys, 'Ala: Kampaamo', 'yritys.fi', hyva.palvelut]) assert.ok(t.includes(x), x); assert.match(t, /Saapui \d+\.\d+\.\d{4} klo \d+\.\d+/);
});
const omaAla = async (body, ala) => { // Muu ala: sama teksti tietokantaan ja sähköpostiin
  const r = await palvele(new Request('https://x.test/kaurivo-demo-request', { method: 'POST', headers: { origin: 'https://kaurivo.com' }, body })); await tausta; assert.equal(r.status, 201); assert.equal(rivit[0].industry, ala); assert.ok(avattu(postit[0].split('\r\n\r\n')[1]).includes(`\nAla: ${ala}\n`));
};
await testi('kävijän kirjoittama ala tallentuu ja näkyy sähköpostissa', () => omaAla(new URLSearchParams({ ...hyva, ala: 'Eläinten hieronta & kuntoutus' }), 'Eläinten hieronta & kuntoutus'));
if (process.argv[2]) await testi('selaimen lomakkeen runko (tools/nimitesti.js): oma ala tallentuu ja näkyy sähköpostissa', () => omaAla(new URLSearchParams(process.argv[2]), new URLSearchParams(process.argv[2]).get('ala')));
await testi('vapaaehtoiset kentät saavat puuttua, ja pisin sallittu teksti mahtuu', async () => { assert.deepEqual(await pyyda({ ala: '', nykyinen_sivu: ' ', palvelut: 'ä'.repeat(5000) }), KIITOS); assert.deepEqual([rivit[0].industry, rivit[0].website], [null, null]); });
await testi('väärä sivusto, väärä tapa, robotti ja virheellinen tai ujutettu tieto: ei kiitosta eikä riviä', async () => {
  for (const origin of [null, 'null', 'https://kaurivo.com.paha.fi', 'http://kaurivo.com']) await ei(403, {}, { origin }); await ei(405, {}, { method: 'GET' }); await ei(422, { _honey: 'x' });
  for (const email of ['', 'a', 'a@b', 'a b@c.fi', 'a@b.fi\r\nBcc: x@y.fi', 'a@b.fi>,<x@y.fi', 'a@b.fi,x@y.fi']) await ei(422, { email });
  for (const x of [{ nimi: ' ' }, { yritys: '' }, { palvelut: '' }, { palvelut: 'a'.repeat(5001) }]) await ei(503, x); await ei(413, { palvelut: 'a'.repeat(40001) }); assert.equal(rivit.length + postit.length, 0);
  assert.deepEqual(await pyyda({ email: 'ä@yritys.fi' }), KIITOS); assert.ok(!postit[0].includes('Reply-To')); // osoite on silti viestin tekstissä
});
await testi('rajat: 3 samasta osoitteesta ja 30 yhteensä tunnissa', async () => {
  for (let i = 0; i < 3; i++) assert.deepEqual(await pyyda(), KIITOS); await ei(429); for (let i = 0; i < 27; i++) assert.deepEqual(await pyyda({ email: `a${i}@b.fi` }), KIITOS); await ei(429, { email: 'uusi@b.fi' }); assert.equal(rivit.length, 30);
  rivit.forEach(r => { r.created_at = new Date(Date.now() - 37e5).toISOString(); }); assert.deepEqual(await pyyda(), KIITOS);
});
await testi('tietokanta ei vastaa: ei kiitosta eikä sähköpostia', async () => { kantavika = true; await ei(503); assert.equal(postit.length, 0); });
await testi('salasana puuttuu: loki kertoo samannimiset salaisuudet, ei arvoja eikä vieraita nimiä', async () => {
  for (const [lisa, odotus] of [[{}, 'ei yhtään, muita: 0'], [{ SMTP_SALASANA: '' }, '[SMTP_SALASANA] tyhjä, muita: 0'], [{ 'SMTP_SALASANA ': 'Xy7' }, '[SMTP_SALASANA%20], muita: 0'], [{ Xy7: 'SMTP_SALASANA' }, 'ei yhtään, muita: 1, nimi ja arvo vaihtuneet']]) {
    lokit.length = 0; delete env.SMTP_SALASANA; Object.assign(env, lisa); await ei(503, { email: `x${Object.keys(lisa).join('').length}${odotus.length}@b.fi` }); for (const n in lisa) delete env[n];
    assert.deepEqual(lokit, ['Demopyyntö: SMTP_SALASANA puuttuu; samannimisiä: ' + odotus]); assert.ok(!lokit[0].includes('Xy7'));
  }
});
for (const [nimi, riko] of [['kirjautuminen ei kelpaa', () => { smtpvika = 'kirjautuminen'; }], ['palvelin ei vastaa', () => { smtpvika = 'hiljaa'; }], ['salasana puuttuu', () => { delete env.SMTP_SALASANA; }]]) await testi(`sähköposti ei lähde (${nimi}): ei kiitosta, mutta pyyntö säilyy ja lähtee kerran seuraavan mukana`, async () => {
  riko(); await ei(503); assert.equal(rivit[0].emailed_at, null); assert.equal(postit.length, 0); assert.equal(lokit.length, 1); assert.ok(!/yritys|Örmälä|sala\b/i.test(lokit[0]), lokit[0]);
  smtpvika = false; env.SMTP_SALASANA = 'sala'; await pyyda({ email: 'b@c.fi' }); assert.equal(postit.length, 1, 'tuore jää vielä omalle pyynnölleen');
  rivit[0].created_at = new Date(Date.now() - 2e5).toISOString(); await pyyda({ email: 'c@d.fi' }); assert.equal(postit.length, 3); assert.ok(rivit.every(r => r.emailed_at)); await pyyda({ email: 'd@e.fi' }); assert.equal(postit.length, 4);
});
