# Voces de la historia

Un audio por momento y por idioma: `es/1.mp3 … es/7.mp3`, `en/…`, `pt/…`. Si falta alguno, ese momento usa la voz del navegador.
`tiempos.json` dice en qué segundo empieza cada palabra, para iluminarla mientras suena.

Generadas con ElevenLabs, modelo `eleven_v4`, el 31 de diciembre de 2026:

- Español: Daniela (latinoamericana)
- Portugués: Graziella (brasileña)
- Inglés: Luna (estadounidense)

Si cambia un texto de `src/i18n.tsx`, hay que volver a generar ese audio y sus tiempos.
Las claves de servicios de voz nunca van en este repositorio, que es público, ni en la página.
