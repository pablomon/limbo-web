// ─────────────────────────────────────────────────────────────────────────────
// Migración: vuelca los textos de src/data/textos.mjs en Sanity, creando los
// documentos que el cliente editará a partir de ahora:
//   · home     (singleton) → lema de la banda verde
//   · proceso  (singleton) → los 8 pasos, las 2 bisagras y los 2 polinizadores
//   · mezcal   (5 docs)    → la descripción de cada variedad de agave
//
// Uso:
//   node scripts/migrar-textos.mjs                      → simulación (no toca nada)
//   SANITY_WRITE_TOKEN=xxxxx node scripts/migrar-textos.mjs --aplicar
//   … --aplicar --forzar   → reescribe también los documentos que ya existan
//
// Por defecto NO pisa lo que ya haya en Sanity: si el documento existe, lo salta.
// Así se puede volver a ejecutar sin borrar cambios hechos por el cliente.
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from '@sanity/client';
import { randomUUID } from 'node:crypto';
import { LEMA, MEZCALES, PROCESO } from '../src/data/textos.mjs';

const aplicar = process.argv.includes('--aplicar');
const forzar = process.argv.includes('--forzar');

const token = process.env.SANITY_WRITE_TOKEN;
if (aplicar && !token) {
  console.error('Falta SANITY_WRITE_TOKEN. Uso: SANITY_WRITE_TOKEN=xxx node scripts/migrar-textos.mjs --aplicar');
  process.exit(1);
}

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

// Convierte párrafos de texto plano al formato "Portable Text" de Sanity: un
// bloque por párrafo, con un único trozo (`span`) de texto sin marcas. El `_key`
// es un identificador único que Sanity exige en cada elemento de un array.
const aPortableText = (parrafos) =>
  parrafos.map((texto) => ({
    _type: 'block',
    _key: randomUUID(),
    style: 'normal',
    markDefs: [],
    children: [{ _type: 'span', _key: randomUUID(), text: texto, marks: [] }],
  }));

// Los _id son fijos y legibles: los singletons se llaman como su tipo y cada
// mezcal lleva su clave. Así la migración es repetible y no duplica documentos.
const documentos = [
  { _id: 'home', _type: 'home', lema: LEMA },
  { _id: 'proceso', _type: 'proceso', ...PROCESO },
  ...MEZCALES.map((m, i) => ({
    _id: `mezcal-${m.clave}`,
    _type: 'mezcal',
    clave: m.clave,
    orden: i + 1,
    descripcion: aPortableText(m.parrafos),
  })),
];

// Miramos cuáles existen ya para no pisarlos (salvo --forzar).
const existentes = new Set(
  await client.fetch('*[_id in $ids]._id', { ids: documentos.map((d) => d._id) }),
);

for (const doc of documentos) {
  const existe = existentes.has(doc._id);
  const accion = existe && !forzar ? 'SALTA (ya existe)' : existe ? 'REESCRIBE' : 'CREA';
  console.log(`  ${accion.padEnd(18)} ${doc._type.padEnd(8)} ${doc._id}`);
  if (!aplicar || (existe && !forzar)) continue;
  await client.createOrReplace(doc);
}

console.log(
  aplicar
    ? '\n✓ Listo.'
    : '\nSimulación: no se ha modificado nada. Añade --aplicar (y el token) para ejecutarlo de verdad.',
);
