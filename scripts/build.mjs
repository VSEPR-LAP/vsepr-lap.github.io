import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const distDir = resolve(root, "dist");

// 1. Rebuild clean dist/
rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

const copyTargets = ["index.html", "css", "js", "assets"];
for (const target of copyTargets) {
  const src = resolve(root, target);
  if (!existsSync(src)) {
    throw new Error(`Missing required build input: ${target}`);
  }
  cpSync(src, resolve(distDir, target), { recursive: true });
}

// Prevent GitHub Pages Jekyll processing so all static assets load reliably
writeFileSync(resolve(distDir, ".nojekyll"), "");

// 2. Verify subpath safety & zero external dependencies in index.html
const indexHtml = readFileSync(resolve(distDir, "index.html"), "utf8");
const attrMatches = [...indexHtml.matchAll(/(?:href|src)=["']([^"']+)["']/g)].map((m) => m[1]);

for (const ref of attrMatches) {
  if (ref.startsWith("#")) continue;
  if (/^https?:\/\//i.test(ref)) {
    throw new Error(`External runtime URL found in index.html (breaks offline/static guarantee): ${ref}`);
  }
  if (ref.startsWith("/")) {
    throw new Error(`Root-relative path found in index.html (breaks GitHub Pages repo subpath): ${ref}`);
  }
  const resolvedAsset = resolve(distDir, ref);
  if (!existsSync(resolvedAsset)) {
    throw new Error(`Referenced asset does not exist in dist/: ${ref}`);
  }
}

// 3. Verify no root-relative imports exist across JS files
function walkJs(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkJs(full));
    else if (entry.name.endsWith(".js")) files.push(full);
  }
  return files;
}

for (const jsFile of walkJs(resolve(distDir, "js"))) {
  const content = readFileSync(jsFile, "utf8");
  if (/from\s+["']\//.test(content)) {
    throw new Error(`Root-relative JS import found in ${jsFile}`);
  }
}

console.log(`Static production build verified in ${distDir}`);
