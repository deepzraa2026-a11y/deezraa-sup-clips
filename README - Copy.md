# DEEZRAA SCENE PACK

A 100% static, cinematic, liquid-glass scene-pack sharing website powered by **React 19 + Vite + TypeScript + Tailwind CSS v4** with **Telegram channel storage** (no backend, no database, and no API keys required).

## How to add your Telegram channel & scene packs

Open **`src/data/scenePacks.ts`**:

1. Set **`TELEGRAM_CHANNEL_URL`** to your public Telegram channel link (this automatically adds a Telegram icon button to your site's social links).
2. Add or edit categories in **`CATEGORIES`**.
3. Upload your scene pack ZIP/video clips to your Telegram channel, copy each post link, and add an entry in **`SCENE_PACKS`**:
   - Put thumbnail images in `public/thumbnails/` (and use `"/thumbnails/your-image.jpg"`), or paste any `https://` image URL.
   - Paste your Telegram post link (or Google Drive share link) in `file_url`.
4. Save, then commit and push in **GitHub Desktop** — **Vercel** automatically rebuilds and updates your live site.

## Run locally

```powershell
npm install
npm run dev
```

Build for production:

```powershell
npm run build
```

## Deploy on Vercel

No environment variables are needed. Just push to GitHub and import into Vercel (`vercel.json` is already configured for Vite + SPA routing).
