# Product Requirements Document (PRD)
## KŌHĪ / ROASTERS — Single Origin 3D Interactive Web Experience

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | KŌHĪ / ROASTERS — Interactive 3D Coffee Storefront |
| **Versi Dokumen** | v1.0 |
| **Tanggal** | 4 Desember 2026 |
| **Status** | Ready for Development |
| **Target Platform** | Web Desktop (`>= 1024px`) & Mobile Web (`360px – 1023px`) |
| **Rekomendasi Tech Stack** | React (Vite / Next.js), Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`), Tailwind CSS, GSAP ScrollTrigger / Lenis |

---

## 1. Ringkasan Eksekutif (Executive Summary)

**KŌHĪ / ROASTERS** adalah website *direct-to-consumer* (D2C) untuk merek kopi *specialty single origin* yang menggabungkan *editorial storytelling* dengan animasi **3D real-time WebGL yang menyatu mulus (*seamless*) dengan posisi scroll**.

Alih-alih menampilkan foto produk statis, pengunjung dipandu menelusuri cerita biji kopi (asal dataran tinggi, profil sangrai, *tasting notes*, hingga kustomisasi pesanan) melalui satu objek kemasan kopi dan cangkir espresso 3D yang bergerak, berotasi, dan berubah tekstur secara langsung di browser.

### 1.1 Tujuan Produk (Product Goals)
1. **Diferensiasi Merek Premium:** Menghadirkan pengalaman digital berkelas editorial-artisan yang mencerminkan kualitas kopi *micro-batch*.
2. **Interaktivitas Produk Tinggi:** Memungkinkan pengguna memeriksa kemasan 360° dan melihat perubahan varian sangrai (*Dark, Light, Decaf*) secara *real-time* sebelum membeli.
3. **Navigasi Bersih Tanpa Gangguan Visual:** Mengganti *top navbar* konvensional dengan **Side-Dot Navigation Rail** vertikal agar ruang visual untuk objek 3D maksimal.
4. **Konversi Langsung (*Frictionless Checkout Flow*):** Menyediakan konfigurator produk dan *slide-over cart drawer* yang terintegrasi dalam satu halaman tanpa pindah halaman berulang.

### 1.2 Metrik Keberhasilan (Success Metrics / KPIs)
| Kategori | Metrik | Target |
| :--- | :--- | :--- |
| **Engagement** | Average Scroll Depth | `>= 75%` pengguna mencapai Section 4 (Configurator) |
| **Interaksi 3D** | 360° Drag / Variant Switch Interaction Rate | `>= 40%` dari total sesi aktif |
| **Konversi** | Add-to-Cart Conversion Rate | `>= 6%` |
| **Performa** | Frame Rate (Desktop / Mobile) | `60 FPS` (Desktop), `>= 30–60 FPS` (Mobile) |
| **Kecepatan Muat** | First Contentful Paint (FCP) / 3D Ready | FCP `< 1.8s`, 3D Interactive `< 3.5s` |

---

## 2. Target Pengguna & Persona

1. **Specialty Coffee Enthusiast (24–38 tahun):** Menyukai transparansi data kopi (ketinggian MASL, varietas, proses pascapanen, *tasting notes*) dan menghargai estetika desain modern.
2. **Digital-First Urban Buyer (22–35 tahun):** Sering berbelanja dari *smartphone* maupun laptop, mengharapkan pemilihan ukuran gilingan (*grind size*) yang jelas dan proses tambah keranjang yang cepat.
3. **Wholesale / Cafe Partner (B2B):** Mengakses website untuk menilai kualitas *branding* roastery sebelum menghubungi tim lewat kanal *footer*.

---

## 3. Ruang Lingkup Produk (Scope)

### 3.1 In-Scope (Fase 1 — MVP Launch)
* Halaman *single-page seamless scroll* terdiri dari 5 *section* utama (`Hero`, `The Origin`, `Tasting Profile`, `Product Configurator`, `Footer`).
* *Fixed fullscreen* 3D WebGL Canvas dengan pencahayaan studio hangat dan model kemasan kopi + cangkir espresso + partikel biji kopi 3D.
* Minimal *top bar* (Logo, indikator `3D LIVE`, tombol `CART`) dan **Right-Side Vertical Dot Navigation Rail** (`01`–`05`).
* Anotasi 3D terproyeksi (*3D projected callouts*) pada *section* Tasting Profile (Desktop).
* Konfigurator produk *real-time* (3 varian sangrai yang mengubah material & label 3D, 3 pilihan *grind size*, pemilih kuantitas, drag rotasi 360°).
* *Slide-over Cart Drawer* dengan kalkulasi subtotal Rupiah (IDR), kontrol ubah jumlah/hapus item, serta *toast notification*.
* Tata letak responsif khusus Mobile (**Vertical Split Layout**).

### 3.2 Out-of-Scope (Rencana Fase Berikutnya)
* Integrasi *payment gateway* produksi (Midtrans / Xendit / Stripe) dan API ongkos kirim.
* Sistem akun pengguna, riwayat pesanan, dan langganan kopi berkala (*coffee subscription*).
* CMS *headless* untuk manajemen multi-produk secara dinamis.

---

## 4. Arsitektur Layer & Alur Pengguna (User Flow)

### 4.1 Arsitektur 4-Lapis (Z-Index Stack)
Agar konten teks dan interaksi 3D tidak saling menghalangi, antarmuka dibagi menjadi 4 lapisan utama:

| Layer | Z-Index | CSS Positioning | Perilaku & Interaksi |
| :--- | :--- | :--- | :--- |
| **Base Background & Spotlight** | `z-0` | `fixed inset-0` | Latar `#0E0C0B` + *radial spotlight* halus yang bergeser mengikuti posisi X objek 3D. |
| **3D WebGL Canvas** | `z-10` | `fixed inset-0` | `<Canvas>` menempel penuh di layar; objek 3D bertransformasi halus mengikuti progres *scroll*. |
| **3D Annotations Layer** | `z-20` | `fixed inset-0` | Label penunjuk (*pin callout*) yang diproyeksikan dari koordinat 3D ke layar 2D (hanya Desktop). |
| **HTML Editorial Content** | `z-30` | `relative` | Kontainer utama menggunakan `pointer-events: none`; hanya kartu teks, tombol, input, dan area *drag* yang mengaktifkan `pointer-events: auto`. |
| **Global HUD, Side Dots & Drawer** | `z-50` – `z-80` | `fixed` | Header minimal, Side-Dot Rail, Cart Drawer (`z-70`), dan Toast Box (`z-80`). |

