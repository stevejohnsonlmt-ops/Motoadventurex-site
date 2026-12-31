import "./styles.css";
import fallbackVideos from "./fallback-videos.json";
import {
  CHAT_HELPER_URL,
  INSTAGRAM_URL,
  STEVE_PHOTO,
  STEVE_PHOTO_IS_PLACEHOLDER,
  STEVE_PHOTO_WEBP,
  YOUTUBE_URL,
} from "./config.js";

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const grid = document.querySelector("#video-grid");
const statusEl = document.querySelector("#video-status");
const searchToggle = document.querySelector(".search-toggle");
const searchPanel = document.querySelector("#site-search");
const searchInput = document.querySelector("#search-input");
const searchResults = document.querySelector("#search-results");
const instagramLink = document.querySelector("#instagram-link");
const instagramFooter = document.querySelector("#instagram-footer");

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

function setupInstagram() {
  const url = String(INSTAGRAM_URL || "").trim();
  [instagramLink, instagramFooter].forEach((el) => {
    if (!el) return;
    if (url) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
      el.removeAttribute("title");
      if (el.id === "instagram-link") el.setAttribute("aria-label", "Moto Adventure X on Instagram");
    } else {
      el.href = "#about";
      el.title = "Instagram URL not confirmed yet — add it in src/config.js";
    }
  });
}

function setupStevePhoto() {
  const img = document.querySelector("#steve-photo");
  const webp = document.querySelector("#steve-photo-webp");
  const note = document.querySelector("#steve-photo-note");
  if (img) img.src = STEVE_PHOTO;
  if (webp) webp.srcset = STEVE_PHOTO_WEBP;
  if (note) note.hidden = !STEVE_PHOTO_IS_PLACEHOLDER;
  if (img && !STEVE_PHOTO_IS_PLACEHOLDER) {
    img.alt = "Steve Johnson, creator of Moto Adventure X";
  }
}

function splitTitle(title) {
  return String(title || "Untitled video")
    .replace(/#[^\s#]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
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
    thumbnail: `https://i.ytimg.com/vi/${video.id}/hq720.jpg`,
  };
}

function setStatus(message) {
  if (!statusEl) return;
  if (!message) {
    statusEl.hidden = true;
    statusEl.textContent = "";
    return;
  }
  statusEl.hidden = false;
  statusEl.textContent = message;
}

function renderVideos(videos, source) {
  const clean = videos.map(safeVideo).filter(Boolean).slice(0, 4);
  grid.replaceChildren();

  if (!clean.length) {
    setStatus("Latest videos could not be loaded right now. Watch the channel on YouTube.");
    const fallback = document.createElement("p");
    const link = document.createElement("a");
    link.href = YOUTUBE_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open Moto Adventure X on YouTube";
    fallback.append(link);
    grid.append(fallback);
    return [];
  }

  if (source === "fallback" || source === "build") {
    setStatus("Showing the latest saved uploads. The live YouTube feed will refresh on the next site build.");
  } else {
    setStatus("");
  }

  clean.forEach((video) => {
    const card = document.createElement("article");
    card.className = "video-card";
    const link = document.createElement("a");
    link.href = video.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const thumb = document.createElement("div");
    thumb.className = "video-thumb";
    const img = document.createElement("img");
    img.src = video.thumbnail;
    img.alt = "";
    img.loading = "lazy";
    img.width = 1280;
    img.height = 720;
    img.style.aspectRatio = "16 / 9";
    img.addEventListener("error", () => {
      img.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
    });
    const badge = document.createElement("span");
    badge.className = "video-badge";
    badge.textContent = video.isShort ? "Short" : "Video";
    thumb.append(img, badge);

    const copy = document.createElement("div");
    copy.className = "video-copy";
    const heading = document.createElement("h3");
    heading.textContent = splitTitle(video.title);
    const meta = document.createElement("p");
    meta.textContent = formatDate(video.published);
    copy.append(heading, meta);

    link.append(thumb, copy);
    card.append(link);
    grid.append(card);
  });

  return clean;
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
        return renderVideos(data.videos, data.source || "rss");
      }
    } catch {
      // Try the next source, then the bundled fallback.
    }
  }

  if (fallbackVideos?.videos?.length) {
    return renderVideos(fallbackVideos.videos, "fallback");
  }

  return renderVideos([], "fallback");
}

