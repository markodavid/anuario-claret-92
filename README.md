# Claret ’92 · Anuario de la Promoción 1992

Página web al estilo de anuario para la promoción de 1992 del **Colegio Claret de Cali**.  
Hecha con HTML, CSS y JavaScript puro (sin dependencias ni build): se puede abrir localmente o subir a cualquier hosting estático.

**Página publicada:** [https://markodavid.github.io/anuario-claret-92/](https://markodavid.github.io/anuario-claret-92/)  
**Repositorio:** [https://github.com/markodavid/anuario-claret-92](https://github.com/markodavid/anuario-claret-92)

## Cómo verla

```bash
npm start
# Abre http://localhost:4173
```

También puedes abrir `index.html` directamente en el navegador, aunque algunos navegadores bloquean las tipografías locales o el portapapeles con `file://`; para verla tal cual y probar todas las funciones usa `npm start` o súbela a un hosting.

## Qué incluye

- **Portada** con libro ilustrado, sello giratorio y tarjetas.
- **La carta**: dedicatoria de la promo y contadores dinámicos (los años se calculan solos).
- **La promo**: directorio con los nombres de la promoción, búsqueda, filtros por categoría (aparecen cuando hay más de una) y ficha ampliada. Cada tarjeta se puede completar con foto, apodo, qué estudió, qué le gusta hacer, un recuerdo y lo que es de su vida hoy.
- **El álbum**: recuerdos en tarjetas tipo polaroid con ilustraciones SVG propias y visor con flechas.
- **La historia**: línea de tiempo de párvulos a grado 11°.
- **Playlist**: casete animado y canciones de 1992 con enlace a YouTube.
- **El muro**: notas adhesivas; cualquier visitante puede dejar su mensaje.
- **Memorial**: sección dedicada a los compañeros fallecidos, con:
  - retrato en **blanco y negro** (foto propia o monograma mientras no haya foto). En modo edición, el icono de cámara sobre la tarjeta abre directamente el selector para subir la foto;
  - una **velita interactiva** por compañero: al encenderla aparece la llama y cambia la iluminación de la foto con un resplandor cálido de vela; al apagarla vuelve la penumbra;
  - **mensajes en memoria** de cada compañero, con nombre y texto, que se conservan y se pueden moderar en modo edición;
  - edición completa en modo edición: agregar, editar, subir foto, escribir tributo o eliminar.
- **Modo edición**: agregar, editar y eliminar compañeros, recuerdos, canciones, mensajes del muro y del memorial; subir fotos; exportar e importar todo en JSON.

## Sobre la información personal

- **No se recopilaron datos ni fotos de familiares desde internet.** Los nombres de la promoción fueron suministrados por el usuario; los gustos, estudios y fotos quedan vacíos para que cada compañero (o su familia, si corresponde) los comparta voluntariamente.
- Los nombres se normalizaron en tildes y mayúsculas. En la lista original aparecían **«Jaiber Evelio Cardona»** y **«Jaiber Cardona»**; se dejaron como dos entradas separadas por si son dos personas distintas. Si es la misma persona, elimina una desde **Personalizar → editar → eliminar**.
- Las **fotos de los compañeros fallecidos** deben subirse solo con autorización de sus familias. El sistema las muestra siempre en blanco y negro.
- Los mensajes del muro y del memorial se guardan en el navegador de quien los escribe. Para que los vea todo el mundo, exporta y publica los datos (ver abajo).

## Personalizar el anuario

### Opción A: desde la página (recomendada)

1. Entra a la página y pulsa **Personalizar** (arriba a la derecha o en cualquier aviso).
2. Edita las tarjetas con el lápiz, agrega o elimina contenido, sube fotos y completa el memorial.
   - Las fotos se comprimen en el navegador antes de guardarse.
   - Todo queda guardado en el **almacenamiento local de tu navegador**.
3. Cuando termines, pulsa **Exportar** en la barra de edición. Se descarga `anuario-claret-92.json`.
4. Para que tus cambios los vea todo el mundo al visitar la web, publica el JSON:

```bash
npm run publicar -- anuario-claret-92.json
```

Eso reescribe `assets/js/datos.js` con una versión nueva (incluyendo perfiles, memorial, fotos, velitas encendidas, mensajes y playlist). Sube la carpeta completa a tu hosting (Netlify, Vercel, GitHub Pages, etc.) y listo.

> **Importante:** los cambios y las velitas encendidas viven en el navegador de cada persona hasta que exportas y publicas. Si editas desde el celular y desde el computador, cada uno tendrá su copia hasta publicar.

### Opción B: a mano

Todo el contenido inicial está en `assets/js/datos.js` (`window.ANUARIO_DATA`). Puedes cambiar textos, perfiles, memorial, recuerdos, mensajes y canciones directamente ahí. Para fotos propias, guárdalas por ejemplo en `assets/fotos/` y usa la ruta en la propiedad `photo` (`"assets/fotos/andres.jpg"`). Si cambias el contenido a mano y quieres que se refleje aunque alguien tenga datos viejos guardados, cambia también `version` por cualquier texto nuevo.

### Consejos

- **¿Quieres quitar los avisos de «Por completar»?** Completa o elimina las tarjetas pendientes; el aviso de la sección desaparece solo.
- **¿Muchas fotos?** Cada foto comprimida pesa aproximadamente entre 80 y 300 KB. El almacenamiento del navegador suele ser de 5 MB; si se llena, exporta lo que llevas y publica para liberar espacio.
- **¿Invitados?** El botón **Compartir anuario** usa el menú nativo del celular o copia el enlace al portapapeles.
- **Respaldo:** el JSON exportado incluye las fotos en base64, así que sirve como copia completa. Puedes reimportarlo con **Importar**.
- **Restablecer:** vuelve al contenido inicial y borra lo guardado en ese navegador.

## Publicar en GitHub Pages

Sí, esta página se puede publicar gratis en **GitHub Pages**: es un sitio estático (HTML, CSS y JavaScript) con rutas relativas y no necesita servidor ni base de datos.

1. Crea un repositorio en GitHub, por ejemplo `anuario-claret-92` (público si usas el plan gratuito).
2. Desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Anuario Claret ’92"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/anuario-claret-92.git
git push -u origin main
```

3. En GitHub entra a **Settings → Pages**. En *Build and deployment* elige:
   - **Source:** Deploy from a branch
   - **Branch:** `main` y carpeta `/ (root)`
   - Pulsa **Save**.
4. En uno o dos minutos la página queda en `https://TU-USUARIO.github.io/anuario-claret-92/`.
5. Cada vez que actualices el contenido: **Personalizar → Exportar → `npm run publicar -- anuario-claret-92.json`**, y luego:

```bash
git add .
git commit -m "Actualizar contenido del anuario"
git push
```

GitHub Pages vuelve a publicar automáticamente. Si quieres usar un dominio propio (por ejemplo `promo92claret.com`), se configura en **Settings → Pages → Custom domain**.

> **Recuerda:** en GitHub Pages no hay servidor para guardar datos compartidos. Los mensajes, las velitas encendidas y los cambios hechos con «Personalizar» quedan en el navegador de cada visitante. Para que todos vean una versión concreta (fotos, perfiles, mensajes y velitas), expórtala y publícala con `npm run publicar` antes de hacer `git push`. El archivo `.nojekyll` ya está incluido para que GitHub sirva todos los archivos tal cual.

## Estructura

```text
.
├── index.html               # Estructura, textos, ilustraciones SVG e iconos
├── .nojekyll                # Evita que GitHub Pages procese el sitio con Jekyll
├── assets/
│   ├── css/styles.css       # Estilos, animaciones, memorial y diseño responsive
│   ├── js/app.js            # Render, modo edición, formularios, velitas y persistencia
│   ├── js/datos.js          # Contenido del anuario (editable / publicable)
│   ├── fonts/               # Fraunces, DM Sans, Caveat y Space Mono (woff2 locales)
│   └── favicon.svg
├── scripts/
│   ├── servidor.mjs         # Servidor local sin dependencias
│   └── publicar.mjs         # Convierte el JSON exportado en datos.js
├── package.json
└── README.md
```

## Notas

- Proyecto independiente hecho con cariño para la Promoción 1992 del Colegio Claret de Cali. **No es una página oficial del colegio.**
- Los perfiles inician solo con el nombre; las historias, fotos y afectos se agregan con consentimiento. Las ilustraciones del álbum, el libro, el casete, el escudo y las velitas son SVG/CSS originales incluidos en el proyecto.
- Tipografías locales bajo licencia SIL Open Font License (Google Fonts): Fraunces, DM Sans, Caveat y Space Mono.
