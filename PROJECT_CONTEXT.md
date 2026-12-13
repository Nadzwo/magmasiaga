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

## Dampak terhadap strategi produk

- Kita dapat membuat backend/database sendiri dan menambahkan fitur kesiapsiagaan, edukasi, pencarian, ringkasan, atau koordinasi sederhana.
- Kita dapat memakai layer peta MAGMA dan basemap OpenStreetMap, tetapi jangan membangun prediksi baru atas zona bahaya atau kerentanan.
- MVP tetap harus berfokus pada penerjemahan informasi resmi MAGMA menjadi pemahaman dan tindakan kesiapsiagaan, bukan sistem prediksi atau otoritas evakuasi.

## Prioritas penilaian

Relevansi/dampak 25%, inovasi 20%, integrasi API MAGMA 20%, fungsionalitas/kualitas teknis 20%, dan keberlanjutan 15%.

## Ide awal tim

Ide utama dari Stefanie: dashboard komunikasi dan kesiapsiagaan bencana berbasis peta Indonesia yang menampilkan gunung api dan tingkat aktivitas dari MAGMA, peringatan berbasis informasi resmi, panduan kesiapsiagaan untuk warga di sekitar level aktivitas tinggi, serta koordinasi awal bagi pengungsi, fasilitas kesehatan, pemerintah/relawan, dan penyedia kebutuhan seperti masker. Ide ini harus dipersempit menjadi MVP sprint 3 hari dan tidak boleh menghasilkan prediksi radius aman, prakiraan arah abu, atau status peringatan resmi yang tidak disediakan oleh sumber resmi.