function setupSearch(videos) {
  const pages = [
    { title: "Featured Adventures", href: "#adventures", hay: "adventures oregon backcountry cascades high desert rides", kind: "Page" },
    { title: "The Garage", href: "#garage", hay: "garage husqvarna 701 enduro fe 350s bikes builds", kind: "Page" },
    { title: "Gear Reviews", href: "#gear", hay: "gear reviews luggage cockpit accessories", kind: "Page" },
    { title: "Latest Videos", href: "#videos", hay: "videos youtube latest", kind: "Page" },
    { title: "Meet Steve", href: "#about", hay: "steve about story oregon", kind: "Page" },
    ...videos.map((video) => ({
      title: splitTitle(video.title),
      href: video.url,
      hay: `${video.title} video youtube`,
      external: true,
      kind: "Video",
    })),
  ];

  searchToggle?.addEventListener("click", () => {
    const open = searchPanel.hidden;
    searchPanel.hidden = !open;
    searchToggle.setAttribute("aria-expanded", String(open));
    if (open) searchInput?.focus();
  });

  searchInput?.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    searchResults.replaceChildren();
    if (!query) {
      searchResults.hidden = true;
      return;
    }
    const matches = pages.filter((item) => `${item.title} ${item.hay}`.toLowerCase().includes(query)).slice(0, 8);
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.textContent = "No matches on this page.";
      searchResults.append(empty);
    } else {
      matches.forEach((item) => {
        const link = document.createElement("a");
        link.href = item.href;
        link.textContent = `${item.kind}: ${item.title}`;
        if (item.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        searchResults.append(link);
      });
    }
    searchResults.hidden = false;
  });
}

function setupActiveNav() {
  const links = [...document.querySelectorAll(".site-nav a")];
  const sections = [
    { id: "top", nav: "home" },
    { id: "adventures", nav: "adventures" },
    { id: "garage", nav: "garage" },
    { id: "gear", nav: "gear" },
    { id: "videos", nav: "videos" },
    { id: "about", nav: "about" },
  ];

  const setActive = (name) => {
    links.forEach((link) => link.classList.toggle("is-active", link.dataset.nav === name));
  };

  const headerOffset = () => {
    const header = document.querySelector(".site-header");
    return (header?.offsetHeight || 78) + 28;
  };

  const update = () => {
    const marker = window.scrollY + headerOffset();
    let current = "home";
    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      if (top <= marker) current = section.nav;
    });
    setActive(current);
  };

  links.forEach((link) => {
    link.addEventListener("click", () => setActive(link.dataset.nav));
  });

  setActive("home");
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  window.addEventListener("hashchange", () => {
    window.setTimeout(update, 80);
  });
}

function setupChatHelper() {
  const helper = document.querySelector("#chat-helper");
  const toggle = document.querySelector("#chat-toggle");
  const panel = document.querySelector("#chat-panel");
  const closeBtn = document.querySelector("#chat-close");
  const frame = document.querySelector("#chat-frame");
  const fallback = document.querySelector("#chat-fallback");
  const fallbackLink = document.querySelector("#chat-fallback-link");
  const external = document.querySelector("#chat-external");
  const url = String(CHAT_HELPER_URL || "").trim();

  if (!helper || !toggle || !panel || !closeBtn || !frame || !url) return;

  [fallbackLink, external].forEach((link) => {
    if (link) link.href = url;
  });

  let loaded = false;
  let loadTimer = 0;
  let lastFocus = null;

  const focusables = () =>
    [...panel.querySelectorAll("a[href], button:not([disabled]), iframe")].filter(
      (el) => !el.closest("[hidden]") && el.offsetParent !== null,
    );

  const showFallback = (openTab) => {
    window.clearTimeout(loadTimer);
    frame.hidden = true;
    frame.removeAttribute("src");
    if (fallback) fallback.hidden = false;
    if (openTab) {
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) fallbackLink?.focus();
    } else {
      fallbackLink?.focus();
    }
  };

  const openChat = () => {
    lastFocus = document.activeElement;
    panel.hidden = false;
    helper.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("chat-open");

    if (!loaded) {
      if (fallback) fallback.hidden = true;
      frame.hidden = false;
      frame.src = url;
      window.clearTimeout(loadTimer);
      loadTimer = window.setTimeout(() => {
        if (!loaded) showFallback(true);
      }, 8000);
    }

    closeBtn.focus();
  };

  const closeChat = () => {
    panel.hidden = true;
    helper.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("chat-open");
    window.clearTimeout(loadTimer);
    const restore = lastFocus && typeof lastFocus.focus === "function" ? lastFocus : toggle;
    restore.focus();
  };

  frame.addEventListener("load", () => {
    if (!frame.getAttribute("src")) return;
    loaded = true;
    window.clearTimeout(loadTimer);
    // The embedded chat can take focus after load, which would swallow Escape.
    window.setTimeout(() => {
      if (!panel.hidden && document.activeElement === frame) closeBtn.focus();
    }, 0);
    window.setTimeout(() => {
      if (!panel.hidden && document.activeElement === frame) closeBtn.focus();
    }, 250);
  });

  frame.addEventListener("error", () => {
    showFallback(true);
  });

  toggle.addEventListener("click", () => {
    if (panel.hidden) openChat();
    else closeChat();
  });

  closeBtn.addEventListener("click", closeChat);

  document.addEventListener("keydown", (event) => {
    if (panel.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeChat();
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

setupInstagram();
setupStevePhoto();
setupActiveNav();
setupChatHelper();
loadVideos().then((videos) => setupSearch(videos || []));
