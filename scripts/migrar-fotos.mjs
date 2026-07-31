// ─────────────────────────────────────────────────────────────────────────────
// Migración: sube las fotos de public/images/fotos/foto-N.webp a Sanity y crea un
// documento `fotoHome` por cada una (orden + imagen). Es el carrusel de la home.
//
// Uso (una sola vez):
//   SANITY_WRITE_TOKEN=xxxxx node scripts/migrar-fotos.mjs
//
// El token se genera en manage.sanity.io → API → Tokens (permiso Editor). NO se
// guarda en el repo: se pasa como variable de entorno al ejecutar.
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from '@sanity/client';
import fs from 'node:fs';
import path from 'node:path';

const token = process.env.SANITY_WRITE_TOKEN;
if (!token) {
  console.error('Falta SANITY_WRITE_TOKEN. Uso: SANITY_WRITE_TOKEN=xxx node scripts/migrar-fotos.mjs');
  process.exit(1);
}

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

const dir = 'public/images/fotos';
const files = fs
  .readdirSync(dir)
  .filter((f) => /^foto-\d+\.webp$/.test(f))
  // Ordenamos por el número del nombre (foto-2 antes que foto-10), no alfabético.
  .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

console.log(`Encontradas ${files.length} fotos. Subiendo a Sanity…`);

for (const f of files) {
  const orden = Number(f.match(/\d+/)[0]);
  const asset = await client.assets.upload('image', fs.createReadStream(path.join(dir, f)), {
    filename: f,
  });
  await client.create({
    _type: 'fotoHome',
    orden,
    imagen: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } },
  });
  console.log(`  ✓ ${f} → fotoHome #${orden}`);
}

console.log('Migración completada.');
