const API_URL = "http://127.0.0.1:8000/api/media";
const TV_API = "https://api.tvmaze.com";

const categories = {
  anime: { data: [], aura: "all", request: 0, timer: null, label: "anime" },
  manga: { data: [], aura: "all", request: 0, timer: null, label: "manga" },
  drama: { data: [], aura: "all", request: 0, timer: null, label: "drama" },
  novel: { data: [], aura: "all", request: 0, timer: null, label: "novel" }
};

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function elements(type) {
  return {
    search: document.querySelector(`[data-search="${type}"]`),
    grid: document.getElementById(`${type}Grid`),
    status: document.getElementById(`${type}Status`),
    retry: document.getElementById(`retry${type[0].toUpperCase()}${type.slice(1)}`)
  };
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }
  return await response.json();
}

// === FUNGSI NORMALIZER DARI LARAVEL ===
function normalizeMedia(item) {
  return {
    title: item.title || "Tanpa judul",
    image: "", 
    genres: [item.type], 
    score: "N/A",
    count: "N/A",
    countLabel: "info",
    url: "#"
  };
}

function normalizeDrama(show) {
  return {
    title: show.name || "Tanpa judul",
    image: show.image?.original || show.image?.medium || "",
    genres: show.genres || [],
    score: show.rating?.average,
    count: show._embedded?.episodes?.length,
    countLabel: "episode",
    url: show.url || "#"
  };
}

function normalizeNovel(book) {
  return {
    title: book.title || "Tanpa judul",
    image: book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : "",
    genres: book.subject || [],
    score: book.ratings_average,
    count: book.number_of_pages_median,
    countLabel: "halaman",
    url: book.key ? `https://openlibrary.org${book.key}` : "#"
  };
}

async function loadContent(type, keyword = "") {
  const state = categories[type];
  const el = elements(type);
  const requestId = ++state.request;

  el.status.textContent = `Sedang memuat ${state.label}...`;
  el.grid.innerHTML = "";
  el.retry.classList.add("hidden");

  try {
    let data = [];

    // === ANIME & MANGA (Mengambil dari Laravel API) ===
    if (type === "anime" || type === "manga") {
      const result = await fetchJSON(API_URL);
      
      let rawData = result.data || []; 

      rawData = rawData.filter(item => item.type === type);

      if (keyword) {
        rawData = rawData.filter(item => 
          item.title.toLowerCase().includes(keyword.toLowerCase())
        );
      }

      data = rawData.map(normalizeMedia);
    }

    // === DRAMA (Mengambil dari TVMaze API) ===
    if (type === "drama") {
      const endpoint = keyword
        ? `${TV_API}/search/shows?q=${encodeURIComponent(keyword)}`
        : `${TV_API}/shows?page=0`;

      const result = await fetchJSON(endpoint);
      const shows = keyword ? result.map((entry) => entry.show) : result;
      data = shows.slice(0, 8).map(normalizeDrama);
    }

    // === NOVEL (Mengambil dari OpenLibrary API) ===
    if (type === "novel") {
      const query = keyword || "light novel";
      const endpoint = `https://openlibrary.org/search.json?title=${encodeURIComponent(query)}&limit=8&fields=key,title,cover_i,subject,ratings_average,number_of_pages_median`;
      const result = await fetchJSON(endpoint);
      data = (result.docs || []).slice(0, 8).map(normalizeNovel);
    }

    if (requestId !== state.request) return;

    state.data = data;
    renderContent(type);
  } catch (error) {
    if (requestId !== state.request) return;
    el.status.textContent = `Gagal memuat ${state.label}: ${error.message}`;
    el.retry.classList.remove("hidden");
    console.error(`Kesalahan ${type}:`, error);
  }
}

