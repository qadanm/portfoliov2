// Compose portfolio artwork from the original labeled OBD Reader simulator capture.
// Run with ImageMagick 7. Override OBD_POSTER_FONT and OBD_POSTER_BOLD on other hosts.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const file = relativePath => fileURLToPath(new URL(`../../public/${relativePath}`, import.meta.url));
const regular = process.env.OBD_POSTER_FONT ?? '/System/Library/Fonts/Supplemental/Arial.ttf';
const bold = process.env.OBD_POSTER_BOLD ?? '/System/Library/Fonts/Supplemental/Arial Bold.ttf';
const capture = file('images/obd-reader/scan-iphone.webp');

function render({ width, height, split, textX, textY, titleSize, deckSize, imageX, imageY, imageWidth, evidenceSize, output, share }) {
  const imageHeight = Math.round(imageWidth * 1630 / 1120);
  const footY = share ? height - 54 : height - 64;
  const deckY = textY + Math.round(titleSize * 1.58);
  const statusSize = Math.round(deckSize * 0.66);

  execFileSync('magick', [
    '-size', `${width}x${height}`, 'xc:#edf1f4',
    '-fill', '#122434', '-draw', `rectangle ${split},0 ${width},${height}`,
    '-stroke', '#314b5f', '-strokewidth', '1',
    '-draw', `line ${split},${Math.round(height * 0.12)} ${width},${Math.round(height * 0.12)} line ${split},${Math.round(height * 0.87)} ${width},${Math.round(height * 0.87)}`,
    '-fill', '#1c3547', '-stroke', '#486880', '-strokewidth', '2',
    '-draw', `roundrectangle ${imageX - 11},${imageY - 11} ${imageX + imageWidth + 11},${imageY + imageHeight + 11} 15,15`,
    '(', capture, '-resize', `${imageWidth}x`, ')', '-geometry', `+${imageX}+${imageY}`, '-compose', 'over', '-composite',
    '-gravity', 'NorthWest', '-stroke', 'none',
    '-font', regular, '-fill', '#285578', '-pointsize', String(statusSize),
    '-annotate', `+${textX}+${textY}`, 'In development',
    '-font', bold, '-fill', '#142938', '-pointsize', String(titleSize), '-kerning', '-2',
    '-annotate', `+${textX}+${textY + statusSize + 11}`, 'OBD Reader',
    '-font', regular, '-fill', '#334b5d', '-pointsize', String(deckSize), '-kerning', '0',
    '-annotate', `+${textX}+${deckY}`, 'Read-only diagnostics\nfor iPhone and iPad',
    '-fill', '#e5edf4', '-pointsize', String(evidenceSize),
    '-annotate', `+${imageX}+${imageY + imageHeight + 28}`, 'Simulator capture · synthetic data',
    ...(share ? ['-fill', '#45657b', '-pointsize', '19', '-annotate', `+${textX}+${footY}`, 'qadan.co / Work'] : []),
    '-strip', '-quality', share ? '89' : '86', file(output),
  ]);
}

render({ width: 1600, height: 1000, split: 818, textX: 102, textY: 302, titleSize: 110, deckSize: 48, imageX: 998, imageY: 119, imageWidth: 426, evidenceSize: 24, output: 'images/obd-reader/poster-wide.webp' });
render({ width: 960, height: 720, split: 481, textX: 42, textY: 234, titleSize: 66, deckSize: 34, imageX: 552, imageY: 68, imageWidth: 323, evidenceSize: 18, output: 'images/obd-reader/poster-mobile.webp' });
render({ width: 1200, height: 630, split: 625, textX: 68, textY: 191, titleSize: 86, deckSize: 34, imageX: 771, imageY: 52, imageWidth: 285, evidenceSize: 17, output: 'og/obd-reader.jpg', share: true });

const poster = file('images/obd-reader/poster-wide.webp');
for (const width of [480, 960]) {
  execFileSync('magick', [poster, '-resize', `${width}x`, '-strip', '-quality', '85', file(`images/obd-reader/poster-${width}.webp`)]);
}

execFileSync('magick', [poster, '-resize', '480x', '-strip', '-quality', '85', file('images/work-thumbs/obd-reader.webp')]);
for (const [name, width] of [['scan-iphone', 560], ['live-iphone', 560], ['scan-ipad', 900]]) {
  execFileSync('magick', [file(`images/obd-reader/${name}.webp`), '-resize', `${width}x`, '-strip', '-quality', '90', file(`images/obd-reader/${name}-${width}.webp`)]);
}
