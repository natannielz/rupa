# Pemenuhan syarat Tugas Besar

Daftar ini menunjukkan tempat setiap syarat dikerjakan. Alamat dibuka dari `http://localhost:3000`.

## Halaman wajib

| Syarat | Alamat | File |
|---|---|---|
| Home | `/` | `app/pages/index.vue` |
| About Team | `/tim` | `app/pages/tim.vue` |
| Showcase | `/showcase` | `app/pages/showcase/index.vue` |
| Detail (lima proyek) | `/showcase/<proyek>` | `app/pages/showcase/[alamat].vue` |
| Contact | `/kontak` | `app/pages/kontak.vue` |
| Halaman anggota | `/p/<nama>` | `app/pages/p/[slug].vue` dan `app/desain/` |
| 404 | alamat yang tidak ada | `app/error.vue` |

## API

Repo tiap anggota diambil langsung dari browser lewat `GET https://api.github.com/users/<username>/repos`. Pengambilannya ada di `muatRepo` dalam `app/composables/usePortofolio.ts`, dan tampilannya di `app/components/RepoGithub.vue`. Halaman Detail memakai data yang sama untuk tanggal pembaruan dan bahasa.

| Keadaan | Yang tampil | Cara mencobanya |
|---|---|---|
| Loading | Tulisan dan kartu kerangka | Perlambat jaringan di DevTools |
| Error | Penyebab dan tombol "Coba lagi" | Matikan internet, lalu buka tab Repo GitHub |
| Kosong | Keterangan bahwa repo belum ada | Pilih anggota yang belum mengisi username |

GitHub membatasi 60 permintaan per jam untuk satu jaringan. Kalau habis, pesannya menyebut kapan bisa dicoba lagi. Hasil disimpan selama situs terbuka supaya tidak diambil berulang.

## Interaksi dengan state

| Fitur | Tempat |
|---|---|
| Search dan filter kategori | Showcase. `hasil` adalah `computed` dari `cari` dan `kategori` |
| Tab | Showcase, Detail, dan skenario di Tim, lewat `TabPilihan.vue` |
| Modal | Lihat cepat proyek dan konfirmasi kirim pesan, lewat `ModalDialog.vue` |
| Empty state | Pencarian tanpa hasil, dengan tombol untuk menampilkan semuanya lagi |

## Materi yang dipakai

| Materi | Penerapan |
|---|---|
| Z-pattern | Home: nama situs, menu, nama anggota, penjelasan, lalu tombol utama di kanan bawah. Pola ini berlaku di layar pertama; bagian di bawahnya dibaca dengan menggulir |
| Grid adaptif | Showcase: `repeat(auto-fill, minmax(...))`, proyek pertama memakai dua kolom di layar lebar |
| F-pattern 2/3 dan 1/3 | Detail: judul melintang di atas, isi di kolom lebar, fakta proyek di kolom kanan |
| Props | Semua desain anggota menerima `p`; `KartuProyek` menerima `proyek`; `MaskotKertas` menerima `frame`, sehingga hewan di Beranda melangkah mengikuti gulir |
| Emit | `KartuProyek` dan desain anggota mengirim `lihat`; `ModalDialog` mengirim `update:open` |
| Slot | Desain anggota menyediakan slot `repo`; `ModalDialog` punya slot isi, `aksi`, dan `tutup` |
| Dynamic component | `<component :is>` di `app/pages/p/[slug].vue` memilih desain sesuai anggota |
| Data terpusat | `app/composables/usePortofolio.ts`. Konsep dan skenario tiap anggota juga dibaca dari sini oleh Beranda dan Tim |
| State dan computed | Skenario di Tim: `pilih` menentukan anggota, `a` dan `pose` dihitung darinya. Kontak: pesawat naik sesuai `terisi` |
| ClientOnly | Papan jepit 3D di `app/desain/yonathan.vue`, dengan foto sebagai pengganti sementara |

Di HP, papan jepit memakai tekstur setengah ukuran, tanpa bayangan, dan 30 gambar per detik.

## Animasi per halaman

Semua gerak mati di mode kurangi gerak.

| Halaman | Gerak | Pemicu |
|---|---|---|
| Home | Dinding kertas berhamburan, hewan melangkah, pesawat kertas terbang masuk | Gulir |
| Tim | Punggung buku naik satu per satu; panel skenario masuk | Halaman dibuka; tab dipilih |
| Showcase | Gambar tertarik keluar dari bingkai; kotak kosong tergambar | Gulir; pencarian tanpa hasil |
| Detail | Daftar fitur dicentang satu per satu | Tab Fitur dibuka |
| Contact | Pesawat mendongak, pesan salah bergoyang | Isian terisi; isian salah |
| Yonathan | Garis pengalaman tergambar, judul proyek tertulis | Gulir |
| Charles | Bingkai berayun di pakunya | Geser ke samping |
| Fahry | Nama dicap, singa turun ke balik nama, foto menggelinding | Halaman dibuka; gulir |
| Farhan | Widget menempel satu per satu | Halaman dibuka; gulir |
| Fathir | Rubah melompat ke pose baru, foto miring | Bagian berganti; gulir |
| Rayhan | Paus menyelam, kolom naik dari kedalaman berbeda | Gulir |

## Use case tiap anggota

Tampil di `/tim` lewat `app/components/SkenarioTim.vue`. Isinya ada di `skenario` dalam `app/anggota/<nama>.ts`. Pengunjung di sini adalah rancangan, bukan hasil wawancara.

```mermaid
flowchart LR
  A([Perekrut]) --> Y[Yonathan: tahu proyeknya dalam dua menit]
  B([Penikmat visual]) --> C[Charles: melihat karya satu per satu]
  D([Teman kampus]) --> E[Fahry: kenal dan ingat namanya]
  F([Dosen]) --> G[Farhan: semua informasi tanpa banyak menggulir]
  H([Calon rekan proyek]) --> I[Fathir: langsung ke bagian yang dicari]
  J([Pengunjung HP]) --> K[Rayhan: kenalan sambil menikmati suasana]
```

## User flow: form Contact

```mermaid
flowchart TD
  A[Isi tujuan, nama, pesan] --> B[Tekan Periksa pesan]
  B --> C{Isian lengkap?}
  C -- Belum --> D[Pesan salah muncul, kursor ke isian pertama yang salah] --> A
  C -- Sudah --> E[Modal konfirmasi]
  E -- Ubah dulu --> A
  E -- Lanjut ke GitHub --> F[Tab GitHub terbuka dengan pesan terisi]
  F --> G[Pengunjung menekan tombol kirim di GitHub]
  E --> H[Halaman Kontak menjelaskan langkah terakhir]
  H -- Tulis pesan lain --> A
```

Situs ini tidak punya server, jadi pesan dikirim sebagai issue di repo GitHub kelompok. Issue bisa dibaca umum, dan form memberi tahu hal itu sebelum pesan dikirim.

## User flow: tombol musik

```mermaid
flowchart TD
  A[Halaman terbuka tanpa suara] --> B[Tekan Putar musik]
  B --> C[Musik berbunyi, tombol menjadi Jeda musik]
  C -- Tekan --> D[Musik berhenti sementara, tombol menjadi Putar musik]
  D -- Tekan --> E[Musik lanjut dari nada terakhir] --> C
  C -- Pindah halaman --> F[Musik ditutup]
```
