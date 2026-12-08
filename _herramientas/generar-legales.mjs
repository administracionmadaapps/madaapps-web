// Genera las páginas legales de las apps (Primrose AI y Snoozzy) a partir de los textos de cada app.
//
//   node _herramientas/generar-legales.mjs
//
// Existe por un motivo concreto: **los textos legales tienen que decir lo mismo
// en la app y en la web**. La aplicación los lleva empaquetados en res/raw y
// Google Play exige publicarlos en una URL pública. Copiándolos a mano, el día
// que se retoque un párrafo la web se queda vieja sin que nadie se entere, y en
// un texto legal eso es decir dos cosas distintas sobre los datos de alguien.
//
// Hay que volver a ejecutarlo cada vez que cambie un fichero legal de res/raw,
// legal_owner, legal_contact, legal_nif o legal_address en strings.xml, un
// texto de _herramientas/contenido/ o `src/legal.ts` de Snoozzy (carpeta GetUp).
//
// Las carpetas que empiezan por "_" no se publican en GitHub Pages (por eso la
// web no lleva .nojekyll).
//
// Cada app es una entrada de APPS (carpeta de salida, nombre y páginas). Las de
// Primrose AI salen de res/raw de MyGarden; las de Snoozzy, de `src/legal.ts` de
// GetUp, que es de donde las lee la propia aplicación.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERRAMIENTAS = dirname(fileURLToPath(import.meta.url));
const WEB = join(HERRAMIENTAS, '..');
const CONTENIDO = join(HERRAMIENTAS, 'contenido');
const FECHAS = join(HERRAMIENTAS, 'fechas-legales.json');

// Dónde se publica. Solo para el canonical y las metas de compartir: los enlaces
// entre páginas son relativos.
const SITIO = 'https://madaapps.es/';

// La carpeta "res" de la app. Si la app cambia de sitio, esta línea es lo único
// que hay que cambiar.
const RES = join(WEB, '..', '..', 'MyGardenAI', 'MyGarden', 'app', 'src', 'main', 'res');
const RAW = join(RES, 'raw');

// Los textos legales de Snoozzy viven en TypeScript, en la app (la carpeta se llama GetUp: es su nombre
// antiguo). Se leen de ahí, sin copiarlos, por el mismo motivo que los de Primrose AI.
const SNOOZZY_TS = join(WEB, '..', '..', 'GetUp', 'src', 'legal.ts');

// Imagen que se ve al compartir un enlace de la web (WhatsApp, Slack…). Las apps que no
// tienen una propia no la llevan: mejor sin imagen que con la de otra app.
const OG_WEB = { imagen: 'assets/primrose-logo.jpg', ancho: 1024, alto: 926, alt: 'Primrose AI' };

/**
 * Las apps y sus páginas, en el orden en que salen en la web. `fuentes` se concatenan en
 * el orden dado. `indice` añade "En esta página" arriba: las páginas largas lo
 * piden; la de borrar datos no, porque lo que importa está ya a la vista.
 *
 * `destacar` lista títulos de apartado que se pintan en un recuadro aparte, para
 * lo que el lector tiene que hacer o no puede pasar por alto. Se identifican por
 * su título: si el texto de la app lo cambia, esto falla en vez de dejar de
 * destacarlo sin que nadie lo note. `asunto` es el asunto que llevan los enlaces
 * de correo dentro de esos recuadros.
 *
 * `fuentes` puede ser un fichero (`fichero`) o un texto de `src/legal.ts` de Snoozzy (`ts`).
 */
