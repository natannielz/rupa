<div align="center">
<img src="public/icon.svg" width="72" alt="">

# Rupa

Pembuat portofolio satu halaman yang dibuka oleh objek 3D dari lembaran kertas.

![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat&logo=typescript&logoColor=white)

[![Nuxt](https://img.shields.io/badge/Nuxt-4.7-00DC82?style=flat&logo=nuxt&logoColor=white)](https://nuxt.com)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?style=flat&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Node.js](https://img.shields.io/badge/Node.js-24+-5FA04E?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org)
</div>

## Tentang proyek

Rupa dipakai orang yang punya karya tapi belum punya tempat memajangnya. Mereka memilih satu dari lima bentuk 3D atau pembuka tanpa 3D, mengisi formulir pendek atau bercerita lewat suara, mengunggah gambar, lalu menerbitkan halaman di alamat sendiri. Bentuk yang dipilih di landing page adalah bentuk yang sama yang membuka halaman mereka. Pengunjung halaman itu tidak perlu akun.

## Fitur utama

- **Landing page**: 280 lembar kertas yang menyusun ulang diri lewat enam adegan mengikuti gulir: karya tercecer, dikumpulkan, dipilih gayanya, lalu siap dibagikan. Ada tiga portofolio contoh yang bisa dibuka. Kata-katanya terbuka seiring gulir, dan di adegan karya tercecer huruf judulnya menumpang di lembaran, menyusun kalimat, lalu lepas lagi. Pengunjung bisa mengganti bentuknya dan melihat namanya ditulis oleh lembaran itu.
- **Dasbor**: halaman pertama setelah masuk. Bagian atasnya memakai warna pilihan pengguna dan menampilkan satu langkah berikutnya, pratinjau, status draf atau terbit, dan tautan halaman. Di bawahnya ada empat langkah dengan tanda mana yang sudah selesai, daftar proyek, dan saran hal yang belum lengkap.
- **Isi lewat suara**: pengguna bercerita, Gemini menyusunnya jadi peran, bio, dan kartu proyek yang bisa diubah sebelum dipakai. Browser yang tidak bisa mendengar memakai kotak ketik.
- **Studio**: formulir per langkah (profil, proyek, tampilan, terbitkan) dengan pratinjau kepala halaman. Di langkah tampilan, pengguna bisa memilih "Tanpa 3D" supaya halamannya dibuka hanya dengan nama dan warna.
- **Halaman publik**: `/p/<alamat>`, hanya terlihat setelah diterbitkan. Contohnya di `/p/contoh`, `/p/contoh-fotografer`, dan `/p/contoh-ilustrator`.
- **Aksesibilitas**: mode kurangi gerak dihormati (kata hanya memudar, huruf tidak terbang), isi tetap terbaca tanpa WebGL, suara mati sejak awal.

## Status singkat

Berjalan dari daftar sampai terbit, di komputer sendiri maupun di VPS. Lihat [Peta jalan](#peta-jalan).

## Tech stack & bahasa

| Lapisan | Teknologi | Versi | Kegunaan |
|---|---|---|---|
| Frontend | Nuxt, Vue | 4.7, 3.5 | Halaman, SSR, routing |
| 3D | Three.js | 0.187.0 | Satu `InstancedMesh`, dimuat setelah halaman terbaca |
| Huruf | Mona Sans Variable | 5.x (Fontsource) | Lebar hurufnya ikut berubah per adegan |
| Backend | Nitro (bagian dari Nuxt) | 2.14 | API dan unggah gambar |
| Database | SQLite lewat `node:sqlite` | bawaan Node | Akun dan portofolio |
| Auth | scrypt dan cookie tersegel h3 | bawaan | Email dan kata sandi |
| Suara | Web Speech API | bawaan browser | Mendengar dan membacakan bahasa Indonesia |
| Penyusun teks | Gemini API (`gemini-3.8-flash`) | v1beta | Cerita jadi bio dan kartu proyek, dipanggil dari server |
| Testing | `node:test` | bawaan Node | Unit dan API |
| CI | GitHub Actions | | Typecheck, build, tes |

## Arsitektur

```mermaid
flowchart LR
  P[Pengunjung] --> N[Nuxt: halaman Vue]
  U[Pemilik portofolio] --> N
  N --> A[API Nitro]
  A --> D[(SQLite .data/rupa.db)]
  A --> G[/Gambar di .data/gambar/]
  A -- teks cerita --> AI[Gemini API]
  N -. dimuat belakangan .-> T[Objek 3D Three.js]
```

## Alur utama

```mermaid
flowchart LR
  L[Landing: pilih rupa dan ketik nama] --> M[Buat akun]
  M --> B[Dasbor: status dan empat langkah]
  B --> C[Cerita lewat suara atau ketik]
  C --> S
  B --> S[Studio: isi dan unggah]
  S --> K{Terbitkan?}
  K -- Ya --> H["/p/alamat terbuka untuk umum"]
  K -- Belum --> S
  H --> B
```

## Model data

```mermaid
erDiagram
  users ||--|| portfolios : memiliki
  users { int id PK  text email UK  text password_hash  text created_at }
  portfolios { int user_id PK  text slug UK  text data  int published  text updated_at }
```

Isi kolom `data` dijelaskan oleh `PortfolioData` di [shared/portfolio.ts](shared/portfolio.ts).

## Tangkapan layar

![Landing page](docs/gambar/landing.png)
![Adegan karya tercecer](docs/gambar/tercecer.png)
![Dasbor](docs/gambar/dasbor.png)
![Studio](docs/gambar/studio.png)
![Isi lewat suara](docs/gambar/cerita.png)
![Halaman contoh](docs/gambar/contoh.png)

Rancangan animasi per adegan ada di [docs/storyboard.html](docs/storyboard.html). Buka di browser.

## Mulai cepat

Butuh Node.js 24 atau lebih baru.

```bash
npm install
cp .env.example .env   # lalu isi NUXT_SESSION_PASSWORD, minimal 32 karakter acak
npm run dev
```

### Mengaktifkan isi lewat suara

1. Buka [aistudio.google.com/apikey](https://aistudio.google.com/apikey), masuk dengan akun Google, lalu klik **Create API key**.
2. Salin key-nya ke `.env`, setelah `GEMINI_API_KEY=`. Jangan isi di `.env.example` karena file itu ikut tersimpan di Git.
3. Jalankan ulang server.

Key hanya dibaca server saat ada permintaan dan tidak pernah dikirim ke browser. Tanpa key, bagian lain situs tetap berjalan.

### Deploy ke VPS

Situs berjalan sebagai layanan systemd ([deploy/rupa.service](deploy/rupa.service)) dengan user `rupa`, di belakang Caddy yang mengurus HTTPS. HTTPS wajib karena cookie masuk dan mikrofon hanya bekerja di koneksi aman.

- Kode di `/opt/rupa`. Database dan gambar di `/var/lib/rupa`, jadi tidak ikut terhapus saat kode diperbarui.
- Rahasia di `/opt/rupa/.env` milik root dengan izin 600, diisi langsung di server. Isinya `NUXT_SESSION_PASSWORD` dan `GEMINI_API_KEY`.
- `/etc/caddy/Caddyfile` berisi alamat situs dan `reverse_proxy 127.0.0.1:3000`.

Memperbarui situs, dijalankan di server sebagai root:

```bash
cd /opt/rupa && git pull --ff-only && npm ci && npm run build && systemctl restart rupa
```

## Struktur folder

| Folder | Isi |
|---|---|
| `app/pages` | Landing, masuk, dasbor, cerita, studio, halaman publik |
| `app/rupa` | Bentuk, adegan, dan mesin 3D |
| `app/components` | Kanvas 3D, kepala portofolio, dan bingkai pratinjau yang dipakai bersama |
| `server` | API, auth, database, unggah gambar |
| `shared` | Tipe data portofolio dan validasinya |
| `scripts` | Pembuat storyboard dan tangkapan halaman contoh (`npm run tangkap`) |
| `test` | Tes unit dan API |
| `deploy` | Layanan systemd untuk VPS |

## Pemeriksaan & CI

`npm run typecheck`, `npm run build`, `npm test`. Tes API menjalankan hasil build, jadi build dulu. Ketiganya berjalan otomatis di setiap pull request.

## Alur kerja Git

Branch `feat/`, `fix/`, atau `docs/`, lalu PR ke `main`. Belum ada deploy otomatis; lihat [Deploy ke VPS](#deploy-ke-vps).

## Peta jalan

- **Selesai**: storyboard, landing page, akun, dasbor, isi lewat suara, studio, halaman publik, deploy ke VPS.
- **Berikutnya**: cadangan data otomatis, atur ulang kata sandi lewat email, hapus akun, bersihkan gambar yang tidak terpakai.
- **Nanti**: domain sendiri, lebih banyak bentuk.

## Keterbatasan & catatan

- Belum ada fitur lupa kata sandi, jadi akun dengan sandi yang hilang tidak bisa dipulihkan dari aplikasi.
- SQLite dan gambar disimpan di disk. Hosting harus punya disk permanen; hosting serverless tidak cocok tanpa perubahan.
- Pembatas percobaan masuk dihitung per alamat koneksi dan disimpan di memori. Di belakang proxy di mesin yang sama, alamat pengunjung dibaca dari `X-Forwarded-For`.
- Di kuota gratis Gemini, Google memakai teks yang dikirim untuk mengembangkan produknya dan peninjau manusia bisa membacanya. [Ketentuannya](https://aistudio.google.com/docs/terms) juga meminta agar informasi pribadi tidak dikirim, melarang layanan yang ditujukan untuk anak di bawah 18 tahun, dan mewajibkan paket berbayar untuk pengguna di Eropa. Tinjau ini sebelum situs dibuka untuk umum.
- Pengenal suara bergantung pada browser. Chrome mengirim suara ke server Google untuk diubah jadi teks.
- Jatah penyusunan cerita dibatasi 5 per menit dan 40 per hari per alamat koneksi, dan 20 per hari per akun.
- Foto di halaman contoh dan suara kertas dibuat dengan ElevenLabs. Orang dan karya di halaman contoh rekaan.
