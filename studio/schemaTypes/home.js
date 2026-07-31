import {defineField, defineType} from 'sanity'

// Página / (home). Singleton (un único documento): de momento solo el lema, la
// frase de marca sobre la banda verde. Mismo patrón que "Nosotros" y "Compra".
// Es texto PLANO (no enriquecido) a propósito: se pinta dentro de un único <p>
// con su tipografía y su justificado, y así no se puede romper la maqueta.
export default defineType({
  name: 'home',
  title: 'Home',
  type: 'document',
  fields: [
    defineField({
      name: 'lema',
      title: 'Lema',
      type: 'text',
      rows: 3,
      description: 'Frase de marca sobre la banda verde, al principio de la home.',
      validation: (Rule) => Rule.required(),
    }),
  ],
  // Singleton: solo editar y publicar, no crear ni borrar.
  __experimental_actions: ['update', 'publish'],
  preview: {
    select: {subtitle: 'lema'},
    prepare({subtitle}) {
      return {title: 'Home', subtitle}
    },
  },
})
