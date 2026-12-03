# Portofolio — Afanka Deluna Aulia

Website portofolio hasil slicing desain Canva (`Portofolio Afanka Deluna Aulia.pdf`).
Dibangun dengan React + Vite. Setiap halaman tampil tepat satu layar, dan scroll berpindah per halaman (scroll snap).

## Menjalankan

```bash
npm install
npm run dev       # server development → http://localhost:5173
npm run build     # build production ke folder dist/
npm run preview   # preview hasil build
npm run lint      # cek kode dengan ESLint
npm run format    # rapikan format kode dengan Prettier
npm run assets    # optimasi ulang foto dari folder assets/
```

## Struktur

```
assets/                  Foto asli. Tidak diubah oleh build.
scripts/
  optimize-assets.mjs    Trim / crop foto + konversi ke WebP → src/assets/images
src/
  App.jsx                Urutan halaman
  data/                  Semua konten (ubah teks di sini)
    profile.js           Data diri, kontak, Tentang Saya
    experience.js        Pengalaman Kerja + foto-fotonya
    academic.js          Pengalaman Akademik + sertifikat
    projects.js          Project (poster & peta)
    organizations.js     Organisasi + foto
    achievements.js      Prestasi + foto
    software.js          Daftar software + logo
    certificates.js      Sertifikat halaman 9 (AK3U, HSE) dan 10 (Lainnya)
  sections/              Satu folder per halaman (JSX + SCSS module)
    Welcome/  About/  Experience/  Academic/  Projects/  Organizations/
    Achievements/  Software/  Certificates/  Contact/  Closing/
  components/
    Slide/               <Slide> (1 layar penuh) dan <Stage> (kanvas desain)
    SlideChain/          Transisi scroll antar halaman (rantai + efek di transitions/)
    decorations/         Ornamen SVG: TriangleCluster, DotGrid, DiamondRow
    Lightbox/            Preview gambar layar penuh + tombol thumbnail yang bisa diklik
  lib/                   Helper kecil (animasi, className, URL gambar)
  styles/
    _tools.scss          Fungsi u(), mixin portrait, tipografi, design-frames, image-frame
    global.scss          Warna, font, reset, variabel --u
```

## Sistem ukuran

Desain asli berukuran **1440 × 810**. Semua ukuran ditulis dalam piksel desain memakai fungsi Sass `u()`:

```scss
font-size: u(300); // 300px di layar 1440×810, ikut mengecil/membesar di layar lain
```

`--u` dihitung supaya seluruh kanvas selalu muat di layar (dibatasi lebar atau tinggi, mana yang lebih kecil).
Di layar portrait (HP / tablet berdiri), kanvasnya **430 × 932** dengan layout tersendiri di blok `@include portrait { … }`.

- Elemen di dalam `<Stage>` diposisikan terhadap kanvas desain.
- Ornamen sudut dan foto yang menempel ke bawah diletakkan langsung di dalam `<Slide>`, supaya selalu menempel ke tepi layar.

## Menambah halaman baru

1. Buat folder `src/sections/NamaHalaman/` berisi `NamaHalaman.jsx` dan `NamaHalaman.module.scss`.
2. Bungkus isinya dengan `<Slide id="…" label="…">` dan `<Stage>` (lihat `Experience.jsx` sebagai contoh).
3. Daftarkan di `src/App.jsx` sesuai urutannya.

Halaman sertifikat (9 dan 10) memakai satu komponen yang sama di `Certificates.jsx`. Untuk menambah sertifikat:
daftarkan filenya di `scripts/optimize-assets.mjs` (dengan `preview: true`), tambahkan ke `src/data/certificates.js`,
lalu tambahkan frame-nya di `Certificates.module.scss`.

Untuk halaman yang padat teks, tambahkan prop `portraitFlow` pada `<Slide>`: di HP isinya mengalir biasa
dan halaman boleh lebih tinggi dari layar, supaya teks tidak mengecil. Di desktop tetap tepat satu layar.

## Transisi antar halaman

Ke-12 halaman dirangkai dalam `<SlideChain>` (`src/components/SlideChain/`), dengan efek berbeda di tiap perpindahan:

