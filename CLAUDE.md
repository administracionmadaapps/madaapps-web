# Web de Mada Apps

`https://madaapps.es`, en GitHub Pages (rama `main`, raíz), con el dominio en IONOS. El repositorio es
público porque Pages gratis lo exige: no subir nada que no pueda ser público.

## Textos legales

**`primrose-ai/*.html`, `snoozzy/*.html` y `aviso-legal.html` no se editan a mano.** Se generan con:

```
node _herramientas/generar-legales.mjs
```

Lee `res/raw/legal_*.txt`, `res/raw-xx` y `strings.xml` de Primrose AI (`../../MyGardenAI/MyGarden`), `src/legal.ts` de
Snoozzy (`../../GetUp`, el nombre antiguo de su carpeta) y `_herramientas/contenido/`. Hay que ejecutarlo
cada vez que cambie cualquiera de ellos, para que la app y la web digan lo mismo. El titular de Snoozzy
va también escrito en su `legal.ts`: si deja de coincidir con `strings.xml` de Primrose AI, el script
no genera.

**Idiomas.** Las páginas de Snoozzy salen en todos los idiomas de la app: `snoozzy/*.html` en castellano
(de `legal.ts`) y `snoozzy/<id-en-minúsculas>/*.html` en el resto (de `GetUp/src/i18n/legal/<id>.json`).
es-419 usa las de España, como la app. Primrose AI tiene en todos los idiomas las condiciones de uso, el
uso de IA y "Eliminar tus datos" (`primrose-ai/<carpeta>/*.html`, la carpeta es `legal_pr` de `i18n.js`;
en-GB, fr-CA y pt-BR comparten la de en-US, fr-FR y pt-PT): las dos primeras salen de `res/raw-xx` de la app
y la tercera de `docs/traducciones/libro.json` (hoja de cada idioma, filas `borrar_datos:*`; el script
comprueba que su castellano coincide con `contenido/primrose-borrar-datos.txt`). Los títulos de sección
salen de `values-xx/strings.xml`. La protección de datos de Primrose AI y el aviso legal siguen solo en
castellano (cuando exista la traducción de la protección de datos habrá que añadirla al script). Los
textos de menú y títulos salen de `assets/i18n.js`; los de las páginas ("Responsable", "Última
actualización"…) de `_herramientas/contenido/paginas-legales.json`. El script no genera si la app y
`i18n.js` tienen idiomas distintos, si falta un texto o si una traducción tiene otro número de
apartados que el original. `sitemap.xml` también lo escribe el script. Las traducciones de la web
(`i18n.js`, `paginas-legales.json`) no están revisadas por un nativo.

La fecha de "Última actualización" solo se mueve si cambia el texto: `_herramientas/fechas-legales.json`
guarda una huella de lo publicado. Va al repositorio; no se toca a mano salvo para corregir una fecha.

Al añadir una app, se añade una entrada a `APPS` en el script (carpeta, nombre y páginas) y su
fuente de textos. `fechas-legales.json` se indexa por ruta (`snoozzy/privacidad.html`).

## Direcciones

Si cambia la dirección de una página legal, hay que cambiarla también en:

- `web_url_*` en `values/strings.xml` de la app (y regenerar los textos de iOS),
- Play Console: política de privacidad y URL de eliminación de cuenta.

## Reglas

- **Solo fuentes con licencia que permita un repositorio público.** Cabinet Grotesk se quitó por eso.
- **`../assets/` no entra aquí**: es material de origen (99 MB).
- **Sin `.nojekyll`**: Jekyll es lo que impide publicar `_herramientas/`. `_config.yml` excluye este
  fichero.
- **Sin servicios externos**: las fuentes van alojadas aquí. El aviso legal dice que la web no usa
  cookies ni analítica; si eso cambia, hay que cambiar el aviso.
- **DNS en IONOS**: no tocar los MX ni el SPF, que son del correo, ni crear comodines (`*`).