const APPS = [
  {
    slug: 'primrose-ai',
    nombre: 'Primrose AI',
    og: OG_WEB,
    paginas: [
      {
        salida: 'privacidad.html',
        titulo: 'Protección de datos',
        entradilla: 'Qué datos registra Primrose AI, dónde se guardan y qué puedes hacer con ellos.',
        fuentes: [{ fichero: join(RAW, 'legal_datos.txt') }],
        indice: true,
      },
      {
        salida: 'terminos.html',
        titulo: 'Condiciones de uso',
        entradilla: 'Las condiciones que acepta quien usa la aplicación.',
        fuentes: [{ fichero: join(RAW, 'legal_terminos.txt') }],
        indice: true,
      },
      {
        salida: 'ia.html',
        titulo: 'Uso de inteligencia artificial',
        entradilla: 'Qué se envía al modelo, con qué límites, y hasta dónde llega lo que responde.',
        // Dos ficheros en una página: en la app son dos apartados plegables del
        // mismo bloque, y separarlos aquí obligaría a leer medio asunto. Cada
        // fichero abre con su título (h2) y sus apartados cuelgan de él (h3).
        fuentes: [
          { fichero: join(RAW, 'legal_ia.txt'), titulo: 'Cómo se tratan tus imágenes' },
          { fichero: join(RAW, 'legal_ia_limites.txt'), titulo: 'Límites de la información' },
        ],
        indice: true,
        // Lo único de la web que puede hacerle daño a alguien si se lee por encima:
        // la toxicidad y que la app no dice qué se puede comer ni tomar.
        destacar: ['Toxicidad', 'Consumo y usos medicinales'],
      },
      {
        salida: 'borrar-datos.html',
        titulo: 'Eliminar tus datos',
        entradilla: 'Cómo eliminar tu cuenta y todo lo que tenga asociado, con la aplicación instalada o sin ella.',
        fuentes: [{ fichero: join(CONTENIDO, 'primrose-borrar-datos.txt') }],
        // Las dos vías para pedir el borrado, que es a lo que se viene a esta
        // página, y lo que hay que hacer antes para no seguir pagando.
        destacar: ['Antes de borrar: cancela la suscripción', 'Desde la aplicación', 'Si ya la has desinstalado'],
        asunto: 'Eliminar mi cuenta',
      },
    ],
  },
  {
    slug: 'snoozzy',
    nombre: 'Snoozzy',
    paginas: [
      {
        salida: 'privacidad.html',
        titulo: 'Protección de datos',
        entradilla: 'Qué datos maneja Snoozzy, dónde se guardan y qué puedes hacer con ellos.',
        fuentes: [{ ts: 'PRIVACIDAD' }],
        clave: 'privacidad', sd: 'sd1',
        indice: true,
      },
      {
        salida: 'terminos.html',
        titulo: 'Condiciones de uso',
        entradilla: 'Las condiciones que acepta quien usa la aplicación y contrata la suscripción.',
        fuentes: [{ ts: 'TERMINOS' }],
        clave: 'terminos', sd: 'sd2',
        indice: true,
      },
    ],
  },
];

/**
 * El responsable y el correo salen de strings.xml, que es de donde los saca
 * también la aplicación. Leerlos de ahí y no repetirlos aquí es lo que evita que
 * la web nombre a un responsable y la app a otro.
 */
function valorDeStrings(nombre) {
  const xml = readFileSync(join(RES, 'values', 'strings.xml'), 'utf8');
  const encontrado = xml.match(new RegExp(`<string name="${nombre}"[^>]*>([^<]*)</string>`));
  if (!encontrado) throw new Error(`Falta ${nombre} en strings.xml`);
  return encontrado[1].trim();
}

const responsable = valorDeStrings('legal_owner');
const contacto = valorDeStrings('legal_contact');
const nif = valorDeStrings('legal_nif');
const domicilio = valorDeStrings('legal_address');