| Halaman | Efek      | Yang terjadi saat di-scroll                                                                                                                                                                                                                                                                                                                  |
| ------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 → 2   | `stack`   | Welcome tetap di tempat lalu mundur (mengecil, sudut membulat, makin gelap); Tentang Saya naik menutupinya seperti lembaran.                                                                                                                                                                                                                 |
| 2 → 3   | `portal`  | Lubang bulat terbuka **di posisi kursor** (di HP: titik sentuhan terakhir) dan membesar sampai memenuhi layar, dengan cincin tinta dan cincin putus-putus yang berputar. Gerakkan kursor selama scroll, lubangnya ikut berpindah. Tentang Saya zoom ke arah kursor dan meredup, sedangkan Pengalaman Kerja di dalam lubang mundur dari zoom. |
| 3 → 4   | `blinds`  | Tepi bawah Pengalaman Kerja terpecah jadi bilah-bilah berujung bulat yang terangkat bergelombang, **mulai dari bilah di bawah kursor** lalu menyebar ke samping. Pengalaman Akademik sudah menunggu di bawahnya, perlahan terang dan mundur dari zoom.                                                                                       |
| 4 → 5   | `swell`   | Mirip 1 → 2: Project naik menutupi Pengalaman Akademik, tapi tepi atasnya **melengkung lembut dengan puncak di bawah kursor**, lalu rata saat mendarat. Pengalaman Akademik ikut naik pelan dan meredup (parallax): judulnya pergi lebih cepat dari isinya.                                                                                  |
| 5 → 6   | `dive`    | Kata **Organisasi** muncul besar di tengah layar sebagai jendela ke halaman berikutnya, di atas Project yang mundur dan menggelap. Lalu "kamera" menyelam ke batang huruf **terdekat dengan kursor** sampai huruf itu memenuhi layar.                                                                                                        |
| 6 → 7   | `pan`     | Prestasi masuk dari kanan seperti panel dengan bayangan lembut, sementara Organisasi bergeser ke kiri lebih lambat dan meredup. Isinya berlapis: judul Organisasi pergi lebih dulu, judul Prestasi datang lebih dulu, lalu kartu-kartunya menyusul satu per satu.                                                                            |
| 7 → 8   | `frame`   | Software muncul lewat **jendela bersudut bulat** yang naik dari bawah, sedikit condong ke arah kursor, lalu melebar sampai penuh layar. Di dalam jendela, halamannya naik lebih lambat dari jendelanya (parallax); Prestasi di belakang meredup, judulnya terangkat lebih dulu dari kartu-kartunya.                                          |
| 8 → 9   | `slit`    | Garis tinta tipis tergambar melintang di tengah layar, lalu terbelah dua dan membuka ke atas dan ke bawah seperti layar lebar bioskop. Halaman Sertifikat (AK3U, HSE) tampak di celahnya dan mundur pelan dari zoom. Isi Software ikut "membelah": judul dan bar naik, logo turun.                                                           |
| 9 → 10  | `cascade` | Kedua halaman sertifikat bergantian tanpa bergeser: latar, ornamen segitiga, dan kata **"Sertifikat"** diam di tempat. Sementara itu "(AK3U, HSE)" dan kartu-kartunya terangkat lalu memudar satu per satu, lalu "Lainnya" dan kartu-kartu baru naik satu per satu.                                                                          |
| 10 → 11 | `reel`    | Kedua halaman tetap ter-scroll biasa, tapi di tengah jalan mengecil jadi **kartu bersudut bulat** di atas latar tinta, lewat seperti bingkai film, sedikit condong ke arah kursor, lalu Kontak membesar lagi memenuhi layar. Foto Kontak masuk dari kiri, judul dan kartu kontak naik dengan kecepatan berbeda.                              |
| 11 → 12 | `lift`    | Kontak terangkat seperti lembaran: sudut bawahnya membulat dan bayangannya jatuh di halaman Penutup, yang naik pelan dari bawah (parallax) dan sudah bergerak.                                                                                                                                                                               |

Snap per halaman tetap berjalan (juga dengan keyboard: Tab ke tombol di halaman berikutnya ikut memindahkan halaman),
dan jika pengguna memilih _reduced motion_ halamannya scroll biasa tanpa efek.

Rantainya diatur di `src/App.jsx`. `transitions[i]` diputar antara halaman ke-i dan ke-(i+1):

```jsx
const TRANSITIONS = [
  stack,
  portal,
  blinds,
  swell,
  dive('Organisasi'),
  pan,
  frame,
  slit,
  cascade,
  reel,
  lift,
];

<SlideChain transitions={TRANSITIONS}>
  <Welcome />
  <About />
  …
  <Organizations />
  <Achievements />
  …
  <Closing />
</SlideChain>;
```

