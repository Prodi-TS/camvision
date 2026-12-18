// Pertanyaan refleksi tiap materi. Satu tempat untuk halaman pembelajaran dan portofolio,
// supaya isi pertanyaan di portofolio selalu sama dengan yang dijawab siswa.
// Refleksi materi Camera ada di pages/p13/p13Data.js.

// Vision Pipeline (P14, P15, P16) punya satu refleksi di akhir video.
// Jawabannya disimpan sama di ketiga materi supaya progres tiap materi tetap tercatat.
export const VISION_PIPELINE_REFLECTION = [
  {
    id: 'vp',
    text: 'Ceritakan dengan kata-katamu: bagaimana robot berangkat dari gambar kamera sampai memutuskan arah geraknya?',
  },
]
export const P14_REFLECTION = VISION_PIPELINE_REFLECTION
export const P15_REFLECTION = VISION_PIPELINE_REFLECTION
export const P16_REFLECTION = VISION_PIPELINE_REFLECTION

export const P17_REFLECTION = [
  { id: 'r1', text: 'Dari tujuh uji, kondisi mana yang paling lemah, dan apa dugaanmu tentang penyebabnya?' },
  { id: 'r2', text: 'Mengapa pengujian harus memuat kasus tanpa kubus, bukan hanya kasus dengan kubus?' },
  { id: 'r3', text: 'Jika robot akan bekerja di gudang, kondisi uji apa lagi yang perlu ditambahkan?' },
]

export const P18_REFLECTION = [
  { id: 'r1', text: 'Pada kondisi yang gagal, dugaan awalmu apa, dan apakah data mendukungnya?' },
  { id: 'r2', text: 'Ceritakan satu kasus ketika dugaanmu ternyata salah dan apa yang ditunjukkan data.' },
  { id: 'r3', text: 'Perbaikan apa yang akan kamu coba pada tahap Vision Optimization berdasarkan hasil analisismu?' },
]

export const P19_REFLECTION = [
  { id: 'r1', text: 'Pengaturan apa yang kamu ubah, dan apa hasilnya pada kondisi yang tadinya gagal?' },
  { id: 'r2', text: 'Adakah kondisi yang justru memburuk setelah perbaikanmu? Jelaskan alasannya.' },
  { id: 'r3', text: 'Jika robot akan dipakai di lantai gudang yang cahayanya berubah-ubah, pengaturan apa yang menurutmu paling berisiko dan mengapa?' },
]
