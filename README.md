# Limbo Mezcal — web

Sitio estático para una marca de mezcal artesanal: seis páginas, contenido
editable por el cliente desde un CMS y despliegue automático a un hosting
compartido. Hecho con **Astro 6**, **Sanity** y **Tailwind v4**.

🔗 **Ver en vivo:** [pre.limbomezcal.com](https://pre.limbomezcal.com) — entorno de
staging. El dominio definitivo será [limbomezcal.com](https://limbomezcal.com),
pendiente del paso a producción.

> Este es el repositorio **de portfolio**: el mismo código, sin los assets ni los
> textos con licencia del cliente. Ver [Qué no está aquí](#qué-no-está-aquí).

```bash
npm install
npm run dev     # localhost:4321 — arranca sin configurar nada
```

![Home: la banda del lema y el mosaico de variedades](docs/capturas/home.jpg)

<table>
<tr>
<td width="50%"><img src="docs/capturas/nosotros.jpg" alt="Página Nosotros, con el bloque de origen sobre terracota y el feed de Instagram"></td>
<td width="50%"><img src="docs/capturas/mezcales.jpg" alt="Página Nuestros mezcales, con los retratos de los maestros mezcaleros"></td>
</tr>
</table>

*Capturas del sitio real. En este repo, las imágenes son placeholders: ver
[Qué no está aquí](#qué-no-está-aquí).*

---

## Por qué está construido así

El encargo tenía tres restricciones que marcaron todas las decisiones: **el
cliente edita el contenido sin tocar código**, **la web tiene que cargar rápido
desde México con conexiones malas** y **el presupuesto de infraestructura es
cero**.

**Sitio estático, no servidor.** Astro genera HTML en build y no envía runtime de
framework al navegador. Las páginas son HTML y CSS; el único JavaScript que viaja
es el que realmente hace algo (menú móvil, carrusel, visor de imágenes, feed de
Instagram). No hay servidor que mantener ni que se caiga.

**Sanity como CMS, pero solo para el contenido.** El cliente edita textos e
imágenes en un Studio propio. Lo que **no** vive en el CMS es deliberado: las
coordenadas del collage de proceso, los dibujos de agave y los nombres de las
variedades siguen en código, porque son decisiones de diseño, no contenido. Un
CMS que deja mover cualquier cosa termina rompiendo el diseño.

**Cada página funciona con el dataset vacío.** Todos los textos tienen un
respaldo local (`src/data/textos.mjs`), así que ninguna página sale en blanco si
falta un documento. Ese mismo mecanismo es lo que permite clonar este repo y
ejecutar `npm run dev` sin credenciales de nadie: sin `PUBLIC_SANITY_PROJECT_ID`,
el cliente de Sanity es inerte y todo cae a los respaldos.

**GitHub Actions en vez de Vercel.** El hosting ya estaba contratado (Hostinger,
compartido, con SSH), así que el deploy es un `rsync` desde Actions: gratis y sin
proveedor nuevo. `main` → producción, `pre` → staging, con `concurrency` para que
dos despliegues al mismo destino se encolen en vez de pisarse. Un webhook de
Sanity dispara `repository_dispatch` al publicar contenido, así que **el cliente
publica y la web se reconstruye sola**, sin que nadie toque git.

**El feed de Instagram, en el navegador.** Un sitio estático tiene un problema
con Instagram: si el feed se resuelve en build, se queda congelado hasta el
siguiente deploy. La solución fue [Behold.so](https://behold.so), que expone los
últimos posts como JSON público: el HTML se genera con seis fotos locales y, ya
en el navegador, se sustituyen por las reales. Sin tokens de Meta que rotar, sin
redespliegues y con la respuesta cacheada 6 h en `localStorage` para no gastar
cuota. Si Behold falla, se quedan las fotos locales.

## Arquitectura

```
src/
  styles/global.css     Tailwind v4 + tokens de diseño en @theme
  lib/sanity.ts         cliente Sanity, urlFor() y Portable Text → párrafos
  data/textos.mjs       textos de respaldo (compartidos con los scripts)
  layouts/Layout.astro  shell común: Header + InstaFeed + Footer
  pages/                index, nosotros, mezcales, proceso, convocatoria, compra
  components/           Header, Footer, FotoSlider, InstaFeed

studio/
  schemaTypes/          tipos de documento del Sanity Studio
  sanity.config.js      configuración del Studio (projectId por entorno)

scripts/                migraciones puntuales, todas con dry run por defecto
.github/workflows/      deploy del sitio (rsync) y del Studio (sanity deploy)
```

`src/data/textos.mjs` está en `.mjs` plano a propósito: lo importan **tanto** las
páginas de Astro **como** los scripts de migración, que corren en Node sin
compilar TypeScript. Un único sitio para los textos.

### Detalles que no se ven

- **Slider de años de la convocatoria** (`/convocatoria`): centra el año actual
  al cargar, o el más reciente con obras si no hay del actual. Arrastrable con
  ratón, con snap.
- **Fichas técnicas**: las tarjetas de la home abren la ficha de cada variedad en
  un `<dialog>`. Imagen y PDF son dos campos independientes en Sanity y se
  resuelven **campo a campo**, con respaldo local por separado, así que subir
  solo uno de los dos sigue funcionando.
- **Dibujos de agave**: se buscan por `clave`, y una clave desconocida se
  descarta en vez de renderizar una tarjeta rota.
- **`/mezcales`**: los párrafos se aplanan a texto plano porque se pintan dentro
  de un único `<p>` para que el recorte de "Leer más" funcione.
- **Scripts de migración**: dry run por defecto, `--aplicar` para escribir.
  `migrar-obras.mjs` aborta si el año ya tiene obras, para que una segunda
  ejecución no duplique una edición entera.

## Puesta en marcha

```bash
npm install
npm run dev       # localhost:4321
npm run build     # build estático a dist/
npm run preview   # sirve el build local
```

Node >= 22 (ver `.nvmrc`). No hace falta configurar nada para verlo funcionando.
Para conectar un proyecto de Sanity real, copia `.env.example` a `.env` y rellena
`PUBLIC_SANITY_PROJECT_ID`.

Los placeholders de `public/images/` se regeneran con:

```bash
node scripts/generar-placeholders.mjs
```

## Qué no está aquí

Este repo es una copia del proyecto real preparada para ser pública. Se han
sustituido las partes que no me pertenecen:

| Original | Aquí |
| --- | --- |
| Fotografías, botellas, ilustraciones y obras de la convocatoria (cada una de un artista distinto) | Placeholders de color generados con las **mismas dimensiones**, para que el layout se comporte igual |
| Tipografías NeutraDisp y BrownStd (comerciales, licencia del cliente) | Josefin Sans y Jost vía `@fontsource`, las libres que se usaron durante el desarrollo |
| Textos de marca y datos de contacto | Relleno con la misma estructura (mismas claves, mismo número de párrafos) |
| `projectId`, `appId` y rutas de despliegue | Variables de entorno |

El código —componentes, páginas, esquemas, workflows y scripts— es el mismo.

Los workflows de `.github/workflows/` se incluyen tal cual como referencia, pero
**GitHub Actions está desactivado en este repositorio**: apuntan a un hosting que
no es el de aquí y no tienen secrets configurados, así que ejecutarlos no haría
nada útil.

## Licencia

Código bajo licencia MIT (ver [LICENSE](LICENSE)). La marca, el diseño, las
fotografías y los textos del sitio en producción son propiedad de sus autores y
**no** están cubiertos por esta licencia.
