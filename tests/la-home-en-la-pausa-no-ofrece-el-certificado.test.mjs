/**
 * **En la pausa, la home no presenta el certificado UPME como contratable hoy** (auditoría de experiencia, 15-dic-2026).
 *
 * - El hero: «un certificado UPME» solo gira con las solicitudes abiertas (`enPausa === false`); antes de montar y sin JS, sin ella
 *   (el HTML estático solo pinta la primera palabra). La nota del hero dice SOLO la pausa: el 5 % y la condición del certificado
 *   ya los dice el subtítulo, una vez.
 * - La cinta, la intro de los servicios, «Agente automatizado», «Sin portal gubernamental» y el cierre: en la pausa, verdaderos hoy.
 * - El JSON-LD de la home y de exotics: con el build en la pausa, la oferta es la Devolución de IVA (precio del IVA suelto), sin la
 *   del certificado.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const HOME = leer('../src/app/components/CertiVehLandingComplete.tsx');

test('hero: la palabra del certificado solo con las solicitudes abiertas, y la nota sin repetir el subtítulo', () => {
  const hero = HOME.slice(HOME.indexOf('function Hero()'), HOME.indexOf('// ── ALIADOS'));
  assert.match(hero, /const flipWords = enPausa === false\n\s+\? \["devolución de IVA","deducción en renta","depreciación acelerada","un certificado UPME"\]\n\s+: \["devolución de IVA","deducción en renta","depreciación acelerada"\];/);
  assert.ok(hero.includes('<p className="h-hero-nota">{enPausa === false ? TEXTO_NEUTRO_DE_LA_PAUSA : PAUSAMOS}'));
  // El 5 % y «Si ya tienes tu certificado UPME» salen UNA vez en el hero (en el subtítulo).
  assert.equal(hero.split('(5% del valor del vehículo)').length - 1, 1);
  assert.equal(hero.split('Si ya tienes tu certificado UPME').length - 1, 1);
  assert.ok(!hero.includes('EL_IVA_SIGUE'));
});

test('la cinta, los servicios, la confianza y el cierre: en la pausa, nada del certificado como contratable', () => {
  assert.ok(HOME.includes('const items = enPausa === false ? todos : todos.filter((t) => t !== "Radicación automática UPME" && t !== "Certificado UPME digital");'));
  assert.ok(HOME.includes('"El certificado UPME y la devolución de tu IVA ante la DIAN. Hoy recibimos solicitudes de Devolución de IVA."'));
  assert.ok(HOME.includes('"Cuando recibimos solicitudes del certificado, nuestra tecnología navega el portal UPME por ti, llena los formularios y radica la solicitud."'));
  assert.ok(HOME.includes('"Tú nunca tienes que entrar a la UPME. Cuando recibimos solicitudes del certificado, creamos la cuenta, gestionamos el proceso y resolvemos cualquier imprevisto."'));
  assert.ok(HOME.includes('{enPausa === false ? "Certificado UPME y devolución de IVA." : "Devolución de IVA (5% del valor del vehículo) si ya tienes tu certificado UPME."} Miles de propietarios'));
});

for (const pagina of ['index.html', 'exotics/index.html']) {
  test(`si hay dist/: el JSON-LD de ${pagina} ofrece la Devolución de IVA, no el certificado`, { skip: !existsSync(new URL(`../dist/${pagina}`, import.meta.url)) }, () => {
    const h = leer(`../dist/${pagina}`);
    const app = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((j) => j['@type'] === 'SoftwareApplication');
    assert.ok(app, 'sin SoftwareApplication');
    assert.match(app.description, /^CertiVeh gestiona la Devolución de IVA \(5% del valor del vehículo\)/);
    assert.match(app.offers.description, /^Gestión de la Devolución de IVA \(5% del valor del vehículo\) desde \$\d{3}\.000 COP \+ IVA, si ya tienes el certificado UPME\.$/);
    assert.ok(['796000', '696000'].includes(app.offers.price), app.offers.price);
    assert.ok(!h.includes('Certificado UPME desde'));
  });
}
