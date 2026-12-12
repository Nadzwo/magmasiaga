# Konteks Utama Proyek — MAGMA API Hackathon 2026

Dokumen acuan utama: `C:\Users\M S I\Downloads\Peraturan_MAGMA_API_Hack_2026.docx.txt`.

## Prinsip kerja proyek

- Ini adalah proyek sprint dengan waktu pengerjaan efektif 3 hari.
- Prioritaskan sistem yang sederhana, cepat dibangun, stabil, mudah dipahami, dan mudah didemonstrasikan.
- Hindari kompleksitas yang tidak memberi nilai langsung terhadap tema Geological Disaster Resilience.
- Setiap ide dan keputusan teknis harus dinilai terhadap peraturan MAGMA API Hackathon 2026.
- Jika ide keluar dari batas peraturan, hentikan atau koreksi secara tegas dan jelaskan ketentuan yang relevan.
- Fokus pada value pengguna, pemanfaatan API MAGMA yang nyata, keamanan, akurasi informasi, dan kelengkapan demo/dokumentasi.

## Batasan yang selalu berlaku

- API MAGMA harus digunakan sebagai sumber data atau komponen utama.
- Secret Key dan token hanya di backend melalui environment variable; jangan pernah masuk kode, client-side, atau repository publik.
- Terapkan cache dan jangan polling dengan interval kurang dari 3 detik; login maksimal 1 kali per jam per kredensial.
- Informasi kebencanaan harus mencantumkan sumber `MAGMA Indonesia, PVMBG`, waktu pembaruan, dan disclaimer bahwa aplikasi bukan kanal peringatan resmi PVMBG.
- Jangan mengubah, memprediksi, atau menyajikan ulang status resmi MAGMA secara menyesatkan.
- Gunakan komponen perangkat lunak dengan lisensi yang jelas dan dokumentasikan nama, versi, sumber, serta lisensinya.
- Sertakan validasi input, HTTPS untuk demo daring, `.env.example`, dan pemindaian dependensi.
- Dokumentasikan penggunaan asisten AI bila digunakan.

## Konteks tambahan dari NDA dan Klinik MAGMA 10 Desember 2026

Dokumen sumber tersimpan langsung di folder utama proyek: `NDA_hackathon2026.pdf` dan `Klinik MAGMA Api Hackathon 2026.zip`. Salinan asalnya berada di folder Downloads.

### NDA

- NDA mengatur bahwa informasi yang tidak dinyatakan tertulis sebagai informasi publik dianggap rahasia.
- Kredensial, data teknis sensitif, dokumen, gambar, dan informasi internal harus dijaga kerahasiaannya.
- Informasi rahasia hanya boleh digunakan untuk tujuan mengikuti MAGMA API Hack 2026.
- Dilarang mengungkapkan informasi rahasia tanpa persetujuan tertulis PVMBG.
- Kesalahan pengiriman informasi rahasia wajib dilaporkan secara tertulis dalam 2 x 24 jam.
- Setelah perjanjian berakhir atau diminta tertulis, informasi rahasia dan salinannya wajib dimusnahkan dalam 7 hari kalender.
- Ringkasan ini sengaja tidak menyimpan App ID, Secret Key, token, password, tautan akses privat, atau data pribadi peserta.

### Klarifikasi panitia di grup klinik

Klarifikasi berikut berasal dari percakapan grup dan menjadi konteks operasional tambahan; jika bertentangan dengan dokumen resmi atau dokumentasi API, ikuti ketentuan resmi dan minta konfirmasi panitia.