### 4.2 Alur Utama Pengguna (Primary User Flow)
1. Pengguna mendarat di **Hero Section** -> melihat kemasan kopi 3D melayang di tengah layar dan judul besar `SINGLE ORIGIN`.
2. Pengguna menggulir ke bawah (atau mengklik titik di **Side-Dot Rail** kanan) -> objek 3D bergeser mulus ke kiri pada **Section 2 (Origin)** sambil dikelilingi orbit biji kopi.
3. Pengguna melanjutkan *scroll* ke **Section 3 (Tasting Profile)** -> objek 3D bergeser ke kanan dengan sudut miring/atas (*top-angle*), menampilkan anotasi 3D dan *sensory bar* interaktif.
4. Pengguna masuk ke **Section 4 (Configurator)** -> memutar model 360° dengan *mouse/touch*, mengganti varian (`Dark`, `Light`, `Decaf`) untuk melihat perubahan kemasan 3D secara langsung, memilih *grind size*, lalu klik `ADD TO CART`.
5. **Cart Drawer** terbuka otomatis dari kanan -> pengguna meninjau pesanan atau melanjutkan ke *checkout* / mendaftar *newsletter* di **Section 5 (Footer)**.

---

## 5. Spesifikasi Fungsional Rinci (Functional Requirements)

