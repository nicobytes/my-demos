/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import type { RunAgentInput } from '@ag-ui/core';
import { EventEncoder } from '@ag-ui/encoder';
import { HashbrownGoogle } from '@hashbrownai/google';
import { HashbrownOpenAI } from '@hashbrownai/openai';
import express, { type Request, type Response } from 'express';
import * as path from 'path';

const app = express();

const allowedOrigins = (
  process.env.CORS_ORIGIN ??
  'http://localhost:4300'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  );
  const acrh = req.headers['access-control-request-headers'];
  const allowHeaders = Array.isArray(acrh)
    ? acrh.join(', ')
    : typeof acrh === 'string'
      ? acrh
      : 'Content-Type, Authorization';
  res.setHeader('Access-Control-Allow-Headers', allowHeaders);
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: '1mb' }));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.get('/api', (req, res) => {
  res.send({ message: 'Welcome to api!' });
});

const googleChat = async (req: Request, res: Response) => {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'Missing GOOGLE_API_KEY' });
    return;
  }

  await writeAgUi(req, res, (signal) =>
    HashbrownGoogle.stream.text({
      apiKey,
      model: process.env.GOOGLE_MODEL ?? 'gemini-2.5-flash',
      input: req.body as RunAgentInput,
      signal,
    }),
  );
};

app.post('/api/chat', googleChat);
app.post('/api/chat/google', googleChat);

app.post('/api/chat/openai', async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'Missing OPENAI_API_KEY' });
    return;
  }

  await writeAgUi(req, res, (signal) =>
    HashbrownOpenAI.stream.text({
      apiKey,
      model: process.env.OPENAI_MODEL ?? 'gpt-5.5-2026-04-23',
      input: req.body as RunAgentInput,
      signal,
    }),
  );
});

async function writeAgUi(
  req: Request,
  res: Response,
  open: (signal: AbortSignal) => AsyncIterable<Parameters<EventEncoder['encodeSSE']>[0]>,
): Promise<void> {
  const abortController = new AbortController();
  req.once('aborted', () => abortController.abort());
  res.once('close', () => abortController.abort());

  const encoder = new EventEncoder();
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Content-Type', encoder.getContentType());
  res.setHeader('Connection', 'keep-alive');

  try {
    res.flushHeaders();
    for await (const event of open(abortController.signal)) {
      res.write(encoder.encodeSSE(event));
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (!res.headersSent) {
      res.status(500).json({ error: message });
      return;
    }
  }

  if (!res.writableEnded) {
    res.end();
  }
}

const port = process.env.PORT || 3333;
const server = app.listen(port, () => {
  console.log(
    `Listening at http://localhost:${port}/api (POST /chat Gemini, /chat/openai)`,
  );
});
server.on('error', console.error);
