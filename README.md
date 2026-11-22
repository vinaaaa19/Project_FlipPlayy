# FlipPlay

Platform hiburan digital yang mengintegrasikan Anime, Manga, Drama, dan Light Novel dalam satu tempat.

---

## 📌 Tentang Project

Repositori ini merupakan hasil pengembangan **FlipPlay** untuk memenuhi tugas **Pemrograman Web Modul 4**. Pada modul ini, sistem yang sebelumnya berupa simulasi OOP berbasis terminal dikembangkan menjadi **REST API** menggunakan Laravel, lalu diintegrasikan dengan antarmuka web (Frontend).

## 🗂️ Struktur Repositori

| Direktori | Deskripsi |
|-----------|-----------|
| `flip-play-api/` | Backend REST API (Laravel 12) |
| `FlipPlayy/` | Frontend UI (HTML, Tailwind CSS, JavaScript) |

## 🚀 Fitur Backend

- **CRUD Media** — Menambah, melihat, mengubah, dan menghapus data media.
- **Relasi Many-to-Many** — Entitas `User` dan `Media` dihubungkan melalui tabel pivot `media_user`.
- **Custom Action** — Fitur *attach* (menambahkan ke koleksi) dan *detach* (menghapus dari koleksi).
- **API Resource** — Format respons JSON yang konsisten menggunakan `whenLoaded`.
- **Validasi Form Request** — Menangani kesalahan input dengan respons `422 Unprocessable Content`.
- **Pencarian** — Filter media berdasarkan judul.

## 🛠️ Cara Menjalankan

### Backend
```bash
cd flip-play-api
composer install
cp .env.example .env
php artisan key:generate
# Sesuaikan konfigurasi database pada file .env
php artisan migrate --seed
php artisan serve