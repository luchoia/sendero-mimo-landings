# Mimo: landing de una guardería VIP para perros

Landing de ejemplo hecha con Claude Code: guardería, hotel y spa para perros.

Demo en vivo: https://sendero-mimo-landings.vercel.app

## Correrlo en tu computadora

Necesitas [Node.js](https://nodejs.org) 20 o más nuevo.

```bash
npm install
npm run dev
```

Abre http://localhost:5199.

## Stack

Vite, React, TypeScript, Tailwind 4, Framer Motion y Lenis.

## Dónde está cada cosa

| Archivo | Qué hace |
|---|---|
| `src/App.tsx` | La página completa y sus secciones |
| `src/Hero.tsx` | Hero: logo "mimo", pelota de tenis en CSS y el perro |
| `src/vistas.tsx` | La app de ejemplo dentro de la tarjeta: cámaras, suites, diario y soporte |
| `src/Escena.tsx` | La tarjeta que viaja con el scroll y los paisajes delante |
| `src/estilo.css` | Colores y tipografía de Mimo |
| `public/paisajes/` | Imágenes recortadas (WebP con transparencia) |

Las imágenes se generaron con IA y se recortaron con Python.

## Publicarlo

```bash
npm run build
```

Sube la carpeta `dist/` a Vercel, Netlify o Cloudflare Pages.
