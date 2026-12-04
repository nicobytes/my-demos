# Spec: PDF Markdown Compare Demo

## Objective

Local demo to compare PDF→Markdown parsers side by side: Firecrawl pdf-inspector vs Cloudflare Workers AI tomarkdown. User drops a PDF and compares Preview/Raw output visually.

## Commands

```bash
npm install
npm start
npm run build
npm test
```

## Boundaries

- Always: keep `.env` gitignored; validate PDF + 50MB; sanitize Preview HTML.
- Never: ship secrets to the client bundle; invent accuracy metrics.
