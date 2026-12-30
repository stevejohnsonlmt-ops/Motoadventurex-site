import { defineConfig } from "vite";
import { fetchYoutubeFeed } from "./scripts/rss.mjs";

function liveRssPlugin() {
  let cache = null;
  let cacheAt = 0;
  const ttlMs = 10 * 60 * 1000;

  async function payload() {
    const now = Date.now();
    if (cache && now - cacheAt < ttlMs) return cache;
    cache = await fetchYoutubeFeed();
    cacheAt = now;
    return cache;
  }

  return {
    name: "moto-live-rss",
    configureServer(server) {
      server.middlewares.use("/api/videos", async (_req, res) => {
        try {
          const data = await payload();
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "public, max-age=120");
          res.end(JSON.stringify(data));
        } catch (error) {
          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error: error.message, videos: [] }));
        }
      });
    },
  };
}

export default defineConfig({
  // Relative asset URLs work at the custom-domain root and on the github.io project path.
  base: "./",
  plugins: [liveRssPlugin()],
  server: {
    host: "127.0.0.1",
    port: 4173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
});
