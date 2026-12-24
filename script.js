/* ===== Gallery pictures: edit this list, and put files in the images folder ===== */
const PICTURES = [
  { category: "anime",     file: "images/anime-1.jpg",     title: "A summer day", focus: "55% 50%" },
  { category: "memory",    file: "images/portrait.jpg",    title: "With her notebook" },
  { category: "sakura",    file: "images/sakura-1.jpg",    title: "Under the cherry blossoms", focus: "52% 50%" },
  { category: "wallpaper", file: "images/wallpaper-1.jpg", title: "Beneath a spring sky", focus: "68% 50%" },
  { category: "anime",     file: "images/hero.png",        title: "School uniform", focus: "50% 0" },
  { category: "manga",     file: "images/manga-1.jpg",     title: "Manga illustration" }
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ===== Gallery ===== */
const grid = $("#grid");
PICTURES.forEach((picture) => {
  const tile = document.createElement("button");
  tile.className = "slot tile";
  tile.dataset.category = picture.category;
  tile.dataset.label = picture.title + "\n" + picture.file;
  const img = document.createElement("img");
  img.src = picture.file;
  img.alt = picture.title;
  img.style.objectPosition = picture.focus || "50% 50%";
  tile.append(img);
  tile.addEventListener("click", () => openLightbox(tile));
  grid.append(tile);
});

$$(".filters button").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".filters button").forEach((b) => b.classList.toggle("active", b === button));
    $$(".tile").forEach((tile) => {
      tile.hidden = button.dataset.filter !== "all" && tile.dataset.category !== button.dataset.filter;
    });
  });
});

/* Show a labelled placeholder wherever an image file is missing */
$$(".slot img").forEach((img) => {
  const markEmpty = () => img.parentElement.classList.add("empty");
  img.addEventListener("error", markEmpty);
  if (img.complete && img.naturalWidth === 0) markEmpty();
});

/* ===== Lightbox ===== */
const lightbox = $("#lightbox");
let current = 0;
let lastFocus = null;
const visibleTiles = () => $$(".tile").filter((tile) => !tile.hidden);

function showPicture(index) {
  const tiles = visibleTiles();
  current = (index + tiles.length) % tiles.length;
  const tile = tiles[current];
  const content = $("#lightboxContent");
  const caption = document.createElement("figcaption");
  caption.textContent = tile.querySelector("img").alt;
  let media;
  if (tile.classList.contains("empty")) {
    media = document.createElement("div");
    media.className = "big-slot";
    media.textContent = "🌸 Add your picture: " + tile.querySelector("img").getAttribute("src");
  } else {
    media = tile.querySelector("img").cloneNode();
  }
  content.replaceChildren(media, caption);
}
function openLightbox(tile) {
  lastFocus = tile;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  showPicture(visibleTiles().indexOf(tile));
  $("#close").focus();
}
function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
  lastFocus.focus();
}
$("#close").addEventListener("click", closeLightbox);
$("#prev").addEventListener("click", () => showPicture(current - 1));
$("#next").addEventListener("click", () => showPicture(current + 1));
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });

/* ===== Menu ===== */
const menu = $("#menu");
function setMenu(open) {
  menu.classList.toggle("open", open);
  $("#burger").setAttribute("aria-expanded", open);
}
$("#burger").addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", () => setMenu(false));

/* ===== Search ===== */
const panel = $("#searchPanel");
const input = $("#searchInput");
const results = $("#searchResults");
const searchable = $$("main section, footer").flatMap((section) =>
  [...section.querySelectorAll("h1, h2, h3")].map((heading) => ({
    title: heading.textContent.replace(/\s+/g, " ").trim(),
    text: (heading.closest("article, li") || section).textContent.toLowerCase(),
    target: heading
  }))
);
$("#searchBtn").addEventListener("click", () => {
  panel.hidden = !panel.hidden;
  if (!panel.hidden) input.focus();
});
input.addEventListener("input", () => {
  const query = input.value.trim().toLowerCase();
  results.replaceChildren();
  if (!query) return;
  const found = searchable.filter((item) => item.text.includes(query)).slice(0, 8);
  found.forEach((item) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#" + item.target.closest("section, footer").id;
    link.textContent = item.title;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      panel.hidden = true;
      item.target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    });
    li.append(link);
    results.append(li);
  });
  if (!found.length) {
    const li = document.createElement("li");
    li.className = "none";
    li.textContent = "Nothing found.";
    results.append(li);
  }
});

/* ===== Keyboard ===== */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { panel.hidden = true; setMenu(false); }
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") showPicture(current - 1);
  if (e.key === "ArrowRight") showPicture(current + 1);
});

/* ===== Music player ===== */
const audio = $("#audio");
const play = $("#play");
const progress = $("#progress");
const clock = (s) => Number.isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
const say = (message) => { $("#status").textContent = message; };

audio.volume = $("#volume").value;
play.addEventListener("click", () => {
  if (audio.paused) {
    audio.play().catch(() => say("No audio yet. Add audio/song.mp3 or choose a file."));
  } else {
    audio.pause();
  }
});
function paintPlayer() {
  const playing = !audio.paused;
  play.textContent = playing ? "❚❚ Pause" : "▶ Play";
  play.setAttribute("aria-label", playing ? "Pause" : "Play");
  $("#disc").classList.toggle("spin", playing);
}
audio.addEventListener("play", () => { say(""); paintPlayer(); });
audio.addEventListener("pause", paintPlayer);
audio.addEventListener("loadedmetadata", () => { $("#duration").textContent = clock(audio.duration); });
audio.addEventListener("timeupdate", () => {
  progress.value = (audio.currentTime / audio.duration) * 100 || 0;
  $("#current").textContent = clock(audio.currentTime);
});
progress.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = (progress.value / 100) * audio.duration;
});
$("#volume").addEventListener("input", (e) => { audio.volume = e.target.value; });
$("#file").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  audio.src = URL.createObjectURL(file);
  $("#songTitle").textContent = file.name.replace(/\.[^.]+$/, "");
  $("#songArtist").textContent = "Your file";
  say("Ready to play.");
});

/* ===== Petals and hearts ===== */
const sky = $("#petals");
if (!calm) {
  for (let i = 0; i < 24; i++) {
    const petal = document.createElement("i");
    petal.className = "petal";
    petal.style.left = Math.random() * 100 + "%";
    petal.style.animationDuration = 8 + Math.random() * 9 + "s";
    petal.style.animationDelay = -Math.random() * 15 + "s";
    petal.style.scale = 0.6 + Math.random() * 0.8;
    sky.append(petal);
  }
}
function addHeart() {
  if (calm || document.hidden) return;
  const heart = document.createElement("span");
  heart.className = "heart";
  heart.textContent = "♥";
  heart.style.left = Math.random() * 95 + "%";
  heart.style.fontSize = 14 + Math.random() * 18 + "px";
  heart.addEventListener("animationend", () => heart.remove());
  sky.append(heart);
}
setInterval(addHeart, 2500);
$("#heartBtn").addEventListener("click", () => { for (let i = 0; i < 12; i++) setTimeout(addHeart, i * 90); });

/* ===== Fade in on scroll and highlight the current nav link ===== */
document.documentElement.classList.add("js");
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add("show"); revealer.unobserve(entry.target); }
  });
}, { threshold: 0.1 });
$$(".reveal").forEach((el) => revealer.observe(el));

const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    $$("#menu a").forEach((a) => a.classList.toggle("current", a.hash === "#" + entry.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section, footer").forEach((s) => spy.observe(s));
