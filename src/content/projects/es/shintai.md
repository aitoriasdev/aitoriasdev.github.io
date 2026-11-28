---
title: "Shintai"
tagline: "Una aplicación web personal para documentar toda una vida de videojuegos: explora unos 28.000 juegos de Wikipedia y puntúalos, márcalos como completados o favoritos y crea tu propia biblioteca."
status: "active"
startDate: "2026-01-15"
order: 3
role: "Diseño y desarrollo"
techStack: ["React", "TypeScript", "Node.js", "Hono", "SQLite", "Tailwind", "TanStack Query", "shadcn/ui", "Motion", "Zod", "Vite", "Vitest", "Playwright"]
thumbnail: "../../../assets/images/projects/shintai.webp"
gitHubUrl: "https://github.com/aitoriasdev/shintai"
liveUrl: "https://shintai-theta.vercel.app"
featured: true
lang: "es"
highlights:
  - "Un catálogo de unos 28.000 juegos creado a partir de Wikipedia y Wikidata, con carátulas, descripciones y datos de lanzamiento, sin necesidad de clave de API."
  - "Local y privada: instalada, funciona solo en tu ordenador con un archivo SQLite. La demo pública en Vercel guarda la biblioteca de cada visitante en su propio navegador."
  - "Un contrato tipado para ambos lados: los esquemas de Zod validan cada petición, dan sus tipos a la interfaz y generan el documento OpenAPI."
  - "Accesible y bilingüe: WCAG 2.1 AA comprobado con axe en las pruebas end-to-end, uso completo con teclado, e inglés británico y español con traducciones tipadas."
screenshots:
  - src: "../../../assets/images/projects/shintai-discover.webp"
    alt: "La página Discover filtrada por 2017: una cuadrícula de carátulas como The Legend of Zelda: Breath of the Wild, Super Mario Odyssey, Horizon Zero Dawn y Hollow Knight, cada una con botones de favorito y completado."
    caption: "Descubrir: explora los juegos más destacados, filtra por año de lanzamiento o busca por título."
  - src: "../../../assets/images/projects/shintai-game-details.webp"
    alt: "Ficha de Celeste: la carátula, botones para quitarlo de la biblioteca y marcarlo como favorito y completado, una puntuación de 9 sobre 10, la introducción de Wikipedia y la fecha de lanzamiento, plataformas, género, desarrolladora y distribuidora."
    caption: "Ficha del juego: tu puntuación y tus marcas, con datos de Wikipedia y Wikidata."
  - src: "../../../assets/images/projects/shintai-library.webp"
    alt: "La página My library con estadísticas (12 juegos, 9 completados, 5 favoritos y una puntuación media de 8,3), filtros por estado, un menú de orden y una cuadrícula de juegos puntuados."
    caption: "Tu biblioteca: estadísticas, filtros por estado, orden y copias de seguridad en JSON."
  - src: "../../../assets/images/projects/shintai-library-dark.webp"
    alt: "La página de la biblioteca con el tema oscuro."
    caption: "El tema oscuro usa colores tradicionales de Japón en tonos pastel sobre un fondo índigo."
---

## La idea

Llevo toda la vida jugando a videojuegos y quería un único lugar para recordarlos: cada juego al que he jugado, qué me pareció, si lo terminé y cuáles me encantan. Shintai es ese lugar. Es un proyecto personal y también un campo de pruebas para las prácticas de arquitectura, testing y accesibilidad que más me importan.

## Qué hace

- **Descubrir.** Unos 28.000 juegos de la Wikipedia en inglés (cada artículo con una ficha de videojuego), con carátulas, descripciones breves y scroll infinito. Puedes ver los juegos más destacados, filtrar por año de lanzamiento o buscar por título.
- **Ficha del juego.** La introducción de Wikipedia y datos estructurados de Wikidata: fecha de lanzamiento, plataformas, géneros, desarrolladoras y distribuidoras.
- **Tu biblioteca.** Para cada juego, una puntuación del 1 al 10, una marca de completado y otra de favorito. Cualquiera de ellas añade el juego a tu biblioteca.
- **Herramientas de la biblioteca.** Estadísticas (juegos, porcentaje completado, favoritos, puntuación media), filtros por estado, orden y una búsqueda que ignora las tildes.
- **Copias de seguridad.** Exporta tu biblioteca en JSON e impórtala de nuevo. Las importaciones se combinan y gana la entrada más reciente.
- **Idioma y tema.** Inglés británico o español, y tema del sistema, claro u oscuro.

