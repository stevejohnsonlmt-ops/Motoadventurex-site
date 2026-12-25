const CHANNEL_ID = "UCrunWYnsYdLRCqHPvPwntLA";
export const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

function decodeXml(value) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

function tag(block, name) {
  const match = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decodeXml(match[1]) : "";
}

function attr(block, name, attrName) {
  const match = block.match(new RegExp(`<${name}[^>]*\\s${attrName}="([^"]+)"`, "i"));
  return match ? decodeXml(match[1]) : "";
}

export function parseYoutubeFeed(xml) {
  if (!xml || typeof xml !== "string" || !xml.includes("<feed")) {
    throw new Error("YouTube feed was empty or not XML");
  }

  const entries = xml.split(/<entry[\s>]/i).slice(1);
  const videos = [];

  for (const raw of entries) {
    const block = raw.split(/<\/entry>/i)[0] || "";
    const id = tag(block, "yt:videoId");
    if (!VIDEO_ID.test(id)) continue;

    const title = tag(block, "title") || tag(block, "media:title") || "Untitled video";
    const published = tag(block, "published");
    const href = attr(block, "link", "href");
    const isShort = /\/shorts\//i.test(href);
    const url = isShort
      ? `https://www.youtube.com/shorts/${id}`
      : `https://www.youtube.com/watch?v=${id}`;

    videos.push({
      id,
      title,
      published,
      url,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      isShort,
    });
  }

  if (!videos.length) {
    throw new Error("YouTube feed contained no videos");
  }

  return {
    source: "rss",
    fetchedAt: new Date().toISOString(),
    videos,
  };
}

export async function fetchYoutubeFeed({ timeoutMs = 12000, retries = 3 } = {}) {
  let lastError;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(RSS_URL, {
        signal: controller.signal,
        headers: {
          Accept: "application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        },
      });

      if (!response.ok) {
        throw new Error(`YouTube feed returned ${response.status}`);
      }

      const xml = await response.text();
      return parseYoutubeFeed(xml);
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
}