function escapar(texto) {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Parte el formato de res/raw en trozos de texto: los que empiezan por "# " son
 * subtítulos y el resto párrafos. Es deliberadamente pobre, igual que el que
 * pinta la aplicación: párrafos separados por una línea en blanco, y nada más,
 * porque nada más hay.
 *
 * Las líneas de dentro de un párrafo van cortadas a lo ancho del fichero y se
 * vuelven a unir: los saltos son del fichero, no del texto.
 *
 * **Un subtítulo se lleva solo su primera línea.** En los ficheros el "# " no
 * lleva línea en blanco detrás, así que el título y el párrafo que le sigue caen
 * en el mismo bloque; sin separarlos, el párrafo entero se pinta como título.
 */
function trozos(texto) {
  return texto
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n\s*\n/)
    .flatMap((bloque) => {
      const limpio = bloque.trim();
      if (!limpio.startsWith('# ')) return [limpio];
      const salto = limpio.indexOf('\n');
      return salto === -1 ? [limpio] : [limpio.slice(0, salto), limpio.slice(salto + 1)];
    })
    .map((trozo) => trozo.trim().split('\n').map((l) => l.trim()).join(' '))
    .filter((trozo) => trozo.length > 0);
}

/**
 * El id de un título, para poder enlazarlo: en minúsculas, sin tildes y con
 * guiones. Si ya hay uno igual en la página se numera, porque un id repetido
 * lleva siempre al primero sin avisar.
 */
function idDe(texto, usados) {
  const base =
    texto
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'apartado';
  let id = base;
  for (let n = 2; usados.has(id); n++) id = `${base}-${n}`;
  usados.add(id);
  return id;
}

/**
 * Negrita entre dobles asteriscos, para marcar los nombres de la interfaz en los
 * textos propios de la web. Los textos de la app no llevan asteriscos; si alguno
 * los llevara, saldrían en negrita aquí y no en la app.
 */
