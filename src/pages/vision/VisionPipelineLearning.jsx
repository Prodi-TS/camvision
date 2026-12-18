import { useEffect, useRef, useState } from 'react'
import Button from '../../components/Button.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { useAuth } from '../../auth.jsx'
import { saveProgress } from '../../data/progressStore.js'
import { P14_MODULE } from '../p14/P14ImageProcessing.jsx'
import { P15_MODULE } from '../p15/P15ObjectDetection.jsx'
import { P16_MODULE } from '../p16/P16AmrVisionMission.jsx'
import videoFile from '../../assets/video/vision-pipeline.mp4'
import videoPoster from '../../assets/video/vision-pipeline-poster.jpg'
import '../labs/camera-explorer/camera-explorer.css'
import '../p13/p13.css'

// Pembelajaran Vision Pipeline (P14 + P15 + P16) dalam satu video.
// Video berhenti di jeda antarbagian dan memunculkan kuis tiap materi:
//   1:19.8 -> Pilih Filter yang Tepat (Image Processing)
//   2:18.2 -> Cek Pemahaman Deteksi Objek (Object Detection)
//   2:51.9 -> Cek Pemahaman Misi AMR (AMR Vision Mission)
//   akhir  -> Refleksi ketiga materi
// Detik `at` diambil dari jeda suara pada video final (3:07). Sesuaikan bila videonya diganti.
const MODULES = [P14_MODULE, P15_MODULE, P16_MODULE]
const POPUPS = [
  { id: 'filter', at: 79.8, mod: 0, kind: 'quiz' },
  { id: 'deteksi', at: 138.2, mod: 1, kind: 'quiz' },
  { id: 'misi', at: 171.9, mod: 2, kind: 'quiz' },
  { id: 'refleksi', at: null, kind: 'reflection' },
]

const optionBtn = (active) => ({
  textAlign: 'left',
  padding: '10px 14px',
  borderRadius: 8,
  cursor: 'pointer',
  border: '1px solid #0d7a94',
  background: active ? 'rgba(13,122,148,0.15)' : 'transparent',
  color: 'inherit',
  font: 'inherit',
  fontSize: 15,
})