Untuk menambah halaman, taruh halamannya di dalam `<SlideChain>` dan efeknya di `TRANSITIONS`.
Efek baru dibuat di `transitions/` sebagai pasangan komponen `Exit` (halaman yang pergi) dan `Enter` (halaman yang datang),
yang keduanya menerima `progress` 0 → 1, lalu didaftarkan di `transitions/index.js` beserta halaman mana yang ditahan:

- `pinsOutgoing`: halaman yang pergi ditahan di layar.
- `pinsIncoming`: halaman yang datang sudah menunggu di tempatnya.
- `revealsFromBelow`: halaman yang datang berada di bawah halaman yang pergi.
- `releasesAt` (opsional): sejak progress berapa halaman yang pergi meneruskan klik/hover ke halaman di bawahnya
  (bawaan 1). `cascade` memakai titik saat kartu lamanya habis memudar.

Halaman yang ditahan tetap menempati layar walau tidak terlihat, jadi SlideChain hanya memberinya klik/hover saat
memang halaman itu yang tampil: halaman yang muncul di tempat baru menerima pointer setelah setengah jalan masuk,
halaman yang pergi melepasnya di akhir (atau di `releasesAt`). Tanpa ini, jika scroll berhenti sepersekian piksel
dari titik snap (zoom browser, skala layar pecahan), halaman tetangga yang tak terlihat bisa menangkap klik.

Tinggi "satu layar" untuk semua transisi (`--screen`) diisi SlideChain dari `clientHeight`, ukuran yang sama dengan
yang dipakai Motion menghitung progress (piksel bulat), dan slide setinggi itu juga. Dulu memakai 100svh, yang bisa
berbeda dari ukuran Motion: sepersekian piksel saat browser di-zoom atau skala layar pecahan, dan setinggi address bar
di HP. Akibatnya, saat diam di sebuah halaman, transisi berikutnya terbaca sudah berjalan beberapa persen: kata
"Organisasi" dan bayangan gelap `dive` muncul di atas halaman Project, dan halaman AK3U masih terjepit di bukaan
`slit` dengan halaman Software di sekitarnya. Sebagai pengaman, halaman yang menunggu di tempatnya baru tampil setelah
transisinya berjalan 1% (`SHOWS_FROM`, di `slideTransition.js`), dan `cascade` baru membuat halaman atasnya tembus
pandang sejak titik yang sama (sebelumnya sejak > 0, sehingga di HP halaman Software terlihat di balik AK3U). Uji zoom dengan Chrome `--force-device-scale-factor=1.1 --window-size=1500,857`.

Halaman yang lebih tinggi dari layar (`portraitFlow` di HP) tetap aman: saat menunggu masuk, bagian atasnya menempel di
atas layar; saat ditahan keluar, bagian bawahnya menempel di bawah layar. Karena itu efek `Exit` yang memakai posisi di
layar mengukurnya dari bawah halaman (`calc(100% - 100svh)` = tepi atas layar), lihat `Stack.module.scss`.

`dive(kata)` memakai outline huruf dari file SVG font Glacial Indifference Bold
(`typeface-glacial-indifference/files/glacial-indifference-700.svg`), bukan teks SVG biasa, karena browser berhenti
menggambar teks dengan benar di atas ±10 000px, padahal zoom-nya jauh melewati itu. Kata lain bisa dipakai langsung,
misalnya `dive('Prestasi')`; batang huruf tujuan dicari otomatis.

Parallax di dalam halaman bersifat opsional. `useSlideParallax` (di `slideTransition.js`) memberi nilai `translate`
yang bergeser selama transisi masuk dan keluar, dalam piksel desain. Lapisan dengan geseran berbeda bergerak dengan
kecepatan berbeda:

```jsx
// 60px di bawah posisinya sebelum halaman masuk, bergeser 110px ke atas saat halaman pergi
const headingDrift = useSlideParallax({ enter: [0, 60], exit: [0, -110] });

<motion.h2 style={{ translate: headingDrift }}>…</motion.h2>;
```

Contohnya ada di hampir semua halaman (`Academic.jsx`, `Projects.jsx`, `Software.jsx`, `Contact.jsx`, …).
`About.jsx` dan `Welcome/useExitParallax.js` memakai `useSlideEnter` / `useSlideExit` + `useDrift` langsung.
Nilainya dipasang langsung ke elemen yang bergerak (bukan variabel CSS di pembungkus), supaya scroll tetap ringan.
Tiap lapisan menambah sedikit kerja browser per frame, jadi gerakkan kelompok (mis. seluruh daftar) daripada
tiap item satu per satu; contohnya deretan bar dan logo di `Software.jsx`.

