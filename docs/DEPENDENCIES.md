# Daftar Komponen dan Lisensi SIGANA

Disusun 13 Desember 2026 dari `package.json`, `package-lock.json`, dan berkas `package.json` tiap paket di `node_modules`. Kolom **Versi terpasang** adalah versi yang tercatat di proyek saat dokumen disusun; kolom **Rentang** adalah yang tertulis di `package.json`.

## 1. Komponen runtime (`dependencies`)

| Nama | Versi terpasang | Rentang | Kegunaan | Sumber | Lisensi |
|---|---|---|---|---|---|
| @fontsource-variable/archivo | 5.3.1 | ^5.3.1 | Fon judul (disertakan dalam aplikasi) | https://github.com/fontsource/font-files (`fonts/variable/archivo`); fon asli https://github.com/Omnibus-Type/Archivo | OFL-1.1 |
| @fontsource/atkinson-hyperlegible | 5.3.1 | ^5.3.1 | Fon teks (disertakan dalam aplikasi) | https://github.com/fontsource/font-files (`fonts/google/atkinson-hyperlegible`); hak cipta fon Braille Institute of America | OFL-1.1 |
| express | 4.22.3 | ^4.21.2 | Server perantara HTTP | https://github.com/expressjs/express | MIT |
| helmet | 8.3.1 | ^8.0.0 | Header keamanan dan CSP | https://github.com/helmetjs/helmet | MIT |
| leaflet | 1.9.4 | ^1.9.4 | Peta interaktif dan lapisan WMS | https://github.com/Leaflet/Leaflet | BSD-2-Clause |
| qrcode | 1.5.4 | ^1.5.4 | Membuat kode QR Kartu Darurat | https://github.com/soldair/node-qrcode | MIT |
| react | 19.3.1 | ^19.0.0 | Antarmuka pengguna | https://github.com/react/react | MIT |
| react-dom | 19.3.1 | ^19.0.0 | Render React ke peramban | https://github.com/react/react | MIT |
| sanitize-html | 2.18.2 | ^2.14.0 | Membersihkan HTML dari data MAGMA | https://github.com/apostrophecms/apostrophe (`packages/sanitize-html`) | MIT |

## 2. Komponen pengembangan dan build (`devDependencies`)

| Nama | Versi terpasang | Rentang | Kegunaan | Sumber | Lisensi |
|---|---|---|---|---|---|
| @types/express | 4.17.25 | ^4.17.21 | Tipe TypeScript | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT |
| @types/leaflet | 1.9.23 | ^1.9.14 | Tipe TypeScript | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT |
| @types/node | 22.20.8 | ^22.20.8 | Tipe TypeScript | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT |
| @types/qrcode | 1.5.6 | ^1.5.5 | Tipe TypeScript | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT |
| @types/react | 19.3.3 | ^19.0.1 | Tipe TypeScript | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT |
| @types/react-dom | 19.3.0 | ^19.0.2 | Tipe TypeScript | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT |
| @types/sanitize-html | 2.16.2 | ^2.13.0 | Tipe TypeScript | https://github.com/DefinitelyTyped/DefinitelyTyped | MIT |
| @vitejs/plugin-react | 4.7.0 | ^4.3.4 | Dukungan React di Vite | https://github.com/vitejs/vite-plugin-react | MIT |
| concurrently | 9.2.5 | ^9.1.0 | Menjalankan server dan klien bersamaan | https://github.com/open-cli-tools/concurrently | MIT |
| tsx | 4.23.15 | ^4.19.2 | Menjalankan TypeScript saat pengembangan | https://github.com/privatenumber/tsx | MIT |
| typescript | 5.9.3 | ^5.9.3 | Pemeriksaan tipe dan kompilasi server | https://github.com/microsoft/TypeScript | Apache-2.0 |
| vite | 6.4.6 | ^6.0.3 | Build klien | https://github.com/vitejs/vite | MIT |
| vite-plugin-pwa | 0.21.2 | ^0.21.1 | Mode tanpa internet (service worker) | https://github.com/vite-pwa/vite-plugin-pwa | MIT |
| vitest | 5.1.2 | ^5.1.2 | Uji otomatis | https://github.com/vitest-dev/vitest | MIT |