function QuizBody({ mod, store }) {
  const { state, update } = store
  const correct = mod.QUIZ.filter((q) => state.quiz[q.id] === q.answer).length
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <p className="hint">
        {mod.quizHint} Benar: {correct}/{mod.QUIZ.length}.
      </p>
      {mod.QUIZ.map((q, i) => {
        const chosen = state.quiz[q.id]
        return (
          <div key={q.id}>
            <p style={{ margin: '0 0 8px' }}>
              <strong>{i + 1}.</strong> {q.prompt}
            </p>
            <div role="group" aria-label={q.prompt} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {q.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={chosen === opt}
                  onClick={() => update((prev) => ({ quiz: { ...prev.quiz, [q.id]: opt } }))}
                  style={optionBtn(chosen === opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
            {chosen && (
              <p
                role="status"
                style={{
                  margin: '8px 0 0',
                  padding: '8px 12px',
                  borderRadius: 8,
                  ...(chosen === q.answer
                    ? { color: '#166534', background: '#dcfce7' }
                    : { color: '#991b1b', background: '#fee2e2' }),
                }}
              >
                {chosen === q.answer ? q.ok : 'Belum tepat. Ingat lagi bagian video tadi, lalu coba pilihan lain.'}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

function ReflectionBody({ mod, store }) {
  const { state, update } = store
  const allFilled = mod.REFLECTION.every((q) => (state.reflection[q.id] || '').trim().length > 0)
  return (
    <div className="reflection">
      {mod.REFLECTION.map((q, i) => (
        <div key={q.id} className="reflection__item">
          <label htmlFor={`vp-${mod.id}-${q.id}`}>
            {i + 1}. {q.text}
          </label>
          <textarea
            id={`vp-${mod.id}-${q.id}`}
            rows={3}
            value={state.reflection[q.id] || ''}
            onChange={(e) =>
              update((prev) => ({ reflection: { ...prev.reflection, [q.id]: e.target.value }, reflectionSaved: false }))
            }
            placeholder="Tulis jawabanmu dengan kata-katamu sendiri."
          />
        </div>
      ))}
      <div className="reflection__actions">
        <Button onClick={() => update({ reflectionSaved: true })} disabled={!allFilled}>
          Simpan Refleksi
        </Button>
        {!allFilled && <span className="hint">Isi ketiga pertanyaan untuk menyimpan.</span>}
        {allFilled && state.reflectionSaved && <span className="hint hint--ok">Refleksi tersimpan di browser ini.</span>}
      </div>
      <p className="hint">Jawabanmu hanya tersimpan di browser ini. Belum dikirim ke guru.</p>
    </div>
  )
}

function useVideoBlob(file) {
  const [load, setLoad] = useState({ pct: 0, ready: false, src: null })
  // Unduh video sampai 100% dulu supaya tidak patah-patah saat diputar.
  useEffect(() => {
    let alive = true
    let url = null
    const ctrl = new AbortController()
    ;(async () => {
      try {
        const res = await fetch(file, { signal: ctrl.signal })
        if (!res.ok || !res.body) throw new Error('gagal')
        const total = Number(res.headers.get('content-length')) || 0
        const reader = res.body.getReader()
        const parts = []
        let got = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          parts.push(value)
          got += value.length
          if (alive && total) setLoad((l) => ({ ...l, pct: Math.min(99, Math.floor((got / total) * 100)) }))
        }
        url = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }))
        if (alive) setLoad({ pct: 100, ready: true, src: url })
      } catch {
        if (alive) setLoad({ pct: 100, ready: true, src: file })
      }
    })()
    return () => {
      alive = false
      ctrl.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [file])
  return load
}

export default function VisionPipelineLearning() {
  const { user } = useAuth()
  const stores = [
    P14_MODULE.useStore(user.username),
    P15_MODULE.useStore(user.username),
    P16_MODULE.useStore(user.username),
  ]
  const videoRef = useRef(null)
  const [open, setOpen] = useState(null)
  const [step, setStep] = useState(0)
  const load = useVideoBlob(videoFile)
  const shown = useRef(new Set())

  // Progres tiap materi tetap disimpan terpisah (p14, p15, p16) seperti sebelumnya.
  const perMod = MODULES.map((m, i) => {
    const acts = m.getActivities(stores[i].state)
    const quizDone = acts.find((a) => a.id === 'quiz').done
    const reflDone = acts.find((a) => a.id === 'refleksi').done
    const percent = Math.round((acts.filter((a) => a.done).length / acts.length) * 100)
    return { quizDone, reflDone, percent }
  })
  const pcts = perMod.map((p) => p.percent).join(',')
  useEffect(() => {
    MODULES.forEach((m, i) => {
      const st = stores[i].state
      saveProgress(user.username, m.id, perMod[i].percent, {
        labDone: !!st.labDone,
        quizCorrect: m.QUIZ.filter((q) => st.quiz[q.id] === q.answer).length,
        quizTotal: m.QUIZ.length,
      })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.username, pcts, stores[0].state.quiz, stores[1].state.quiz, stores[2].state.quiz])

  const videoDone = MODULES.every((_, i) => stores[i].state.materiDone)
  const checklist = [
    { label: 'Video pembelajaran', done: videoDone },
    ...MODULES.map((m, i) => ({ label: m.quizTitle, done: perMod[i].quizDone })),
    { label: 'Refleksi', done: perMod.every((p) => p.reflDone) },
  ]
  const percent = Math.round(perMod.reduce((a, p) => a + p.percent, 0) / MODULES.length)
  const status = percent === 0 ? 'Belum dimulai' : percent === 100 ? 'Selesai' : 'Sedang dipelajari'

  const popupDone = (p) =>
    p.kind === 'quiz' ? perMod[p.mod].quizDone : perMod.every((x) => x.reflDone)
  const doneRef = useRef(popupDone)
  doneRef.current = popupDone

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  function show(p) {
    shown.current.add(p.id)
    if (videoRef.current) videoRef.current.pause()
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    // Bagian video untuk materi ini sudah ditonton.
    if (p.kind === 'quiz' && !stores[p.mod].state.materiDone) stores[p.mod].update({ materiDone: true })
    setStep(0)
    setOpen(p.id)
  }

  function onTime(e) {
    if (open) return
    const t = e.currentTarget.currentTime
    for (const p of POPUPS) {
      // Belum dikerjakan: selalu berhenti, juga bila video digeser melewatinya.
      // Sudah dikerjakan: berhenti sekali saat ditonton biasa (tidak saat digeser jauh).
      const due = p.at != null && t >= p.at && (!doneRef.current(p) || t < p.at + 3)
      if (due && !shown.current.has(p.id)) {
        e.currentTarget.currentTime = p.at
        show(p)
        return
      }
    }
  }

  function onEnded() {
    stores.forEach((s) => {
      if (!s.state.materiDone) s.update({ materiDone: true })
    })
    show(POPUPS[3])
  }

  function resume() {
    setOpen(null)
    setTimeout(() => {
      if (videoRef.current) videoRef.current.play().catch(() => {})
    }, 50)
  }

  const popup = POPUPS.find((p) => p.id === open)
  let body = null
  let title = ''
  let canGo = false
  if (popup && popup.kind === 'quiz') {
    const m = MODULES[popup.mod]
    title = m.quizTitle
    canGo = perMod[popup.mod].quizDone
    body = <QuizBody mod={m} store={stores[popup.mod]} />
  } else if (popup) {
    const i = Math.min(step, MODULES.length - 1)
    title = `Refleksi: ${MODULES[i].stage}`
    canGo = perMod[i].reflDone
    body = <ReflectionBody key={i} mod={MODULES[i]} store={stores[i]} />
  }

  return (
    <div className="page lab1 p13">
      <section className="hero viewfinder">
        <div className="hero__text">
          <div className="lab1__badges">
            <span className="badge badge--info">TP 3.2.1</span>
            <StatusBadge status={status} />
          </div>
          <h1>Vision Pipeline</h1>
          <p>Dari gambar kamera sampai gerak robot: olah gambar, kenali objek, lalu putuskan gerak.</p>
        </div>
        <div className="hero__progress">
          <span className="hero__mission">Image Processing · Object Detection · AMR Vision Mission</span>
          <ProgressBar value={percent} label="Progress" size="lg" />
        </div>
      </section>

      <div className="video-lesson">
        <div className="video-lesson__frame">
          <video
            ref={videoRef}
            src={load.src || undefined}
            poster={videoPoster}
            controls={load.ready}
            playsInline
            preload="metadata"
            onTimeUpdate={onTime}
            onEnded={onEnded}
          >
            Browser ini tidak dapat memutar video.
          </video>
          {!load.ready && (
            <div className="video-load" role="status" aria-live="polite">
              <p className="video-load__title">Memuat video… {load.pct}%</p>
              <div className="video-load__track">
                <div className="video-load__bar" style={{ width: `${load.pct}%` }} />
              </div>
              <p className="video-load__hint">Tunggu sampai 100% supaya video tidak patah-patah saat diputar.</p>
            </div>
          )}
        </div>
        {load.ready && <p className="hint hint--ok">Video sudah termuat 100%. Tekan ▶ untuk mulai.</p>}
        <p className="hint">
          {percent === 100
            ? 'Semua tahap sudah selesai.'
            : 'Tonton sampai selesai. Video akan berhenti sendiri untuk beberapa kuis singkat.'}
        </p>
        <ul className="checklist">
          {checklist.map((c) => (
            <li key={c.label} className="checklist__item">
              <span>{c.label}</span>
              <StatusBadge status={c.done ? 'Selesai' : 'Belum dimulai'} />
            </li>
          ))}
        </ul>
        {percent === 100 && (
          <div className="page-actions">
            <Button to="/virtual-lab/vision-pipeline-lab">Lanjut ke Virtual Lab</Button>
          </div>
        )}
      </div>

      {popup && (
        <div className="p13-modal" role="dialog" aria-modal="true" aria-label={title}>
          <div className="p13-modal__box card stage">
            <div className="stage__head">
              <span className="stage__no">
                {popup.kind === 'quiz'
                  ? `Tahap ${popup.mod + 1} · ${MODULES[popup.mod].stage}`
                  : `Langkah ${step + 1} dari ${MODULES.length}`}
              </span>
              <h2>{title}</h2>
            </div>

            {body}

            <div className="stage__nav">
              {popup.kind === 'quiz' ? (
                <Button onClick={resume} disabled={!canGo} title={canGo ? undefined : 'Jawab semua soal dengan benar dulu'}>
                  Lanjut menonton ▶
                </Button>
              ) : step < MODULES.length - 1 ? (
                <Button onClick={() => setStep(step + 1)} disabled={!canGo} title={canGo ? undefined : 'Simpan refleksi dulu'}>
                  Lanjut: Refleksi {MODULES[step + 1].stage}
                </Button>
              ) : canGo ? (
                <>
                  <Button variant="secondary" onClick={() => setOpen(null)}>
                    Tutup
                  </Button>
                  <Button to="/virtual-lab/vision-pipeline-lab">Lanjut ke Virtual Lab</Button>
                </>
              ) : (
                <span className="hint">Simpan refleksimu untuk menyelesaikan Vision Pipeline.</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
