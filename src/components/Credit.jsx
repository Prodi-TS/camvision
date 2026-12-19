// Kredit yang tampil di setiap halaman (juga di halaman login).
// Sekolah lain yang memakai web ini diminta tetap menampilkan kredit ini (lihat PETUNJUK-PENGGUNAAN.md).
export const MAIN_SITE = 'https://prodi-ts.github.io/robotics/'

// Sekolah lain: isi nama sekolah Anda di sini, misalnya 'SMK Negeri 1 Contoh'.
// Kredit SMK Telkom Jakarta dan Program Bantuan PjBL Tahap 2 Kemendikdasmen tetap tampil.
export const USED_BY = ''

export default function Credit({ variant = 'page' }) {
  return (
    <footer className={`credit credit--${variant}`}>
      <p>
        Dikembangkan oleh <strong>SMK Telkom Jakarta</strong> · Didukung <strong>Program Bantuan PjBL Tahap 2 Kemendikdasmen</strong>
      </p>
      {USED_BY && (
        <p>
          Digunakan di <strong>{USED_BY}</strong>
        </p>
      )}
      <p>
        Bagian dari <a href={MAIN_SITE}>Media Ajar Robot AMR</a>
      </p>
    </footer>
  )
}
