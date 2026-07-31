import {defineField, defineType} from 'sanity'

// Página /nosotros. Singleton (un único documento): dos bloques de texto
// enriquecido —"origen" e "historia"— que el cliente edita desde el Studio.
// El tipo `array of [{type: 'block'}]` es "Portable Text": un editor de texto
// con párrafos y negritas, que la página convierte a HTML en build.
export default defineType({
  name: 'nosotros',
  title: 'Nosotros',
  type: 'document',
  fields: [
    defineField({
      name: 'origen',
      title: 'Origen',
      description: 'Bloque destacado sobre fondo terracota.',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'historia',
      title: 'Historia y filosofía',
      description: 'Bloque de texto sobre el fondo crema.',
      type: 'array',
      of: [{type: 'block'}],
    }),
  ],
  // Singleton: solo editar y publicar, no crear ni borrar.
  __experimental_actions: ['update', 'publish'],
  // Título fijo en la lista (si no, usaría el primer trozo del texto "origen").
  preview: {
    prepare() {
      return {title: 'Nosotros'}
    },
  },
})
