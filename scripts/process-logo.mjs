/**
 * Logo pre-processing
 * -------------------
 * Removes the flat white background from the logo, keeps anti-aliased edges
 * soft, trims to content and exports:
 *   - src/assets/logo.webp     (transparent, used in the UI)
 *   - public/favicon.png       (small square icon)
 *
 * Usage:  node scripts/process-logo.mjs [input-image]
 * Default input: src/assets/logo-original.png
 */
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";

const input = process.argv[2] ?? "src/assets/logo-original.png";
const outWebp = "src/assets/logo.webp";
const outFavicon = "public/favicon.png";

const { data, info } = await sharp(input)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width: W, height: H } = info;
const N = W * H;
const px = new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength);

const minCh = (i) => Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);

// 0 = foreground, 1 = background
const bg = new Uint8Array(N);
const stack = new Int32Array(N);

function floodFill(seedIdx, threshold, mark) {
  let sp = 0;
  let count = 0;
  stack[sp++] = seedIdx;
  mark[seedIdx] = 1;
  while (sp > 0) {
    const i = stack[--sp];
    count++;
    const x = i % W;
    const y = (i / W) | 0;
    const neighbours = [
      x > 0 ? i - 1 : -1,
      x < W - 1 ? i + 1 : -1,
      y > 0 ? i - W : -1,
      y < H - 1 ? i + W : -1,
    ];
    for (const n of neighbours) {
      if (n >= 0 && !mark[n] && minCh(n) >= threshold) {
        mark[n] = 1;
        stack[sp++] = n;
      }
    }
  }
  return count;
}

// 1) Everything light that touches the border is background.
const BORDER_T = 200;
for (let x = 0; x < W; x++) {
  for (const y of [0, H - 1]) {
    const i = y * W + x;
    if (!bg[i] && minCh(i) >= BORDER_T) floodFill(i, BORDER_T, bg);
  }
}
for (let y = 0; y < H; y++) {
  for (const x of [0, W - 1]) {
    const i = y * W + x;
    if (!bg[i] && minCh(i) >= BORDER_T) floodFill(i, BORDER_T, bg);
  }
}

// 2) Enclosed near-white regions (e.g. counters of letters) are background too,
//    but tiny specks are kept – they are most likely glossy highlights.
const HOLE_T = 228;
const HOLE_MIN_SIZE = 40;
const visited = new Uint8Array(N);
for (let i = 0; i < N; i++) {
  if (bg[i] || visited[i] || minCh(i) < HOLE_T) continue;
  const comp = new Uint8Array(N); // sparse use – fine for a logo-sized image
  const size = floodFill(i, HOLE_T, comp);
  for (let j = 0; j < N; j++) {
    if (comp[j]) {
      visited[j] = 1;
      if (size >= HOLE_MIN_SIZE) bg[j] = 1;
    }
  }
}

// 3) Build alpha: background → 0, 1px ring next to background → soft alpha
//    (un-premultiplied against white), everything else → opaque.
for (let i = 0; i < N; i++) {
  const o = i * 4;
  if (bg[i]) {
    px[o + 3] = 0;
    continue;
  }
  const x = i % W;
  const y = (i / W) | 0;
  let touchesBg = false;
  for (let dy = -1; dy <= 1 && !touchesBg; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (bg[ny * W + nx]) {
        touchesBg = true;
        break;
      }
    }
  }
  if (!touchesBg) {
    px[o + 3] = 255;
    continue;
  }
  const m = minCh(i);
  const a = Math.max(0, Math.min(255, Math.round((255 - m) * 1.1)));
  if (a === 0) {
    px[o + 3] = 0;
    continue;
  }
  const af = a / 255;
  for (let c = 0; c < 3; c++) {
    const v = (px[o + c] - (1 - af) * 255) / af;
    px[o + c] = Math.max(0, Math.min(255, Math.round(v)));
  }
  px[o + 3] = a;
}

// 4) Trim to content + padding.
let minX = W, minY = H, maxX = -1, maxY = -1;
for (let i = 0; i < N; i++) {
  if (px[i * 4 + 3] > 8) {
    const x = i % W;
    const y = (i / W) | 0;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
}
const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.03);
minX = Math.max(0, minX - pad);
minY = Math.max(0, minY - pad);
maxX = Math.min(W - 1, maxX + pad);
maxY = Math.min(H - 1, maxY + pad);

const base = sharp(Buffer.from(px.buffer, px.byteOffset, px.byteLength), {
  raw: { width: W, height: H, channels: 4 },
}).extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 });

fs.mkdirSync(path.dirname(outWebp), { recursive: true });
fs.mkdirSync(path.dirname(outFavicon), { recursive: true });

await base
  .clone()
  .resize({ width: 1200, withoutEnlargement: true })
  .webp({ quality: 86, alphaQuality: 90, effort: 6 })
  .toFile(outWebp);

await base
  .clone()
  .resize({ width: 128, height: 128, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toFile(outFavicon);

const stat = (p) => `${(fs.statSync(p).size / 1024).toFixed(1)} KB`;
console.log(`source ${W}x${H} → crop ${maxX - minX + 1}x${maxY - minY + 1}`);
console.log(`wrote ${outWebp} (${stat(outWebp)})`);
console.log(`wrote ${outFavicon} (${stat(outFavicon)})`);
