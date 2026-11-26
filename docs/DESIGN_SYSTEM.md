# Design System — Dark Paper Cut 2.5D

Dokumen ini menjadi acuan visual tunggal untuk seluruh komponen SVG, tipografi, pencahayaan, dan tata letak **YouTube Shorts (1080×1920, 30fps)** pada proyek **Horror Shorts 2.5D**.

---

## 1. Filosofi Visual
- **Gaya:** *Dark Paper Cut Diorama* — lapisan siluet kertas gelap yang ditumpuk pada beberapa bidang kedalaman (*z-depth*) untuk menciptakan ilusi ruang 2.5D.
- **Teknologi Wajib:** Murni **SVG berlapis** + **CSS 3D transform** (`translate3d`, `scale`, `perspective`) + **`drop-shadow`**.
- **Larangan Visual/Teknis:**
  - **Dilarang** menggunakan Three.js / WebGL.
  - **Dilarang** menggunakan `backdrop-filter: blur(...)` berat.
  - Hindari efek blur SVG/CSS berlapis yang mahal secara komputasi agar preview lokal (RAM 8 GB) dan cloud render tetap cepat dan stabil.

---

## 2. Palet Warna (Dark Paper Cut)
Urutan warna dirancang dari latar terjauh (sedikit lebih terang/kebiruan atmosferik) menuju lapisan terdepan (paling gelap) untuk memperkuat persepsi kedalaman:

| Peran Layer / Elemen | Nama Token | Kode Hex | Penggunaan |
| --- | --- | --- | --- |
| Langit (Atas) | `skyTop` | `#08090C` | Gradient langit bagian atas / malam pekat |
| Langit (Bawah) | `skyBottom` | `#141923` | Gradient langit bagian cakrawala / bias kabut dingin |
| Background (BG) | `layerBg` | `#242B38` | Siluet terjauh (gunung, awan, pepohonan jauh, gedung jauh) |
| Midground (Mid) | `layerMid` | `#151A22` | Elemen utama adegan (rumah tua, jalan, pohon sedang, subjek) |
| Foreground (FG) | `layerFg` | `#07080B` | Bingkai terdepan (ranting, jendela, rumput, siluet dekat kamera) |
| Teks Utama | `textPrimary` | `#E5E7EB` | Judul, narasi, dan subtitle utama (kontras tinggi, tidak menyilaukan) |
| Aksen Horor | `accentHorror` | `#DC2626` | Sorotan kata kunci mencekam, mata menyala, noda darah, peringatan |

### Gradient Langit Standar
```css
background: linear-gradient(180deg, #08090C 0%, #141923 100%);
```

---

## 3. Kedalaman 2.5D & Bayangan Kertas
Untuk menghasilkan efek potongan kertas bertumpuk yang tajam dan dramatis:
- **Drop Shadow Wajib antar-lapisan:**
  ```css
  filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.85));
  ```
- **Hierarki Lapisan (Z-Depth & Paralaks):**
  1. **Sky Layer** (`#08090C` → `#141923`) — hampir statis, perpindahan paralaks minimal.
  2. **BG Layer** (`#242B38`) — kecepatan paralaks lambat (mis. 0.25x–0.4x).
  3. **Mid Layer** (`#151A22`) — bidang fokus utama (kecepatan paralaks 1.0x).
  4. **FG Layer** (`#07080B`) — bingkai terdekat kamera, kecepatan paralaks paling cepat (mis. 1.4x–1.8x) dengan `scale` sedikit membesar saat kamera *push-in*.
- **Transformasi Kamera:** Gunakan `perspective(...)` pada wadah utama dan `transform: translate3d(x, y, z) scale(s)` pada masing-masing layer agar animasi mulus dan konsisten di tiap frame Remotion.

---

## 4. Tipografi
Font dimuat secara lokal/terdeterminasi menggunakan `@remotion/google-fonts` agar hasil render identik di lokal maupun GitHub Actions.

### A. Judul Episode / Babak (*Title*)
- **Font:** `Cinzel`
- **Ukuran:** `76px – 96px`
- **Warna:** `#E5E7EB` (dapat dipadukan dengan kata aksen `#DC2626`)
- **Karakter:** Kapital / semi-kapital dengan *letter-spacing* sedikit renggang (`0.04em – 0.08em`) dan bayangan teks gelap agar tetap terbaca jelas di atas siluet kertas.

### B. Subtitle Narasi (*Captions*)
- **Font:** `Plus Jakarta Sans`
- **Ketebalan:** **Bold (`700`)** atau **ExtraBold (`800`)**
- **Ukuran:** `54px – 62px`
- **Batas Panjang Teks:** **Maksimal 3–4 kata per layar** agar ritme pembacaan cepat, dramatis, dan tidak memenuhi layar vertikal.
- **Warna:** `#E5E7EB` untuk teks standar, `#DC2626` untuk kata kunci horor / *twist* (emphasis).
- **Keterbacaan:** Beri `text-shadow` gelap atau `drop-shadow` tajam tanpa kotak `backdrop-filter` blur berat.

---

## 5. YouTube Shorts Safe-Zone (1080 × 1920 px)
Seluruh teks judul, subtitle, dan elemen visual penting **wajib** berada di dalam area aman agar tidak tertutup antarmuka (UI) YouTube Shorts:

| Sisi | Jarak Minimum Terlarang | Koordinat Aman (px) | Alasan UI YouTube Shorts |
| --- | --- | --- | --- |
| **Atas (Top)** | `>= 220px` | `y >= 220` | Status bar ponsel, tombol pencarian & kamera Shorts |
| **Bawah (Bottom)** | `>= 380px` | `y <= 1540` | Judul video, nama channel, tombol Subscribe, dan navigasi bawah |
| **Kanan (Right)** | `>= 150px` | `x <= 930` | Deretan ikon Like, Dislike, Comment, Share, dan piringan audio |
| **Kiri (Left)** | `>= 48px` *(rekomendasi)* | `x >= 48` | Margin napas agar teks tidak menempel tepi layar |

### Diagram Zona Aman (1080 × 1920)
```text
+------------------------------------------+  y = 0
|           TOP UNSAFE (>= 220px)          |
+------------------------------------------+  y = 220
|  |                                 |     |
|  |         SAFE CONTENT AREA       |  R  |
|  |       x: 48..930 (lebar 882px)  |  I  |
|  |      y: 220..1540 (tinggi 1320) |  G  |
|  |                                 |  H  |
|  |   (Judul & Subtitle diletakkan  |  T  |
|  |     sepenuhnya di area ini)     |>=150|
+------------------------------------------+  y = 1540
|                                          |
|          BOTTOM UNSAFE (>= 380px)        |
|                                          |
+------------------------------------------+  y = 1920
```

---

## 6. Checklist Kepatuhan Desain
Sebelum komponen atau episode baru disetujui:
- [ ] Seluruh warna mengacu pada palet Dark Paper Cut di `src/design/`.
- [ ] Setiap layer kertas menggunakan `drop-shadow(0 12px 24px rgba(0,0,0,0.85))`.
- [ ] Tidak ada Three.js, WebGL, atau `backdrop-filter: blur(...)` berat.
- [ ] Judul memakai `Cinzel` (`76–96px`), subtitle memakai `Plus Jakarta Sans` Bold/ExtraBold (`54–62px`).
- [ ] Setiap layar subtitle berisi maksimal 3–4 kata.
- [ ] Seluruh teks & focal point berada di dalam Safe-Zone (`top >= 220px`, `bottom >= 380px`, `right >= 150px`).