### 5.1 Global HUD & Side-Dot Navigation Rail
* **FR-HUD-01 (Minimal Top Header):** Hanya menampilkan Wordmark `KŌHĪ / ROASTERS` (kiri), status badge `3D LIVE` (kanan, desktop), dan tombol `CART (n)` dengan penghitung jumlah item dinamis.
* **FR-HUD-02 (Side-Dot Vertical Rail):** Menempel di tepi kanan layar (`fixed right-3 sm:right-6 lg:right-8`, vertikal tengah) berisi 5 tombol titik (`01` hingga `05`).
  * Menampilkan garis penghubung vertikal (*track*) dan indikator *fill progress* berwarna `#C87D55` yang memanjang sesuai persentase *scroll* (`0%–100%`).
  * Titik aktif menampilkan *outer ring* dengan efek denyut halus (*pulse animation*) dan indeks nomor yang disorot.
  * Pada perangkat *desktop/tablet*, mengarahkan kursor (*hover*) ke titik memunculkan *tooltip* nama *section* di sebelah kiri titik (misal: `03 TASTING PROFILE`).
  * Mengklik titik menggulir halaman secara halus (*smooth scroll*) ke *section* terkait.
* **FR-HUD-03 (Scroll Cue):** Indikator `↓ SCROLL TO BREW` di kiri bawah yang memudar (`opacity: 0`) saat progres *scroll* melewati `4%`.

### 5.2 Section 1 — Hero (`0% – 20%` Scroll)
* **FR-SEC1-01:** Menampilkan *eyebrow tag* (`SMALL BATCH ARTISAN COFFEE`) dan *display headline* `SINGLE ORIGIN` berukuran responsif (`clamp(3.1rem, 9.2vw, 8.2rem)`).
* **FR-SEC1-02:** Menampilkan *micro-metadata* teknis di sisi kiri (`EST. 2026`, `GAYO HIGHLAND`, `ACEH TENGAH, ID`) dan kanan (`1,600 MASL`, `WASHED PROCESS`, `ARABICA ABYSSINIA`).
* **FR-SEC1-03:** Tombol CTA primer `EXPLORE THE ROAST →` yang mengarahkan langsung ke `#section-shop`.
* **FR-SEC1-04:** Objek 3D berada di pusat layar dengan efek melayang lembut (*ambient float*) dan dapat langsung diputar (*drag*).

### 5.3 Section 2 — `01 / THE ORIGIN` (`20% – 45%` Scroll)
* **FR-SEC2-01:** Pada Desktop, layout terbagi 2 kolom (6 kolom kiri untuk objek 3D + zona *drag*, 6 kolom kanan untuk kartu editorial).
* **FR-SEC2-02:** Menampilkan narasi asal biji kopi dan tabel spesifikasi teknis `2×2` (*Roast Level: Medium-Dark*, *Harvest: Oct – Dec 2026*, *Varietal: Abyssinia*, *Moisture: 11.2%*).
* **FR-SEC2-03:** Partikel 3D biji kopi (minimal 20–26 biji) mengembang dan mengorbit mengelilingi kemasan kopi.

### 5.4 Section 3 — `02 / TASTING PROFILE` (`45% – 70%` Scroll)
* **FR-SEC3-01:** Layout berbalik (6 kolom kiri untuk kartu *tasting profile*, 6 kolom kanan untuk objek 3D *top-angle*).
* **FR-SEC3-02 (Sensory Progress Bars):** 3 indikator rasa (`BODY 8/10`, `ACIDITY 5/10`, `SWEETNESS 9/10`) yang menganimasikan lebar *bar* saat *section* masuk ke *viewport*.
* **FR-SEC3-03 (Interactive Flavor Pills):** Tombol kapsul (`Dark Chocolate`, `Roasted Hazelnut`, `Palm Sugar`). Mengklik salah satu tombol memperbarui teks deskripsi rasa secara dinamis dan menyorot tombol aktif.
* **FR-SEC3-04 (3D Projected Callouts):** Pada Desktop (`>= 1024px`), menampilkan 3 pin anotasi (`GOLDEN CREMA LAYER`, `AROMA DEGASSING VALVE`, `ROASTED ARABICA OILS`) yang menempel mengikuti proyeksi koordinat 3D objek saat *scroll* berada di rentang `41%–68%`. Pada Mobile (`< 1024px`), pin disembunyikan dan diganti ringkasan poin di dalam kartu.

