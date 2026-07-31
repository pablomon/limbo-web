import {defineField, defineType} from 'sanity'

// Página /compra. Singleton (un único documento): el teléfono de WhatsApp y el
// mensaje de bienvenida que se prerellena al abrir el chat. El cliente los edita
// desde el Studio sin tocar código —mismo patrón que el tipo "Nosotros".
export default defineType({
  name: 'compra',
  title: 'Compra (WhatsApp)',
  type: 'document',
  fields: [
    defineField({
      name: 'telefono',
      title: 'Teléfono de WhatsApp',
      type: 'string',
      description:
        'Con prefijo internacional, como quieras que se muestre (p. ej. +52 55 1234 5678). ' +
        'El enlace de WhatsApp ignora los espacios y el "+" automáticamente.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'mensaje',
      title: 'Mensaje de bienvenida',
      type: 'text',
      rows: 3,
      description:
        'Texto que aparece ya escrito en el chat cuando alguien pulsa el botón ' +
        '(p. ej. "Hola, te contacto desde la web de Limbo, ¿cómo estás?").',
      validation: (Rule) => Rule.required(),
    }),
  ],
  // Singleton: solo editar y publicar, no crear ni borrar.
  __experimental_actions: ['update', 'publish'],
  // Sin `preview`, la lista nombraría el documento con el primer campo string
  // (el teléfono). Le damos un título fijo y mostramos el teléfono como subtítulo.
  preview: {
    select: {subtitle: 'telefono'},
    prepare({subtitle}) {
      return {title: 'Compra (WhatsApp)', subtitle}
    },
  },
})
