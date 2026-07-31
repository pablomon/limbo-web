// ─────────────────────────────────────────────────────────────────────────────
// Corrección puntual: resta 1 al campo `anio` de TODAS las obras de convocatoria
// (las de 2020 pasan a 2019, las de 2021 a 2020, etc.) porque estaban desplazadas
// un año respecto a la convocatoria real.
//
// Uso:
//   node scripts/desplazar-anios-obras.mjs                      → simulación (no toca nada)
//   SANITY_WRITE_TOKEN=xxxxx node scripts/desplazar-anios-obras.mjs --aplicar
//
// El token se genera en manage.sanity.io → API → Tokens (permiso Editor). NO se
// guarda en el repo: se pasa como variable de entorno al ejecutar.
//
// OJO: el script NO es idempotente (ejecutarlo dos veces restaría dos años), por
// eso aborta si detecta obras con año anterior a MIN_ESPERADO: es la señal de que
// el desplazamiento ya se hizo.
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from '@sanity/client';

const aplicar = process.argv.includes('--aplicar');
const MIN_ESPERADO = 2020; // año más antiguo ANTES de desplazar

const token = process.env.SANITY_WRITE_TOKEN;
if (aplicar && !token) {
  console.error('Falta SANITY_WRITE_TOKEN. Uso: SANITY_WRITE_TOKEN=xxx node scripts/desplazar-anios-obras.mjs --aplicar');
  process.exit(1);
}

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2024-01-01',
  token,
  useCdn: false, // queremos el dato fresco, no el de la CDN
});

const obras = await client.fetch('*[_type == "obra" && defined(anio)]{_id, anio} | order(anio asc)');

if (!obras.length) {
  console.error('No hay obras en Sanity. Nada que hacer.');
  process.exit(1);
}

// Salvaguarda anti-doble-ejecución.
const yaDesplazadas = obras.filter((o) => o.anio < MIN_ESPERADO);
if (yaDesplazadas.length) {
  console.error(
    `ABORTADO: ${yaDesplazadas.length} obra(s) ya tienen año < ${MIN_ESPERADO} ` +
      `(la más antigua, ${Math.min(...obras.map((o) => o.anio))}). Parece que el desplazamiento ya se aplicó.`,
  );
  process.exit(1);
}

// Recuento por año, antes y después, para poder revisarlo de un vistazo.
const cuenta = (lista, delta = 0) =>
  lista.reduce((acc, o) => ((acc[o.anio + delta] = (acc[o.anio + delta] || 0) + 1), acc), {});
console.log(`${obras.length} obras encontradas.`);
console.log('  Antes:   ', cuenta(obras));
console.log('  Después: ', cuenta(obras, -1));

if (!aplicar) {
  console.log('\nSimulación: no se ha modificado nada. Añade --aplicar (y el token) para ejecutarlo de verdad.');
  process.exit(0);
}

// Una transacción: o se aplican los 47 cambios, o no se aplica ninguno.
// `dec` es una operación atómica de Sanity que resta al valor actual del campo.
const tx = obras.reduce((t, o) => t.patch(o._id, (p) => p.dec({ anio: 1 })), client.transaction());
await tx.commit();

console.log(`✓ Listo: ${obras.length} obras desplazadas un año hacia atrás.`);
