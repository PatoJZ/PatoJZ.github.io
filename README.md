# Portafolio de Pato — Narrative & Level Designer

Portafolio web estático y bilingüe (**ES / EN**) preparado para **GitHub Pages**, con estética **1-bit dither monocromo**, iluminación sutil y diseño minimalista.

## Estructura del proyecto

- `index.html` — Página principal (Hero interactivo con *dither* en tiempo real, proyectos seleccionados, sobre mí y contacto).
- `projects/evidencia-0.html` — Caso de estudio de **Evidencia 0** (proyecto estrella / tesis sobre diseño sonoro 3D).
- `projects/harvest-survivor.html` — Caso de estudio de **Harvest Survivor** (2D Pixel Art, Level Design y Sonido).
- `projects/midday-crisis.html` — Caso de estudio de **Midday Crisis** (GameMaker, 1.er año, narrativa y niveles).
- `css/styles.css` — Estilos globales, tipografía, iluminaciones y filtro 1-bit sobre imágenes y GIFs.
- `js/i18n.js` — Configuración de enlaces personales (`SITE_LINKS`) y traducciones en español e inglés.
- `js/dither-hero.js` — Campo de luz 1-bit *Bayer dither* del encabezado principal.
- `js/main.js` — Cambio de idioma, hidratación de enlaces y revelación de color al pasar el cursor.
- `assets/media/` — Capturas y animaciones `.webp` optimizadas para carga rápida en web.
- `CAPTURAS/` — Tus archivos originales sin comprimir (excluida de Git por `.gitignore` para no subir ~230 MB pesados a GitHub Pages).

---

## 1. Enlaces personales configurados (`js/i18n.js`)

En `js/i18n.js`, el bloque `window.SITE_LINKS` está configurado únicamente con tus tres enlaces activos:

```js
window.SITE_LINKS = {
  evidenciaItch: "https://sdk1.itch.io/evidencia0",
  linkedin: "https://www.linkedin.com/in/patricio-jiménez-alarcón-117637205/",
  email: "mailto:patojimenez08@gmail.com"
};
```

---

## 2. Cómo publicarlo gratis en GitHub Pages

1. Crea un repositorio público en GitHub (por ejemplo `portafolio` o `tuusuario.github.io`).
2. Sube el contenido de esta carpeta a la rama `main` (el archivo `.gitignore` evitará subir `CAPTURAS/`, subiendo únicamente `assets/media/` optimizado).
3. En GitHub, entra a **Settings → Pages**.
4. En **Build and deployment → Source**, elige **Deploy from a branch**, selecciona la rama `main` y la carpeta `/ (root)`.
5. Guarda los cambios: en 1 o 2 minutos tu portafolio estará en línea en `https://tuusuario.github.io/portafolio/` (o `https://tuusuario.github.io/`).
