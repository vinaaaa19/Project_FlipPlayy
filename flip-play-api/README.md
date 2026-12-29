# FlipPlay API

Backend aplikasi FlipPlay yang dibangun menggunakan Laravel. Backend ini menyediakan REST API untuk autentikasi pengguna, pengelolaan konten, dan komunikasi dengan frontend.

## 1. Teknologi

- PHP
- Laravel
- MySQL
- JSON Web Token (JWT)
- REST API
- Composer

## 2. Struktur Folder Penting

```text
flip-play-api/
│
├── app/
│   ├── Http/
│   │   └── Controllers/
│   └── Models/
│
├── bootstrap/
├── config/
├── database/
│
├── docs/
│   ├── API_DOCUMENTATION.MD
│   └── FlipPlay_API.postman_collection.json
│
├── public/
│   └── flipplay/
│       ├── index.html
│       └── demo.js
│
├── resources/
├── routes/
│   ├── api.php
│   ├── web.php
│   └── console.php
│
├── storage/
├── tests/
├── vendor/
│
├── .env
├── .env.example
├── artisan
├── composer.json
└── composer.lock
```

## 3. Instalasi

Jalankan perintah berikut dari folder `flip-play-api`.

Install dependency:

```bash
composer install
```

Salin `.env.example` menjadi `.env` jika file `.env` belum tersedia.

Atur konfigurasi database pada `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nama_database
DB_USERNAME=root
DB_PASSWORD=
```

Generate application key jika belum tersedia:

```bash
php artisan key:generate
```

Pastikan database sudah dibuat dan konfigurasi sesuai dengan MySQL lokal.

## 4. Menjalankan Backend

Jalankan server Laravel:

```bash
php artisan serve
```

Backend dapat diakses melalui:

```text
http://127.0.0.1:8000
```

Frontend FlipPlay:

```text
http://127.0.0.1:8000/flipplay/index.html
```

## 5. API Routes

Definisi endpoint API berada di:

```text
routes/api.php
```

Route web berada di:

```text
routes/web.php
```

Untuk melihat daftar route yang tersedia, jalankan:

```bash
php artisan route:list
```

## 6. Dokumentasi API

Dokumentasi dan koleksi Postman tersedia di:

```text
docs/API_DOCUMENTATION.MD
docs/FlipPlay_API.postman_collection.json
```

Gunakan Postman Collection untuk melakukan pengujian endpoint API.

## 7. Penyimpanan File

File yang diunggah oleh pengguna dikelola melalui sistem penyimpanan Laravel.

Folder penyimpanan utama:

```text
storage/app/public/
```

File publik dapat diakses melalui mekanisme penyimpanan publik Laravel yang telah dikonfigurasi pada project.

Jangan menghapus folder `storage` atau mengubah konfigurasi filesystem tanpa memeriksa dampaknya terhadap fitur upload.

## 8. Catatan Penting

- Jangan mengunggah file `.env` ke repository publik.
- Jangan membagikan token autentikasi.
- Jangan menjalankan `php artisan migrate:fresh` pada database yang berisi data penting.
- Jangan menghapus folder `vendor/` jika aplikasi sedang digunakan tanpa memahami proses instalasi dependency.
- Pastikan MySQL aktif sebelum menjalankan aplikasi jika menggunakan database MySQL.

---

**FlipPlay API — Laravel Backend**