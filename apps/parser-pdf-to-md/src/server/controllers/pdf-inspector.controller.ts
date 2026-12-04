import { processPdf } from '@firecrawl/pdf-inspector';
import type { RequestHandler } from 'express';

import { uploadSingle } from '../upload';

export const pdfInspectorController: RequestHandler = async (req, res) => {
  try {
    const file = await uploadSingle(req, res);
    const result = processPdf(file.buffer);

    if (!result.markdown?.trim()) {
      res.status(200).json({
        markdown: '',
        pdfType: result.pdfType,
        error:
          result.pdfType === 'Scanned' || result.pdfType === 'ImageBased'
            ? `No native text extracted (${result.pdfType}). This parser does not run OCR.`
            : 'No markdown was produced for this PDF.',
      });
      return;
    }

    res.json({
      markdown: result.markdown,
      pdfType: result.pdfType,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'pdf-inspector failed';
    res.status(400).json({ markdown: '', error: message });
  }
};
