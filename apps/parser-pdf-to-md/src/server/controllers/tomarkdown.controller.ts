import type { RequestHandler } from 'express';

import { stripCloudflareMetadata } from '../strip-cloudflare-metadata';
import { uploadSingle } from '../upload';

export const tomarkdownController: RequestHandler = async (req, res) => {
  const accountId = process.env['CF_ACCOUNT_ID'];
  const apiToken = process.env['CF_API_TOKEN'];

  if (!accountId || !apiToken) {
    res.status(500).json({
      markdown: '',
      error: 'Missing CF_ACCOUNT_ID or CF_API_TOKEN in .env',
    });
    return;
  }

  try {
    const file = await uploadSingle(req, res);
    const form = new FormData();
    form.append(
      'files',
      new Blob([new Uint8Array(file.buffer)], { type: 'application/pdf' }),
      file.originalname || 'document.pdf',
    );

    const cfResponse = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/tomarkdown`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
        body: form,
      },
    );

    const payload = (await cfResponse.json()) as {
      success?: boolean;
      errors?: Array<{ message?: string }>;
      result?: Array<{
        format?: string;
        data?: string;
        error?: string;
        name?: string;
      }>;
    };

    if (!cfResponse.ok || payload.success === false) {
      const apiError =
        payload.errors?.map((e) => e.message).filter(Boolean).join('; ') ||
        `Cloudflare request failed (${cfResponse.status})`;
      res.status(cfResponse.status >= 400 ? cfResponse.status : 502).json({
        markdown: '',
        error: apiError,
      });
      return;
    }

    const first = payload.result?.[0];
    if (!first) {
      res.status(502).json({ markdown: '', error: 'Cloudflare returned an empty result.' });
      return;
    }

    if (first.format === 'error' || first.error) {
      res.status(422).json({
        markdown: '',
        error: first.error || 'Cloudflare could not convert this PDF.',
      });
      return;
    }

    res.json({
      markdown: stripCloudflareMetadata(first.data ?? ''),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Cloudflare conversion failed';
    res.status(400).json({ markdown: '', error: message });
  }
};
