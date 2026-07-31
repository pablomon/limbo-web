// ─────────────────────────────────────────────────────────────────────────────
// Genera las imágenes de public/images/ como placeholders.
//
// Por qué existe: las imágenes reales del sitio (fotos, botellas, ilustraciones
// de agaves y las obras de la convocatoria, cada una de un artista distinto) son
// del cliente y de sus autores, así que no se publican en este repo. Sin ellas,
// el sitio arranca pero se ve roto.
//
// Este script rellena el hueco: crea un .webp de color plano por cada imagen que
// el código espera, CON LAS MISMAS DIMENSIONES que la original (están en
// placeholders.json), de modo que el layout —proporciones, huecos del collage,
// alto del carrusel— se comporta igual que en producción.
//
//   npm install          # sharp entra como dependencia de Astro
//   node scripts/generar-placeholders.mjs
//
// Es idempotente: se puede ejecutar las veces que haga falta.
// ─────────────────────────────────────────────────────────────────────────────
import sharp from 'sharp';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifiesto = JSON.parse(
  await readFile(join(raiz, 'scripts/placeholders.json'), 'utf8')
);

// Paleta del propio sitio, para que los placeholders no desentonen. El color se
// elige por carpeta: así se distingue de un vistazo qué es cada hueco.
const COLORES = {
  agaves: '#c9cdbd',
  variedades: '#cd774d',
  convocatoria: '#252422',
  fotos: '#b9a68f',
  feed: '#a8a494',
  maestros: '#8f7f6a',
  proceso: '#d8cbb8',
  fichas: '#e8e0d0',
  raiz: '#fffcf2',
};

const colorDe = (ruta) => {
  const carpeta = ruta.split('/')[1]; // images/<carpeta>/archivo.webp
  return COLORES[carpeta] ?? COLORES.raiz;
};

// El nombre del archivo va escrito encima, para saber qué imagen falta en cada
// hueco al mirar la página. SVG → webp con sharp; el tamaño de letra se escala
// con el ancho para que sea legible tanto en un logo como en una foto grande.
const etiqueta = (texto, w, h) => {
  const cuerpo = Math.max(12, Math.round(Math.min(w, h) / 14));
  const escapado = texto.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
       <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
             font-family="sans-serif" font-size="${cuerpo}" fill="#252422"
             fill-opacity="0.55">${escapado}</text>
     </svg>`
  );
};

let generadas = 0;
for (const [ruta, [w, h]] of Object.entries(manifiesto)) {
  const destino = join(raiz, 'public', ruta);
  await mkdir(dirname(destino), { recursive: true });
  const nombre = ruta.split('/').pop();
  await sharp({
    create: { width: w, height: h, channels: 3, background: colorDe(ruta) },
  })
    .composite([{ input: etiqueta(nombre, w, h) }])
    .webp({ quality: 60 })
    .toFile(destino);
  generadas++;
}

// Las cinco fichas técnicas también se ofrecen como PDF descargable. Un PDF
// mínimo válido basta para que el enlace no dé 404 al probar el visor.
const PDF_MINIMO = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj
trailer<</Root 1 0 R>>
%%EOF
`;
for (const clave of ['espadin', 'tobala', 'cuishe', 'tepeztate', 'cenizo']) {
  await writeFile(join(raiz, `public/images/fichas/ficha-${clave}.pdf`), PDF_MINIMO);
  generadas++;
}

console.log(`${generadas} placeholders generados en public/images/`);
