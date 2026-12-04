# Parse dual

Local demo to compare PDF → Markdown parsers side by side:

| Panel | Engine |
| --- | --- |
| **PDF Inspector** | [`@firecrawl/pdf-inspector`](https://www.npmjs.com/package/@firecrawl/pdf-inspector) (Node) |
| **Cloudflare MD** | [Cloudflare Workers AI `tomarkdown`](https://developers.cloudflare.com/workers-ai/) (REST) |

Built with Angular 22, Express SSR, Tailwind, and local persistence (recent docs + original PDF).

## Features

- Drag & drop a PDF (sidebar or home) to run both parsers in parallel
- Side-by-side **Preview** / **Raw** markdown views
- Proportional **synced scroll** across panels
- Recent documents with UUID routes (`/compare/:id`)
- **View original** PDF (persisted in IndexedDB across reloads)
- Cloudflare metadata stripped server-side so you only see page content

## Requirements

- Node.js 20+
- pnpm 12+
- Cloudflare Account ID + API token with Workers AI access (for the right panel)

## Setup

```bash
pnpm install
cp .env.example .env
```

Edit `.env`:

```env
CF_ACCOUNT_ID=your_cloudflare_account_id
CF_API_TOKEN=your_cloudflare_api_token
```

`.env` is gitignored. Never commit real keys.

## Run

```bash
just serve
```

Or `pnpm start`. Open [http://localhost:4200](http://localhost:4200).

## Scripts

| Command | Description |
| --- | --- |
| `just serve` / `pnpm start` | Dev server (Angular + Express APIs) |
| `pnpm run build` | Production build |
| `pnpm run serve:ssr:preview-app` | Serve the built SSR bundle |
| `pnpm test` | Unit tests |

## Architecture

```
Browser  →  POST /api/pdf-inspector   →  Firecrawl processPdf (server)
         →  POST /api/tomarkdown      →  Cloudflare AI tomarkdown (server)
```

API keys stay on the server (`src/server.ts` + controllers). The client never sees `CF_*` secrets.

### Key paths

```
src/
  app/features/compare/     # UI: dropzone, panels, sidebar, compare page
  app/services/             # HTTP clients, recent docs, PDF IndexedDB cache
  server/
    controllers/            # pdf-inspector + tomarkdown handlers
    upload.ts               # multer PDF upload helper
    strip-cloudflare-metadata.ts
  server.ts                 # Express bootstrap + route wiring
```

### Routes

| Path | View |
| --- | --- |
| `/` | Home / new compare |
| `/compare/:id` | Saved compare result |

Recent entries live in `localStorage` (`parse-dual.recent-v1`). Original PDF blobs are stored in IndexedDB (`parse-dual-pdfs`) keyed by document UUID.

## Limits

- PDF only
- Max file size: **50MB**
- pdf-inspector extracts native text only (no OCR for scanned/image PDFs)

## License

Private demo.
