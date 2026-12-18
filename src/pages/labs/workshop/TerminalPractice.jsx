import { useEffect, useState } from 'react'
import Card from '../../../components/Card.jsx'
import ProgressBar from '../../../components/ProgressBar.jsx'
import StatusBadge from '../../../components/StatusBadge.jsx'
import RosTerminal from '../../../components/ros/RosTerminal.jsx'
import { useAuth } from '../../../auth.jsx'

// Latihan Terminal ROS 2 (paling bawah halaman Virtual Lab Camera Explorer).
// Jawaban dicek dari HASIL perintah (perintah yang berhasil dijalankan), bukan teks persis.
// Menambah langkah: tambahkan objek baru di STEPS.
const is = (argv, ...want) => want.every((w, i) => argv[i] === w)

export const PRACTICE_STEPS = [
  {
    id: 'dev',
    title: 'Apakah kamera terbaca komputer?',
    task: 'Tampilkan perangkat video yang dikenali Linux.',
    cmd: 'ls /dev/video*',
    check: (a) => a[0] === 'ls' && a.some((x) => x.startsWith('/dev/video')),
    learn: 'Muncul /dev/video0: kamera USB sudah dikenali Linux. Perangkat inilah yang nanti dibuka oleh node kamera.',
  },
  {
    id: 'node',
    title: 'Program apa saja yang berjalan?',
    task: 'Tampilkan daftar node ROS 2.',
    cmd: 'ros2 node list',
    check: (a) => is(a, 'ros2', 'node', 'list'),
    learn: 'Node adalah program. /usb_cam adalah node yang membaca kamera USB dan mengirim gambarnya.',
  },
  {
    id: 'topic',
    title: 'Saluran data apa saja yang ada?',
    task: 'Tampilkan daftar topic.',
    cmd: 'ros2 topic list',
    check: (a) => is(a, 'ros2', 'topic', 'list'),
    learn: 'Topic adalah saluran data. Gambar kamera dikirim lewat topic /image_raw.',
  },
  {
    id: 'info',
    title: 'Siapa pengirim dan penerima gambar?',
    task: 'Lihat informasi topic /image_raw.',
    cmd: 'ros2 topic info /image_raw',
    check: (a) => is(a, 'ros2', 'topic', 'info', '/image_raw'),
    learn: 'Tipe message-nya sensor_msgs/msg/Image. Ada 1 pengirim (/usb_cam) dan 1 penerima (/color_detector, program pendeteksi warna).',
  },
  {
    id: 'iface',
    title: 'Seperti apa isi pesan gambar?',
    task: 'Tampilkan bentuk message sensor_msgs/msg/Image.',
    cmd: 'ros2 interface show sensor_msgs/msg/Image',
    check: (a) => is(a, 'ros2', 'interface', 'show', 'sensor_msgs/msg/Image'),
    learn: 'Message adalah bentuk isi data. Pesan gambar berisi width dan height (resolusi), encoding, dan data piksel.',
  },
  {
    id: 'hz',
    title: 'Berapa FPS kamera sebenarnya?',
    task: 'Ukur frekuensi topic /image_raw. Setelah angkanya terlihat, tekan Stop.',
    cmd: 'ros2 topic hz /image_raw',
    check: (a) => is(a, 'ros2', 'topic', 'hz', '/image_raw'),
    learn: 'average rate sekitar 30 berarti kamera mengirim 30 gambar per detik, yaitu 30 FPS.',
  },
]

function load(key) {
  try { return JSON.parse(localStorage.getItem(key) || '{}') || {} } catch { return {} }
}

export function readPractice(username) {
  const st = load(`cv-amr-ros-practice-camera:${username}`)
  return Array.isArray(st.done) ? st.done : []
}

export default function TerminalPractice() {
  const { user } = useAuth()
  const key = `cv-amr-ros-practice-camera:${user.username}`
  const [done, setDone] = useState(() => {
    const d = load(key).done
    return Array.isArray(d) ? d : []
  })
  const [hint, setHint] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify({ done })) } catch { /* penyimpanan tidak tersedia */ }
  }, [key, done])

  const idx = PRACTICE_STEPS.findIndex((s) => !done.includes(s.id))
  const cur = idx >= 0 ? PRACTICE_STEPS[idx] : null
  const last = done.length ? PRACTICE_STEPS.find((s) => s.id === done[done.length - 1]) : null
  const percent = Math.round((done.length / PRACTICE_STEPS.length) * 100)

  function onCommand({ ok, argv }) {
    if (!cur || !ok) return
    if (cur.check(argv)) {
      setDone((d) => (d.includes(cur.id) ? d : [...d, cur.id]))
      setHint(false)
    }
  }

  return (
    <Card className="ros-practice">
        <div className="section-head">
          <div>
            <h2>Latihan Terminal ROS 2</h2>
            <p>Latih perintah yang dipakai teknisi untuk memeriksa kamera lewat terminal robot. Ketik perintahnya sendiri.</p>
          </div>
          <StatusBadge status={percent === 100 ? 'Selesai' : percent ? 'Sedang dipelajari' : 'Belum dimulai'} />
        </div>
        <ProgressBar value={percent} label={`Langkah selesai ${done.length}/${PRACTICE_STEPS.length}`} />

        <ol className="ros-practice__steps">
          {PRACTICE_STEPS.map((s, i) => (
            <li key={s.id} className={done.includes(s.id) ? 'is-done' : i === idx ? 'is-current' : ''}>
              <span className="ros-practice__no">{done.includes(s.id) ? '✓' : i + 1}</span>
              {s.title}
            </li>
          ))}
        </ol>

        {last && (
          <p className="feedback feedback--ok ros-practice__learn" role="status">
            <strong>Benar.</strong> {last.learn}
          </p>
        )}

        {cur ? (
          <div className="ros-practice__task">
            <p>
              <strong>Langkah {idx + 1}:</strong> {cur.task}
            </p>
            {hint ? (
              <p className="hint">
                Ketik: <code>{cur.cmd}</code> lalu tekan Enter.
              </p>
            ) : (
              <button type="button" className="ros-practice__hintbtn" onClick={() => setHint(true)}>
                Lihat petunjuk
              </button>
            )}
          </div>
        ) : (
          <p className="hint hint--ok">Latihan selesai. Perintah yang sama bisa kamu pakai lewat tombol Cek terminal di setiap tiket bengkel.</p>
        )}

        <RosTerminal onCommand={onCommand} quick={hint && cur ? [cur.cmd] : []} />
    </Card>
  )
}