function enNegrita(html) {
  return html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/**
 * Los dos únicos enlaces que aparecen en estos textos, puestos a mano y no
 * detectando direcciones por su forma: un detector se equivoca con los puntos
 * finales y aquí solo hay dos casos. Se hace después de escapar para no romper
 * las comillas del atributo.
 *
 * Con `asunto`, el correo se abre ya con el asunto puesto.
 */
function enlazar(html, asunto) {
  const consulta = asunto ? `?subject=${encodeURIComponent(asunto)}` : '';
  return html
    .replaceAll(contacto, `<a href="mailto:${contacto}${consulta}">${contacto}</a>`)
    .replaceAll('www.aepd.es', '<a href="https://www.aepd.es" rel="noopener">www.aepd.es</a>');
}

/**
 * Pasa los trozos a html. Cada uno es `{ nivel, texto }` si es un título (2 o 3)
 * o `{ texto }` si es un párrafo. Devuelve también los títulos con su id, que es
 * lo que necesita el índice de la página.
 *
 * Un apartado de `destacar` va entero (título y párrafos hasta el siguiente
 * título) dentro de un recuadro. El `asunto` solo se pone a los correos de esos
 * recuadros: son los que dicen "escribe a…" para hacer algo, y el de otro
 * apartado, como "si algo no funciona", es otro asunto.
 */
function apartados(items, { destacar = [], asunto } = {}) {
  const usados = new Set();
  const titulos = [];
  const salida = [];
  let destacado = false;
  const cerrar = () => {
    if (destacado) salida.push('</div>');
    destacado = false;
  };

  for (const { nivel, texto } of items) {
    if (!nivel) {
      salida.push(`<p>${enNegrita(enlazar(escapar(texto), destacado ? asunto : undefined))}</p>`);
      continue;
    }
    cerrar();
    const id = idDe(texto, usados);
    titulos.push({ nivel, texto, id });
    destacado = destacar.includes(texto);
    if (destacado) salida.push('<div class="destacado">');
    salida.push(`<h${nivel} id="${id}">${enlazar(escapar(texto))}</h${nivel}>`);
  }
  cerrar();

  for (const t of destacar) {
    if (!titulos.some((x) => x.texto === t)) {
      throw new Error(`No hay ningún apartado "${t}" que destacar`);
    }
  }
  return { html: salida.join('\n'), titulos };
}

/**
 * "En esta página", plegado: las páginas largas son decenas de pantallas en un
 * móvil, pero desplegado empujaría el texto hacia abajo antes de empezar. Los
 * apartados de segundo nivel van sangrados, nada más: la lista es plana.
 */
function indicePagina(titulos, etiqueta = 'En esta página') {
  const enlaces = titulos
    .map(({ nivel, texto, id }) => `    <li${nivel === 3 ? ' class="sub"' : ''}><a href="#${id}">${escapar(texto)}</a></li>`)
    .join('\n');
  return `<nav class="contenido" aria-label="${escapar(etiqueta)}">
  <details>
    <summary>${escapar(etiqueta)}</summary>
    <ul>
${enlaces}
    </ul>
  </details>
</nav>`;
}

/**
 * La fecha de "Última actualización" es la del último cambio del texto legal, y
 * no la de ejecutar este script: una regeneración por un cambio de diseño no
 * puede decir que la política cambió. Por eso se guarda una huella del texto
 * publicado en fechas-legales.json (va al repositorio) y la fecha solo se mueve
 * cuando la huella cambia.
 *
 * La huella sale del texto ya con los datos sustituidos, de modo que también
 * detecta un cambio de NIF o de domicilio, y sin las etiquetas, de modo que
 * retocar el html no mueve la fecha.
 */
function fechaDe(salida, html, fechas, idioma = 'es-ES') {
  const huella = createHash('sha256')
    .update(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
    .digest('hex');
  if (fechas[salida]?.huella !== huella) {
    fechas[salida] = { huella, fecha: new Date().toISOString().slice(0, 10) };
  }
  return new Date(`${fechas[salida].fecha}T12:00:00`).toLocaleDateString(idioma, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Una página completa. `ruta` es su dirección dentro de la web y `raiz` el camino
 * relativo hasta la raíz, porque las de cada app van en su carpeta y el aviso
 * legal no. Las de una app añaden la vuelta a su ficha y sus otros documentos.
 *
 * El canonical y las metas de compartir llevan el dominio entero: quien lee esas
 * metas (WhatsApp, Telegram, Slack…) no resuelve rutas relativas.
 */
function pagina({ ruta, raiz, marca, titulo, entradilla, cuerpo, actualizado, app, salida, idioma = ES, alternas = [], selector = [] }) {
  const esDeApp = Boolean(app);
  const c = idioma.chrome;
  const otras = (app?.paginas ?? [])
    .filter((p) => p.salida !== salida)
    .map((p) => `        <li><a href="${p.salida}">${escapar(p.titulo)}</a></li>`)
    .join('\n');
  // Las páginas de una app llevan la imagen de esa app (si la tiene); las de la web, la de la web.
  const og = esDeApp ? app.og : OG_WEB;
  const metaImagen = og
    ? `\n<meta property="og:image" content="${SITIO}${og.imagen}">
<meta property="og:image:width" content="${og.ancho}">
<meta property="og:image:height" content="${og.alto}">
<meta property="og:image:alt" content="${escapar(og.alt ?? app.nombre)}">`
    : '';
  const descripcion = escapar(entradilla);
  const nombre = `${escapar(titulo)} · ${marca}`;
  return `<!doctype html>
<html lang="${idioma.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Generado por _herramientas/generar-legales.mjs. No editar a mano. -->
<title>${nombre}</title>
<meta name="description" content="${descripcion}">
<link rel="canonical" href="${SITIO}${ruta}">${alternas.map(([h, r]) => `
<link rel="alternate" hreflang="${h}" href="${SITIO}${r}">`).join('')}
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${raiz}assets/icono.png" type="image/png">
<link rel="apple-touch-icon" href="${raiz}assets/icono.png">
<meta property="og:site_name" content="Mada Apps">
<meta property="og:type" content="website">${idioma.og ? `\n<meta property="og:locale" content="${idioma.og}">` : ''}
<meta property="og:title" content="${nombre}">
<meta property="og:description" content="${descripcion}">
<meta property="og:url" content="${SITIO}${ruta}">${metaImagen}
<link rel="preload" as="font" type="font/woff2" href="${raiz}assets/fonts/InstrumentSans-Variable-latin.woff2" crossorigin>
<link rel="stylesheet" href="${raiz}assets/legal.css">
</head>
<body>

<header class="cabecera">
  <a href="${raiz}index.html" class="logo">Mada Apps</a>
  <nav>
    <a href="${raiz}index.html${idioma.q}#aplicaciones" class="active">${escapar(idioma.apps)}</a>
    <a href="${raiz}index.html${idioma.q}#contacto">${escapar(idioma.contacto)}</a>${
      selector.length > 1
        ? `
    <label class="lang" title="${escapar(idioma.t.lang_label)}">
      <span class="lang-code" aria-hidden="true">${escapar(idioma.t.short)}</span>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5 6 8.5l4-4"/></svg>
      <select aria-label="${escapar(idioma.t.lang_label)}">
${selector
        .map((o) => `        <option value="${o.id}" data-href="${o.href}" data-short="${escapar(o.short)}"${o.id === idioma.id ? ' selected' : ''}>${escapar(o.nombre)}</option>`)
        .join('\n')}
      </select>
    </label>`
        : ''
    }
  </nav>
</header>

<div class="pagina">${
    esDeApp
      ? `
  <a class="volver" href="${raiz}index.html${idioma.q}#app/${app.slug}" aria-label="${escapar(c.volver.replace('{app}', app.nombre))}">
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M46 24H3M19 8 3 24l16 16"/></svg>
    <span>${escapar(app.nombre)}</span>
  </a>`
      : ''
  }
  <h1>${escapar(titulo)}</h1>
  <p class="entradilla">${descripcion}</p>

  <main class="legal">
${cuerpo}
  </main>

  <footer class="pie">${
    esDeApp
      ? `
    <nav aria-label="${escapar(c.otros.replace('{app}', app.nombre))}">
      <p class="pie-titulo">${escapar(c.mas.replace('{app}', app.nombre))}</p>
      <ul>
${otras}
      </ul>
    </nav>`
      : ''
  }
    <p>${escapar(c.responsable)}: ${escapar(responsable)} &middot; <a href="mailto:${contacto}">${contacto}</a></p>
    <p>${escapar(c.actualizado)}: ${actualizado}</p>${
      esDeApp
        ? `
    <p><a href="${raiz}aviso-legal.html" hreflang="es">${escapar(idioma.aviso)}</a></p>`
        : ''
    }
  </footer>
</div>

<button class="arriba" type="button" aria-label="Volver arriba">
  <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 46V3M8 19 24 3l16 16"/></svg>
</button>
<script>
  document.querySelector('.arriba').addEventListener('click', () =>
    scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));${
    selector.length > 1
      ? `
  (function () {
    const sel = document.querySelector('.lang select'), code = document.querySelector('.lang-code');
    // es-419 comparte las páginas de España: si es el idioma guardado, se muestra como tal.
    try {
      const guardado = localStorage.getItem('lang');
      if (guardado === 'es-419' && sel.value === 'es-ES') sel.value = 'es-419';
    } catch (e) {}
    code.textContent = sel.selectedOptions[0].dataset.short;
    sel.addEventListener('change', () => {
      try { localStorage.setItem('lang', sel.value); } catch (e) {}
      location.href = sel.selectedOptions[0].dataset.href;
    });
  })();`
      : ''
  }
</script>

</body>
</html>
`;
}

/**
 * Un texto de `src/legal.ts` de Snoozzy: la plantilla entre comillas inversas de
 * `const <clave> = \`…\`;`. Se lee con una expresión regular y no importando el
 * módulo, porque es TypeScript. Si alguien le pusiera una interpolación o una
 * barra invertida al texto, aquí saldría distinto que en la app: mejor no generar.
 */
function textoDeTs(clave) {
  const ts = readFileSync(SNOOZZY_TS, 'utf8');
  const encontrado = ts.match(new RegExp(`const ${clave} = \`([\\s\\S]*?)\`;`));
  if (!encontrado) throw new Error(`Falta ${clave} en ${SNOOZZY_TS}`);
  if (/\\|\$\{/.test(encontrado[1])) throw new Error(`${clave} en legal.ts lleva \\ o \${…}: el script no lo entiende`);
  return encontrado[1];
}

/**
 * El titular de Snoozzy está escrito en `legal.ts`, aparte de en strings.xml. Si
 * dejaran de coincidir, la web diría una cosa y la app otra: se corta aquí.
 */
function comprobarTitularDeSnoozzy() {
  const ts = readFileSync(SNOOZZY_TS, 'utf8');
  const titular = ts.match(/const TITULAR = \{([\s\S]*?)\};/);
  if (!titular) throw new Error(`Falta TITULAR en ${SNOOZZY_TS}`);
  for (const [clave, valor] of Object.entries({ responsable, nif, domicilio, contacto })) {
    const dato = titular[1].match(new RegExp(`${clave}: '([^']*)'`));
    if (!dato || dato[1] !== valor) {
      throw new Error(`TITULAR.${clave} de Snoozzy (${dato?.[1]}) no coincide con strings.xml de Primrose AI (${valor})`);
    }
  }
}

function itemsDe(fuentes) {
  return fuentes.flatMap(({ fichero, ts, titulo, texto: propio, origen }) => {
    const texto = (ts ? textoDeTs(ts) : propio ?? readFileSync(fichero, 'utf8'))
      .replaceAll('{responsable}', responsable)
      .replaceAll('{contacto}', contacto)
      .replaceAll('{nif}', nif)
      .replaceAll('{domicilio}', domicilio);
    // Un marcador nuevo en los textos que no se sustituya aquí saldría tal cual
    // en la página legal; mejor que la web no se genere.
    const suelto = texto.match(/\{[a-z]+\}/);
    if (suelto) throw new Error(`${fichero ?? ts ?? origen}: ${suelto[0]} sin sustituir`);
    // Un fichero con título propio es un grupo (h2) y sus apartados cuelgan de
    // él (h3); sin título, los apartados son el primer nivel de la página.
    const nivel = titulo ? 3 : 2;
    return [
      ...(titulo ? [{ nivel: 2, texto: titulo }] : []),
      ...trozos(texto).map((t) => (t.startsWith('# ') ? { nivel, texto: t.slice(2) } : { texto: t })),
    ];
  });
}

const fechas = existsSync(FECHAS) ? JSON.parse(readFileSync(FECHAS, 'utf8')) : {};

// Antes la clave era solo el nombre del fichero (había una app). Ahora es la ruta, porque Snoozzy
// también tiene privacidad.html; las fechas ya guardadas de Primrose AI pasan a su clave nueva.
for (const { salida } of APPS[0].paginas) {
  if (fechas[salida] && !fechas[`primrose-ai/${salida}`]) {
    fechas[`primrose-ai/${salida}`] = fechas[salida];
    delete fechas[salida];
  }
}

// ---------------------------------------------------------------------------------------------
// Idiomas. Los textos de la web (menú, títulos, enlaces) salen de assets/i18n.js; los de las páginas
// (fecha, "Responsable"…) de contenido/paginas-legales.json; y los textos legales de Snoozzy, de los
// `src/i18n/legal/<id>.json` de la app. Primrose AI y el aviso legal solo existen en castellano.
// ---------------------------------------------------------------------------------------------
// Sin `ES` definido más arriba, la plantilla no podría tener un idioma por defecto: se define aquí,
// antes de generar nada.
var ES;
const GETUP_I18N = join(WEB, '..', '..', 'GetUp', 'src', 'i18n');
const ventana = {};
new Function('window', readFileSync(join(WEB, 'assets', 'i18n.js'), 'utf8'))(ventana);
const I18N = ventana.I18N;
const PAGINAS = JSON.parse(readFileSync(join(CONTENIDO, 'paginas-legales.json'), 'utf8'));

function idiomaDe(id) {
  const t = I18N[id];
  const c = PAGINAS[id];
  if (!t || !c) throw new Error(`Falta el idioma ${id} en assets/i18n.js o en paginas-legales.json`);
  for (const k of ['actualizado', 'responsable', 'mas', 'volver', 'otros']) {
    if (!c[k]) throw new Error(`paginas-legales.json: falta ${k} en ${id}`);
  }
  for (const k of ['nav_apps', 'nav_contact', 'legal_notice', 'pg_toc', 'sd1t', 'sd1d', 'sd2t', 'sd2d']) {
    if (!t[k]) throw new Error(`assets/i18n.js: falta ${k} en ${id}`);
  }
  const [lengua, region] = id.split('-');
  return {
    id,
    html: id === 'es-ES' ? 'es' : id,
    og: region ? `${lengua}_${region}` : null,
    q: id === 'es-ES' ? '' : `?lang=${id}`,
    apps: t.nav_apps,
    contacto: t.nav_contact,
    aviso: t.legal_notice,
    toc: t.pg_toc,
    chrome: c,
    t,
  };
}
ES = idiomaDe('es-ES');

// Los idiomas de la app y los de la web tienen que ser los mismos: un idioma sin textos legales
// enviaría al lector a un enlace roto.
const IDIOMAS_APP = [...readFileSync(join(GETUP_I18N, 'index.ts'), 'utf8').matchAll(/\{ id: '([^']+)', nombre: '[^']+' \}/g)].map((m) => m[1]);
if (IDIOMAS_APP.length < 30) throw new Error('No se han podido leer los idiomas de src/i18n/index.ts');
const enWeb = new Set(ventana.I18N_ORDER);
for (const id of IDIOMAS_APP) {
  if (!enWeb.has(id)) throw new Error(`La app tiene ${id} y la web no (assets/i18n.js)`);
  // es-ES (raíz) y es-419 (usa los de España) no tienen carpeta propia.
  const esperado = id === 'es-419' || id === 'es-ES' ? '' : id.toLowerCase();
  if (I18N[id].legal !== esperado) throw new Error(`i18n.js: legal de ${id} es "${I18N[id].legal}", debería ser "${esperado}"`);
}
for (const id of enWeb) if (!IDIOMAS_APP.includes(id)) throw new Error(`La web tiene ${id} y la app no`);

// es-419 no tiene textos legales propios: usa los de España, igual que la app.
const IDIOMAS_LEGALES = IDIOMAS_APP.filter((id) => id !== 'es-419');
const carpetaDe = (id) => (id === 'es-ES' ? '' : `${id.toLowerCase()}/`);
const rutaSnoozzy = (id, salida) => `snoozzy/${carpetaDe(id)}${salida}`;
const titularesDe = (texto) => (texto.match(/^# /gm) ?? []).length;

/** Las variantes de una app: un idioma para Primrose AI (castellano), todos los de la app para Snoozzy. */
function variantes(app) {
  if (app.slug !== 'snoozzy') return [{ idioma: ES, carpeta: '', paginas: app.paginas }];
  return IDIOMAS_LEGALES.map((id) => {
    const idioma = idiomaDe(id);
    if (id === 'es-ES') return { idioma, carpeta: '', paginas: app.paginas };
    const json = JSON.parse(readFileSync(join(GETUP_I18N, 'legal', `${id}.json`), 'utf8'));
    const paginas = app.paginas.map((p) => {
      const texto = json[p.clave];
      if (!texto?.trim()) throw new Error(`legal/${id}.json: falta ${p.clave}`);
      const original = textoDeTs(p.fuentes[0].ts);
      // Mismos apartados que el texto en castellano: si falta o sobra uno, la traducción está
      // incompleta o es de otra versión del texto.
      if (titularesDe(texto) !== titularesDe(original)) {
        throw new Error(`legal/${id}.json (${p.clave}): ${titularesDe(texto)} apartados, el original tiene ${titularesDe(original)}`);
      }
      return {
        ...p,
        titulo: idioma.t[`${p.sd}t`],
        entradilla: idioma.t[`${p.sd}d`],
        fuentes: [{ texto, origen: `legal/${id}.json (${p.clave})` }],
      };
    });
    return { idioma, carpeta: carpetaDe(id), paginas };
  });
}

const rutas = ['', 'aviso-legal.html'];

for (const app of APPS) {
  if (app.slug === 'snoozzy') comprobarTitularDeSnoozzy();
  for (const { idioma, carpeta, paginas } of variantes(app)) {
    mkdirSync(join(WEB, app.slug, carpeta), { recursive: true });
    for (const p of paginas) {
      const { html, titulos } = apartados(itemsDe(p.fuentes), p);
      const cuerpo = (p.indice ? indicePagina(titulos, idioma.toc) + '\n' : '') + html;
      const ruta = `${app.slug}/${carpeta}${p.salida}`;
      const actualizado = fechaDe(ruta, cuerpo, fechas, idioma.id);
      // Cada versión dice cuáles son las demás (y es-419 comparte la de España).
      const alternas =
        app.slug === 'snoozzy'
          ? [
              ...IDIOMAS_APP.map((id) => [id, rutaSnoozzy(id === 'es-419' ? 'es-ES' : id, p.salida)]),
              ['x-default', rutaSnoozzy('es-ES', p.salida)],
            ]
          : [];
      // Solo los idiomas en los que existe esta página (es-419 lleva a la de España). Primrose AI y el
      // aviso legal solo están en castellano: sin selector.
      const selector =
        app.slug === 'snoozzy'
          ? IDIOMAS_APP.map((id) => ({
              id,
              nombre: I18N[id].name,
              short: I18N[id].short,
              // Relativo a la carpeta de esta página: desde una carpeta de idioma se sube una.
              href: (carpeta ? '../' : '') + carpetaDe(id === 'es-419' ? 'es-ES' : id) + p.salida,
            }))
          : [];
      writeFileSync(
        join(WEB, ruta),
        pagina({
          ...p,
          selector,
          ruta,
          raiz: '../'.repeat(carpeta ? 2 : 1),
          marca: `${app.nombre} · Mada Apps`,
          cuerpo,
          actualizado,
          app: { ...app, paginas },
          idioma,
          alternas,
        })
      );
      rutas.push(ruta);
      console.log('✓', ruta);
    }
  }
}

// El aviso legal es de la web entera y no de una app. Sale de aquí para que el
// NIF y el domicilio vengan de strings.xml, igual que en las páginas de la app.
const { html: aviso } = apartados(itemsDe([{ fichero: join(CONTENIDO, 'aviso-legal.txt') }]));
writeFileSync(
  join(WEB, 'aviso-legal.html'),
  pagina({
    ruta: 'aviso-legal.html',
    raiz: '',
    marca: 'Mada Apps',
    titulo: 'Aviso legal',
    entradilla: 'Quién hay detrás de esta web y qué datos recoge.',
    cuerpo: aviso,
    actualizado: fechaDe('aviso-legal.html', aviso, fechas),
  })
);
console.log('✓ aviso-legal.html');

// El sitemap sale de las páginas generadas, para que no se quede corto cuando se añada un idioma.
writeFileSync(
  join(WEB, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => `  <url><loc>${SITIO}${r}</loc></url>`).join('\n')}\n</urlset>\n`
);

writeFileSync(FECHAS, JSON.stringify(fechas, null, 2) + '\n');