**Catatan:** `vite-plugin-pwa` memakai **Workbox** 7.4.1 (MIT, https://github.com/GoogleChrome/workbox). Sebagian kode Workbox ikut masuk ke hasil build klien (`sw.js` dan berkas pendukungnya), sehingga ikut berjalan di HP pengguna.

## 3. Penimpaan versi (`overrides`)

| Nama | Versi terpasang | Alasan | Sumber | Lisensi |
|---|---|---|---|---|
| glob | 15.0.3 | Menutup kerentanan pada dependensi turunan `workbox-build` | https://github.com/isaacs/node-glob | BlueOak-1.0.0 |
| htmlparser2 | 10.1.0 | Versi 12 hanya berbentuk ESM sehingga fungsi Vercel tidak bisa memuat `sanitize-html` | https://github.com/fb55/htmlparser2 | MIT |

## 4. Dependensi turunan (transitif)

Dihitung dari `package-lock.json` (pasangan nama dan versi unik). Daftar lengkapnya ada di `package-lock.json`.

| Lisensi | Runtime (121 paket) | Pengembangan (443 paket) |
|---|---|---|
| MIT | 101 | 403 |
| ISC | 10 | 11 |
| BSD-2-Clause | 6 | 9 |
| BSD-3-Clause | 2 | 4 |
| OFL-1.1 (fon) | 2 | 0 |
| Apache-2.0 | 0 | 8 |
| BlueOak-1.0.0 | 0 | 5 |
| CC-BY-4.0 (`caniuse-lite`, berkas data) | 0 | 1 |
| 0BSD (`tslib`) | 0 | 1 |
| MIT atau CC0-1.0 (`type-fest`) | 0 | 1 |

Tidak ada paket tanpa keterangan lisensi dan tidak ada lisensi proprietary.

## 5. Lingkungan jalan

| Komponen | Versi | Sumber | Lisensi |
|---|---|---|---|
| Node.js | 22.12 atau lebih baru (diuji dengan 22.18.0) | https://nodejs.org | MIT |
| npm | diuji dengan 10.9.3 | https://github.com/npm/cli | Artistic-2.0 |
| Image Docker `node:22-alpine` (opsional) | 22 | https://hub.docker.com/_/node | Node.js: MIT. Alpine Linux berisi paket dengan beragam lisensi sumber terbuka |

## 6. Data dan layanan pihak ketiga

### 6.1 Data MAGMA Indonesia: milik PVMBG

Data berikut **bukan** bagian dari kode SIGANA dan **tidak** dilisensikan ulang. Pemiliknya adalah **PVMBG, Badan Geologi, Kementerian ESDM**. Pemakaiannya mengikuti ketentuan MAGMA API Hackathon 2026 dan NDA peserta.

| Layanan | Kegunaan di SIGANA |
|---|---|
| `GET /api/v2/volcano/list` | Daftar dan lokasi gunung api |
| `GET /api/v2/volcano/var` | Tingkat aktivitas dan rekomendasi |
| `GET /api/v2/earthquake-tsunami` | Kajian gempa bumi dan potensi tsunami |
| `GET /api/v2/ground-movement` | Laporan gerakan tanah |
| `GET /api/public/geohazard/my-location` | Fakta kerawanan pada titik rumah |
| WMS `/api/public/geohazard/map-layer/wms` | Lapisan peta KRB gunung api, gerakan tanah, gempa bumi, dan tsunami |

Setiap layar kebencanaan warga mencantumkan `Sumber: MAGMA Indonesia, PVMBG`, waktu pembaruan, dan keterangan bahwa SIGANA bukan kanal peringatan resmi PVMBG.

### 6.2 Lainnya

| Komponen | Kegunaan | Sumber | Lisensi atau ketentuan |
|---|---|---|---|
| Data peta OpenStreetMap | Peta dasar | https://www.openstreetmap.org/copyright | ODbL 1.0, atribusi "© kontributor OpenStreetMap" |
| Vercel (paket Hobby) | Hosting demo daring | https://vercel.com | Ketentuan layanan Vercel; paket Hobby untuk pemakaian non-komersial |
| Server tile `tile.openstreetmap.org` | Gambar peta dasar | https://operations.osmfoundation.org/policies/tiles/ | Kebijakan penggunaan tile OSMF |
| Panduan kesiapsiagaan BNPB dan Permen ESDM 15/2011 | Dasar aturan Tas Siaga dan panduan tindakan | Lihat `RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md` | Rujukan isi, bukan komponen perangkat lunak |

Fon Archivo dan Atkinson Hyperlegible berasal dari dua paket Fontsource di bagian 1. Berkasnya disertakan dalam hasil build (tidak diambil dari CDN) di bawah SIL Open Font License 1.1; teks lisensi ada di berkas `LICENSE` tiap paket.
