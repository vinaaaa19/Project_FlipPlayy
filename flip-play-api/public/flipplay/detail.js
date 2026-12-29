
const API_URL = "http://127.0.0.1:8000/api";

async function loadDetail() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const loading = document.getElementById("loading");
    const error = document.getElementById("error");
    const content = document.getElementById("detailContent");

    if (!id || !/^\d+$/.test(id)) {
        loading.classList.add("hidden");
        error.classList.remove("hidden");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/media/${id}`);

        if (!response.ok) {
            throw new Error("Konten tidak ditemukan");
        }

        const result = await response.json();

        // Mendukung respons API berupa objek langsung
        // maupun objek di dalam properti data.
        const media = result.data || result;

        document.getElementById("detailTitle").textContent =
            media.title || "Tanpa Judul";

        document.getElementById("detailType").textContent =
            media.type || "Konten";

        document.getElementById("detailSynopsis").textContent =
            media.synopsis || "Sinopsis belum tersedia.";

        const image = document.getElementById("detailImage");
        const fallback = document.getElementById("imageFallback");

        if (media.cover_url) {
            image.src = media.cover_url;

            image.onerror = () => {
                image.classList.add("hidden");
                fallback.classList.remove("hidden");
                fallback.classList.add("flex");
            };
        } else {
            image.classList.add("hidden");
            fallback.classList.remove("hidden");
            fallback.classList.add("flex");
        }

        loading.classList.add("hidden");
        content.classList.remove("hidden");

    } catch (err) {
        console.error("Gagal memuat detail:", err);
        loading.classList.add("hidden");
        error.classList.remove("hidden");
    }
}

loadDetail();
