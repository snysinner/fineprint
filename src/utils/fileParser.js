import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Extract plain text locally in the browser from .pdf, .txt, or .md files.
 * Zero data ever leaves the user's device.
 */
export async function parseDocumentFile(file) {
  const name = file.name || 'document';
  const ext = name.split('.').pop()?.toLowerCase();

  if (ext === 'pdf' || file.type === 'application/pdf') {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();

      // Reconstruct paragraphs cleanly using y-coordinate changes
      let lastY = null;
      const lines = [];
      let currentLine = '';

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Math.round(item.transform[5]);
        if (lastY !== null && Math.abs(y - lastY) > 6) {
          lines.push(currentLine.trim());
          currentLine = item.str;
          if (Math.abs(y - lastY) > 16) {
            lines.push('');
          }
        } else {
          currentLine += (currentLine && item.str && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      pages.push(lines.join('\n'));
    }

    const fullText = pages.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!fullText || fullText.length < 30) {
      throw new Error(
        'Could not extract selectable text from this PDF (it may be a scanned image). Please copy-paste the text instead.'
      );
    }

    return {
      text: fullText,
      filename: name,
      pageCount: pdf.numPages,
      fileType: 'PDF',
    };
  }

  if (['txt', 'md', 'rtf', 'csv'].includes(ext) || file.type.startsWith('text/')) {
    const text = await file.text();
    if (!text.trim()) {
      throw new Error('This file appears to be empty.');
    }
    return {
      text: text.trim(),
      filename: name,
      pageCount: Math.max(1, Math.ceil(text.length / 2600)),
      fileType: ext?.toUpperCase() || 'TXT',
    };
  }

  throw new Error('Unsupported file type. Please upload a PDF, TXT, or Markdown file — or paste text directly.');
}