function matchesFilter(item, type) {
  const aura = categories[type].aura;
  const genres = (item.genres || []).map((genre) => String(genre).toLowerCase());

  if (aura === "all") return true;

  if (aura === "energy") {
    return genres.some((genre) =>
      ["action", "adventure", "sports", "thriller", "fantasy"].some(
        (word) => genre.includes(word)
      )
    );
  }

  if (aura === "melancholy") {
    return genres.some((genre) =>
      ["drama", "romance", "tragedy"].some(
        (word) => genre.includes(word)
      )
    );
  }

  if (aura === "binge") {
    return Number(item.count) >= (type === "novel" ? 300 : 8);
  }

  return true;
}

function renderContent(type) {
  const state = categories[type];
  const el = elements(type);
  const keyword = el.search.value.trim().toLowerCase();

  const filtered = state.data.filter((item) =>
    item.title.toLowerCase().includes(keyword) &&
    matchesFilter(item, type)
  );

  el.status.textContent = filtered.length
    ? `Menampilkan ${filtered.length} ${state.label}.`
    : `${state.label[0].toUpperCase() + state.label.slice(1)} tidak ditemukan. Coba pencarian atau filter lain.`;

  el.grid.innerHTML = filtered.map((item) => {
    const title = escapeHTML(item.title);
    const image = escapeHTML(item.image);
    const genres = escapeHTML((item.genres || []).slice(0, 2).join(" · "));
    const score = item.score ?? "Belum ada";
    const count = item.count ?? "Belum diketahui";
    const url = escapeHTML(item.url || "#");

    const poster = image
      ? `<img src="${image}" alt="Poster ${title}" loading="lazy" class="h-64 w-full object-cover" onerror="this.style.display='none'">`
      : `<div class="flex h-64 items-center justify-center bg-white/5 text-slate-400">Poster tidak tersedia</div>`;

    return `
      <article class="content-card overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        ${poster}
        <div class="p-5">
          <h3 class="text-lg font-bold">${title}</h3>
          <p class="mt-2 text-sm text-slate-400">
            ${genres || "Genre belum tersedia"}
          </p>
          <div class="mt-4 flex flex-wrap gap-3 text-sm text-slate-300">
            <span>⭐ ${escapeHTML(score)}</span>
            <span>📚 ${escapeHTML(count)} ${escapeHTML(item.countLabel)}</span>
          </div>
          <a href="${url}" target="_blank" rel="noopener noreferrer" class="mt-5 inline-block rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold hover:bg-blue-600">
            Lihat Detail
          </a>
        </div>
      </article>
    `;
  }).join("");
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const type = button.dataset.filter;
    categories[type].aura = button.dataset.aura;

    document.querySelectorAll(`[data-filter="${type}"]`).forEach((item) => {
      const active = item === button;
      item.setAttribute("aria-pressed", String(active));
      item.classList.toggle("bg-blue-500", active);
      item.classList.toggle("text-white", active);
      item.classList.toggle("font-semibold", active);
      item.classList.toggle("border", !active);
      item.classList.toggle("border-white/15", !active);
    });

    renderContent(type);
  });
});

document.querySelectorAll("[data-search]").forEach((input) => {
  input.addEventListener("input", () => {
    const type = input.dataset.search;
    const state = categories[type];
    const keyword = input.value.trim();

    renderContent(type);
    clearTimeout(state.timer);

    if (!keyword) {
      state.request++;
      loadContent(type);
      return;
    }

    state.timer = setTimeout(() => {
      loadContent(type, keyword);
    }, 400);
  });
});

document.querySelectorAll("[data-retry]").forEach((button) => {
  button.addEventListener("click", () => {
    const type = button.dataset.retry;
    loadContent(type, elements(type).search.value.trim());
  });
});

Object.keys(categories).forEach((type) => {
  loadContent(type);
});

const menuButton = document.getElementById("menuButton");
const mobileMenu = document.getElementById("mobileMenu");

if (menuButton && mobileMenu) {
  menuButton.addEventListener("click", () => {
    const isHidden = mobileMenu.classList.toggle("hidden");
    menuButton.setAttribute("aria-expanded", String(!isHidden));
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}