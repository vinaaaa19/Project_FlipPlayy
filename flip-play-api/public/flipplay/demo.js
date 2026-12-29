// === PROTEKSI HALAMAN DASHBOARD ===
if (!localStorage.getItem("flipplay_token")) {
  window.location.replace("login.html");
  throw new Error("Silakan login terlebih dahulu untuk mengakses FlipPlay.");
}

const API_URL = "http://127.0.0.1:8000/api";
const TV_API = "https://api.tvmaze.com";

const AUTH_URL = `${API_URL}`;
const CREATOR_URL = `${API_URL}/creator`;

let authToken = localStorage.getItem("flipplay_token");
let currentUser = JSON.parse(localStorage.getItem("flipplay_user") || "null");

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


async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("flipplay_token");
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");

  const isFormData = options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  const data = response.status === 204
    ? null
    : await response.json().catch(() => ({}));

  if (response.status === 401 && !["/login", "/register"].includes(endpoint)) {
    handleExpiredSession();
    const error = new Error("Sesi login berakhir. Silakan login kembali.");
    error.status = 401;
    throw error;
  }

  if (response.status === 403) {
    const error = new Error(data?.message || "Akses ditolak. Akun kamu tidak memiliki izin.");
    error.status = 403;
    error.data = data;
    throw error;
  }

  if (!response.ok) {
    const validation = Object.values(data?.errors || {}).flat();
    const error = new Error(validation.join(" ") || data?.message || `Request gagal (HTTP ${response.status}).`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return { response, data };
}

function handleExpiredSession() {
  // Hapus data sesi
  authToken = null;
  currentUser = null;

  localStorage.removeItem("flipplay_token");
  localStorage.removeItem("flipplay_user");

  // Kembali ke halaman login
  window.location.replace("login.html");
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
        id: item.id,
        title: item.title,
        type: item.type,
        synopsis: item.synopsis || "Belum ada sinopsis.",
        image: item.cover_url || "",
        genres: [item.type],
        score: "Belum ada",
        count: "Belum diketahui",
        countLabel: "info",
        url: `detail.html?id=${item.id}`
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
      const { data: result } = await apiFetch("/media");
      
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
        const score = escapeHTML(item.score ?? "Belum ada");
        const count = escapeHTML(item.count ?? "Belum diketahui");
        const countLabel = escapeHTML(item.countLabel || "info");
        const url = escapeHTML(item.url || "#");

        const isExternal = type === "drama" || type === "novel";

const linkTarget = isExternal
    ? 'target="_blank" rel="noopener noreferrer"'
    : "";

        const poster = image
            ? `
                <div class="relative aspect-[3/4] overflow-hidden bg-slate-800">
                    <img
                        src="${image}"
                        alt="Poster ${title}"
                        loading="lazy"
                        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onerror="this.onerror=null; this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
                    >
                    <div class="hidden absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-blue-950 via-purple-950 to-slate-900 p-5 text-center">
                        <span class="text-4xl">🎬</span>
                        <p class="mt-3 text-sm font-semibold text-slate-300">Poster tidak tersedia</p>
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>
                </div>
            `
            : `
                <div class="flex aspect-[3/4] flex-col items-center justify-center bg-gradient-to-br from-blue-950 via-purple-950 to-slate-900 p-5 text-center">
                    <span class="text-4xl">🎬</span>
                    <p class="mt-3 text-sm font-semibold text-slate-300">Poster tidak tersedia</p>
                </div>
            `;

        return `
            <article class="content-card group overflow-hidden rounded-2xl border border-white/10 bg-[#151827] transition duration-300 hover:-translate-y-2 hover:border-purple-400/50 hover:shadow-xl hover:shadow-purple-500/10">
                ${poster}

                <div class="p-5">
                    <h3 class="line-clamp-2 min-h-14 text-lg font-bold text-white transition group-hover:text-purple-300">
                        ${title}
                    </h3>

                    <p class="mt-2 min-h-10 text-sm leading-5 text-slate-400">
                        ${genres || "Genre belum tersedia"}
                    </p>

                    <div class="mt-4 flex flex-wrap gap-3 border-t border-white/10 pt-4 text-xs text-slate-300">
                        <span>⭐ ${score}</span>
                        <span>📚 ${count} ${countLabel}</span>
                    </div>

                   <a
    href="${url}"
    ${linkTarget}
    class="mt-5 flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110"
>
    Lihat Detail →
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

function closeAuthModal() {
  document.getElementById("authModal").classList.add("hidden");
  document.getElementById("authModal").classList.remove("flex");
}



function updateAuthUI() {
    const loggedIn = Boolean(authToken && currentUser);

    const userActions = document.getElementById("userActions");
    const userName = document.getElementById("userName");
    const creatorStudioLink = document.getElementById("creatorStudioLink");
    const creatorStudio = document.getElementById("creator-studio");

    const mobileUserActions = document.getElementById("mobileUserActions");
    const mobileUserName = document.getElementById("mobileUserName");
    const mobileCreatorStudioLink = document.getElementById("mobileCreatorStudioLink");


    if (userName) {
        userName.textContent = loggedIn ? currentUser.name : "";
    }

    if (creatorStudioLink) {
        creatorStudioLink.classList.toggle(
            "hidden",
            !loggedIn || currentUser.role !== "creator"
        );
    }

    if (creatorStudio) {
        creatorStudio.classList.toggle(
            "hidden",
            !loggedIn || currentUser.role !== "creator"
        );
    }

    if (mobileUserActions) {
        mobileUserActions.classList.toggle("hidden", !loggedIn);
        mobileUserActions.classList.toggle("flex", loggedIn);
    }

    if (mobileUserName) {
        mobileUserName.textContent = loggedIn ? currentUser.name : "";
    }

    if (mobileCreatorStudioLink) {
        mobileCreatorStudioLink.classList.toggle(
            "hidden",
            !loggedIn || currentUser.role !== "creator"
        );
    }
}



async function handleAuth(event) {
  event.preventDefault();

  const message = document.getElementById("authMessage");
  const submit = document.getElementById("authSubmit");

  const payload = {
    email: document.getElementById("authEmail").value.trim(),
    password: document.getElementById("authPassword").value
  };

  if (authMode === "register") {
  payload.name = document.getElementById("authName").value.trim();
  payload.password_confirmation =
    document.getElementById("authPasswordConfirmation").value;
  }

  submit.disabled = true;
  submit.textContent = "Memproses...";
  message.classList.add("hidden");

  try {
    const response = await fetch(`${AUTH_URL}/${authMode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Autentikasi gagal.");
    }

    if (authMode === "register") {
      showAuthModal("login");
      document.getElementById("authEmail").value = payload.email;
      document.getElementById("authMessage").textContent =
        "Registrasi berhasil. Silakan login.";
      document.getElementById("authMessage").classList.remove("hidden");
      return;
    }

    authToken = result.token;
    currentUser = result.user;

    localStorage.setItem("flipplay_token", authToken);
    localStorage.setItem("flipplay_user", JSON.stringify(currentUser));

    closeAuthModal();
    updateAuthUI();

    if (currentUser.role === "creator") {
      loadCreatorMedia();
    }
  } catch (error) {
    message.textContent = error.message;
    message.classList.remove("hidden");
  } finally {
    submit.disabled = false;
    submit.textContent = authMode === "login" ? "Login" : "Register";
  }
}

