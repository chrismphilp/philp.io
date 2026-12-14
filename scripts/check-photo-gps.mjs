import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import exifr from 'exifr';
import sharp from 'sharp';

// Check the public originals. The optimised copies can have different metadata.
const tagged = [];
for (const name of await readdir('public', { recursive: true })) {
  if (
    !/\.(?:jpe?g|png|webp|avif|tiff?)$/i.test(name) ||
    name.includes('nextImageExportOptimizer')
  )
    continue;
  const file = join('public', name);
  const { exif, xmp } = await sharp(file).metadata();
  // Sharp returns EXIF with an optional six-byte prefix before the TIFF header.
  const tiff = exif?.toString('ascii', 0, 6) === 'Exif\0\0' ? exif.subarray(6) : exif;
  if (
    (tiff && (await exifr.gps(tiff))) ||
    /GPS(?:Latitude|Longitude)/i.test(xmp?.toString() ?? '')
  ) {
    tagged.push(file);
  }
}

if (tagged.length) {
  throw new Error(
    `Remove GPS coordinates from these public images before building\n${tagged.join('\n')}`,
  );
}