> **Pruébala:** la [demo](https://shintai-theta.vercel.app) no necesita cuenta. Tu biblioteca se guarda en tu propio navegador, así que exporta una copia de seguridad para conservarla.

## Arquitectura

El repositorio tiene tres partes, y unas reglas de lint vigilan los límites entre ellas:

- `contracts/`: el contrato de la API que comparten ambos lados, como esquemas de **Zod** con tipos inferidos.
- `server/`: una API en Node.js construida con **Hono**, inyección de dependencias con tsyringe y SQLite mediante el módulo `node:sqlite` integrado en Node.
- `src/`: la interfaz en **React**, organizada con **Feature-Sliced Design** (capas app, pages, widgets, features, entities y shared) y comprobada con Steiger.

El servidor obtiene el catálogo de la API de Wikipedia y de Wikidata, y guarda en caché las fichas de los juegos en SQLite durante 30 días. Cada petición se valida con los contratos compartidos, y esos mismos esquemas generan el documento **OpenAPI 3.1**. Los errores siguen el RFC 9457 (Problem Details).

En el cliente, TanStack Query gestiona el estado del servidor, con actualizaciones optimistas para las puntuaciones y las marcas. La interfaz usa Tailwind CSS 4 y componentes de shadcn/ui, con animaciones de Motion.

## Aspectos técnicos destacados

### Local y privada

Instalada en local, Shintai guarda tu biblioteca en un archivo SQLite y el servidor solo escucha en `127.0.0.1`. Además, rechaza las peticiones que otras webs podrían enviar desde tu navegador:

- cabeceras `Host` que no son locales, lo que bloquea el DNS rebinding
- escrituras desde otros sitios (CSRF)
- cuerpos de petición que no son JSON

Cada respuesta incluye una **Content Security Policy estricta con Trusted Types**, políticas de opener y de recursos limitadas al mismo origen y una `Permissions-Policy` que desactiva la cámara, el micrófono y la ubicación.

### Una demo pública con el mismo código

La [demo en Vercel](https://shintai-theta.vercel.app) es la misma aplicación compilada con un indicador de demo:

- **Biblioteca:** se guarda en el navegador del visitante (`localStorage`) en lugar de en un servidor.
- **API:** una función de Vercel sirve solo el catálogo, en modo lectura.
- **Carátulas:** las redimensiona la optimización de imágenes de Vercel. La aplicación local las convierte ella misma a WebP con sharp.

### Rendimiento

La página de la biblioteca y la ficha del juego se cargan en bloques separados y se precargan cuando el navegador está libre. Las animaciones de Motion se cargan después del primer pintado, y las carátulas se sirven como imágenes WebP ligeras.

### Accesibilidad e idiomas

- Su objetivo es **WCAG 2.1 AA**. El contraste de ambos temas está medido, y la paleta usa colores tradicionales de Japón.
- Se puede usar por completo con el teclado: `/` lleva a la búsqueda, `Esc` cierra los diálogos y las flechas recorren los grupos de opciones.
- Funciona hasta 320 px de ancho y respeta la preferencia de reducir el movimiento.
- Las traducciones son objetos tipados: si al catálogo en español le falta un texto, la compilación falla.

### Testing y CI

- Las pruebas de componentes con **Vitest** se ejecutan en un navegador Chromium real, y las del servidor y los contratos, en Node.
- Las pruebas end-to-end con **Playwright** se ejecutan contra la aplicación compilada con una base de datos en memoria, e incluyen análisis de accesibilidad con **axe**.
- Una prueba falla si el documento OpenAPI no está actualizado.
- GitHub Actions comprueba los tipos, el lint, las pruebas y la suite end-to-end en cada pull request, junto con CodeQL y Dependabot.

## Qué aprendí

- **Los contratos compartidos compensan enseguida.** Con un único conjunto de esquemas de Zod para validar, tipar y documentar, la API y la interfaz no pueden desincronizarse sin que falle la compilación.
- **Las reglas de arquitectura funcionan mejor cuando se comprueban.** Feature-Sliced Design solo se mantiene limpio porque un linter avisa de cualquier importación que cruza una capa en la dirección equivocada.

## Estado

Shintai está en desarrollo activo. La aplicación local y la demo pública están disponibles, y el código está en GitHub con licencia MIT.
