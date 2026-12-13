# Naskah Video Demo SIGANA (90 detik)

Untuk penonton awam. Format tegak (layar HP), suara narasi ditambah teks di layar.

## Persiapan sebelum merekam

1. Buka aplikasi dari alamat HTTPS hasil pemasangan, atau `http://localhost:3000` setelah `npm run build` dan `npm start`. Jangan merekam dari `npm run dev`, karena mode tanpa internet tidak aktif di sana.
2. Buka aplikasi sekali saat online, lalu muat ulang, agar tersimpan untuk dipakai tanpa internet.
3. Isi profil fiktif di menu **Tas Siaga** (tombol + dan −): 4 anggota keluarga, 1 balita, 1 lansia, obat rutin "Contoh: obat hipertensi", kontak "08xx (contoh)", titik kumpul "Balai desa (contoh)".
4. Di menu **Kartu**, centang izin menyertakan obat dan alergi.
5. Di menu **Posko**, kosongkan rekap (**Hapus rekap posko**) bila ada data latihan.
6. Pastikan **Mode Simulasi Latihan** dan **Uji Mode Tanpa Internet** tidak tercentang.
7. Uji sekali seluruh alur, termasuk mode pesawat.

**Jangan tampilkan:** `.env`, terminal berisi token, dokumen NDA, data keluarga asli, atau lokasi rumah asli.

## Naskah

| Waktu | Layar dan tindakan | Narasi |
|---|---|---|
| 0–10 dtk | Halaman awal, logo teks SIGANA. | "Saat bencana geologi, kita sering panik: dokumen tertinggal, obat lupa dibawa, internet putus. SIGANA membantu keluarga bersiap sebelum itu terjadi." |
| 10–25 dtk | Menu **Peta**. Ketuk **Contoh: Sekitar Gunung Marapi**. Tampilkan lapisan peta, kartu status, dan fakta di titik rumah. | "Tandai rumah di peta. SIGANA menampilkan peta rawan bencana dan status resmi dari MAGMA Indonesia, PVMBG, apa adanya, lengkap dengan waktu pembaruan." |
| 25–40 dtk | Menu **Tas Siaga**. Gulir daftar, tunjukkan baris "Alasan", centang dua barang. | "Daftar Tas Siaga untuk tiga hari disusun sesuai lokasi dan anggota keluarga: balita, lansia, hingga obat rutin. Setiap barang ada alasannya." |
| 40–50 dtk | Menu **Kartu**. Tunjukkan QR, lalu ketuk **Salin kode teks**. | "Kartu Darurat Keluarga merangkum kebutuhan penting dalam satu kode. Profil keluarga tersimpan di HP sendiri, tidak dikirim ke server." |
| 50–68 dtk | Nyalakan **mode pesawat** (perlihatkan ikonnya). Ketuk tombol **DARURAT**. Pilih **Gunung Api**. Tunjukkan hitungan 60 detik, langkah, dan 4 barang. Gulir ke status tersimpan. | "Internet putus? Satu tombol Darurat tetap jalan. Langkah 60 detik, empat barang yang harus diambil, titik kumpul, dan status resmi terakhir yang tersimpan, ditandai jelas sebagai data tersimpan." |
| 68–82 dtk | Tutup. Menu **Posko**. Tempel kode, ketuk **Catat kartu**. Tunjukkan rekap. | "Di posko, relawan cukup menempel atau memindai kartu, tanpa akun dan tanpa internet. Kebutuhan balita, lansia, dan obat langsung terekap." |
| 82–90 dtk | Layar penutup berisi nama tim dan teks penafian. | "SIGANA: siaga bencana untuk keluargamu. Ini bukan kanal peringatan resmi PVMBG. Saat darurat, ikuti arahan BPBD dan pemerintah setempat." |

## Teks yang harus terlihat di video

- `Sumber data: MAGMA Indonesia, PVMBG`
- `SIGANA bukan kanal peringatan resmi PVMBG`
- `Data keluarga pada video ini fiktif`

## Catatan saat merekam

- Status gunung api mengikuti data MAGMA saat direkam. **Jangan menyebut angka level di narasi**, cukup tampilkan layarnya.
- Bila data MAGMA gagal dimuat, tunggu lalu ketuk **Perbarui**. Jangan menyunting tampilan agar tampak berhasil.
- Bila status gunung api tidak muncul untuk titik contoh, lanjutkan tanpa menyebutnya. Jangan pernah mengatakan sebuah lokasi "aman".
- Bila mode pesawat mengganggu perekam layar, pakai sakelar **Uji Mode Tanpa Internet** dan sebutkan di teks layar bahwa itu simulasi.
- Hindari logo PVMBG, Badan Geologi, dan Kementerian ESDM.
