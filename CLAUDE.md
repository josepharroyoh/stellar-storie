# Stellar Storie

Cuento interactivo en 3D para niños sobre el clima espacial. Equipo CACHIMIRZ, reto "Stellar Stories: Space Weather Through the Eyes of Earthlings" de NASA Space Apps 2025. Publicado en https://stellar-storie.pages.dev.

## Cómo está hecho
- React 19, TypeScript y Vite, dentro de `frontend/`. El 3D es three.js (con three-globe) y las animaciones, anime.js.
- Todos los textos, en español, portugués e inglés: `frontend/src/i18n.tsx`.
- El mundo 3D: `frontend/src/scene/` (`world.ts` lo mueve todo, `models.ts` dibuja los objetos).
- La narración: `frontend/src/voice.ts` y los audios de `frontend/src/voz/` (ver su `LEEME.md`).
- Páginas: Inicio (siete momentos) y Equipo.
- Cloudflare Pages publica cada cambio de `main`. Compila con `cd frontend && npm ci && npm run build` y sirve `frontend/dist`. `CLAUDE.md` y `bitacora/` quedan fuera de internet.

## Tono
Cálido, curioso y claro, para niños de 8 a 12 años. Frases cortas. Cori no es mala: viaja porque el Sol la lanzó.

## Qué no tocar
- El logo siempre dice CACHIMIRZ.
- Los datos científicos vienen de NASA y NOAA: no cambiarlos sin una fuente.
- Todo texto existe en los tres idiomas. Si cambia el texto de un momento, su audio y `tiempos.json` se vuelven a generar.
- La calidad de imagen se ajusta sola a cada equipo: no fijarla.
- Nunca poner claves ni contraseñas en este repositorio, que es público.
- Antes de subir: `npm run build` sin errores, y anotar el cambio en `bitacora/`.
