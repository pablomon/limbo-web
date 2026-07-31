import {defineField, defineType} from 'sanity'

// Página /proceso. Singleton (un único documento) con los textos del collage
// "El nacimiento del mezcal" y los dos párrafos de los polinizadores.
//
// Un campo POR HUECO (paso1…paso8, bisagra1/2, polinizador1/2) en vez de una
// lista: el collage coloca cada texto en unas coordenadas fijas del diseño, así
// que el orden y la cantidad no pueden cambiar. Con campos fijos el cliente
// reescribe lo que quiera sin poder descolocar la maqueta.
// Todos son texto plano (`text`): son frases sueltas, sin negritas ni párrafos.
export default defineType({
  name: 'proceso',
  title: 'Proceso',
  type: 'document',
  // Los fieldsets agrupan campos en secciones plegables dentro del formulario.
  fieldsets: [
    {name: 'nacimiento', title: 'El nacimiento del mezcal', options: {collapsible: true}},
    {name: 'polinizadores', title: 'Los polinizadores del agave', options: {collapsible: true}},
  ],
  fields: [
    // Cada `title` recuerda qué ilustración acompaña al texto, para que el
    // cliente sepa cuál está editando sin abrir la web.
    defineField({name: 'paso1', title: '1. Siembra del maguey', type: 'text', rows: 3, fieldset: 'nacimiento'}),
    defineField({name: 'paso2', title: '2. Jimador cosechando', type: 'text', rows: 3, fieldset: 'nacimiento'}),
    defineField({name: 'paso3', title: '3. Horno cónico', type: 'text', rows: 2, fieldset: 'nacimiento'}),
    defineField({name: 'bisagra1', title: 'Frase de enlace: la molienda', type: 'text', rows: 2, fieldset: 'nacimiento'}),
    defineField({name: 'paso4', title: '4. Tahona', type: 'text', rows: 2, fieldset: 'nacimiento'}),
    defineField({name: 'paso5', title: '5. Canoa de madera', type: 'text', rows: 2, fieldset: 'nacimiento'}),
    defineField({name: 'paso6', title: '6. Tinas de fermentación', type: 'text', rows: 3, fieldset: 'nacimiento'}),
    defineField({name: 'bisagra2', title: 'Frase de enlace: la destilación', type: 'text', rows: 2, fieldset: 'nacimiento'}),
    defineField({name: 'paso7', title: '7. Alambique de cobre', type: 'text', rows: 2, fieldset: 'nacimiento'}),
    defineField({name: 'paso8', title: '8. Ollas de barro', type: 'text', rows: 2, fieldset: 'nacimiento'}),
    defineField({name: 'polinizador1', title: 'Párrafo izquierdo (murciélagos)', type: 'text', rows: 3, fieldset: 'polinizadores'}),
    defineField({name: 'polinizador2', title: 'Párrafo derecho (polillas halcón)', type: 'text', rows: 3, fieldset: 'polinizadores'}),
  ],
  // Singleton: solo editar y publicar, no crear ni borrar.
  __experimental_actions: ['update', 'publish'],
  preview: {
    prepare() {
      return {title: 'Proceso'}
    },
  },
})
