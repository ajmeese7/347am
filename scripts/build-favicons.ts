// Renders public/door-{open,closed}.svg into PNG variants for legacy
// favicon hosts (Slack, Twitter, older browsers, apple-touch-icon).
// Pure sharp — no fonts, no satori — because the icons are simple shapes.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

const SIZES = [16, 32, 180, 512];
const VARIANTS = ["door-open", "door-closed"] as const;

async function renderVariant(name: string): Promise<void> {
  const svg = await readFile(path.join(PUBLIC_DIR, `${name}.svg`));
  await Promise.all(
    SIZES.map(async (size) => {
      const out = path.join(PUBLIC_DIR, `${name}-${size}.png`);
      await sharp(svg, { density: Math.max(72, size * 4) })
        .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toFile(out);
      console.log(`wrote public/${path.basename(out)}`);
    })
  );
}

async function main() {
  await Promise.all(VARIANTS.map(renderVariant));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
