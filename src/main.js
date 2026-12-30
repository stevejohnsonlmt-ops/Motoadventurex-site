import "./styles.css";
import { FEATURED_VIDEO_CAPTION, FEATURED_VIDEO_ID, FEATURED_VIDEO_TITLE } from "./config.js";
import { gearItems } from "./gear.js";
import fallbackVideos from "./fallback-videos.json";

const CHANNEL_URL = "https://www.youtube.com/@motoadventurex";
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const grid = document.querySelector("#video-grid");
const feature = document.querySelector("#video-feature");
const statusEl = document.querySelector("#video-status");
const gearGrid = document.querySelector("#gear-grid");

navToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

function splitTitle(title) {
  const hashtags = title.match(/#[^\s#]+/g) || [];
  const clean = title.replace(/#[^\s#]+/g, "").replace(/\s+/g, " ").trim();
  return {
    clean: clean || title,
    hashtags: hashtags.join(" "),
  };
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function safeVideo(video) {
  if (!video || !VIDEO_ID.test(video.id)) return null;
  const isShort = Boolean(video.isShort) || /\/shorts\//.test(video.url || "");
  return {
    id: video.id,
    title: String(video.title || "Untitled video"),
    published: video.published || "",
    isShort,
    url: isShort
      ? `https://www.youtube.com/shorts/${video.id}`
      : `https://www.youtube.com/watch?v=${video.id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    thumbnail: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
  };
}

function setStatus(message) {
  if (!message) {
    statusEl.hidden = true;
    statusEl.textContent = "";
    return;
  }
  statusEl.hidden = false;
  statusEl.textContent = message;
}

function mountPlayer(container, video) {
  const button = container.querySelector(".play-btn");
  button?.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = `${video.embedUrl}?autoplay=1&rel=0`;
    iframe.title = video.title;
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    container.replaceChildren(iframe);
  });
}

function renderFeature(video, upNext = []) {
  feature.hidden = false;
  feature.classList.toggle("is-short", video.isShort);
  feature.replaceChildren();

  const player = document.createElement("div");
  player.className = "player";

  const img = document.createElement("img");
  img.src = video.thumbnail;
  img.alt = "";
  img.loading = "eager";

  const button = document.createElement("button");
  button.className = "play-btn";
  button.type = "button";
  button.setAttribute("aria-label", `Play ${video.title}`);
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "▶";
  button.append(icon);

  player.append(img, button);

  const meta = document.createElement("div");
  meta.className = "video-meta";
  const kicker = document.createElement("p");
  kicker.className = "eyebrow";
  kicker.textContent = video.isShort ? "Short" : "Video";
  const parts = splitTitle(video.title);
  const heading = document.createElement("h3");
  heading.textContent = parts.clean;
  const date = document.createElement("p");
  date.textContent = formatDate(video.published);
  meta.append(kicker, heading, date);
  if (parts.hashtags) {
    const tags = document.createElement("p");
    tags.className = "hashtags";
    tags.textContent = parts.hashtags;
    meta.append(tags);
  }
  const watch = document.createElement("p");
  const link = document.createElement("a");
  link.href = video.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Open on YouTube";
  watch.append(link);
  const subscribe = document.createElement("p");
  const subscribeLink = document.createElement("a");
  subscribeLink.className = "btn";
  subscribeLink.href = "https://www.youtube.com/@motoadventurex?sub_confirmation=1";
  subscribeLink.target = "_blank";
  subscribeLink.rel = "noopener noreferrer";
  subscribeLink.textContent = "Subscribe for more";
  subscribe.append(subscribeLink);
  meta.append(watch, subscribe);

  if (upNext.length) {
    const next = document.createElement("div");
    next.className = "up-next";
    const nextLabel = document.createElement("p");
    nextLabel.className = "eyebrow";
    nextLabel.textContent = "Up next";
    next.append(nextLabel);
    upNext.forEach((item) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "up-next-item";
      const thumb = document.createElement("img");
      thumb.src = item.thumbnail;
      thumb.alt = "";
      const label = document.createElement("span");
      label.textContent = splitTitle(item.title).clean;
      row.append(thumb, label);
      row.addEventListener("click", () => {
        renderFeature(item, [video, ...upNext.filter((entry) => entry.id !== item.id)].slice(0, 3));
        feature.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      next.append(row);
    });
    meta.append(next);
  }

  feature.append(player, meta);
  mountPlayer(player, video);
}

function renderCard(video) {
  const card = document.createElement("article");
  card.className = `video-card${video.isShort ? " is-short" : ""}`;

  const player = document.createElement("div");
  player.className = "player";
  const img = document.createElement("img");
  img.src = video.thumbnail;
  img.alt = "";
  img.loading = "lazy";
  const button = document.createElement("button");
  button.className = "play-btn";
  button.type = "button";
  button.setAttribute("aria-label", `Play ${video.title}`);
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "▶";
  button.append(icon);
  player.append(img, button);

  const meta = document.createElement("div");
  meta.className = "video-meta";
  const parts = splitTitle(video.title);
  const heading = document.createElement("h3");
  heading.textContent = parts.clean;
  const date = document.createElement("p");
  date.textContent = [video.isShort ? "Short" : "Video", formatDate(video.published)]
    .filter(Boolean)
    .join(" · ");
  meta.append(heading, date);

  card.append(player, meta);
  mountPlayer(player, video);
  return card;
}

function renderVideos(videos, source) {
  const clean = videos.map(safeVideo).filter(Boolean);
  grid.replaceChildren();

  if (!clean.length) {
    feature.hidden = true;
    setStatus("Latest videos could not be loaded right now. Watch the channel on YouTube.");
    const fallback = document.createElement("p");
    const link = document.createElement("a");
    link.href = CHANNEL_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open Moto Adventure X on YouTube";
    fallback.append(link);
    grid.append(fallback);
    return;
  }

  if (source === "fallback" || source === "build") {
    setStatus("Showing the latest saved uploads. The live YouTube feed will refresh when it is available.");
  } else {
    setStatus("");
  }

  renderFeature(clean[0], clean.slice(1, 4));
  clean.slice(1, 10).forEach((video) => grid.append(renderCard(video)));
}

async function loadJson(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`${url} ${response.status}`);
  return response.json();
}

async function loadVideos() {
  const sources = [`${import.meta.env.BASE_URL}api/videos`, `${import.meta.env.BASE_URL}videos.json`];
  for (const source of sources) {
    try {
      const data = await loadJson(source);
      if (Array.isArray(data.videos) && data.videos.length) {
        renderVideos(data.videos, data.source || "rss");
        return;
      }
    } catch {
      // Try the next source, then the bundled fallback.
    }
  }

  if (fallbackVideos?.videos?.length) {
    renderVideos(fallbackVideos.videos, "fallback");
    return;
  }

  renderVideos([], "fallback");
}

function isSafeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function renderGear() {
  gearGrid.replaceChildren();
  gearItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = `gear-card${item.placeholder ? " is-placeholder" : ""}`;
    const body = document.createElement("div");
    body.className = "gear-body";

    if (item.placeholder) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Placeholder — edit this card";
      body.append(badge);
    }

    const category = document.createElement("p");
    category.className = "eyebrow";
    category.textContent = item.category;
    const heading = document.createElement("h3");
    heading.textContent = item.name;
    const summary = document.createElement("p");
    summary.textContent = item.summary;
    body.append(category, heading, summary);

    const links = document.createElement("div");
    links.className = "gear-links";

    if (item.videoUrl && isSafeHttpUrl(item.videoUrl)) {
      const videoLink = document.createElement("a");
      videoLink.href = item.videoUrl;
      videoLink.target = "_blank";
      videoLink.rel = "noopener noreferrer";
      videoLink.textContent = "Watch the video";
      links.append(videoLink);
    }

    if (item.affiliateUrl && isSafeHttpUrl(item.affiliateUrl)) {
      const affiliate = document.createElement("a");
      affiliate.href = item.affiliateUrl;
      affiliate.target = "_blank";
      affiliate.rel = "noopener noreferrer sponsored";
      affiliate.textContent = "View gear";
      links.append(affiliate);
    } else {
      const slot = document.createElement("span");
      slot.className = "affiliate-slot";
      slot.textContent = "Affiliate link: add later in src/gear.js";
      links.append(slot);
    }

    body.append(links);
    card.append(body);
    gearGrid.append(card);
  });
}

function renderMontage() {
  const player = document.querySelector("#montage-player");
  const titleEl = document.querySelector("#montage-title");
  const captionEl = document.querySelector("#montage-caption");
  if (!player) return;

  if (titleEl) titleEl.textContent = FEATURED_VIDEO_TITLE;
  if (captionEl) captionEl.textContent = FEATURED_VIDEO_CAPTION;

  const videoId = String(FEATURED_VIDEO_ID || "").trim();
  player.replaceChildren();

  if (VIDEO_ID.test(videoId)) {
    const frame = document.createElement("div");
    frame.className = "montage-frame";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}`;
    iframe.title = FEATURED_VIDEO_TITLE;
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.loading = "lazy";
    frame.append(iframe);
    player.append(frame);
    return;
  }

  const placeholder = document.createElement("div");
  placeholder.className = "montage-placeholder";
  const label = document.createElement("p");
  label.className = "eyebrow";
  label.textContent = "Coming soon";
  const heading = document.createElement("p");
  heading.className = "montage-placeholder-title";
  heading.textContent = "Montage coming soon";
  const note = document.createElement("p");
  note.textContent =
    "The 2026 Year in Review will play here once the video is published. Subscribe so you do not miss it.";
  const subscribe = document.createElement("a");
  subscribe.className = "btn";
  subscribe.href = "https://www.youtube.com/@motoadventurex?sub_confirmation=1";
  subscribe.target = "_blank";
  subscribe.rel = "noopener noreferrer";
  subscribe.textContent = "Subscribe on YouTube";
  placeholder.append(label, heading, note, subscribe);
  player.append(placeholder);
}

renderMontage();
renderGear();
loadVideos();
