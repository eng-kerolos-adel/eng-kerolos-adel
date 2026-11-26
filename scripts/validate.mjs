import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();

async function walkSvgs(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const out = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await walkSvgs(full)));
    } else if (e.name.endsWith(".svg")) {
      out.push(full);
    }
  }
  return out;
}

async function main() {
  const errors = [];

  // 1. Validate all JSON files under data/
  const dataFiles = await fs.readdir(path.join(ROOT, "data"));
  for (const f of dataFiles) {
    if (!f.endsWith(".json")) continue;
    try {
      JSON.parse(await fs.readFile(path.join(ROOT, "data", f), "utf8"));
    } catch (err) {
      errors.push(`Invalid JSON in data/${f}: ${err.message}`);
    }
  }

  // 2. Validate all SVG files under assets/
  const svgs = await walkSvgs(path.join(ROOT, "assets"));
  for (const file of svgs) {
    const raw = await fs.readFile(file, "utf8");
    const rel = path.relative(ROOT, file);
    if (!raw.trim().startsWith("<svg") || !raw.includes("</svg>")) {
      errors.push(`Malformed SVG wrapper in ${rel}`);
    }
    if (/<script\b/i.test(raw)) {
      errors.push(`Security violation (<script> tag) in ${rel}`);
    }
    const comments = raw.match(/<!--[\s\S]*?-->/g) || [];
    for (const cm of comments) {
      const inner = cm.slice(4, -3);
      if (inner.includes("--")) {
        errors.push(`Illegal '--' inside XML comment in ${rel}`);
      }
    }
  }

  // 3. Validate all local ./assets/... references in Markdown files
  const mdFiles = ["README.md", "README.ar.md", "BRIEF.md", "RADAR.md"];
  for (const md of mdFiles) {
    const content = await fs.readFile(path.join(ROOT, md), "utf8");
    const refs = new Set(content.match(/\.\/assets\/[^"\s)]+/g) || []);
    for (const ref of refs) {
      const target = path.join(ROOT, ref.replace(/^\.\//, ""));
      try {
        await fs.access(target);
      } catch {
        errors.push(`Missing local asset referenced in ${md}: ${ref}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error("Validation failed:\n" + errors.map((e) => ` - ${e}`).join("\n"));
    process.exit(1);
  }

  console.log(`Validation passed: ${svgs.length} SVGs, ${dataFiles.length} JSON files, ${mdFiles.length} Markdown profiles.`);
}

main();
