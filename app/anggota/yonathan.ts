import type { Anggota } from '#shared/portfolio'

const anggota: Anggota = {
  name: 'Yonathan Hezron',
  role: 'Web developer, mahasiswa Sistem Informasi Telkom University',
  bio: 'Saya suka memulai dari pertanyaan sederhana: apa yang sebenarnya dibutuhkan pengguna? Jawabannya saya tuangkan ke alur pengguna dulu, baru ke kode.\n\nSehari-hari saya membangun antarmuka dengan Vue, dan beberapa proyek saya memakai React, Laravel, dan .NET.',
  photo: '', // TODO: taruh foto di public/anggota/yonathan/ lalu isi, misalnya '/anggota/yonathan/foto.webp'

  // Konsep dan skenario pemakaian halaman ini, tampil di Beranda dan Tim. Sesuaikan kalau desainnya berubah.
  konsep: 'Papan jepit 3D yang lembarannya terbalik mengikuti gulir.',
  skenario: {
    pengunjung: 'Perekrut yang cuma punya dua menit',
    tujuan: 'Tahu apa saja yang pernah dibuat Yonathan',
    langkah: [
      'Gulir halaman, lembar proyek di papan jepit terbalik satu per satu',
      'Tekan Lihat cepat untuk membaca ringkasan tanpa pindah halaman',
      'Buka detail proyek, lalu lihat kodenya di GitHub',
    ],
  },

  rupa: 'pilin',
  warna: 'kobalt',

  projects: [
    {
      title: 'Unit Toko',
      kategori: 'Bisnis',
      year: '2026',
      description: 'Platform operasional toko koperasi untuk cabang BNI, dari katalog sampai invoice. Proyek capstone yang masih dikerjakan.',
      tech: ['C#', '.NET', 'Next.js', 'MongoDB'],
      image: '/anggota/yonathan/unit-toko.webp',
      url: 'https://github.com/natannielz/Capstone',
      demo: 'https://unit-toko-bni.vercel.app',
      detail: 'Pemesanan toko koperasi sebelumnya tersebar di WhatsApp, telepon, dan berkas terpisah. Unit Toko menyatukannya dalam satu aplikasi, dan setiap persetujuan selalu dilakukan orang yang berbeda dari pengajunya.\n\nSitus yang bisa dibuka sekarang masih pratinjau tampilan. Layanan di belakangnya belum diaktifkan untuk umum.',
      points: ['Katalog per kemasan, keranjang, dan pesanan cabang', 'Persetujuan, stok, dan pengadaan ke pemasok', 'Pengiriman dengan surat jalan dan bukti penerimaan', 'Invoice dan bukti pembayaran dengan bantuan OCR'],
      more: [{ src: '/anggota/yonathan/unit-toko-alur.webp', alt: 'Bagian Unit Toko yang menjelaskan permintaan ditinjau toko' }],
    },
    {
      title: 'WareHouse',
      kategori: 'Bisnis',
      year: '2026',
      description: 'Sistem manajemen gudang untuk Warung Pakpahan. Stok berubah sendiri setiap ada barang masuk atau keluar.',
      tech: ['Laravel', 'Blade', 'Alpine.js', 'Chart.js'],
      image: '/anggota/yonathan/warehouse.webp',
      url: 'https://github.com/natannielz/WareHouse_Website',
      detail: 'Awalnya WareHouse adalah aplikasi React yang terhubung ke API Laravel. Saya memindahkannya ke Laravel dan Blade sepenuhnya, dengan tampilan yang sama, supaya cukup dijalankan dengan satu perintah.\n\nData di gambar adalah data contoh.',
      points: ['Produk yang dihapus masuk Recycle Bin dan bisa dipulihkan', 'Peringatan untuk stok yang menipis', 'Laporan penjualan, inventori, dan keuntungan', 'Ekspor ke CSV, Excel, dan PDF'],
      more: [{ src: '/anggota/yonathan/warehouse-produk.webp', alt: 'Daftar produk WareHouse dengan status stok' }],
    },
    {
      title: 'BagiPangan',
      kategori: 'Sosial',
      year: '2026',
      description: 'Platform yang menyalurkan makanan berlebih dari donatur ke penerima, supaya tidak terbuang.',
      tech: ['Laravel', 'Alpine.js', 'Tailwind CSS'],
      image: '/anggota/yonathan/bagipangan.webp',
      url: 'https://github.com/natannielz/BagiPangan_Proto',
      detail: 'Donatur mengunggah makanan berlebih, penerima mengklaim lalu mengambilnya langsung, dan foto bukti pengambilan menutup prosesnya. Admin memeriksa setiap donasi sebelum tampil.\n\nAngka dan nama di gambar adalah data contoh.',
      points: ['Tiga peran: donatur, penerima, dan admin', 'Pencarian donasi menurut kategori dan lokasi', 'Bukti pengambilan berupa foto', 'Catatan audit dan laporan untuk admin'],
      more: [{ src: '/anggota/yonathan/bagipangan-donasi.webp', alt: 'Daftar donasi BagiPangan dengan jumlah porsi dan lokasi' }],
    },
    {
      title: 'Infrastructure Builder',
      kategori: 'Alat',
      year: '2026',
      description: 'Kanvas untuk menggambar arsitektur jaringan: seret komponennya, sambungkan, lalu lihat datanya mengalir.',
      tech: ['React', 'Tailwind CSS', 'Vite'],
      image: '/anggota/yonathan/infrastruktur.webp',
      url: 'https://github.com/natannielz/Network-Visual',
      detail: 'Alat ini membantu menjelaskan apa yang terjadi di balik sebuah permintaan web. Tiap komponen, seperti DNS, firewall, load balancer, dan database, punya penjelasan singkat.\n\nAda contoh siap pakai, misalnya permintaan web dasar dan arsitektur REST API.',
      points: ['Seret dan sambungkan komponen di kanvas', 'Animasi aliran data yang bisa dijeda dan diatur kecepatannya', 'Peta kecil, zoom, dan pintasan keyboard', 'Simpan sebagai PNG atau JSON'],
    },
    {
      title: 'Weight of the World',
      kategori: 'Cerita',
      year: '2025',
      description: 'Ulasan lagu NieR: Automata dalam bentuk cerita yang dibuka dengan gulir, lengkap dengan adegan 3D.',
      tech: ['React', 'React Three Fiber', 'Framer Motion'],
      image: '/anggota/yonathan/weight.webp',
      url: 'https://github.com/natannielz/The-weight-of-the-world',
      detail: 'Halamannya dibuka seperti komputer tua yang sedang menyala. Setelah itu ulasannya muncul bagian demi bagian mengikuti gulir, dengan latar 3D yang ikut berubah.',
      points: ['Pembuka bergaya terminal', 'Cerita yang dibagi menjadi beberapa adegan', 'Latar 3D dengan React Three Fiber', 'Pemutar musik di dalam halaman'],
      more: [{ src: '/anggota/yonathan/weight-buka.webp', alt: 'Pembuka Weight of the World bergaya terminal komputer' }],
    },
  ],

  // Magang dan sertifikat dari LinkedIn, tiga koordinator dari CV di GitHub.
  experience: [
    {
      role: 'Intern, Automation and Digitalization',
      place: 'PT Ecogreen Oleochemicals Batam',
      period: 'Jul–Sep 2026',
      description: 'Ikut membangun dan menguji aplikasi web internal dengan Laravel, Vue 3, PostgreSQL, dan Docker: verifikasi nomor kontainer dengan OCR, perbaikan validasi dan hak akses di aplikasi pengadaan dan rekrutmen, serta digitalisasi inventori yang dicocokkan dengan data SAP.',
    },
    { role: 'Koordinator Logistik Bansos', period: '2024' },
    { role: 'Koordinator Logistik Paskah', period: '2024' },
    { role: 'Koordinator Logistik Natal', period: '2023' },
  ],
  sertifikat: [
    { nama: 'Certified Cyber Security Analyst (CCSA)', penerbit: 'Badan Nasional Sertifikasi Profesi (BNSP)', tahun: '2026', berlaku: 'Juni 2029' },
    { nama: 'MikroTik Certified Routing Engineer (MTCRE)', penerbit: 'MikroTik', tahun: '2025', berlaku: 'Agustus 2028' },
    { nama: 'MikroTik Certified Network Associate (MTCNA)', penerbit: 'MikroTik', tahun: '2025', berlaku: 'Agustus 2028' },
  ],

  github: 'natannielz',
  repos: ['Capstone', 'rupa', 'WareHouse_Website', 'BagiPangan_Proto', 'Network-Visual', 'The-weight-of-the-world', 'Ticket_Bus'],

  links: [
    { label: 'GitHub', url: 'https://github.com/natannielz' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/yonathan-hezron/' },
  ],
}

export default anggota
