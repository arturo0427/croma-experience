# CROMA — Una experiencia interactiva sobre la mirada

[![Cámara vintage junto al lema de CROMA «No mires. Revela.»](public/images/croma-og.jpg)](https://arturo0427.github.io/croma-experience/)

**[Abrir la experiencia](https://arturo0427.github.io/croma-experience/)** · [Ejecutar en local](#ejecutar-en-local) · [Explorar el código](#explorar-el-código)

Una persona pasa frente a una fachada. En un encuadre, la figura es el centro de la escena. En otro, desaparece y solo quedan las líneas del edificio, la luz y las sombras. **¿Cuántas fotos distintas caben en una misma imagen?**

CROMA es un proyecto de desarrollo web creativo de [Arturo Muñoz](https://github.com/arturo0427). El recorrido empieza frente a una cámara 3D. Al desplazarte, atraviesas el objetivo y tomas el control del visor. La fotografía que compones aparece en el cierre de la historia.

## Prueba dos encuadres

1. Avanza hasta el visor o pulsa `Tab` para encontrar **Ir al visor fotográfico** y actívalo con `Enter`.
2. Elige **3:2** y conserva el contexto de la calle. Mueve el encuadre con un clic, un toque, un arrastre o las flechas del teclado cuando el marco tenga el foco.
3. Pulsa **Capturar**, compara **Original**, **Luz**, **Sombra** y **Materia**, y guarda la fotografía en PNG.
4. Vuelve a encuadrar. Prueba **1:1** o **4:5** y acerca la imagen hasta **2,5×**. Compara qué cambia cuando dejas a la persona fuera del marco.

El visor trabaja con una fotografía incluida en el proyecto. La captura y la exportación se realizan en el navegador.

## Ejecutar en local

Usa **Node.js 24** y **npm** para reproducir el entorno del despliegue. Para ver la escena 3D necesitas un navegador con WebGL 2.

```bash
git clone https://github.com/arturo0427/croma-experience.git
cd croma-experience
npm ci
npm run dev
```

Abre la dirección que indique Vite, normalmente `http://localhost:5173/`. Añade `#debug` al final de la URL para activar el monitor de rendimiento en desarrollo.

Para revisar la versión de producción, detén el servidor de desarrollo y ejecuta:

```bash
npm run build
npm run preview
```

Abre la ruta `/croma-experience/` en el servidor de vista previa, normalmente `http://localhost:4173/croma-experience/`. La diferencia de ruta reproduce el subdirectorio que usa GitHub Pages.

## Explorar el código

El punto de entrada es [main.js](src/main.js). Desde ahí, [Experience.js](src/Experience/Experience.js) coordina la escena de Three.js, los recursos y el ciclo de renderizado. Para seguir una interacción de principio a fin, empieza por estas tres preguntas.

### ¿Cómo sigue el iris al objetivo de la cámara?

[FocusMotion.js](src/motion/FocusMotion.js) toma un punto de referencia del lente. [projectToScreen.js](src/Experience/Utils/projectToScreen.js) proyecta su posición 3D sobre la pantalla y convierte el resultado en porcentajes. El eje vertical se invierte porque en CSS el origen está arriba. Así, el centro de la transición sigue al modelo aunque cambie el tamaño de la ventana.

### ¿Cuándo deja de dibujarse la escena 3D?

[ExperienceMotion.js](src/motion/ExperienceMotion.js) conecta el desplazamiento con una línea de tiempo de GSAP y ScrollTrigger. Dos etiquetas separan decisiones que ocurren en momentos distintos:

- `sceneCovered` indica que la fotografía ya cubre la escena. A partir de ahí, el ciclo principal omite el renderizado WebGL. Al retroceder, vuelve a dibujar la cámara.
- `viewfinderInteractive` marca cuándo se habilitan los controles del visor.

**Prueba en local.** Abre `/#debug`, avanza hasta el visor y vuelve hacia la cámara. Observa el monitor al cruzar la transición en ambos sentidos.

### ¿Cómo coincide el PNG con el encuadre?

[ViewfinderInteraction.js](src/interactions/ViewfinderInteraction.js) gestiona la posición, el formato y el acercamiento. Al capturar, el proceso se divide en tres pasos:

1. [capturePhoto.js](src/interactions/utils/capturePhoto.js) calcula qué parte de la imagen oculta `object-fit: cover` y transforma las coordenadas del marco en píxeles de la fotografía original.
2. [applyPhotoTreatment.js](src/interactions/utils/applyPhotoTreatment.js) aplica el tratamiento elegido a la captura.
3. [exportPhoto.js](src/interactions/utils/exportPhoto.js) limita el lado mayor de la fotografía a 1800 px, sin ampliarla, y añade el marco y el pie antes de generar el PNG. El archivo final puede superar los 1800 px por esos márgenes.

## Accesibilidad y movimiento

[AccessibleNarrative.js](src/ui/AccessibleNarrative.js) mantiene el relato disponible para lectores de pantalla sin depender de la posición del scroll. El visor comunica la posición del encuadre y permite completar la captura con teclado.

Con `prefers-reduced-motion: reduce`, la presentación evita el recorrido animado de cámara y las secciones fijadas. El visor, los tratamientos y la descarga siguen disponibles.

## Mediciones de Lighthouse

Resultados de una ejecución de laboratorio sobre la versión publicada en diciembre de 2026. Pueden variar según el dispositivo, la red y la versión del sitio.

| Perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| Escritorio | 95 | 100 | 100 | 100 |
| Móvil | 86 | 100 | 100 | 100 |

La puntuación de accesibilidad corresponde a las comprobaciones automáticas. Para evaluar el recorrido completo hay que probar también el teclado, los lectores de pantalla y los gestos táctiles.

## Despliegue

Cada push a `main` ejecuta el [flujo de GitHub Actions](.github/workflows/deploy.yml), que instala las dependencias, compila el proyecto y publica `dist/` en GitHub Pages.

Si publicas una copia en otra ruta, revisa la base de [Vite](vite.config.js), las URL absolutas y la verificación de Google en [index.html](index.html), además del [sitemap](public/sitemap.xml).

## Créditos

- **Diseño y desarrollo web** · [Arturo Muñoz](https://github.com/arturo0427)
- **Modelo 3D** · [Vintage Camera](https://sketchfab.com/3d-models/vintage-camera-b72251ba87414f6090631a52fab22852), de [Prince Obrymec](https://sketchfab.com/prince-obrymec). [Créditos y referencia de licencia del modelo](public/models/camera/license.txt).
- **Tipografías** · Bricolage Grotesque y Manrope, distribuidas mediante Fontsource.
