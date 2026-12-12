# Referensi Resmi MAGMA Open API V2 (Khusus Kebutuhan SIGANA)

Dokumen ini merangkum bagian-bagian penting dari dokumentasi publik **MAGMA Open API V2** (`https://documenter.getpostman.com/view/8106830/2sBY4Mu1rW#intro`, penerbit: PVMBG / Badan Geologi Kementerian ESDM) agar tim pengembang dapat langsung membangun **Siaga Bencana (SIGANA)** tanpa perlu menebak-nebak nama kolom data atau melanggar batas kuota.

> **Penting:** Dokumen ini **tidak** menyimpan kunci akses rahasia (`app_id`, `secret_key`, maupun `token`). Seluruh nilai rahasia wajib dimasukkan lewat berkas `.env` lokal dan tidak boleh pernah dikirim ke GitHub.

---

## 1. Alamat Dasar, Cara Masuk, & Batas Kuota Resmi

* **Alamat Dasar (Base URL):** `https://vsi.esdm.go.id/data`
* **Pembagian Izin Akses:**
  - Jalur `/api/v2/**` (**wajib** menyertakan header `Authorization: Bearer {token}`).
  - Jalur publik `/api/public/geohazard/**` (**tidak perlu** token).
* **Batas Kuota Ketat (Wajib Dipatuhi Server Perantara):**
  1. **Masuk / Login (`POST /api/login/stakeholder`):**
     - Maksimal **1 kali berhasil per jam** per `app_id`.
     - Maksimal **10 kali gagal per jam** per `app_id` (jika lewat 10 kali, panggilan berikutnya — termasuk yang benar — ditolak `429` sampai waktu `Retry-After` selesai).
     - Tiket masuk (`token`) berlaku panjang sampai dinonaktifkan setelah lomba (`expired_at` berakhir pukul `00:00 UTC` / `07:00 WIB` sehari setelah tanggal pada `expired_at`). **Karena itu, simpan `MAGMA_ACCESS_TOKEN` di pengaturan aman `.env` sebagai tiket utama**, dan panggil fungsi login hanya sebagai cadangan dengan pengunci tunggal + jeda 65 menit bila token kosong atau ditolak `401`.
  2. **Layanan Data Utama (`/api/v2/**`):**
     - Maksimal **60 permintaan per menit** dan **5.000 permintaan per hari** per `app_id` (diulang pukul `00:00 UTC` / `07:00 WIB`).
     - Jika melewati batas, server MAGMA membalas `429` dengan header `Retry-After` (detik).
  3. **Layanan Cek Lokasi Publik (`/api/public/geohazard/my-location`):**
     - Maksimal **60 permintaan per detik** per alamat IP pemanggil.
  4. **Aturan Kebersihan & Penambahan Pembaca (`hit`):**
     - Memanggil layanan rincian tertentu (seperti `/ground-movement/:id`) ikut menaikkan penghitung pembaca asli (`hit`) di situs MAGMA. Gunakan data daftar (`/ground-movement`) dan simpan sementara di server perantara agar tidak memengaruhi angka kunjungan situs resmi.
     - Jangan pernah menyertakan `app_id` dan `secret_key` pada catatan error atau log server.

---

## 2. Daftar Layanan Resmi yang Dipakai SIGANA

SIGANA hanya memakai **1 layanan login cadangan + 5 layanan data JSON + 1 layanan gambar peta langsung** berikut ini:

### A. Login Cadangan — `POST /api/login/stakeholder`
* **Cara Panggil:** Kirim `app_id` dan `secret_key` sebagai parameter query:
  `POST https://vsi.esdm.go.id/data/api/login/stakeholder?app_id=...&secret_key=...`
* **Isi Balasan Sukses (`200 OK`):**
  - `token` (teks Bearer JWT)
  - `type` (`"Bearer"`)
  - `days_remaining` (angka sisa hari berlaku)
  - `expired_at` (contoh `"2028-04-09 00:00:00"` — habis pukul `00:00 UTC` / `07:00 WIB` keesokan harinya)
* **Kesalahan Umum:** `401` (kredensial salah/tidak cocok), `403` (`app_id` nonaktif/kedaluwarsa), `429` (melewati batas 1x/jam — hormati header `Retry-After`).