`cascade` bekerja dengan lapisan yang mendaftar lewat `useCascade(urutan)` (`transitions/useCascade.js`), seperti
kartu dan sisa judul di `Certificates.jsx`. Di luar transisi `cascade`, lapisan itu diam.

### Halaman penutup

Halaman Thank You (`sections/Closing/`) terus bergerak selama terlihat di layar:

- huruf-huruf "THANK YOU" naik-turun bergiliran seperti gelombang pelan;
- berlian di kedua baris berputar seperempat putaran satu per satu (atas searah jarum jam, bawah sebaliknya),
  sementara barisnya mengambang naik-turun;
- setiap lapisan bergeser mengikuti kursor dengan kedalaman berbeda (`useDepth`).

Animasinya berhenti saat halaman tidak terlihat, dan dimatikan untuk pengguna _reduced motion_.
Kecepatannya diatur lewat variabel di awal `Closing.module.scss`.

## Mengganti / menambah foto

Daftarkan foto di `scripts/optimize-assets.mjs`, lalu jalankan `npm run assets`. Hasil WebP masuk ke `src/assets/images/`.

- `CUTOUTS`: PNG berlatar transparan (foto orang). Area transparan di sekelilingnya dipotong otomatis.
- `PHOTOS`: foto biasa. `crop` berisi `[kiri, atas, kanan, bawah]` dalam pecahan ukuran foto (0–1),
  diukur dari PDF desain, jadi framing-nya sama walau fotonya diganti versi yang lebih tajam.
  - `preview: true` juga membuat versi besar `<nama>-full.webp` (tanpa crop) untuk preview.
    Sisi terpanjangnya 1600px; ubah per foto dengan `previewSize` (poster A0 memakai 2800 supaya tulisannya terbaca saat di-zoom).
  - Sumber boleh berupa PDF (misalnya sertifikat): halaman pertamanya dirender dulu dengan `pdftoppm`
    (paket `poppler-utils`), jadi program itu perlu terpasang saat menjalankan `npm run assets`.
  - Latar transparan diratakan jadi putih, kecuali diberi `transparent: true` (logo yang menempel langsung
    di latar halaman).

Tiga logo di halaman Software diambil dari gambar di dalam PDF desain karena tidak ada file terpisahnya
(atau file terpisahnya berlatar putih): `assets/page 8/aermod-view (dari PDF).png`,
`epanet transparan (dari PDF).png`, dan `canva transparan (dari PDF).png`. AERMOD dan EPANET resolusinya kecil.
Jika ada versi yang lebih tajam (untuk EPANET dan Canva: berlatar transparan), ganti filenya lalu jalankan `npm run assets`.

Jika proporsi foto berubah, sesuaikan ukuran foto di file SCSS halaman terkait.
Posisi foto di desktop ditulis sebagai daftar frame `(kiri, atas, lebar, tinggi)` lewat mixin `design-frames`,
urutannya sama dengan urutan foto di file `src/data/`. Tinggi boleh dihilangkan (`(kiri, atas, lebar)`) supaya
mengikuti isinya, misalnya untuk gambar + keterangan. Jika tinggi diisi, `--frame-ratio` ikut tersedia, sehingga layout
HP bisa mempertahankan proporsi frame (`aspect-ratio: var(--frame-ratio)`).

## Preview gambar

Foto dan sertifikat bisa diklik untuk dibuka layar penuh (zoom, geser/swipe, tombol panah, `Esc` untuk menutup).
Polanya (lihat `Academic.jsx`):

```jsx
const [previewIndex, setPreviewIndex] = useState(-1);

<PreviewButton src={src} full={full} alt={alt} onClick={() => setPreviewIndex(index)} />
<Lightbox images={images} index={previewIndex} onClose={() => setPreviewIndex(-1)} />
```

Di file data, pakai `previewImage('folder/nama')`: thumbnail diambil dari `nama.webp`, preview dari `nama-full.webp`
(atau thumbnail itu sendiri jika versi besarnya tidak ada).

- `full` di `PreviewButton` membuat gambar besarnya mulai dimuat saat kursor mendekat (atau saat disentuh/difokus).
- Saat dibuka, gambar "terbang" dari thumbnail-nya ke posisi preview; saat ditutup, kembali ke thumbnail gambar
  yang sedang dilihat. `Lightbox` mencari thumbnail itu lewat `src` (atribut `data-preview-src` di `PreviewButton`).
