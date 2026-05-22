import fs from 'fs/promises';
import path from 'path';
// Import the inner module to skip pdf-parse's debug-mode test-fixture read on require.
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

const MAX_CHARS = 8000;

export async function extractTextFromUpload(fileUrl?: string): Promise<string> {
  if (!fileUrl) return '';

  const filename = path.basename(fileUrl);
  const absPath = path.join(__dirname, '../../uploads', filename);

  let raw = '';
  try {
    const ext = path.extname(filename).toLowerCase();
    if (ext === '.pdf') {
      const buf = await fs.readFile(absPath);
      const parsed = await pdfParse(buf);
      raw = parsed.text || '';
    } else if (ext === '.txt') {
      raw = await fs.readFile(absPath, 'utf-8');
    } else {
      return '';
    }
  } catch (err: any) {
    console.warn(`⚠️  Could not extract text from ${filename}: ${err.message}`);
    return '';
  }

  const cleaned = raw.replace(/\s+/g, ' ').trim();
  return cleaned.length > MAX_CHARS ? cleaned.slice(0, MAX_CHARS) + '…' : cleaned;
}
