// ─────────────────────────────────────────────────────────────────────────────
// Helpers de estilo compartidos por todo el sitio.
//
// La idea: en vez de repartir números mágicos por las páginas (un ángulo por
// imagen en la home, otro en convocatoria…), centralizamos aquí el cálculo. Si
// mañana quieres rotaciones más o menos marcadas en TODO el proyecto, tocas un
// solo número (INTENSIDAD_ROTACION) y se actualiza la home y la convocatoria a
// la vez.
// ─────────────────────────────────────────────────────────────────────────────

// Grados máximos (aprox.) que rota una imagen al pasar el ratón. Subir = más
// marcado; bajar = más sutil. Es la única palanca que normalmente tocarás.
export const INTENSIDAD_ROTACION = 6;

/**
 * Ángulo determinista derivado de la POSICIÓN de un elemento, en grados.
 *
 * `n` es cualquier entero que represente su posición: el índice en una lista
 * (home) o la suma año+índice (convocatoria). La fórmula produce un vaivén:
 *  · el signo alterna según la paridad de `n` (un elemento a la izquierda, el
 *    siguiente a la derecha…),
 *  · la magnitud cicla en 4 niveles hasta `intensidad` (con intensidad 8 serían
 *    2°→4°→6°→8°; con 6, 1.5°→3°→4.5°→6°).
 *
 * Así cada elemento queda inclinado de forma distinta y "natural" sin guardar
 * un ángulo a mano por cada uno.
 */
export function rotacionPorPosicion(n: number, intensidad = INTENSIDAD_ROTACION): number {
  const paso = intensidad / 4; // 4 niveles de magnitud
  return (n % 2 === 0 ? -1 : 1) * (paso + (n % 4) * paso);
}
