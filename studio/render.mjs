#!/usr/bin/env node
// Render profile plates: node render.mjs [scene ...] [--quick] [--still]
//   --quick  every 8th frame only, for fast previews
//   --still  write one PNG instead of an animation (--at=0.5 picks the frame)
// Chrome: set CHROME_PATH, otherwise the usual install locations are tried.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { extname, join, resolve, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(process.env.OUT || resolve(ROOT, "../assets"));
const ALL = ["hero", "breakwater", "flasharb", "trustline", "custodian", "adgent", "bluecarbon", "hackathons", "toolchain", "profile"];
const STILLS = new Set([]);
const DPR = Number(process.env.DPR || 1.25);   // 1500px wide: sharp at GitHub's 896px column on retina

const args = process.argv.slice(2);
const quick = args.includes("--quick");
const forceStill = args.includes("--still");
const at = Number((args.find((a) => a.startsWith("--at=")) || "--at=0").slice(5));
const names = args.filter((a) => !a.startsWith("--"));
const scenes = names.length ? names : ALL;

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".woff2": "font/woff2", ".woff": "font/woff", ".webp": "image/webp", ".png": "image/png", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  try {
    const path = join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!path.startsWith(ROOT + sep) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
    res.end(await readFile(path));
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;

const chromePath = process.env.CHROME_PATH || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium",
].find(existsSync);
const browser = await puppeteer.launch({
  executablePath: chromePath, headless: true,
  args: ["--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--use-angle=" + (process.env.ANGLE || (process.platform === "darwin" ? "metal" : "swiftshader"))],
});

try {
  for (const name of scenes) {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(`[${name}] ${e.message}`));
    page.on("console", (m) => m.type() === "error" && console.error(`[${name}] ${m.text()}`));
    await page.setViewport({ width: 1400, height: 1000, deviceScaleFactor: DPR });
    const aa = process.env.AA ? `&aa=${process.env.AA}` : "";
    await page.goto(`${base}/stage.html?scene=${name}&dpr=${DPR}${aa}`);
    await page.waitForFunction("window.__ready === true", { timeout: 60000 });
    const spec = await page.evaluate(() => window.__spec);
    await page.setViewport({ width: spec.w, height: spec.h, deviceScaleFactor: DPR });
    const clip = { x: 0, y: 0, width: spec.w, height: spec.h };

    const still = forceStill || STILLS.has(name) || spec.frames === 1;
    const step = quick ? 8 : 1;
    const indices = still ? [Math.round(at * spec.frames) % spec.frames] : Array.from({ length: Math.ceil(spec.frames / step) }, (_, k) => k * step);
    const raws = [];
    let W = 0, H = 0;
    const t0 = Date.now();
    for (const i of indices) {
      await page.evaluate((i) => window.__frame(i), i);
      const png = await page.screenshot({ clip, omitBackground: true, type: "png" });
      const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      W = info.width; H = info.height;
      raws.push(data);
    }
    await page.close();

    if (still) {
      const file = join(OUT, `${name}.png`);
      await sharp(raws[0], { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9, palette: false }).toFile(file);
      console.log(`${name}.png  ${W}x${H}`);
    } else {
      const file = join(OUT, `${name}.webp`);
      const delay = Math.round((1000 / spec.fps) * step);
      const buf = await sharp(Buffer.concat(raws), { raw: { width: W, height: H * raws.length, channels: 4, pageHeight: H } })
        .webp({ quality: Number(process.env.Q || 80), alphaQuality: 100, effort: 5, loop: 0, delay: raws.map(() => delay), smartSubsample: true })
        .toBuffer();
      await writeFile(file, buf);
      console.log(`${name}.webp  ${W}x${H}  ${raws.length} frames  ${(buf.length / 1048576).toFixed(2)} MB  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
} finally {
  await browser.close();
  server.close();
}