- Ide boleh dipivot dari abstrak awal pendaftaran.
- Penggunaan Git sebagai version control diwajibkan; folder Git/riwayat commit diserahkan bersama source code agar perkembangan aplikasi dapat dibaca.
- Source code, dokumentasi source code, dan video demonstrasi singkat yang mudah dipahami pengguna awam wajib disiapkan.
- Batas pengumpulan yang disampaikan panitia di grup: 13 Desember 2026 pukul 23:59 WIB. Produk akhir perlu mudah diakses panitia dan perlu dideploy untuk penilaian fungsionalitas. PVMBG tidak menyediakan hosting/deployment.
- Akses kredensial API diberikan setelah submit NDA dan dikirim melalui email peserta; akses API hanya diberikan selama event berlangsung.
- Backend dan database milik tim diperbolehkan selama aplikasi menggunakan data API MAGMA.
- Sumber data atau teknologi pihak ketiga boleh digunakan sebagai pelengkap sepanjang mematuhi lisensi dan persyaratan penyedianya. Hasil akhir, termasuk runtime, harus memakai komponen open source atau memiliki alternatif open source yang jelas; komponen proprietary perlu dijelaskan dan dibenarkan sesuai arahan panitia.
- Basemap OpenStreetMap diperbolehkan.
- Informasi turunan/pengolahan diperbolehkan selama tidak mengubah informasi atau makna data MAGMA dan diberi label yang jelas bila bukan informasi resmi PVMBG.
- Data riwayat kejadian yang bersifat fakta boleh dijadikan bahan model/analisis. Data bahaya atau kerentanan seperti KRB, ZKGT, dan peta potensi tidak boleh diprediksi ulang karena dapat berbeda dari data PVMBG.
- Layer WMS yang disebut panitia untuk workspace `pmbgi` meliputi `KRB_GA_2023_KSP`, `ga_rek`, `zkgt_indonesia`, `krb_gempa_bumi_indonesia`, `krb_tsunami_indonesia`, `peta_potensi_tsunami_indonesia`, dan pola `prakiraan_{year}_{month}`. Jangan menganggap daftar ini lengkap tanpa dokumentasi terbaru.
- Endpoint WMS publik yang disebut panitia: `https://vsi.esdm.go.id/data/api/public/geohazard/map-layer/wms`. Untuk render layer peta dapat dipanggil langsung dari Leaflet tanpa bearer token, menggunakan nama layer lengkap dengan workspace. Layanan yang disebut aktif: `GetMap`, `GetFeatureInfo`, dan `GetLegendGraphic`; `GetCapabilities` dan layer di luar yang diizinkan dapat ditolak.
- WMS tetap harus digunakan wajar: cache, tidak melakukan polling agresif, tidak menarik tile massal, dan menampilkan sumber `MAGMA Indonesia, PVMBG`, waktu pembaruan, serta disclaimer aplikasi bukan kanal peringatan resmi PVMBG.
- Terjemahan laporan aktivitas dan rekomendasi keselamatan ke bahasa lain diperbolehkan.

### Dampak terhadap strategi produk

- Kita dapat membuat backend/database sendiri dan menambahkan fitur kesiapsiagaan, edukasi, pencarian, ringkasan, atau koordinasi sederhana.
- Kita dapat memakai layer peta MAGMA dan basemap OpenStreetMap, tetapi jangan membangun prediksi baru atas zona bahaya atau kerentanan.
- MVP tetap harus berfokus pada penerjemahan informasi resmi MAGMA menjadi pemahaman dan tindakan kesiapsiagaan, bukan sistem prediksi atau otoritas evakuasi.

## Prioritas penilaian

Relevansi/dampak 25%, inovasi 20%, integrasi API MAGMA 20%, fungsionalitas/kualitas teknis 20%, dan keberlanjutan 15%.

## Ide awal tim

Ide utama dari Stefanie: dashboard komunikasi dan kesiapsiagaan bencana berbasis peta Indonesia yang menampilkan gunung api dan tingkat aktivitas dari MAGMA, peringatan berbasis informasi resmi, panduan kesiapsiagaan untuk warga di sekitar level aktivitas tinggi, serta koordinasi awal bagi pengungsi, fasilitas kesehatan, pemerintah/relawan, dan penyedia kebutuhan seperti masker. Ide ini harus dipersempit menjadi MVP sprint 3 hari dan tidak boleh menghasilkan prediksi radius aman, prakiraan arah abu, atau status peringatan resmi yang tidak disediakan oleh sumber resmi.
