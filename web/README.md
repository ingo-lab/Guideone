# GuideOne — Marketing Web

Static Next.js 15 marketing + landing site for GuideOne (INGO Clinical).

## Stack

- Next.js 15 (App Router, static export)
- React 19
- Tailwind CSS v4
- Lucide React icons
- Pretendard font (Korean-friendly)

## Dev

```bash
cd web
npm install
npm run dev
# open http://localhost:3000
```

## Build (static export)

```bash
cd web
npm run build
# output in web/out/
```

## Deploy to Surge

```bash
cd web
npm run build
npx surge out/ guideone.surge.sh
```

## Deploy to Vercel

Push to GitHub. Connect `web/` as the root directory in Vercel project settings.
Set framework preset to Next.js. `output: 'export'` in next.config.ts handles static generation.

## Pages

| Route | Description |
|---|---|
| `/` | Landing page — hero, stats, features, specialties, regions, disclaimer, waitlist |
| `/disclaimer` | Medical disclaimer (full text) |
| `/privacy` | Privacy policy (PIPA-aware) |
| `/terms` | Terms of service |

## Waitlist form

The `<form action="/api/waitlist">` in the CTA section is a stub.
Connect to Mailchimp / ConvertKit embed or replace the action with their hosted form URL.

## Brand tokens

Defined in `app/globals.css` under `@theme`:

| Token | Value | Usage |
|---|---|---|
| `--color-brand-700` | `#0f7575` | Primary teal — CTAs, headers |
| `--color-accent-500` | `#059669` | Green — stats, badges |
| `--color-surface-subtle` | `#f8fafc` | Section backgrounds |
