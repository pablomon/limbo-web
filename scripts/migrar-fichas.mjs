// ─────────────────────────────────────────────────────────────────────────────
// Migración: sube las fichas técnicas de public/images/fichas/ a Sanity y las
// engancha a los documentos `mezcal` que ya existen (uno por variedad), en los
// campos fichaImagen (la .webp que se ve en el visor de la home) y fichaPdf
// (el original, que se ofrece como descarga).
//
// Uso:
//   node scripts/migrar-fichas.mjs                      → simulación (no toca nada)
//   SANITY_WRITE_TOKEN=xxxxx node scripts/migrar-fichas.mjs --aplicar
//   … --aplicar --forzar   → reemplaza también las fichas que ya estén subidas
//
// Por defecto NO pisa lo que ya haya en Sanity: si el documento ya tiene ficha,
// la salta. Así se puede reejecutar sin borrar lo que haya subido el cliente.
//
// El token se genera en manage.sanity.io → API → Tokens (permiso Editor). NO se
// guarda en el repo: se pasa como variable de entorno al ejecutar.
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from '@sanity/client';
import fs from 'node:fs';
import path from 'node:path';
import { MEZCALES } from '../src/data/textos.mjs';

const aplicar = process.argv.includes('--aplicar');
const forzar = process.argv.includes('--forzar');

const token = process.env.SANITY_WRITE_TOKEN;
if (aplicar && !token) {
  console.error('Falta SANITY_WRITE_TOKEN. Uso: SANITY_WRITE_TOKEN=xxx node scripts/migrar-fichas.mjs --aplicar');
  process.exit(1);
}

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

const dir = 'public/images/fichas';

// Sube un archivo y devuelve el valor que Sanity espera en el campo: una
// referencia al asset recién creado. `tipo` es 'image' o 'file'; el campo que lo
// guarda usa el mismo _type.
const subir = async (tipo, archivo) => {
  const asset = await client.assets.upload(tipo, fs.createReadStream(path.join(dir, archivo)), {
    filename: archivo,
  });
  return { _type: tipo, asset: { _type: 'reference', _ref: asset._id } };
};

if (!aplicar) console.log('SIMULACIÓN (añade --aplicar para escribir en Sanity)\n');

for (const { clave } of MEZCALES) {
  const _id = `mezcal-${clave}`;
  const webp = `ficha-${clave}.webp`;
  const pdf = `ficha-${clave}.pdf`;

  const doc = await client.getDocument(_id);
  if (!doc) {
    // Los documentos `mezcal` los crea migrar-textos.mjs. Si no están, este
    // script no debe inventarlos: se quedaría un mezcal sin descripción.
    console.log(`  ⚠ ${clave}: no existe el documento ${_id}. Ejecuta antes migrar-textos.mjs`);
    continue;
  }

  const parche = {};
  for (const [campo, tipo, archivo] of [
    ['fichaImagen', 'image', webp],
    ['fichaPdf', 'file', pdf],
  ]) {
    if (!fs.existsSync(path.join(dir, archivo))) {
      console.log(`  – ${clave}: falta ${archivo}, se omite`);
      continue;
    }
    if (doc[campo] && !forzar) {
      console.log(`  – ${clave}: ${campo} ya existe, se salta (usa --forzar para reemplazar)`);
      continue;
    }
    if (aplicar) parche[campo] = await subir(tipo, archivo);
    console.log(`  ✓ ${clave}: ${archivo} → ${campo}`);
  }

  if (aplicar && Object.keys(parche).length) {
    await client.patch(_id).set(parche).commit();
  }
}

console.log(aplicar ? '\nMigración completada.' : '\nSimulación completada.');
