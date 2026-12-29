# FlipPlay API Documentation

Dokumentasi REST API untuk aplikasi FlipPlay.

## Base URL

```text
http://127.0.0.1:8000/api
```

## Authentication

FlipPlay menggunakan JSON Web Token (JWT).

Untuk mengakses endpoint yang membutuhkan autentikasi, sertakan header:

```http
Authorization: Bearer YOUR_TOKEN
Accept: application/json
```

Token diperoleh melalui endpoint login.

## 1. Authentication Endpoints

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/register` | Tidak | Publik | Mendaftarkan akun baru dengan role user |
| POST | `/login` | Tidak | Publik | Login dan mendapatkan JWT |
| GET | `/me` | JWT | Semua pengguna login | Mendapatkan informasi pengguna yang sedang login |
| POST | `/logout` | JWT | Semua pengguna login | Logout dan mengakhiri sesi token |

### Register

**Endpoint:** `POST /api/register`

Contoh request:

```json
{
    "name": "Avina",
    "email": "avina@example.com",
    "password": "pass123456",
    "password_confirmation": "pass123456"
}
```

Catatan: Field dan aturan validasi mengikuti `RegisterRequest`.

Contoh response berhasil:

```json
{
    "message": "User registered successfully",
    "user": {
        "name": "Avina",
        "email": "avina@example.com",
        "role": "user"
    }
}
```

Status: `201 Created`.

### Login

**Endpoint:** `POST /api/login`

Contoh request:

```json
{
    "email": "avina@example.com",
    "password": "pass123456"
}
```

Contoh response berhasil:

```json
{
    "message": "Login successfully",
    "user": {
        "email": "avina@example.com",
        "role": "user"
    },
    "token": "YOUR_JWT_TOKEN"
}
```

Login gagal menghasilkan status `401 Unauthorized`.

### Get Current User

**Endpoint:** `GET /api/me`

Membutuhkan JWT.

Mengembalikan informasi pengguna yang sedang login.

### Logout

**Endpoint:** `POST /api/logout`

Membutuhkan JWT.

Response berhasil:

```json
{
    "message": "Successfully logged out"
}
```

## 2. Public Media Endpoints

Endpoint media publik dapat diakses tanpa autentikasi.

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/media` | Tidak | Semua | Menampilkan seluruh media |
| GET | `/media/{media}` | Tidak | Semua | Menampilkan detail media berdasarkan ID |

### Search Media

Endpoint:

```text
GET /api/media?search=naruto
```

Parameter `search` digunakan untuk mencari media berdasarkan judul.

## 3. User Collection Endpoints

Semua endpoint berikut membutuhkan JWT. Pengguna hanya dapat mengakses koleksinya sendiri.

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/users/{user}/media/{media}` | JWT | Pengguna login | Menambahkan media ke koleksi |
| DELETE | `/users/{user}/media/{media}` | JWT | Pengguna login | Menghapus media dari koleksi |
| GET | `/users/{user}/collection` | JWT | Pengguna login | Menampilkan koleksi media |

Jika pengguna mencoba mengakses koleksi milik orang lain, server mengembalikan `403 Forbidden`.

## 4. Creator Studio Endpoints

Semua endpoint Creator Studio membutuhkan:
- JWT yang valid.
- Role `creator`.

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/creator/media` | JWT | Creator | Menampilkan daftar media |
| POST | `/creator/media` | JWT | Creator | Menambahkan media baru |
| GET | `/creator/media/{media}` | JWT | Creator | Menampilkan detail media |
| PUT | `/creator/media/{media}` | JWT | Creator | Memperbarui media |
| PATCH | `/creator/media/{media}` | JWT | Creator | Memperbarui sebagian data media |
| DELETE | `/creator/media/{media}` | JWT | Creator | Menghapus media |
| POST | `/creator/upload` | JWT | Creator | Mengunggah gambar cover |

### Create Media

**Method:** POST

**Endpoint:** `/api/creator/media`

Membutuhkan JWT dan role Creator.

Data yang dikirim mengikuti aturan validasi `StoreMediaRequest`.

### Update Media

**Method:** PUT atau PATCH

**Endpoint:** `/api/creator/media/{media}`

Digunakan untuk memperbarui data media berdasarkan ID.

