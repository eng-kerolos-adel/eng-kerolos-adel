import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";

const execFileAsync = promisify(execFile);
const ROOT = process.cwd();
const EXPORTS_DIR = path.join(ROOT, "assets", "exports");

const BROWSER_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

async function findBrowser() {
  for (const p of BROWSER_CANDIDATES) {
    try {
      await fs.access(p);
      return p;
    } catch {
      // continue
    }
  }
  throw new Error("No headless Chrome or Edge executable found for PNG export.");
}

async function renderSvgToPng(browser, svgRelPath, outPngName, width, height, scaleFactor = 2) {
  const svgAbs = path.join(ROOT, svgRelPath);
  const svgRaw = await fs.readFile(svgAbs, "utf8");
  const tempHtml = path.join(EXPORTS_DIR, `._tmp_${outPngName}.html`);
  const outPng = path.join(EXPORTS_DIR, outPngName);

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${width}px; height: ${height}px; overflow: hidden; background: #090b10; }
  svg { width: ${width}px; height: ${height}px; display: block; }
</style>
</head>
<body>${svgRaw}</body>
</html>`;

  await fs.writeFile(tempHtml, html, "utf8");
  try {
    await execFileAsync(browser, [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      `--force-device-scale-factor=${scaleFactor}`,
      `--window-size=${width},${height}`,
      `--screenshot=${outPng}`,
      pathToFileURL(tempHtml).href,
    ]);
    const stat = await fs.stat(outPng);
    console.log(
      `Exported ${outPngName} (${width * scaleFactor}x${height * scaleFactor}px, ${Math.round(stat.size / 1024)} KB)`
    );
  } finally {
    await fs.rm(tempHtml, { force: true });
  }
}

async function main() {
  const browser = await findBrowser();
  await fs.mkdir(EXPORTS_DIR, { recursive: true });
  await renderSvgToPng(browser, "assets/generated/linkedin-banner.svg", "linkedin-banner.png", 1584, 396, 2);
  await renderSvgToPng(browser, "assets/generated/business-card.svg", "business-card.png", 1200, 630, 2);
  await renderSvgToPng(browser, "assets/generated/x-banner.svg", "x-banner.png", 1500, 500, 2);
  await renderSvgToPng(browser, "assets/generated/youtube-banner.svg", "youtube-banner.png", 2560, 1440, 1);
}

main().catch((err) => {
  console.error("PNG export failed:", err);
  process.exit(1);
});
