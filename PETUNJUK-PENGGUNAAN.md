# Petunjuk Penggunaan Web Lab Maya Penglihatan Robot di Sekolah Anda

Web ini dikembangkan oleh **SMK Telkom Jakarta** dan didukung **Program Bantuan PjBL Tahap 2 Kemendikdasmen**.
Sekolah lain boleh memakai dan menyesuaikannya untuk pembelajaran, dengan syarat kreditnya tetap ditampilkan.

Contoh yang sudah berjalan: https://prodi-ts.github.io/camvision/

## 1. Ketentuan penggunaan

1. Boleh dipakai, disalin, dan diubah untuk kegiatan belajar-mengajar.
2. **Kredit wajib tetap tampil** di setiap halaman: *"Dikembangkan oleh SMK Telkom Jakarta · Didukung Program Bantuan PjBL Tahap 2 Kemendikdasmen"*.
   Kredit ini ada di file `src/components/Credit.jsx`. Jangan menghapus atau mengubah kalimatnya.
3. Nama sekolah Anda boleh ditambahkan di samping kredit (lihat langkah 4).

## 2. Yang dibutuhkan

| Untuk | Kebutuhan |
|---|---|
| Guru (memasang web) | Akun GitHub gratis dan browser. Tidak perlu memasang program apa pun. |
| Siswa | Browser Chrome atau Edge terbaru, di laptop atau HP. |
| Lab kamera | Webcam USB (atau kamera laptop). Kamera hanya berjalan di alamat `https://`. |
| Pola kubus target | Cetak file di folder `assets/` (ukuran A4). |

## 3. Memasang web di akun GitHub sekolah (cara termudah, tanpa instal)

1. Masuk ke GitHub dengan akun sekolah.
2. Buka https://github.com/Prodi-TS/camvision lalu klik **Fork** → **Create fork**.
   Hasilnya repo baru di akun Anda, misalnya `akun-sekolah/camvision`.
3. Di repo hasil fork, buka tab **Actions**, lalu klik **I understand my workflows, go ahead and enable them**.
4. Buka **Settings → Pages**. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
5. Kembali ke tab **Actions**, pilih workflow **Deploy ke GitHub Pages**, lalu klik **Run workflow**.
6. Tunggu sekitar 2 menit sampai tanda centang hijau muncul.
   Web Anda tayang di `https://akun-sekolah.github.io/camvision/`.

Setiap kali Anda mengubah file di repo (langkah 4 dan 5 di bawah), web akan diperbarui otomatis dalam 2 menit.

**Jika memakai file ZIP:** buat repo baru (Public), klik **Add file → Upload files**, lalu seret seluruh isi folder
hasil ekstrak ZIP, termasuk folder `.github`. Setelah itu ikuti langkah 3–6 di atas.

## 4. Menambahkan nama sekolah Anda

1. Di GitHub, buka file `src/components/Credit.jsx`, lalu klik ikon pensil (**Edit**).
2. Ubah baris `export const USED_BY = ''` menjadi, misalnya, `export const USED_BY = 'SMK Negeri 1 Contoh'`.
3. Klik **Commit changes**. Di setiap halaman akan muncul tambahan "Digunakan di SMK Negeri 1 Contoh".

## 5. Mengganti akun dan kata sandi (wajib)

Kata sandi bawaan sudah diketahui umum, jadi **ganti sebelum dipakai siswa**.

1. Buka file `src/data/accounts.js`, lalu klik **Edit**.
2. Ganti nilai `STUDENT_PASSWORD` (kata sandi siswa) dan `ADMIN_PASSWORD` (kata sandi guru).
3. Akun yang tersedia: `camera00` untuk guru/admin, `camera01` sampai `camera40` untuk siswa, dan `cameradummy` sebagai akun contoh.
   Jumlah akun siswa bisa diubah di file yang sama.
4. Klik **Commit changes**.

Catatan keamanan: web ini tidak memakai server. Kata sandi tersimpan di kode web dan bisa dilihat oleh orang yang
paham. Anggap login ini hanya pembatas sederhana, bukan pengaman data penting.

## 6. Hal yang perlu diketahui guru

- **Data siswa tersimpan di browser** yang dipakai siswa (progres, jawaban kuis, refleksi, foto kamera).
  Jika siswa berganti komputer atau menghapus riwayat browser, datanya tidak ikut pindah.
  Siswa bisa mencetak **Portofolio** ke PDF sebagai bukti belajar.
- **Kamera** hanya bisa dipakai di alamat `https://` (GitHub Pages sudah https) atau `localhost`.
  Saat pertama kali membuka lab kamera, siswa perlu menekan **Izinkan** pada permintaan akses kamera.
- **Video pembelajaran** sudah ada di dalam repo (format MP4), jadi tidak perlu YouTube.
- Semua pengolahan gambar berjalan di browser siswa. Tidak ada gambar yang dikirim ke internet.

## 7. Menjalankan di komputer sendiri (opsional, untuk guru yang ingin mengubah isi)

Perlu Node.js versi 18 atau lebih baru.

```bash
npm install
npm run dev
```

Buka alamat yang tampil (biasanya http://localhost:5173).

## 8. Bantuan

Media ajar lain dari SMK Telkom Jakarta ada di **Media Ajar Robot AMR**: https://prodi-ts.github.io/robotics/
