<div align="center">
<img src="public/icon.svg" width="72" alt="">

# Rupa

Pembuat portofolio satu halaman yang dibuka oleh objek 3D dari lembaran kertas.

![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat&logo=typescript&logoColor=white)

[![Nuxt](https://img.shields.io/badge/Nuxt-4.4-00DC82?style=flat&logo=nuxt&logoColor=white)](https://nuxt.com)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?style=flat&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Node.js](https://img.shields.io/badge/Node.js-24+-5FA04E?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org)
</div>

## Tentang proyek

Rupa dipakai orang yang punya karya tapi belum punya tempat memajangnya. Mereka memilih satu dari empat bentuk 3D, mengisi formulir pendek, mengunggah gambar, lalu menerbitkan halaman di alamat sendiri. Bentuk yang dipilih di landing page adalah bentuk yang sama yang membuka halaman mereka. Pengunjung halaman itu tidak perlu akun.

## Fitur utama

- **Landing page**: 280 lembar kertas yang menyusun ulang diri lewat lima adegan mengikuti gulir. Pengunjung bisa mengganti bentuknya dan melihat namanya ditulis oleh lembaran itu.
- **Studio**: data diri, proyek dengan gambar dan urutan, tautan, pilihan bentuk dan warna, pratinjau langsung.
- **Halaman publik**: `/p/<alamat>`, hanya terlihat setelah diterbitkan. Contohnya di `/p/contoh`.
- **Aksesibilitas**: mode kurangi gerak dihormati, isi tetap terbaca tanpa WebGL, suara mati sejak awal.

## Status singkat

Berjalan lokal dari daftar sampai terbit. Belum di-deploy. Lihat [Peta jalan](#peta-jalan).

## Tech stack & bahasa

| Lapisan | Teknologi | Versi | Kegunaan |
|---|---|---|---|
| Frontend | Nuxt, Vue | 4.4, 3.5 | Halaman, SSR, routing |
| 3D | Three.js | 0.187.0 | Satu `InstancedMesh`, dimuat setelah halaman terbaca |
| Huruf | Mona Sans Variable | 5.x (Fontsource) | Lebar hurufnya ikut berubah per adegan |
| Backend | Nitro (bagian dari Nuxt) | 2.14 | API dan unggah gambar |
| Database | SQLite lewat `node:sqlite` | bawaan Node | Akun dan portofolio |
| Auth | scrypt dan cookie tersegel h3 | bawaan | Email dan kata sandi |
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
  N -. dimuat belakangan .-> T[Objek 3D Three.js]
```

## Alur utama

```mermaid
flowchart LR
  L[Landing: pilih rupa dan ketik nama] --> M[Buat akun]
  M --> S[Studio: isi dan unggah]
  S --> K{Terbitkan?}
  K -- Ya --> H["/p/alamat terbuka untuk umum"]
  K -- Belum --> S
  H --> S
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
![Halaman contoh](docs/gambar/contoh.png)

Rancangan animasi per adegan ada di [docs/storyboard.html](docs/storyboard.html). Buka di browser.

## Mulai cepat

Butuh Node.js 24 atau lebih baru.

```bash
npm install
cp .env.example .env   # lalu isi NUXT_SESSION_PASSWORD, minimal 32 karakter acak
npm run dev
```

Untuk produksi: `npm run build`, lalu `npm start`. Sajikan lewat HTTPS karena cookie masuk hanya dikirim di koneksi aman.

## Struktur folder

| Folder | Isi |
|---|---|
| `app/pages` | Landing, masuk, studio, halaman publik |
| `app/rupa` | Bentuk, adegan, dan mesin 3D |
| `app/components` | Kanvas 3D yang dipakai bersama |
| `server` | API, auth, database, unggah gambar |
| `shared` | Tipe data portofolio dan validasinya |
| `scripts` | Pembuat storyboard |
| `test` | Tes unit dan API |

## Pemeriksaan & CI

`npm run typecheck`, `npm run build`, `npm test`. Tes API menjalankan hasil build, jadi build dulu. Ketiganya berjalan otomatis di setiap pull request.

## Alur kerja Git

Branch `feat/`, `fix/`, atau `docs/`, lalu PR ke `main`. Belum ada deploy otomatis.

## Peta jalan

- **Selesai**: storyboard, landing page, akun, studio, halaman publik.
- **Berikutnya**: pilih hosting dan deploy, atur ulang kata sandi lewat email, hapus akun, bersihkan gambar yang tidak terpakai.
- **Nanti**: domain sendiri, lebih banyak bentuk.

## Keterbatasan & catatan

- Belum ada fitur lupa kata sandi, jadi akun dengan sandi yang hilang tidak bisa dipulihkan dari aplikasi.
- SQLite dan gambar disimpan di disk. Hosting harus punya disk permanen; hosting serverless tidak cocok tanpa perubahan.
- Pembatas percobaan masuk dihitung per alamat koneksi dan disimpan di memori. Di belakang reverse proxy semua pengunjung terhitung satu alamat, jadi atur ini sebelum deploy.
- Foto di halaman contoh dan suara kertas dibuat dengan ElevenLabs. Orang dan karya di halaman contoh rekaan.
