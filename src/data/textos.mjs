// ─────────────────────────────────────────────────────────────────────────────
// Textos de respaldo (fallback)
//
// El contenido real lo edita el cliente en Sanity. Este módulo guarda una copia
// de los textos, que se usa cuando el dataset todavía no tiene el documento
// correspondiente, para que ninguna página salga vacía.
//
// Está en .mjs (JavaScript plano, no .ts) a propósito: así lo importan TANTO las
// páginas de Astro COMO los scripts de migración, que corren en Node sin compilar
// TypeScript. De este modo los textos viven en un único sitio.
//
// NOTA (repo público): los textos originales son propiedad del cliente, así que
// aquí van sustituidos por relleno. La ESTRUCTURA es la real —las mismas claves,
// el mismo número de párrafos— que es lo que consumen las páginas y los scripts.
// ─────────────────────────────────────────────────────────────────────────────

// Frase de marca de la home, sobre la banda verde.
export const LEMA = "LEMA DE MARCA: una frase larga de una o dos líneas que resume el tono del proyecto y se lee sobre la banda de color.";

// Descripciones de las cinco variedades. `clave` casa con el dibujo del agave
// (ver mezcales.astro) y con el campo del mismo nombre en Sanity; cada elemento
// de `parrafos` es un párrafo independiente.
const parrafosRelleno = (n) =>
  Array.from({ length: n }, (_, i) =>
    `Párrafo ${i + 1} de la descripción de la variedad. Texto de relleno con la ` +
    `longitud aproximada del original, para que el line-clamp de "Leer más" y el ` +
    `alto de las tarjetas se comporten igual que en producción.`
  );

export const MEZCALES = [
  { clave: "espadin", parrafos: parrafosRelleno(4) },
  { clave: "tobala", parrafos: parrafosRelleno(4) },
  { clave: "cuishe", parrafos: parrafosRelleno(4) },
  { clave: "tepeztate", parrafos: parrafosRelleno(5) },
  { clave: "cenizo", parrafos: parrafosRelleno(7) },
];

// Textos del collage "El nacimiento del mezcal" (un campo por hueco: ver el
// esquema en studio/schemaTypes/proceso.js) y los dos párrafos de polinizadores.
export const PROCESO = {
  paso1: "Primer paso del proceso: frase de dos o tres líneas.",
  paso2: "Segundo paso, más corto.",
  paso3: "Tercer paso, una sola línea.",
  bisagra1: "Frase bisagra que encadena con los dos pasos siguientes:",
  paso4: "cuarto paso, media línea,",
  paso5: "o quinto paso, la alternativa al anterior.",
  paso6: "Sexto paso, dos líneas describiendo una fase lenta del proceso.",
  bisagra2: "Segunda bisagra:",
  paso7: "séptimo paso, media línea",
  paso8: "y octavo paso, que cierra el collage.",
  polinizador1: "Primer párrafo de polinizadores: dos líneas.",
  polinizador2: "Segundo párrafo de polinizadores: dos o tres líneas.",
};