### 5.5 Section 4 — `03 / SELECT YOUR ROAST` (`70% – 88%` Scroll)
* **FR-SEC4-01 (Interactive 360° Drag Zone):** Area khusus di kiri (Desktop) / atas (Mobile) dengan label `< DRAG TO ROTATE 360° >` untuk memutar kemasan 3D bebas dengan mouse atau sentuhan jari.
* **FR-SEC4-02 (Real-Time Variant Switcher):** Menyediakan 3 varian produk yang secara instan mengganti nama produk, subjudul, harga, warna bodi kemasan 3D, warna aksen lipatan, serta tekstur label depan 3D:
  * **Dark (`dark`):** GAYO HIGHLAND — 250G (`Rp 145.000`) · Kemasan hitam matte (`#1B1614`), aksen tembaga (`#C87D55`).
  * **Light (`light`):** GAYO FLORAL — 250G (`Rp 155.000`) · Kemasan krem hangat (`#D6C7B5`), aksen cokelat (`#9B6B43`).
  * **Decaf (`decaf`):** GAYO NIGHTFALL — 250G (`Rp 160.000`) · Kemasan hijau hutan gelap (`#182622`), aksen emas lembut (`#C29368`).
* **FR-SEC4-03 (Grind Size Selector):** *Segmented control* berisi `Whole Bean` (default), `Espresso`, dan `Pour Over`.
* **FR-SEC4-04 (Quantity & Add to Cart):** Pemilih jumlah (`1` hingga `20`) dan tombol `ADD TO CART →` yang memasukkan kombinasi *(variant + grind size)* ke keranjang, memunculkan notifikasi *toast*, dan membuka *Cart Drawer*.

### 5.6 Section 5 — Footer & Roastery Location (`88% – 100%` Scroll)
* **FR-SEC5-01:** Objek 3D bergerak naik dan menjauh keluar layar (*exit transition*) agar area *footer* bersih.
* **FR-SEC5-02:** Formulir *newsletter* dengan validasi format email HTML5 dan umpan balik *toast* saat berhasil disubmit.
* **FR-SEC5-03:** Informasi 3 kolom (Alamat Roastery & jam operasional, tautan navigasi koleksi, tautan kanal sosial/B2B) serta baris hak cipta.

### 5.7 Slide-Over Cart Drawer & Notification System
* **FR-CART-01:** Dapat dibuka dari tombol `CART (n)` di header atau otomatis saat produk ditambahkan; dapat ditutup lewat tombol `✕` atau klik *backdrop*.
* **FR-CART-02:** Menampilkan *empty state* informatif jika keranjang kosong.
* **FR-CART-03:** Mendukung penambahan/pengurangan kuantitas per item secara langsung; item otomatis terhapus jika kuantitas mencapai `0`.
* **FR-CART-04:** Menghitung total kuantitas dan subtotal dalam format mata uang Indonesia (`Rp XXX.XXX`).
* **FR-CART-05:** Menggunakan komponen *Toast* kustom (tidak pernah menggunakan `window.alert()` atau `window.confirm()`).

---

## 6. Spesifikasi Koreografi 3D & Aset

### 6.1 Tabel Koreografi Scroll (Desktop `>= 1024px`)
Transisi antar-fase wajib menggunakan interpolasi *damping/smoothstep* di dalam *render loop* (`useFrame` / `requestAnimationFrame`) agar gerakan bebas patah-patah.