- Saat di-hover dengan mouse, ada kilau cahaya yang menyapu mengikuti kursor (`.glare` di `PreviewButton.module.scss`).

## Sentuhan tambahan

- **Intro** (`components/Curtain/`): saat situs pertama dibuka (sekali per kunjungan, lewat `sessionStorage`),
  tirai tinta menutupi layar sambil menunggu font dan foto halaman pertama, ornamen segitiga tersusun, lalu tirai
  terangkat. Bisa dilewati dengan klik, scroll, atau tombol apa saja. Script kecil di `index.html` memasang
  kelas `intro` lebih dulu supaya warna tintanya tampil sebelum JavaScript dimuat.
- **Tirai lompatan** (`Curtain.jsx`, `usePageJump()`): lompat ke halaman yang jauh lewat tirai bertuliskan nomor dan
  nama halaman tujuan, tanpa melewati semua transisi. Halaman tetangga cukup di-scroll.
- **Penanda halaman** (`components/Pages/PageNav.jsx`): skala ukur ala gambar teknik di tepi kanan, dengan satu
  garis panjang per halaman dan garis halus di antaranya. Garis baca (dengan tanda miring arsitek di ujungnya)
  meluncur mengikuti scroll, dan nomor halamannya tertulis di atas garis seperti angka dimensi. Garis skala di dekat
  garis baca memanjang dan menggelap; yang sudah dilewati lebih gelap. Hover memunculkan label berbingkai dengan
  garis penunjuk ke skala (nama dari `label` di `<Slide>`), klik untuk lompat. Di layar portrait hanya skalanya,
  lebih kecil. Panjang/gelap garis dihitung di JS (`drawScale`) dan hanya ditulis ke garis yang berubah: versi
  `calc()` CSS dari satu variabel membuat semua garis dihitung ulang setiap frame (~11 ms).
  Posisi halaman diukur dari DOM (`components/Pages/pages.js`): penanda SlideChain (`data-page-stop`), atau
  `<section>` itu sendiri tanpa transisi.
- **Petunjuk scroll**: "Gulir" dengan garis menetes di jalur kanan halaman pertama, hilang setelah scroll pertama.
- **Tombol kembali ke awal** di halaman penutup (memakai tirai lompatan): ikonnya skala yang sama dalam versi mini,
  dengan garis baca yang terus naik ke tanda teratas (halaman 1), kebalikan dari garis "Gulir" yang menetes turun.
- **Tekstur kertas**: bintik halus di latar setiap slide (`--paper-grain` di `global.scss`, SVG noise kecil).
- **Cincin kursor** (`components/Cursor/`, mouse saja): mengikuti kursor, mengecil jadi titik di atas link/tombol,
  menjadi lingkaran "Lihat" di atas foto/sertifikat (elemen dengan `data-cursor="view"`).

Semuanya mati atau diam untuk pengguna _reduced motion_ (tanpa intro dan cincin kursor; lompatan langsung).
Penanda halaman dan cincin kursor sengaja tidak memakai `mix-blend-mode`: lapisan blend di atas halaman
membuat setiap frame transisi 2–6 ms lebih berat.

## Status

- Semua 12 halaman di PDF sudah dikerjakan.
- Transisi scroll antar halaman sudah dipasang di semua halaman, dan halaman penutup terus bergerak
  (lihat _Transisi antar halaman_).
- Sentuhan tambahan (intro, penanda halaman, petunjuk scroll, tekstur kertas, cincin kursor, kilau dan efek terbang
  di preview gambar, tombol kembali ke awal) sudah dipasang (lihat _Sentuhan tambahan_).

## Library

- [motion](https://motion.dev): animasi masuk saat halaman terlihat (otomatis nonaktif jika pengguna memilih _reduced motion_),
  transisi scroll antar halaman, dan efek gelombang huruf **PORTOFOLIO** saat di-hover (`src/sections/Welcome/useLetterWave.js`)
- `@fontsource/anton` dan `typeface-glacial-indifference`: font sesuai desain, di-host sendiri
- [yet-another-react-lightbox](https://yet-another-react-lightbox.com): preview gambar (plugin Captions, Counter, Zoom)
- `sass-embedded`: SCSS modules
- `sharp` (dev): optimasi foto
