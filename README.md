# Populasi Asia Tenggara

Dashboard interaktif untuk membandingkan jumlah penduduk per negara, melihat komposisi populasi kawasan, dan mengikuti perubahan total penduduk dari tahun ke tahun. Aplikasi menggunakan HTML, CSS, JavaScript, serta Chart.js versi 4.6.3.

## Dataset

Dashboard memakai indikator **Population, total** (`SP.POP.TOTL`) dari World Development Indicators. Snapshot memuat 286 pengamatan tahunan untuk 11 negara Asia Tenggara pada 2000–2025. Nilai asli disimpan dalam jiwa di `data/population.json`. Total kawasan dihitung dengan menjumlahkan nilai ke-11 negara pada tahun yang sama. Data diambil pada 14 Desember 2026. [Halaman indikator World Bank](https://data.worldbank.org/indicator/SP.POP.TOTL) · [Data dari API World Bank](https://api.worldbank.org/v2/country/BRN;KHM;IDN;LAO;MYS;MMR;PHL;SGP;THA;TLS;VNM/indicator/SP.POP.TOTL?format=json&date=2000:2025&per_page=1000)

## Visualisasi

- **Bar chart** mengurutkan 11 negara berdasarkan jumlah penduduk pada tahun yang dipilih. Sumbu mendatar menunjukkan jumlah penduduk dalam juta jiwa.
- **Line chart** menunjukkan total populasi kawasan dari 2000 hingga 2025. Titik pada garis mengikuti tahun yang dipilih.
- **Pie chart** menunjukkan bagian lima negara dengan populasi terbesar dari total kawasan. Enam negara lainnya digabungkan dalam kategori **Lainnya**. Legenda menyajikan persentase setiap kelompok.

Pilihan tahun juga memperbarui ringkasan total penduduk, pertumbuhan terhadap tahun sebelumnya, dan tabel angka per negara. Pertumbuhan untuk tahun 2000 ditandai dengan garis karena itu adalah tahun pertama pada snapshot.

## Menjalankan di komputer

Jalankan server HTTP dari folder proyek, lalu buka alamat `http://localhost:8000` di browser. Chart.js dimuat dari CDN yang versinya dipatok, sehingga browser memerlukan akses internet.

```sh
python -m http.server 8000
```

## Deployment Vercel

[Buka dashboard yang sudah dipublikasikan di Vercel](https://dashboard-populasi-asia-tenggara.vercel.app/)

Proyek statis ini dapat diimpor dari GitHub ke Vercel dengan preset **Other**. Root Directory adalah root repo. Vercel menyajikan `index.html` langsung tanpa perintah build. [Panduan GitHub di Vercel](https://vercel.com/docs/git/vercel-for-github)

Versi publik diuji di Chromium pada viewport desktop 1.440 piksel dan emulasi ponsel 390 piksel. Pemilihan semua 26 tahun, ketiga diagram, dan tabel 11 negara berhasil dijalankan pada kedua ukuran.
