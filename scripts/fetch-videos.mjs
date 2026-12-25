import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchYoutubeFeed } from "./rss.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = resolve(root, "public/videos.json");
const fallbackFile = resolve(root, "src/fallback-videos.json");

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return null;
  }
}

async function main() {
  await mkdir(dirname(outFile), { recursive: true });

  try {
    const payload = await fetchYoutubeFeed();
    const json = `${JSON.stringify(payload, null, 2)}\n`;
    await writeFile(outFile, json);
    await writeFile(fallbackFile, json);
    console.log(`Wrote ${payload.videos.length} videos from the YouTube RSS feed.`);
  } catch (error) {
    const existing = (await readJson(outFile)) || (await readJson(fallbackFile));
    if (existing?.videos?.length) {
      const payload = {
        ...existing,
        source: "fallback",
        fetchedAt: new Date().toISOString(),
        error: "Live RSS fetch failed; using the last saved video list.",
      };
      await writeFile(outFile, `${JSON.stringify(payload, null, 2)}\n`);
      console.warn(`RSS fetch failed (${error.message}). Kept ${existing.videos.length} fallback videos.`);
      return;
    }

    const empty = {
      source: "fallback",
      fetchedAt: new Date().toISOString(),
      videos: [],
      error: "Live RSS fetch failed and no saved video list was available.",
    };
    await writeFile(outFile, `${JSON.stringify(empty, null, 2)}\n`);
    console.warn(`RSS fetch failed (${error.message}). The site will show a YouTube fallback.`);
  }
}

await main();
