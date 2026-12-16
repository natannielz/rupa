<div align="center">
<img src="public/icon.svg" width="72" alt="">

# Rupa

Portofolio kelompok yang dibuka oleh objek 3D dari lembaran kertas.

![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat&logo=typescript&logoColor=white)

[![Nuxt](https://img.shields.io/badge/Nuxt-4.7-00DC82?style=flat&logo=nuxt&logoColor=white)](https://nuxt.com)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat&logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Three.js](https://img.shields.io/badge/Three.js-0.187.0-000000?style=flat&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Node.js](https://img.shields.io/badge/Node.js-24+-5FA04E?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org)
</div>

## Tentang proyek

Rupa adalah web portofolio kelompok untuk mata kuliah UI Lanjut. Tiap anggota punya halamannya sendiri yang berisi foto, penjelasan diri, proyek, dan pengalaman. Web ini hanya front end: tidak ada login, server, atau database. Semua isi ditulis di file anggota, lalu dibangun menjadi HTML statis.

## Fitur utama

- **Beranda**: 280 lembar kertas 3D yang menyusun ulang diri mengikuti gulir, dari perkenalan, karya yang tercecer, sampai terkumpul. Lembarannya memuat proyek para anggota. Setelah itu ada daftar anggota dan dinding yang menulis nama anggota yang tombolnya disorot.
- **Halaman anggota**: `/p/<nama>`, dibuka dengan bentuk 3D dan warna pilihan masing-masing (atau tanpa 3D).
- **Anggota terdaftar otomatis**: cukup tambah satu file, tidak perlu mengubah kode lain.
- **Aksesibilitas**: mode kurangi gerak dihormati, isi tetap terbaca tanpa WebGL, suara mati sejak awal.

## Status singkat

Portofolio Yonathan sudah terisi, kecuali foto dan pengalaman dari LinkedIn. Anggota lain belum. Lihat [Peta jalan](#peta-jalan).

## Menambah atau mengisi portofolio

1. Buat branch, misalnya `feat/portofolio-budi`.
2. Salin `app/anggota/_template.ts` jadi `app/anggota/budi.ts`. Nama file memakai huruf kecil tanpa spasi dan menjadi alamat halaman: `/p/budi`.
3. Taruh foto dan gambar proyek di `public/anggota/budi/`. Foto paling pas berbentuk tegak 4:5. Kecilkan dulu ukurannya, usahakan di bawah 300 KB.
4. Isi filenya. Penjelasan tiap bagian ada di komentar template. Selama `photo` kosong, yang tampil inisial namamu.
5. Jalankan `npm run dev` untuk melihat hasilnya dan `npm test` untuk memeriksa isinya. Tes menyebut bagian mana yang masih kurang.
6. Buat PR ke `main`.

Contoh yang sudah terisi: [app/anggota/yonathan.ts](app/anggota/yonathan.ts).

Mau tampilan halaman yang berbeda dari yang lain? Buat `app/pages/p/budi.vue`. Halaman itu dipakai menggantikan tampilan bawaan, sedangkan file di `app/anggota` tetap dibutuhkan untuk daftar di beranda.

Repo ini public, jadi jangan menulis nomor telepon, alamat rumah, atau data lain yang tidak ingin dilihat umum.

## Tech stack & bahasa

| Lapisan | Teknologi | Versi | Kegunaan |
|---|---|---|---|
| Frontend | Nuxt, Vue | 4.7, 3.5 | Halaman dan pembuatan HTML statis |
| 3D | Three.js | 0.187.0 | Satu `InstancedMesh`, dimuat setelah halaman terbaca |
| Huruf | Mona Sans Variable | 5.x (Fontsource) | Lebar hurufnya ikut berubah per adegan |
| Testing | `node:test` | bawaan Node | Bentuk 3D dan isi data anggota |
| CI | GitHub Actions | | Typecheck, build, tes |

## Arsitektur

```mermaid
flowchart LR
  F[app/anggota/nama.ts] --> B[npm run build]
  G[public/anggota/nama/] --> B
  B --> H[HTML statis di .output/public]
  H --> P[Pengunjung]
  H -. dimuat belakangan .-> T[Objek 3D Three.js]
```

## Alur utama

```mermaid
flowchart LR
  L[Beranda: adegan 3D] --> D[Daftar anggota]
  D --> H["/p/nama: foto, proyek, pengalaman"]
  H --> K[GitHub, LinkedIn, atau proyeknya]
  H --> D
```

## Model data

Satu file per anggota dengan bentuk `Anggota` di [shared/portfolio.ts](shared/portfolio.ts).

## Tangkapan layar

![Beranda](docs/gambar/beranda.png)
![Adegan karya](docs/gambar/karya.png)
![Daftar anggota](docs/gambar/anggota.png)
![Halaman anggota](docs/gambar/portofolio.png)
![Foto dan penjelasan diri](docs/gambar/portofolio-isi.png)

Rancangan animasi per adegan ada di [docs/storyboard.html](docs/storyboard.html). Buka di browser.

## Mulai cepat

Butuh Node.js 24 atau lebih baru.

```bash
npm install
npm run dev
```

### Memasang situs

`npm run build` menghasilkan folder `.output/public` yang bisa dipasang di hosting statis mana pun.

VPS masih menjalankan versi lama yang memakai login. Jangan jalankan perintah pembaruan yang lama di sana (`git pull`, build, lalu `systemctl restart rupa`): versi ini tidak punya server Node, jadi layanannya akan mati. Cara memasang versi baru belum diputuskan.

## Struktur folder

| Folder | Isi |
|---|---|
| `app/anggota` | Satu file per anggota, dan `_template.ts` |
| `public/anggota` | Foto dan gambar proyek, satu folder per anggota |
| `app/pages` | Beranda dan halaman anggota |
| `app/components` | Kanvas 3D, pembuka halaman anggota, dan foto |
| `app/rupa` | Bentuk, adegan, dan mesin 3D |
| `shared` | Tipe data anggota, pilihan bentuk dan warna |
| `scripts` | Pembuat storyboard |
| `test` | Tes bentuk 3D dan isi data anggota |

## Pemeriksaan & CI

`npm run typecheck`, `npm run build`, `npm test`. Ketiganya berjalan otomatis di setiap pull request.

## Alur kerja Git

Branch `feat/`, `fix/`, atau `docs/`, lalu PR ke `main`. Belum ada deploy otomatis.

## Peta jalan

- **Selesai**: beranda kelompok, halaman anggota, template, portofolio Yonathan (tanpa foto).
- **Berikutnya**: foto dan pengalaman Yonathan, portofolio anggota lain, detail tampilan, pemasangan di VPS.

## Keterbatasan & catatan

- Mengubah isi berarti mengubah file lalu membangun ulang situs.
- Lembaran 3D di beranda menampilkan paling banyak 12 proyek pertama, diurutkan menurut nama file anggota.
- Proyek tanpa gambar tampil sebagai kartu judul di lembaran 3D.
- Suara kertas dibuat dengan ElevenLabs.