async function logout() {
    const button = document.getElementById("logoutButton");

    if (button) {
        button.disabled = true;
    }

    try {
        if (authToken) {
            await apiFetch("/logout", {
                method: "POST"
            });
        }
    } catch (error) {
        console.warn("Logout API:", error.message);
    } finally {
        authToken = null;
        currentUser = null;

        localStorage.removeItem("flipplay_token");
        localStorage.removeItem("flipplay_user");

        window.location.replace("login.html");
    }
}

const logoutButton = document.getElementById("logoutButton");
const mobileLogoutButton = document.getElementById("mobileLogoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", logout);
}

if (mobileLogoutButton) {
    mobileLogoutButton.addEventListener("click", logout);
}

updateAuthUI();


async function loadCreatorMedia() {
  const list = document.getElementById("creatorMediaList");
  const status = document.getElementById("creatorListStatus");

  status.textContent = "Memuat konten...";
  list.innerHTML = "";

  try {
    const { data: result } = await apiFetch("/creator/media");
    const media = result.data || [];

    if (!media.length) {
      status.textContent = "Belum ada konten.";
      return;
    }

    status.textContent = `${media.length} konten ditemukan.`;

    list.innerHTML = media.map(item => `
      <article class="flex gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <img
          src="${escapeHTML(item.cover_url || "")}"
          alt="${escapeHTML(item.title)}"
          class="h-28 w-20 rounded-lg bg-white/10 object-cover"
          onerror="this.style.display='none'"
        >
        <div class="min-w-0 flex-1">
          <h4 class="font-bold">${escapeHTML(item.title)}</h4>
          <p class="mt-1 text-sm text-slate-400">${escapeHTML(item.type)}</p>
          <p class="mt-2 line-clamp-2 text-sm text-slate-400">${escapeHTML(item.synopsis || "Tidak ada sinopsis.")}</p>
          <div class="mt-3 flex gap-2">
            <button type="button" onclick="editMedia(${Number(item.id)})"
              class="rounded-lg bg-blue-500 px-3 py-2 text-xs font-semibold">
              Edit
            </button>
            <button type="button" onclick="deleteMedia(${Number(item.id)})"
              class="rounded-lg bg-red-500 px-3 py-2 text-xs font-semibold">
              Hapus
            </button>
          </div>
        </div>
      </article>
    `).join("");

    window.creatorMedia = media;
  } catch (error) {
    status.textContent = error.message;
  }
}

