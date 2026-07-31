import {defineField, defineType} from 'sanity'

// Una "obra" = una imagen de la convocatoria, asociada a un año. El cliente crea
// una por cada obra que quiera añadir (este año o años futuros). La página
// /convocatoria las agrupa por año automáticamente.
export default defineType({
  name: 'obra',
  title: 'Obra de convocatoria',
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
      name: 'anio',
      title: 'Año',
      type: 'number',
      description: 'Año de la convocatoria (p. ej. 2026).',
      validation: (Rule) => Rule.required().integer().min(2000).max(2100),
    }),
    defineField({
      name: 'artista',
      title: 'Artista',
      type: 'string',
      description: 'Nombre del artista (opcional). Se usa como texto alternativo de la imagen.',
    }),
    defineField({
      name: 'orden',
      title: 'Orden',
      type: 'number',
      description: 'Opcional. Ordena las obras dentro del mismo año (número menor primero).',
    }),
  ],
  // Vista de cada obra en la lista del Studio: miniatura + artista + año.
  preview: {
    select: {artista: 'artista', anio: 'anio', media: 'imagen'},
    prepare({artista, anio, media}) {
      return {
        title: artista || 'Obra sin artista',
        subtitle: anio ? `Convocatoria ${anio}` : 'Sin año',
        media,
      }
    },
  },
})
