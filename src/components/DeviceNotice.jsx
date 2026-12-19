import Icon from './Icon.jsx'

// Peringatan: semua data belajar tersimpan di browser perangkat ini saja.
export default function DeviceNotice({ compact = false }) {
  return (
    <aside className={`device-notice${compact ? ' device-notice--compact' : ''}`} role="note" aria-label="Peringatan perangkat">
      <span className="device-notice__icon" aria-hidden="true">
        <Icon name="zap" size={20} />
      </span>
      <div>
        <p className="device-notice__title">Kerjakan di satu perangkat sampai selesai</p>
        {compact ? (
          <p>Progresmu hanya tersimpan di browser perangkat ini dan tidak pindah ke perangkat lain.</p>
        ) : (
          <ul>
            <li>Progres, jawaban, refleksi, dan foto hanya tersimpan di <strong>browser perangkat ini</strong>. Tidak ikut pindah ke perangkat atau browser lain.</li>
            <li>Gunakan <strong>perangkat dan browser yang sama</strong> setiap kali belajar, sampai portofolio dicetak.</li>
            <li><strong>Jangan hapus riwayat browser</strong> dan jangan pakai mode penyamaran (incognito).</li>
            <li>Di komputer bersama, setiap siswa <strong>wajib memakai akunnya sendiri</strong>.</li>
          </ul>
        )}
      </div>
    </aside>
  )
}
