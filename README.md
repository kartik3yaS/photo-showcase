# Rendered — A Cinematic Photo Experience

A premium, cinematic single-page React application built to showcase a photograph as interactive digital artwork.

## Experience

1. **Terminal Intro** — A realistic terminal types rendering commands
2. **Particle Reveal** — 3,000 glowing particles assemble from screen edges into the photo
3. **Photo Hero** — The image appears with a 3D tilt effect, animated glow, and glassmorphism frame
4. **Caption** — *"Some things deserve better rendering."*

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Framer Motion** — Spring animations, 3D tilt, opacity transitions
- **Canvas API** — High-performance particle engine (60 FPS)
- **CSS** — Glassmorphism, animated blobs, noise texture, vignette

## Features

- 🎯 Auto-extracts dominant colors from the photo for glow/ambient lighting
- 🌀 Mouse parallax 3D tilt (max ±6°) — gyroscope on mobile
- ✨ Cinematic animated background with floating blobs + noise
- ⚡ 60 FPS particle animation with zero layout thrashing
- 📱 Fully responsive (desktop / tablet / phone)

## Running Locally

```bash
npm install
npm run dev
```

## Deployment

Deployed on [Vercel](https://vercel.com) — see live link above.
