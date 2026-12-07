import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const target = new URL('assets/cv/previews/', root);
await mkdir(target, { recursive: true });
const temporary = await mkdtemp(join(tmpdir(), 'website-cv-preview-'));
try {
  const pdf = 'cv/chenxi_han_cv.pdf';
  const source = fileURLToPath(new URL(`assets/${pdf}`, root));
  const info = execFileSync(process.env.PDFINFO || 'pdfinfo', [source], { encoding: 'utf8' });
  const pageCount = Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
  if (pageCount !== 1) throw new Error(`${pdf}: expected a single-page CV, received ${pageCount} pages`);
  const prefix = join(temporary, 'en');
  execFileSync(process.env.PDFTOPPM || 'pdftoppm', ['-f', '1', '-singlefile', '-r', '200', '-png', source, prefix]);
  const { width, height } = await sharp(`${prefix}.png`).webp({ quality: 95 }).toFile(fileURLToPath(new URL('en.webp', target)));
  const preview = {
    pdf,
    image: 'cv/previews/en.webp',
    sha256: createHash('sha256').update(await readFile(source)).digest('hex'),
    width,
    height,
  };
  await writeFile(new URL('manifest.json', target), JSON.stringify({ en: preview }, null, 2) + '\n');
  console.log('Rendered the English CV preview.');
} finally {
  await rm(temporary, { recursive: true, force: true });
}
