# LetterForYou

A small farewell website from the TOSLA 028 committee to TOSLA 027, the members who came before us: a thank-you letter, a slideshow of shared memories, and a stack of personal letters that open one by one, each with its own song.

**Live:** [sepucuksuratuntukmu.vercel.app](https://sepucuksuratuntukmu.vercel.app)

![LetterForYou opening screen](docs/screenshot.webp)

The interface is in Indonesian.

## What visitors see

1. **Intro**: a title card and a "start reading" button.
2. **Phrases**: short lines of thanks revealed one after another.
3. **Slideshow**: photos of shared memories, with background music and a mute button.
4. **Letters**: floating envelopes. Opening one shows the letter and plays the song chosen for it in a small music player.

## Dashboard

Open the site with `?dashboard` (for example `https://your-site/?dashboard`) to manage the content without touching code:

- write, edit, add and delete letters (title, sender, message)
- upload and remove slideshow photos
- upload songs and assign a song to each letter
- crop a song to the part you want and re-encode it to MP3 or WAV in the browser before uploading

In remote mode the dashboard first asks for the access key (the worker's `API_KEY`).

## How it works

The site is a static React app. Content can come from two places:

- **Local mode** (no environment variables): letters come from `src/data/`, photos from `src/assets/images/`, songs from `src/assets/audio/`. Good for development.
- **Remote mode**: a Cloudflare Worker in `worker/` serves and stores the content. Songs, photos and the letter-to-song mapping live in an R2 bucket; letters live in a Postgres table (Neon). Write requests need a bearer token.

## Tech stack

- React 19 and Vite
- lamejs for in-browser MP3 encoding
- Cloudflare Workers and R2
- Neon serverless Postgres
- Deployed on Vercel

## Getting started

Requires Node.js 20 or newer.

```bash
git clone https://github.com/hanwaa/letterforyou.git
cd letterforyou
npm install
npm run dev
```

With no `.env`, the site runs in local mode.

### Remote mode

1. Deploy the worker (from `worker/`), with an R2 bucket bound as `BUCKET` (see `wrangler.toml`) and two secrets:

   ```bash
   cd worker
   npm install
   npx wrangler secret put API_KEY        # any long random string
   npx wrangler secret put DATABASE_URL   # Neon / Postgres connection string
   npx wrangler deploy
   ```

   The `letters` table is created on first use.

2. Point the site at the worker in `.env` (see `.env.example`):

   ```bash
   VITE_R2_BASE=https://letterforyou.your-subdomain.workers.dev
   ```

3. Open `/?dashboard` and enter the `API_KEY` value when asked. The key is kept only in that browser tab (`sessionStorage`) and is never part of the build, because every `VITE_` variable ends up in the public JavaScript bundle.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the build locally |
| `npm run lint` | Oxlint |

## Project structure

```
src/
├ App.jsx            the four stages and the dashboard switch
├ components/        PhraseReveal, Slideshow, FloatingLetters, LetterModal, MusicPlayer, Dashboard
├ data/              letters, phrases, photos and songs (local data plus remote loaders)
├ utils/cropAudio.js crop and encode audio in the browser
└ assets/            local photos and songs
worker/worker.js     Cloudflare Worker API (R2 + Postgres)
```
