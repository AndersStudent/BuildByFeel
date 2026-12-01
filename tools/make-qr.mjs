// Generates one QR code (SVG + PNG) per card in cards.json.
// Usage: npm install && npm run qr -- https://<user>.github.io/BuildByFeel
import { readFile, mkdir, writeFile } from "node:fs/promises";
import QRCode from "qrcode";

const base = (process.argv[2] || process.env.BASE_URL || "").replace(/\/+$/, "");
if (!base) {
  console.error("Usage: npm run qr -- https://<user>.github.io/BuildByFeel");
  process.exit(1);
}

const cards = JSON.parse(await readFile(new URL("../cards.json", import.meta.url), "utf8"));
const out = new URL("../qr/", import.meta.url);
await mkdir(out, { recursive: true });

for (const card of cards) {
  const url = `${base}/card.html?id=${encodeURIComponent(card.id)}`;
  const opts = { errorCorrectionLevel: "M", margin: 2 };
  await writeFile(new URL(`${card.id}.svg`, out), await QRCode.toString(url, { ...opts, type: "svg" }));
  await writeFile(new URL(`${card.id}.png`, out), await QRCode.toBuffer(url, { ...opts, width: 1000 }));
  console.log(`${card.id}  ${url}`);
}