| Fase Scroll (`0.00–1.00`) | Section | Posisi Group `(X, Y, Z)` | Rotasi Kemasan `(X, Y)` | Perilaku Elemen Pendukung |
| :--- | :--- | :--- | :--- | :--- |
| `0.00 – 0.20` | Hero | `(0.0, -0.15, 0.0)` | `(0.06, -0.18)` | Cangkir di kanan bawah kemasan; uap kopi naik pelan; biji kopi melayang tipis. |
| `0.20 – 0.45` | Origin | `(-1.78, -0.05, 0.35)` | `(0.10, 0.52)` | Orbit biji kopi melebar penuh (`1.38×`); *spotlight* geser ke kiri. |
| `0.45 – 0.70` | Tasting | `(1.55, 0.12, 1.05)` | `(0.42, -0.45)` | Kamera terasa lebih dekat; cangkir miring menonjolkan tekstur *crema*; 3 pin anotasi muncul. |
| `0.70 – 0.88` | Shop | `(-1.65, -0.10, 0.35)` | `(0.04, 0.22)` | Partikel biji kopi meredup; lampu *key light* menguat agar warna kemasan akurat; rotasi *drag* aktif penuh. |
| `0.88 – 1.00` | Footer | `(0.0, 3.60, -2.40)` | `(0.04, 1.40)` | Objek meluncur ke atas menjauh keluar *viewport*; uap dan *spotlight* memudar. |

### 6.2 Strategi Aset 3D (Produksi React Three Fiber)
* **Format Model:** `.glb` terkompresi **Draco** dengan target ukuran total `< 3 MB`.
* **Konversi JSX:** Menggunakan `npx gltfjsx model.glb --transform` untuk mendapatkan akses *mesh* terpisah (bodi pouch, label, *valve*, cangkir, *crema*).
* **Tekstur:** Format `.webp` resolusi maksimal `1024×1024` (label) dan `512×512` (*crema*), atau generator `CanvasTexture` prosedural untuk teks label dinamis.
* **Pencahayaan:** Menggunakan *studio HDRI / PMREM Environment Map* dikombinasikan 3-point lighting (*Key Light* hangat, *Copper Rim SpotLight*, *Soft Fill Light*) dengan `ACESFilmicToneMapping`.

---

## 7. Sistem Desain & Responsivitas (UI/UX Specs)

### 7.1 Design Tokens (Tailwind CSS)
* **Palet Warna:**
  * `espresso` (Background Utama): `#0E0C0B`
  * `roast` (Surface / Card / Drawer): `#181412`
  * `milk` (Teks Primer): `#F5EBE0`
  * `clay` (Teks Sekunder / Metadata): `#A3968B`
  * `crema` (Aksen Utama / CTA): `#C87D55`
  * `cremaLight` (Hover / Highlight): `#DFA17E`
  * `hairline` (Border Halus): `rgba(245, 235, 224, 0.12)`
* **Tipografi:**
  * **Display / Heading:** `Cormorant Garamond` (Serif Editorial)
  * **Body Copy:** `Inter` (Sans-Serif Geometris, `14px–16px`, *line-height* `1.6`)
  * **Technical / Labels / Price:** `JetBrains Mono` (Monospace, `10px–12px`, `uppercase`, *wide tracking*)

### 7.2 Strategi Responsif Mobile (`< 1024px`)
* **Vertical Split Layout:** Posisi X objek 3D dikunci di `0` (tengah) dan ditempatkan di `40%` area atas layar dengan skala diperkecil (`0.64–0.76`) serta `FOV: 50` agar tidak terpotong.
* **Keterbacaan Teks:** Kartu konten diletakkan di bagian bawah dengan *gradient backdrop scrim* (`transparent -> rgba(14,12,11,0.94)`).
* **Sentuhan & Scroll:** Area *drag* 3D menggunakan `touch-action: pan-y` sehingga usapan vertikal tetap menggulir halaman secara natural, sementara usapan horizontal memutar kemasan.
* **Optimasi GPU Mobile:** Batasi `devicePixelRatio` maksimal `1.5–1.75`.

