// ─────────────────────────────────────────────────────────────────────────────
// Migración: sube las imágenes de public/images/convocatoria/AÑO-NN.webp a Sanity
// y crea un documento `obra` por cada una (anio + orden + imagen).
//
// Uso:
//   node scripts/migrar-obras.mjs                                  → simulación (todos los años)
//   node scripts/migrar-obras.mjs 2025                             → simulación (sólo 2025)
//   SANITY_WRITE_TOKEN=xxxxx node scripts/migrar-obras.mjs 2025 --aplicar
//
// Por defecto NO escribe nada: hay que pasar --aplicar (mismo patrón que el resto
// de scripts de scripts/). Además aborta si alguno de los años a subir ya tiene
// obras en Sanity, para no duplicar una convocatoria entera al reejecutarlo.
//
// El token se genera en manage.sanity.io → API → Tokens (permiso Editor). NO se
// guarda en el repo: se pasa como variable de entorno al ejecutar.
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from '@sanity/client';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const aplicar = args.includes('--aplicar');
const anioFiltro = args.find((a) => /^\d{4}$/.test(a));

const token = process.env.SANITY_WRITE_TOKEN;
if (aplicar && !token) {
  console.error('Falta SANITY_WRITE_TOKEN. Uso: SANITY_WRITE_TOKEN=xxx node scripts/migrar-obras.mjs [AÑO] --aplicar');
  process.exit(1);
}

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false, // queremos el dato fresco, no el de la CDN
});

const dir = 'public/images/convocatoria';
const files = fs
  .readdirSync(dir)
  .filter((f) => /^\d{4}-\d{2}\.webp$/.test(f))
  .filter((f) => !anioFiltro || f.startsWith(`${anioFiltro}-`))
  .sort();

if (!files.length) {
  console.error(`No hay imágenes en ${dir}${anioFiltro ? ` del año ${anioFiltro}` : ''}.`);
  process.exit(1);
}

// Salvaguarda anti-duplicados: si alguno de los años a subir ya está en Sanity,
// abortamos (crear obras no es idempotente: se duplicarían todas).
const anios = [...new Set(files.map((f) => Number(f.slice(0, 4))))];
const existentes = await client.fetch('*[_type == "obra" && anio in $anios].anio', { anios });
if (existentes.length) {
  const cuenta = existentes.reduce((acc, a) => ((acc[a] = (acc[a] || 0) + 1), acc), {});
  console.error('ABORTADO: en Sanity ya hay obras de esos años:', cuenta);
  console.error('Bórralas desde el Studio, o acota la ejecución a un año que falte.');
  process.exit(1);
}

console.log(`${files.length} obra(s) a subir (años: ${anios.join(', ')}):`);
files.forEach((f) => console.log(`  · ${f}`));

if (!aplicar) {
  console.log('\nSimulación: no se ha subido nada. Añade --aplicar (y el token) para ejecutarlo de verdad.');
  process.exit(0);
}

for (const f of files) {
  const [anio, orden] = f.replace('.webp', '').split('-');
  const asset = await client.assets.upload('image', fs.createReadStream(path.join(dir, f)), {
    filename: f,
  });
  await client.create({
    _type: 'obra',
    anio: Number(anio),
    orden: Number(orden),
    imagen: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } },
  });
  console.log(`  ✓ ${f} → obra ${anio} #${orden}`);
}

console.log('Migración completada.');