### B. Cek Kerawanan 4 Bencana di Titik Rumah — `GET /api/public/geohazard/my-location`
* **Izin:** Publik (tanpa token).
* **Parameter Wajib:** `lat` (rentang Indonesia `-11.5` s.d. `6.5`) dan `lng` (rentang Indonesia `94.5` s.d. `141.5`). Di SIGANA, bulatkan ke **3 angka desimal** (`Math.round(v * 1000) / 1000`, sel `~110 m`) untuk kunci simpan sementara 6 jam.
* **Kolom Penting pada Balasan (`data`):**
  - `provinsi`, `kab_kota` (nama daerah resmi)
  - `volcano`: `{ namobj, indga, remark }` atau `null` *(Catatan: `indga` adalah skala KRB `1–3`, **berbeda** dengan tingkat aktivitas gunung api `1–4`)*
  - `volcano_advisory`: `{ indga: 0, remark }` atau `null`
  - `ground_movement`: `{ unsur, keterangan, wilayah, zona }` atau `null`
  - `earthquake`: `{ kelas, namobj }` (rentang MMI) atau `null`
  - `tsunami`: `{ unsur, wilayah, tahun }` atau `null`
* **Aturan Tampilan Wajib:** Jika salah satu kolom di atas bernilai `null`, artinya titik tersebut berada di luar zona terpetakan — tampilkan *"Tidak termasuk zona terpetakan — bukan jaminan bebas bahaya"*, **jangan pernah** menulis *"Aman"*. Bedakan juga antara `null` (sukses dicek) dan gagal panggil jaringan.

### C. Daftar Gunung Api Aktif — `GET /api/v2/volcano/list`
* **Izin:** Wajib `Bearer {token}`. Simpan sementara **6 jam**.
* **Bentuk Balasan:** Daftar datar (array langsung tanpa halaman) berisi objek dengan kolom penting:
  - `ga_code` (kode gunung api, misal `"KRA"`, kunci penggabung ke `/volcano/var`)
  - `smithsonian_id`, `ga_nama_gapi`, `ga_kab_gapi`, `ga_prov_gapi`, `ga_elev_gapi`
  - `ga_lat_gapi`, `ga_lon_gapi` (dipakai menghitung jarak garis lurus dari rumah warga; ambang dekat: `<= 30 km`)
  - `ga_status` (`1`–`4`), `has_vona`, `url`, `since`

### D. Laporan Aktivitas & Rekomendasi Gunung Api — `GET /api/v2/volcano/var`
* **Izin:** Wajib `Bearer {token}`. Simpan sementara **10 menit**.
* **Bentuk Balasan:** Daftar datar berisi laporan aktivitas terbaru setiap gunung api:
  - `gunung_api`: `{ code, nama, deskripsi, elevation, koordinat: { latitude, longitude }, status }` (`1`–`4`: Level I Normal s.d. Level IV Awas)
  - `laporan_terakhir`: `{ noticenumber, tanggal, dibuat_oleh, visual: { deskripsi, lainnya, foto }, klimatologi, gempa, rekomendasi }`
  - `url`
* **Aturan Penting:** Tampilkan `status` dan teks `rekomendasi` persis seperti dari PVMBG (jika mengandung format HTML, bersihkan dengan `sanitize-html`). Perhatikan `laporan_terakhir.tanggal` berformat `YYYY-MM-DD` (tanpa informasi jam terpisah).

### E. Laporan Gerakan Tanah (Tanah Longsor) — `GET /api/v2/ground-movement`
* **Izin:** Wajib `Bearer {token}`. Simpan sementara **10 menit**.
* **Bentuk Balasan:** Halaman 1 (15 laporan nasional terbaru; jangan menarik banyak halaman sekaligus).
* **Kolom Penting tiap laporan:**
  - `id`, `judul`, `pelapor`, `url`
  - `latitude`, `longitude` (dipakai menghitung jarak dari rumah; ambang dekat: `<= 150 km`)
  - `provinsi`, `kabupaten_kota`, `kecamatan`, `kelurahan`
  - `deskripsi` (potongan teks datar maksimal 300 karakter), `kerentanan`
  - `rekomendasi` (teks 300 karakter atau `null` jika masih dievaluasi)
  - `local_datetime`, `updated_at`, `time_zone` (`WIB` / `WITA` / `WIT`), `iso_datetime`
* **Catatan:** Gunakan daftar ini + tautan `url` ke situs resmi MAGMA; jangan otomatis memanggil `/ground-movement/:id` karena menaikkan `hit` dan balasan rincian tidak mengulang `latitude`/`longitude`.

