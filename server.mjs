import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchYoutubeFeed } from "./scripts/rss.mjs";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const dist = resolve(root, "dist");
const port = Number(process.env.PORT) || 4173;
const host = process.env.HOST || "127.0.0.1";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
};

let cache = null;
let cacheAt = 0;
const ttlMs = 10 * 60 * 1000;

async function videosPayload() {
  const now = Date.now();
  if (cache && now - cacheAt < ttlMs) return cache;

  try {
    cache = await fetchYoutubeFeed();
    cacheAt = now;
    return cache;
  } catch (error) {
    try {
      const fallback = JSON.parse(await readFile(join(dist, "videos.json"), "utf8"));
      return {
        ...fallback,
        source: fallback.source === "rss" ? "build" : "fallback",
        error: error.message,
      };
    } catch {
      return { source: "fallback", videos: [], error: error.message };
    }
  }
}

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const cleaned = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const resolved = resolve(dist, `.${cleaned}`);
  if (!resolved.startsWith(dist)) return null;
  return resolved;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${host}`);

    if (url.pathname === "/api/videos") {
      const data = await videosPayload();
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=120",
      });
      res.end(JSON.stringify(data));
      return;
    }

    let filePath = safePath(url.pathname === "/" ? "/index.html" : url.pathname);
    if (!filePath) {
      res.writeHead(400).end("Bad request");
      return;
    }

    try {
      const info = await stat(filePath);
      if (info.isDirectory()) filePath = join(filePath, "index.html");
    } catch {
      filePath = join(dist, "index.html");
    }

    const body = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": mime[extname(filePath)] || "application/octet-stream",
      "Cache-Control": filePath.endsWith("index.html") ? "no-cache" : "public, max-age=3600",
    });
    res.end(body);
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server error");
  }
});

server.listen(port, host, () => {
  console.log(`Moto Adventure X running at http://${host}:${port}`);
});
