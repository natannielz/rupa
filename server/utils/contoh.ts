import { parsePortfolio, type PortfolioData } from '#shared/portfolio'

/** Sample pages. The people and their work are invented, and every page says so. */
const contoh: Record<string, PortfolioData> = {
  'contoh': parsePortfolio({
    name: 'Laras Wening',
    role: 'Desainer produk, Yogyakarta',
    bio: 'Saya merancang benda yang dipakai setiap hari dan jarang dipikirkan: cangkir, bangku, lampu. Saya mulai dari cara orang memegangnya.\n\nIni halaman contoh. Laras dan karyanya rekaan.',
    email: 'laras@contoh.example',
    rupa: 'pilin',
    warna: 'kuning',
    projects: [
      { title: 'Bangku lipat', description: 'Dua lembar kayu lapis birch dan satu engsel. Terlipat rata setebal buku, jadi bisa digantung di dinding kamar kos.', image: '/contoh/bangku.webp' },
      { title: 'Cangkir garis', description: 'Keramik stoneware yang diputar tangan. Garis biru menandai batas isi, tidak ada dua yang persis sama.', image: '/contoh/cangkir.webp' },
      { title: 'Lampu lipit', description: 'Kap kertas berlipit yang bisa diganti sendiri. Cahayanya cukup untuk membaca, tidak sampai menerangi seluruh ruangan.', image: '/contoh/lampu.webp' },
    ],
  }),
  'contoh-fotografer': parsePortfolio({
    name: 'Bagas Pratama',
    role: 'Fotografer dokumenter, Surabaya',
    bio: 'Saya memotret tempat sebelum dan sesudah orangnya datang: pelabuhan jam lima pagi, sawah yang masih berkabut, jalan yang baru ditinggal hujan.\n\nIni halaman contoh. Bagas dan karyanya rekaan.',
    email: 'bagas@contoh.example',
    rupa: 'galeri',
    warna: 'kobalt',
    projects: [
      { title: 'Sebelum melaut', description: 'Seri tentang perahu cadik di jam-jam sebelum nelayan berangkat. Semua diambil dalam dua puluh menit pertama cahaya pagi.', image: '/contoh/perahu.webp' },
      { title: 'Undak', description: 'Garis sawah terasering dilihat dari punggung bukit, dipotret selama satu musim tanam.', image: '/contoh/sawah.webp' },
      { title: 'Habis hujan', description: 'Gerobak, lampu, dan aspal basah. Catatan jalan pulang di kota yang belum tidur.', image: '/contoh/gerobak.webp' },
    ],
  }),
  'contoh-ilustrator': parsePortfolio({
    name: 'Nadia Sari',
    role: 'Ilustrator buku dan poster, Bandung',
    bio: 'Saya menggambar dengan sedikit warna dan banyak bentuk. Kebanyakan untuk buku anak, kemasan, dan poster acara.\n\nIni halaman contoh. Nadia dan karyanya rekaan.',
    email: 'nadia@contoh.example',
    rupa: 'cincin',
    warna: 'jambon',
    projects: [
      { title: 'Harimau tidur siang', description: 'Halaman tengah buku cerita tentang harimau yang tidak bisa tidur kalau hutannya terlalu sepi.', image: '/contoh/harimau.webp' },
      { title: 'Musim mangga', description: 'Ilustrasi kemasan untuk selai rumahan. Tiga tinta, satu jenis kertas.', image: '/contoh/mangga.webp' },
      { title: 'Atap kota', description: 'Poster untuk festival layang-layang. Tangki air dan burung dara ikut jadi pemeran.', image: '/contoh/atap.webp' },
    ],
  }),
}

export default contoh