document.getElementById("refreshMediaButton").addEventListener("click", loadCreatorMedia);



async function uploadCover(file) {
  if (!file) {
    throw new Error("Silakan pilih gambar terlebih dahulu.");
  }

  if (!["image/jpeg", "image/png"].includes(file.type)) {
    throw new Error("Format gambar harus JPG atau PNG.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const formData = new FormData();
  formData.append("file", file);

  const { data: result } = await apiFetch("/creator/upload", {
    method: "POST",
    body: formData
  });

  if (!result.url) {
    throw new Error("Upload berhasil diproses, tetapi URL gambar tidak ditemukan.");
  }

  return result.url;
}


function showMediaMessage(message, isError = false) {
  const element = document.getElementById("mediaMessage");
  element.textContent = message;
  element.classList.remove("hidden", "text-red-400", "text-green-400");
  element.classList.add(isError ? "text-red-400" : "text-green-400");
}

document.getElementById("mediaForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  event.stopImmediatePropagation();

  const form = event.currentTarget;
  const button = document.getElementById("saveMediaButton");
  const file = document.getElementById("mediaCover").files[0];
  const id = document.getElementById("mediaFormTitle").textContent.trim() === "Tambah Konten"
  ? ""
  : document.getElementById("mediaId").value.trim();
  const scrollPosition = window.scrollY;

  clearMediaErrors();
  if (!form.reportValidity()) return;

  if (!id) {
  document.getElementById("mediaId").value = "";
}

  const payload = {
    title: document.getElementById("mediaTitle").value.trim(),
    type: document.getElementById("mediaType").value,
    synopsis: document.getElementById("mediaSynopsis").value.trim()
  };

  button.disabled = true;
  try {
    if (file) {
      button.textContent = "Mengunggah cover...";
      showMediaMessage("Sedang mengunggah gambar...");
      payload.cover_url = await uploadCover(file);
    }

    button.textContent = "Menyimpan konten...";
    showMediaMessage("Sedang menyimpan konten...");

    const id = document.getElementById("mediaId").value.trim();

    const endpoint = id
      ? `/creator/media/${id}`
      : "/creator/media";

    const method = id ? "PUT" : "POST";

    const { data: result } = await apiFetch(endpoint, {
      method,
      body: JSON.stringify(payload)
    });

    form.reset();
    document.getElementById("mediaId").value = "";
    document.getElementById("coverPreview").classList.add("hidden");
    document.getElementById("mediaFormTitle").textContent = "Tambah Konten";
    document.getElementById("cancelEditButton").classList.add("hidden");
    document.getElementById("saveMediaButton").textContent = "Simpan Konten";

    await Promise.all([loadCreatorMedia(), loadContent("anime"), loadContent("manga")]);
    showMediaMessage(id ? "Konten berhasil diperbarui." : "Konten berhasil disimpan.");
  } catch (error) {
    showMediaMessage(error.message || "Terjadi kesalahan.", true);
    showMediaFieldErrors(error.data?.errors || {});
    console.error("Kesalahan penyimpanan konten:", error);
  } finally {
    button.disabled = false;
    button.textContent = "Simpan Konten";
    requestAnimationFrame(() => window.scrollTo({ top: scrollPosition, behavior: "auto" }));
  }
}, true);

function clearMediaErrors() {
  ["Title", "Type", "Synopsis", "Cover"].forEach((field) => {
    const node = document.getElementById(`media${field}Error`);
    if (node) node.textContent = "";
  });
}

function showMediaFieldErrors(errors) {
  const mapping = { title: "mediaTitleError", type: "mediaTypeError", synopsis: "mediaSynopsisError", cover_url: "mediaCoverError", file: "mediaCoverError" };
  Object.entries(errors).forEach(([field, messages]) => {
    const target = document.getElementById(mapping[field]);
    if (target) target.textContent = Array.isArray(messages) ? messages.join(" ") : String(messages);
  });
}



function editMedia(id) {
  const media = (window.creatorMedia || []).find(
    item => Number(item.id) === Number(id)
  );

  if (!media) {
    showMediaMessage("Data konten tidak ditemukan.", true);
    return;
  }

  document.getElementById("mediaId").value = media.id;
  document.getElementById("mediaTitle").value = media.title;
  document.getElementById("mediaType").value = media.type;
  document.getElementById("mediaSynopsis").value = media.synopsis || "";

  const preview = document.getElementById("coverPreview");

  if (media.cover_url) {
    preview.src = media.cover_url;
    preview.classList.remove("hidden");
  } else {
    preview.classList.add("hidden");
  }

  document.getElementById("mediaFormTitle").textContent = "Edit Konten";
  document.getElementById("saveMediaButton").textContent = "Update Konten";
  document.getElementById("cancelEditButton").classList.remove("hidden");

  document.getElementById("mediaForm").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

async function deleteMedia(id) {
  if (!confirm("Apakah kamu yakin ingin menghapus konten ini?")) return;
  try {
    await apiFetch(`/creator/media/${id}`, { method: "DELETE" });
    showMediaMessage("Konten berhasil dihapus.");
    await Promise.all([loadCreatorMedia(), loadContent("anime"), loadContent("manga")]);
  } catch (error) {
    showMediaMessage(error.message, true);
  }
}

document.getElementById("cancelEditButton").addEventListener("click", () => {
  document.getElementById("mediaForm").reset();
  document.getElementById("mediaId").value = "";
  document.getElementById("coverPreview").classList.add("hidden");
  document.getElementById("mediaFormTitle").textContent = "Tambah Konten";
  document.getElementById("saveMediaButton").textContent = "Simpan Konten";
  document.getElementById("cancelEditButton").classList.add("hidden");
});

function enforceCreatorRoute() {
    if (window.location.hash !== "#creator-studio") {
        return;
    }

    if (!authToken || !currentUser) {
        window.location.replace("login.html?reason=creator");
        return;
    }

    if (currentUser.role !== "creator") {
        history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search
        );

        alert("Akses ditolak. Creator Studio hanya untuk akun Creator.");
        return;
    }

    document.getElementById("creator-studio")
        ?.scrollIntoView({ behavior: "smooth" });
}

async function checkAuthSession() {
  if (!authToken) {
    updateAuthUI();
    return;
  }
  try {
    const { data } = await apiFetch("/me");
    currentUser = data.user;
    localStorage.setItem("flipplay_user", JSON.stringify(currentUser));
    updateAuthUI();
    if (currentUser.role === "creator") await loadCreatorMedia();
  } catch (error) {
    if (error.status !== 401) {
      console.error("Gagal memeriksa sesi:", error);
    }
  }
}

window.addEventListener("hashchange", enforceCreatorRoute);

checkAuthSession().then(() => {
  enforceCreatorRoute();
});
