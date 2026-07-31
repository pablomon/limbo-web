import compra from './compra.js';
import fotoHome from './fotoHome.js';
import home from './home.js';
import mezcal from './mezcal.js';
import nosotros from './nosotros.js';
import obra from './obra.js';
import proceso from './proceso.js';

// El orden de este array es el orden del menú lateral del Studio: primero las
// páginas de texto, luego las colecciones de imágenes, y la configuración al final.
export const schemaTypes = [home, nosotros, mezcal, proceso, obra, fotoHome, compra];