### Delete Media

**Method:** DELETE

**Endpoint:** `/api/creator/media/{media}`

Menghapus media berdasarkan ID.

Response berhasil:

```json
{
    "message": "Media berhasil dihapus"
}
```

### Upload Cover

**Method:** POST

**Endpoint:** `/api/creator/upload`

Header:

```http
Authorization: Bearer YOUR_TOKEN
Accept: application/json
```

Request menggunakan `multipart/form-data`.

| Field | Tipe | Ketentuan |
|---|---|---|
| file | File | JPG, JPEG, atau PNG; maksimal 5 MB |

Contoh response berhasil:

```json
{
    "message": "Cover berhasil diupload",
    "url": "URL_GAMBAR"
}
```

Status: `201 Created`.

## 5. Request Validation

### Media Validation

Validasi data media menggunakan `StoreMediaRequest`.

| Field | Rule | Keterangan |
|---|---|---|
| title | required, string, max:255 | Judul wajib diisi |
| type | required, string, in:anime,manga,drama,light_novel | Kategori media wajib dipilih |
| synopsis | nullable, string | Sinopsis boleh kosong |
| cover_url | nullable, string, max:2048 | URL cover boleh kosong |

Contoh request body:

```json
{
    "title": "Naruto",
    "type": "anime",
    "synopsis": "Cerita seorang ninja muda.",
    "cover_url": "https://example.com/naruto.jpg"
}
```

### Registration Validation

Validasi registrasi menggunakan `RegisterRequest`.

| Field | Rule | Keterangan |
|---|---|---|
| name | required, string, max:255 | Nama wajib diisi |
| email | required, string, email, max:255, unique:users,email | Email wajib valid dan belum terdaftar |
| password | required, string, min:8, confirmed | Password minimal 8 karakter dan harus dikonfirmasi |

Contoh request body:

```json
{
    "name": "Avina",
    "email": "avina@example.com",
    "password": "pass123456",
    "password_confirmation": "pass123456"
}
```
### Login Validation

Validasi login menggunakan `LoginRequest`.

| Field | Rule | Keterangan |
|---|---|---|
| email | required, string, email | Email wajib diisi dan memiliki format email valid |
| password | required, string | Password wajib diisi |

Contoh request body:

```json
{
    "email": "avina@example.com",
    "password": "pass123456"
}
```

Jika email atau password tidak sesuai aturan validasi, Laravel mengembalikan status HTTP `422 Unprocessable Entity`.

Jika kredensial tidak cocok, API mengembalikan status HTTP `401 Unauthorized` dengan pesan `Invalid email or password`.

### Upload Validation

Validasi upload gambar menggunakan aturan:

| Field | Rule | Keterangan |
|---|---|---|
| file | required | File wajib diunggah |
| file | image | Harus berupa gambar |
| file | mimes:jpg,jpeg,png | Format gambar yang diterima |
| file | max:5120 | Ukuran maksimal 5120 KB atau 5 MB |

### Validation Error

Jika data tidak memenuhi aturan validasi, Laravel mengembalikan status HTTP `422 Unprocessable Entity` beserta informasi kesalahan validasi.

## 6. HTTP Status Codes

| Status | Keterangan |
|---|---|
| 200 | Request berhasil |
| 201 | Data berhasil dibuat atau diunggah |
| 400 | Request tidak dapat diproses karena kondisi tertentu |
| 401 | Belum login, token tidak valid, atau kredensial salah |
| 403 | Tidak memiliki hak akses |
| 404 | Data tidak ditemukan |
| 422 | Validasi input gagal |
| 500 | Terjadi kesalahan server |

## 7. Catatan

- Seluruh endpoint menggunakan prefix `/api`.
- Endpoint Creator Studio dilindungi middleware `auth:api` dan `role:creator`.
- Endpoint User Collection dilindungi middleware `auth:api`.
- Endpoint media publik dapat diakses tanpa autentikasi.
- Registrasi membuat akun dengan role `user`.
- Role `creator` digunakan untuk mengakses Creator Studio.
- Detail field dan aturan validasi media mengikuti `StoreMediaRequest`.
- Detail validasi registrasi dan login mengikuti `RegisterRequest` dan `LoginRequest`.