### F. Kajian Gempa Bumi & Penanda Potensi Tsunami — `GET /api/v2/earthquake-tsunami`
* **Izin:** Wajib `Bearer {token}`. Simpan sementara **10 menit**.
* **Bentuk Balasan:** Halaman 1 (15 kajian nasional terbaru untuk gempa dirasakan atau berkekuatan `> 5.0`).
* **Kolom Penting tiap kajian:**
  - `id`, `judul`, `url`
  - `latitude`, `longitude` (dipakai menghitung jarak dari rumah; ambang dekat: `<= 150 km`)
  - `magnitude`, `kedalaman` (km), `lokasi`, `kota_terdekat`, `intensitas` (skala MMI atau `null`)
  - `berpotensi_tsunami` (`true` / `false`)
  - `deskripsi` (HTML — wajib disaring `sanitize-html`), `rekomendasi` (HTML — wajib disaring `sanitize-html`)
  - `date`, `local_datetime`, `time_zone` (WIB)

### G. Lapisan Gambar Peta Kawasan Rawan — `GET /api/public/geohazard/map-layer/wms`
* **Izin:** Publik (tanpa token). Dipanggil langsung oleh peta Leaflet di peramban warga (hanya saat online; jangan disimpan offline massal).
* **Parameter Wajib WMS:**
  - `service=WMS`, `request=GetMap`, `version=1.1.1` (**wajib**), `tiled=true` (**wajib**), `format=image/png`, `transparent=true`
  - `GetCapabilities` dinonaktifkan oleh PVMBG, jadi nama lapisan ditulis eksplisit dan diaktifkan **1 lapisan per waktu** dengan `updateWhenIdle: true` dan `keepBuffer: 0`:
    - Gunung Api: `pmbgi:KRB_GA_2023_KSP` (atau `pmbgi:ga_rek`)
    - Gerakan Tanah / Longsor: `pmbgi:zkgt_indonesia`
    - Gempa Bumi: `pmbgi:krb_gempa_bumi_indonesia`
    - Tsunami: `pmbgi:krb_tsunami_indonesia` (atau `pmbgi:peta_potensi_tsunami_indonesia`)

---

## 3. Layanan MAGMA yang Sengaja TIDAK Dipakai SIGANA

1. **`/api/v2/area/provinces`, `/cities`, `/districts`:** Hanya mengirim `{ id, name }` tanpa titik koordinat peta, sehingga tidak bisa dipakai langsung untuk memanggil `my-location`. Warga tanpa GPS cukup mengetuk titik rumah di peta Leaflet atau memakai 3 lokasi contoh nyata.
2. **`/api/v2/volcano/ven/latest`:** Hanya mengembalikan 1 kejadian letusan terbaru tingkat nasional; status & rekomendasi seluruh gunung api sudah lengkap di `/api/v2/volcano/var`.
3. **Peringatan Tsunami Seketika:** MAGMA Open API V2 memang **tidak memiliki** saluran peringatan dini tsunami seketika yang berdiri sendiri (tsunami dicakup lewat `data.tsunami` pada `my-location`, peta WMS `pmbgi:krb_tsunami_indonesia`, dan penanda `berpotensi_tsunami` di kajian gempa).

---

## Glosarium (Penjelasan Istilah dengan Bahasa Sederhana)

* **Bearer Token (`MAGMA_ACCESS_TOKEN`):** Kode izin berbentuk huruf/angka panjang yang dikirimkan ke server MAGMA di setiap permintaan data sebagai tanda pengenal aplikasi yang sah.
* **Parameter Query (`?lat=...&lng=...`):** Informasi tambahan yang ditempelkan di belakang alamat situs (setelah tanda tanya) untuk memberi tahu lokasi atau kunci akses yang diminta.
* **Nilai Kosong (`null`):** Penanda dari server MAGMA bahwa pada titik koordinat rumah warga tersebut belum/tidak ada data zona bahaya terpetakan (bukan berarti lokasi pasti aman dari bencana).
* **Skala MMI & Magnitudo:** Magnitudo mengukur besar energi gempa di pusatnya; MMI mengukur seberapa kuat guncangan gempa dirasakan di permukaan tempat warga berada.
* **Penghitung Kunjungan (`hit`):** Angka jumlah pembaca yang tercatat di sistem resmi MAGMA setiap kali rincian sebuah laporan dibuka.
* **Sanitasi HTML (`sanitize-html`):** Penyaring teks di server yang membuang kode berbahaya dari teks laporan MAGMA yang berformat halaman web sebelum ditampilkan ke layar warga.
