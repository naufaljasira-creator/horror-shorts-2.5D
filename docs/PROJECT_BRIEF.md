# Project Brief — Horror Shorts 2.5D (Dark Paper Cut)

## 1. Konsep Channel
Proyek ini membangun pipeline produksi otomatis untuk konten **YouTube Shorts** motion graphics **2.5D** bergaya **Dark Paper Cut** yang mengangkat tiga pilar cerita horor utama:
- **Riddle Horror** — Teka-teki singkat dengan *twist* mengerikan di akhir cerita.
- **Creepypasta** — Kisah horor fiksi internet yang atmosferik dan menegangkan.
- **Urban Legend Indonesia** — Cerita rakyat urban dan mitos lokal Indonesia yang dikemas secara modern, gelap, dan sinematik.

---

## 2. Spesifikasi Format Video
| Parameter | Nilai |
| --- | --- |
| Rasio Aspek | **9:16** (Vertikal / YouTube Shorts) |
| Resolusi | **1080 × 1920 px** |
| Frame Rate | **30 fps** |
| Gaya Visual | **Dark Paper Cut 2.5D** (SVG berlapis + CSS 3D Transform + `drop-shadow`) |
| Target Durasi | **90–180 detik** (1,5–3 menit, YouTube Shorts *long-form storytelling*) |

---

## 3. Batasan Teknis & Performa Perangkat
- **Tanpa WebGL / Three.js:** Tidak menggunakan Three.js, React Three Fiber, atau WebGL. Kedalaman 2.5D dibangun murni dari **SVG berlapis** + **CSS 3D transform** (`translate3d`, `scale`, `perspective`) + **`drop-shadow`**.
- **Tanpa Blur Berat:** Tidak menggunakan CSS `backdrop-filter: blur(...)` berat yang membebani CPU/RAM saat rendering.
- **Ramah Perangkat Lokal (Windows 10, RAM 8 GB, tanpa GPU dedikasi):** Pengembangan lokal difokuskan pada authoring kode, komposisi, dan pratinjau ringan. **Render MP4 1080p tidak dijalankan secara lokal** guna mencegah laptop hang.

---

## 4. Arsitektur Modular Berbasis `story.json`
Proyek dirancang agar produksi episode baru cukup dengan menyiapkan data narasi dan konfigurasi adegan tanpa menulis ulang mesin animasi:

- **`src/episodes/epXX/story.json`**
  Sumber kebenaran (*single source of truth*) setiap episode, mencakup metadata episode, daftar adegan (*scenes*), durasi/timing berbasis frame atau timestamp audio, teks subtitle (maks. 3–4 kata per layar), pemilihan layer latar/tengah/depan, pergerakan kamera 2.5D, serta trigger SFX.
- **`src/design/`**
  Token desain terpusat (palet warna Dark Paper Cut, tipografi, bayangan, serta konstanta YouTube Shorts Safe-Zone).
- **`src/components/core/`**
  Komponen mesin inti yang dipakai ulang lintas episode (kamera 2.5D/paralaks, renderer subtitle, transisi antar-adegan, atmosfer partikel/vignette ringan, serta pemutar audio tersinkronisasi).
- **`src/components/layers/`**
  Pustaka elemen visual SVG berlapis (langit, siluet pepohonan, bangunan, kabut vektor, karakter/sosok siluet, bingkai foreground) yang dapat dikombinasikan oleh `story.json`.

---

## 5. Pipeline Audio: Custom Voiceover (`.wav`) & Draft TTS (`edge-tts` + FFmpeg)
Proyek mendukung dua jalur narasi yang sama-sama otomatis menghitung `timings.json`:
1. **Custom Human Voiceover (Utama / Produksi):**
   - Simpan 1 file rekaman penuh di `public/audio/episodes/epXX/custom/narration.wav` dengan jeda hening ~1,5 detik di setiap pergantian adegan (atau definisikan titik potong presisi di `cuts.json`).
   - Skrip `scripts/generate_audio.py --episode epXX --source custom-full` otomatis mendeteksi jeda via FFmpeg `silencedetect`, memotong audio per scene, menormalisasi loudness (opsional efek horor tipis via `--fx horror`), lalu menghitung ulang durasi tiap scene di `timings.json`.
   - Seluruh animasi visual pada komposisi Remotion bersifat proporsional terhadap `audioDurationFrames` sehingga langsung tersinkronisasi otomatis.
2. **Draft / Fallback TTS (`edge-tts`):**
   - Untuk pratinjau cepat sebelum rekaman suara asli dibuat, skrip dapat dijalankan dengan `--source tts` memakai Microsoft Edge Neural TTS (`edge-tts`) + pengolahan pitch/reverb FFmpeg.
3. **Penyimpanan Aset Audio:**
   - `public/audio/sfx/` — Efek suara (*sound effects*) dan ambience horor yang dapat dipakai ulang antar episode.
   - `public/audio/episodes/epXX/custom/` — File rekaman `.wav` mentah buatan kreator (`narration.wav`).
   - `public/audio/episodes/epXX/` — File audio per scene hasil pemotongan/normalisasi siap pakai Remotion.

---

## 6. Cloud Rendering via GitHub Actions
Seluruh proses rendering final **MP4 1080×1920 @ 30fps** dialihkan ke cloud menggunakan **GitHub Actions** (`.github/workflows/`):
- **Pemicu (*Trigger*):** Manual (`workflow_dispatch`) dengan parameter ID episode (mis. `ep01`) atau otomatis berdasarkan tag/branch tertentu.
- **Alur Kerja Cloud Runner:**
  1. Checkout repository dan setup Node.js (+ cache `node_modules` & browser Chromium milik Remotion).
  2. Instalasi dependensi dengan versi paket `@remotion/*` yang terkunci presisi (*exact match*).
  3. Menjalankan `npx remotion render` untuk komposisi episode yang dipilih.
  4. Mengunggah file MP4 final sebagai **GitHub Actions Artifact** agar dapat langsung diunduh dan dipublikasikan ke YouTube Shorts.

---

## 7. Struktur Direktori Utama
```text
.github/workflows/       # Pipeline CI/CD & cloud rendering Remotion
docs/                    # Dokumentasi proyek & sistem desain
scripts/                 # Skrip Python (edge-tts, FFmpeg, helper sinkronisasi)
public/
  audio/
    sfx/                 # SFX & ambience bersama
    episodes/
      ep01/              # Narasi & aset audio episode 01
src/
  design/                # Token warna, tipografi, safe-zone, dan konstanta gaya
  components/
    core/                # Mesin kamera 2.5D, subtitle, transisi, audio sync
    layers/              # Aset & komponen SVG berlapis (BG, Mid, FG)
  episodes/
    ep01/                # Data story.json & komposisi episode 01
```
