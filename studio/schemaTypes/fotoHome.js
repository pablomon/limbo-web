import {defineField, defineType} from 'sanity'

// Una "fotoHome" = una foto del carrusel de la home. El cliente crea una por cada
// foto que quiera mostrar. La página / (index) las pide ordenadas por `orden` y
// las pasa al componente FotoSlider. Mismo patrón que `obra` (la convocatoria).
export default defineType({
  name: 'fotoHome',
  title: 'Foto del carrusel (home)',
  type: 'document',
  fields: [
    defineField({
      name: 'imagen',
      title: 'Imagen',
      type: 'image',
      options: {hotspot: true},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Texto alternativo',
      type: 'string',
      description: 'Breve descripción de la foto (para lectores de pantalla y SEO).',
    }),
    defineField({
      name: 'orden',
      title: 'Orden',
      type: 'number',
      description: 'Posición en el carrusel (número menor primero).',
    }),
  ],
  // Vista de cada foto en la lista del Studio: miniatura + alt + orden.
  preview: {
    select: {alt: 'alt', orden: 'orden', media: 'imagen'},
    prepare({alt, orden, media}) {
      return {
        title: alt || 'Foto sin descripción',
        subtitle: orden != null ? `Posición ${orden}` : 'Sin orden',
        media,
      }
    },
  },
})
