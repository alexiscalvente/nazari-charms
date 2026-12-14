# Web de Nazarí Charms

Página pública del proyecto de Creación de Empresas (curso 2026-27): https://alexiscalvente.github.io/nazari-charms/

Es una web estática, sin dependencias ni paso de compilación. GitHub Pages publica la rama `main` tal cual.

## Archivos

- `index.html`: todo el contenido (portada, cómo funciona, origen, colección, diseñador, precios, tienda, apertura, cifras y dossier).
- `css/nazari.css`: estilos.
- `js/nazari.js`: comportamiento. Cada módulo va aislado (`modulo("nombre", …)`), así que un fallo en uno no rompe el resto.
- `js/mapas.js`: trazados de los dos mapas. **Se genera** con `python3 herramientas/mapas.py` a partir de los datos de `../presentacion/src/` (Natural Earth y OpenStreetMap); no se edita a mano.
- `img/`: fotos y charms en WebP. `og.jpg` es la imagen que sale al compartir el enlace.

Al cambiar `css/nazari.css` o los `.js`, sube el número de `?v=` en `index.html` para que los móviles no usen la copia antigua.

## Qué hace el JavaScript

- **Pulsera viva** (`Pulsera`): cada charm es un péndulo que responde al scroll, al dedo y a la inclinación del móvil (en iPhone hay que tocar «Mover con el móvil» para dar permiso).
- **Escena «Cómo funciona»**: la pulsera se monta según se baja por la página; con movimiento reducido o sin JS queda como una lista normal.
- **Diseñador**: precio en vivo, máximo de siete charms, «Sorpréndeme», sonido (una nota por charm), guardado en `localStorage` y tarjeta de 1080 × 1350 para compartir. Un enlace `#mi=o~granada.arco~A~0` abre ese diseño.
- **Cifras**: las tres etiquetas («Lo sabemos», «Lo creemos», «Por demostrar») son las mismas que en la presentación del 16/12.

## Datos

Todas las cifras salen del plan de empresa. La lista de espera y los diseños guardados se quedan en el navegador de cada visitante: no hay servidor.

## Probar en local

```sh
python3 -m http.server 8765
# http://127.0.0.1:8765/
```

Hace falta servirla por HTTP (no abrir el archivo directamente) para que funcione la tarjeta de compartir.
