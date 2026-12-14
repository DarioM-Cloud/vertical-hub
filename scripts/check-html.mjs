// Fails when a prerendered page ships without its content. AuthProvider once rendered its children
// only after the session loaded, which never happens on the server, and every page went out with an
// empty body without any test noticing. Run after `next build`.
import { readFileSync } from 'node:fs';

const PAGINAS = ['index', 'privacidad', 'creditos'];
const ETIQUETAS = ['<nav', '<main', '<h1'];

let fallos = 0;
for (const pagina of PAGINAS) {
  const ruta = `.next/server/app/${pagina}.html`;
  let html;
  try {
    html = readFileSync(ruta, 'utf8');
  } catch {
    console.error(`${ruta}: not found. Run next build first, and keep the page static.`);
    fallos += 1;
    continue;
  }
  const faltan = ETIQUETAS.filter((etiqueta) => !html.includes(etiqueta));
  if (faltan.length > 0) {
    console.error(`${ruta}: missing ${faltan.join(', ')} in the server HTML.`);
    fallos += 1;
  } else {
    console.log(`${ruta}: ok`);
  }
}

process.exit(fallos > 0 ? 1 : 0);
