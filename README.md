# Nuck Online

Minijuego de dados 3×3 (estilo Knucklebones): **Vs NPC** u **Online** con salas, código corto e invitación por WhatsApp.

**En vivo:** https://nuck-online.netlify.app

## Local

```bash
npm install
npm run dev
```

Las API de salas (`/api/nuck-room`) y de perfiles (`/api/nuck-player`) solo están completas en Netlify.

## Deploy

```bash
npm run build
netlify deploy --prod --dir=dist --functions=netlify/functions
```
