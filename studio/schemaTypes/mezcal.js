import {defineField, defineType} from 'sanity'

// Un "mezcal" = una de las cinco variedades de la sección Especificaciones de
// /mezcales. El cliente edita SOLO la descripción: el dibujo del agave, el nombre
// y el pie ("Espadín. Angustifolia") viven en el código, asociados a la `clave`.
// Por eso la clave es una lista cerrada: sin ella no sabríamos qué ilustración
// mostrar, y un nombre mal escrito dejaría la ficha sin dibujo.
export default defineType({
  name: 'mezcal',
  title: 'Mezcal (variedad de agave)',
  type: 'document',
  fields: [
    defineField({
      name: 'clave',
      title: 'Variedad',
      type: 'string',
      options: {
        list: [
          {title: 'Espadín', value: 'espadin'},
          {title: 'Tobalá', value: 'tobala'},
          {title: 'Cuishe', value: 'cuishe'},
          {title: 'Tepeztate', value: 'tepeztate'},
          {title: 'Cenizo', value: 'cenizo'},
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'descripcion',
      title: 'Descripción',
      description:
        'Un párrafo por bloque. El nombre de la variedad se resalta en negrita ' +
        'automáticamente allí donde aparezca, no hace falta marcarlo.',
      type: 'array',
      of: [{type: 'block'}],
      validation: (Rule) => Rule.required(),
    }),
    // ── Ficha técnica ────────────────────────────────────────────────────────
    // Son DOS campos para el mismo documento porque cumplen papeles distintos:
    // la imagen es lo que se ve al pulsar el mezcal en la home (se muestra en el
    // visor como cualquier otra imagen del sitio) y el PDF es la descarga, que
    // conserva la calidad original y se imprime bien. El cliente puede subir
    // solo uno de los dos: si falta la imagen no se abre el visor, y si falta el
    // PDF simplemente no aparece el enlace de descarga.
    defineField({
      name: 'fichaImagen',
      title: 'Ficha técnica (imagen)',
      type: 'image',
      description:
        'La hoja de la ficha como imagen, que es lo que se abre al pulsar este ' +
        'mezcal en la home. Vertical, mínimo 1275 × 2100 px (recomendado 1600 × 2640).',
      // Sin hotspot: la ficha se muestra entera, nunca recortada, así que no hay
      // nada que encuadrar.
    }),
    defineField({
      name: 'fichaPdf',
      title: 'Ficha técnica (PDF)',
      type: 'file',
      description: 'El PDF original. Se ofrece como descarga dentro del visor.',
      options: {accept: 'application/pdf'},
    }),
    defineField({
      name: 'orden',
      title: 'Orden',
      type: 'number',
      description: 'Posición en la lista de especificaciones (número menor primero).',
    }),
  ],
  preview: {
    select: {clave: 'clave', orden: 'orden'},
    prepare({clave, orden}) {
      return {
        title: clave ? clave[0].toUpperCase() + clave.slice(1) : 'Sin variedad',
        subtitle: orden != null ? `Posición ${orden}` : 'Sin orden',
      }
    },
  },
})