---

## 8. Kebutuhan Non-Fungsional (Non-Functional Requirements)

1. **Performa Rendering React (R3F):**
   * Dilarang memanggil `useState` di dalam `useFrame`. Seluruh pembaruan posisi/rotasi/kamera wajib melalui mutasi `useRef`.
   * Wajib memanggil `dispose()` pada tekstur lama saat mengganti varian kemasan agar tidak terjadi *memory leak* GPU.
2. **Loading & Fallback:**
   * Menyediakan `<Loader />` atau *preloader* persentase saat mengunduh file `.glb` pada versi produksi.
   * Menyediakan *error boundary* / pesan ramah jika browser pengguna tidak mendukung WebGL.
3. **Aksesibilitas (Accessibility):**
   * Semua tombol ikon, pemilih kuantitas, dan titik navigasi samping wajib memiliki `aria-label` deskriptif.
   * Kontras teks utama (`#F5EBE0` di atas `#0E0C0B` / `#181412`) memenuhi standar WCAG AA (`> 12:1`).
   * Mendukung `prefers-reduced-motion` (mengurangi kecepatan orbit dan efek *float* jika diaktifkan pengguna).
4. **Kompatibilitas Browser:** Mendukung 2 versi terbaru Chrome, Safari (macOS & iOS), Firefox, dan Edge.

---

## 9. Kriteria Penerimaan (Acceptance Criteria)

- [ ] **AC-01:** Saat halaman digulir dari `0%` hingga `100%`, objek 3D berpindah dan berotasi secara kontinu tanpa *flicker* atau jeda antar-*section*.
- [ ] **AC-02:** Mengklik salah satu dari 5 titik pada *Side-Dot Rail* menggulir halaman dengan mulus ke *section* target, dan titik aktif serta *progress line* selalu sinkron dengan posisi *scroll*.
- [ ] **AC-03:** Mengklik varian `Dark`, `Light`, atau `Decaf` pada Section 4 langsung mengubah warna bodi kemasan 3D, aksen lipatan, tekstur label depan, judul produk, dan harga tanpa *reload*.
- [ ] **AC-04:** Pengguna dapat memutar objek 3D 360° dengan *mouse drag* maupun sentuhan jari pada zona *drag* tanpa merusak *scroll* halaman.
- [ ] **AC-05:** Pada Section 3 (Desktop), ketiga pin anotasi 3D muncul mulus di posisi yang akurat terhadap objek 3D dan menghilang saat keluar dari *section*.
- [ ] **AC-06:** Menambahkan produk ke keranjang memperbarui angka pada tombol `CART (n)`, menghitung subtotal dengan benar, serta memungkinkan ubah/hapus item di dalam *Cart Drawer*.
- [ ] **AC-07:** Pada *viewport* Mobile (`390×844px`), objek 3D tidak terpotong, teks tetap kontras di atas *scrim*, dan tidak ada *horizontal overflow* (`overflow-x: hidden`).

---

## 10. Roadmap Implementasi

| Fase | Lingkup Pekerjaan | Estimasi Deliverable |
| :--- | :--- | :--- |
| **Fase 1: Prototype & Visual Validation** | Prototipe HTML/Three.js prosedural, validasi koreografi *scroll*, *Side-Dot Rail*, dan alur *Configurator + Cart*. | Selesai (`kohi-roasters-3d.html`) |
| **Fase 2: React & Production 3D** | Migrasi ke React (Vite/Next.js) + R3F + Drei + Lenis, integrasi model `.glb` terkompresi Draco dari Blender, *Preloader*, dan QA lintas perangkat. | Production Frontend Build |
| **Fase 3: Commerce & Analytics** | Integrasi API katalog/stok, *payment gateway*, pelacakan *event analytics* (scroll depth & 3D interaction), serta optimasi SEO. | Live Launch v1.0 |