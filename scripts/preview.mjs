import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve, normalize } from "node:path";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

/**
 * Starts a local HTTP server serving `serveDir`.
 * Supports optional `mountPrefix` (e.g. "/VSEPR-Lab") to simulate
 * GitHub Pages repository subpath hosting: https://USERNAME.github.io/REPOSITORY/
 */
export function startStaticServer({ serveDir = "dist", port = 4173, mountPrefix = "" } = {}) {
  const baseDir = resolve(serveDir);
  const cleanPrefix = mountPrefix ? `/${mountPrefix.replace(/^\/+|\/+$/g, "")}` : "";

  const server = createServer((req, res) => {
    const rawUrl = (req.url || "/").split("?")[0];
    let relPath = rawUrl;

    if (cleanPrefix) {
      if (rawUrl === cleanPrefix) {
        res.writeHead(302, { Location: `${cleanPrefix}/` });
        res.end();
        return;
      }
      if (!rawUrl.startsWith(`${cleanPrefix}/`)) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not Found (outside repository subpath)");
        return;
      }
      relPath = rawUrl.slice(cleanPrefix.length);
    }

    if (relPath === "/" || relPath === "") relPath = "/index.html";
    const safeRel = normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, "");
    let fullPath = resolve(baseDir, `.${safeRel}`);

    if (!fullPath.startsWith(baseDir) || !existsSync(fullPath) || statSync(fullPath).isDirectory()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }

    const ext = extname(fullPath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(readFileSync(fullPath));
  });

  return new Promise((resolvePromise) => {
    server.listen(port, "127.0.0.1", () => {
      const addr = server.address();
      resolvePromise({
        server,
        port: addr.port,
        baseUrl: `http://127.0.0.1:${addr.port}${cleanPrefix}/`
      });
    });
  });
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("preview.mjs")) {
  const portArg = Number(process.env.PORT || 4173);
  const subpathArg = process.env.SUBPATH || "";
  const dirArg = existsSync(resolve("dist")) ? "dist" : ".";
  const started = await startStaticServer({ serveDir: dirArg, port: portArg, mountPrefix: subpathArg });
  console.log(`VSEPR Lab preview running at ${started.baseUrl} (serving ${dirArg})`);
}
