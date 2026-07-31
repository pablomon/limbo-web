// ─────────────────────────────────────────────────────────────────────────────
// Cliente de Sanity (el CMS / gestor de contenidos)
//
// Sanity es donde el cliente edita textos e imágenes sin tocar código. Este
// archivo monta la "conexión": el cliente de consultas GROQ, el constructor de
// URLs de imagen y un ayudante para el texto enriquecido.
//
// Vive en src/lib/ porque NO es ni una página ni un componente visual: es código
// de apoyo reutilizable. La convención es meter en `lib/` la lógica compartida.
// ─────────────────────────────────────────────────────────────────────────────

import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

// `import.meta.env` es la forma de Astro/Vite de leer variables de entorno
// (las que pones en el archivo .env). El prefijo PUBLIC_ es importante:
//   - PUBLIC_*  → Astro permite que la variable llegue al navegador.
//   - sin PUBLIC_ → solo existe en build (servidor), nunca se filtra al cliente.
// El ID del proyecto Sanity no es secreto, así que va con PUBLIC_.
const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;

const configurado = Boolean(projectId) && /^[a-z0-9-]+$/.test(projectId ?? "");

// Sin proyecto de Sanity configurado, el sitio NO falla: cada página ya trae un
// texto de respaldo para cuando el dataset todavía no tiene el documento (ver
// src/data/textos.mjs). Aprovechamos ese mismo camino y devolvemos un cliente
// inerte cuyo fetch() siempre resuelve `undefined`, así que todas las páginas
// caen a sus fallbacks. Es lo que permite clonar el repo y hacer `npm run dev`
// sin credenciales de nadie. Con PUBLIC_SANITY_PROJECT_ID puesto, cliente real.
// Devuelve lo mismo que devolvería Sanity con el dataset vacío, según la forma
// de la consulta: `undefined` si pide UN documento (`[0]`, los singletons como
// home o nosotros) y `[]` si pide una lista (obras de la convocatoria, fotos del
// carrusel). Así las páginas hacen `.length` sin estallar.
const clienteInerte = {
  fetch: async (query: string) => (query.includes("[0]") ? undefined : []),
} as unknown as ReturnType<typeof createClient>;

if (!configurado) {
  console.warn(
    "[sanity] PUBLIC_SANITY_PROJECT_ID no está definido: el sitio se construye con los textos de respaldo. Copia .env.example a .env para conectar un proyecto real."
  );
}

// `export` hace que `sanityClient` se pueda importar desde otros archivos.
// Es el objeto con el que pedimos datos a Sanity (consultas GROQ).
export const sanityClient = configurado
  ? createClient({
      projectId,
      // El operador `??` ("nullish coalescing") da un valor por defecto: si la
      // variable del dataset no está definida, usa "production".
      dataset: import.meta.env.PUBLIC_SANITY_DATASET ?? "production",
      apiVersion: "2024-01-01",
      // useCdn: en producción (PROD) usamos la CDN de Sanity (más rápida,
      // cacheada); en desarrollo no, para ver los cambios al instante.
      // import.meta.env.PROD es `true` en `build`, `false` en `dev`.
      useCdn: import.meta.env.PROD,
    })
  : clienteInerte;

// Sanity guarda las imágenes como referencias, no como URLs. Este "builder"
// convierte esas referencias en URLs reales, y además permite pedir la imagen
// redimensionada al vuelo. Ejemplo de uso futuro en una página:
//     urlFor(imagen).width(800).url()
// Solo tiene sentido con proyecto configurado: sin él nunca llegan imágenes de
// Sanity, porque el fetch devuelve `undefined` y las páginas usan las locales.
const builder = configurado ? imageUrlBuilder(sanityClient) : null;

export function urlFor(source: SanityImageSource) {
  if (!builder) {
    throw new Error(
      "urlFor() requiere PUBLIC_SANITY_PROJECT_ID. Sin proyecto configurado, las páginas deben usar sus imágenes locales de respaldo."
    );
  }
  return builder.image(source);
}

// ─────────────────────────────────────────────────────────────────────────────
// Portable Text → párrafos de texto plano
//
// "Portable Text" es el formato de texto enriquecido de Sanity: un array de
// bloques, y cada bloque un array de trozos (`children`) con su texto y sus
// marcas (negrita, cursiva…). Lo habitual es convertirlo a HTML con toHTML()
// (ver nosotros.astro), pero a veces la página necesita los párrafos SUELTOS
// como cadenas de texto —por ejemplo /mezcales, que los pinta dentro de un
// único <p> para que funcione el recorte de "Leer más"—. Eso hace esta función:
// se queda con los bloques de tipo párrafo, une sus trozos y descarta los vacíos.
// ─────────────────────────────────────────────────────────────────────────────
interface BloqueTexto {
  _type?: string;
  children?: { text?: string }[];
}

export function parrafosDe(bloques: BloqueTexto[] | undefined): string[] {
  if (!bloques?.length) return [];
  return bloques
    .filter((b) => b._type === "block")
    .map((b) => (b.children ?? []).map((c) => c.text ?? "").join("").trim())
    .filter(Boolean);
}
