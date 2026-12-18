import { useEffect, useRef, useState } from 'react'
import Button from '../../components/Button.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { useAuth } from '../../auth.jsx'
import { saveProgress } from '../../data/progressStore.js'
import useLabState from '../labs/camera-explorer/useLabState.js'
import PartsStage from '../labs/camera-explorer/stages/PartsStage.jsx'
import SelectionStage from '../labs/camera-explorer/stages/SelectionStage.jsx'
import DecisionStage from '../labs/camera-explorer/stages/DecisionStage.jsx'
import ReflectionStage from '../labs/camera-explorer/stages/ReflectionStage.jsx'
import { MISSION_CODE, MISSION_TITLE, LAB_TAGLINE, getActivities } from '../labs/camera-explorer/labData.js'
import useP13State from './useP13State.js'
import videoFile from '../../assets/video/kamera-amr-p13.mp4'
import videoPoster from '../../assets/video/kamera-amr-p13-poster.jpg'
import '../labs/camera-explorer/camera-explorer.css'
import './p13.css'

// P13 Camera: header Camera Explorer + video pembelajaran.
// Video berhenti di titik tertentu dan memunculkan pop-up tahap Camera Explorer:
//   1:15  -> Identify Camera Parts
//   1:44  -> Choose Camera, lalu Technician Decision
//   akhir -> Reflection
// Detik `at` dihitung dari video final (v7, 1:58). Sesuaikan bila videonya diganti.
const POPUPS = [
  { id: 'parts', at: 75.5, steps: [{ id: 'parts', title: 'Identify Camera Parts' }] },
  {
    id: 'choose',
    at: 104.5,
    steps: [
      { id: 'selection', title: 'Choose Camera' },
      { id: 'decision', title: 'Technician Decision' },
    ],
  },
  { id: 'reflection', at: null, steps: [{ id: 'reflection', title: 'Reflection' }] },
]

function StageBody({ step, state, update, setStep }) {
  const goTo = (i) => {
    if (i === 5) setStep(0) // "Kembali ke Choose Camera"
  }
  const props = { state, update, goTo }
  if (step === 'parts') return <PartsStage {...props} />
  if (step === 'selection') return <SelectionStage {...props} />
  if (step === 'decision') return <DecisionStage {...props} />
  return <ReflectionStage {...props} />
}

export default function P13Camera() {
  const { user } = useAuth()
  const { state, update } = useLabState(user.username)
  const p13 = useP13State(user.username)
  const videoRef = useRef(null)
  const [open, setOpen] = useState(null) // id pop-up yang terbuka
  const [step, setStep] = useState(0)

  const acts = getActivities(state)
  const isDone = (id) => !!(acts.find((a) => a.id === id) || {}).done
  const popupDone = (p) => p.steps.every((s) => isDone(s.id))
  const doneRef = useRef(popupDone)
  doneRef.current = popupDone

  const checklist = [
    { label: 'Video pembelajaran', done: !!p13.state.videoDone },
    { label: 'Identify Camera Parts', done: isDone('parts') },
    { label: 'Choose Camera', done: isDone('selection') },
    { label: 'Technician Decision', done: isDone('decision') },
    { label: 'Reflection', done: isDone('reflection') },
  ]
  const doneCount = checklist.filter((c) => c.done).length
  const percent = Math.round((doneCount / checklist.length) * 100)
  const status = doneCount === 0 ? 'Belum dimulai' : percent === 100 ? 'Selesai' : 'Sedang dipelajari'

  useEffect(() => {
    saveProgress(user.username, 'p13', percent)
  }, [user.username, percent])

  // kunci gulir halaman saat pop-up terbuka
  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  function show(id) {
    if (videoRef.current) videoRef.current.pause()
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    setStep(0)
    setOpen(id)
  }

  function onTime(e) {
    if (open) return
    const t = e.currentTarget.currentTime
    for (const p of POPUPS) {
      if (p.at != null && t >= p.at && !doneRef.current(p)) {
        e.currentTarget.currentTime = p.at
        show(p.id)
        return
      }
    }
  }

  function onEnded() {
    p13.update({ videoDone: true })
    const r = POPUPS.find((p) => p.id === 'reflection')
    if (!doneRef.current(r)) show('reflection')
  }

  const popup = POPUPS.find((p) => p.id === open)
  const cur = popup ? popup.steps[Math.min(step, popup.steps.length - 1)] : null
  const curDone = cur ? isDone(cur.id) : false
  const lastStep = popup ? step >= popup.steps.length - 1 : false

  function resume() {
    setOpen(null)
    setTimeout(() => { if (videoRef.current) videoRef.current.play().catch(() => {}) }, 50)
  }

  return (
    <div className="page lab1 p13">
      <section className="hero viewfinder">
        <div className="hero__text">
          <div className="lab1__badges">
            <span className="badge badge--info">SIMULASI</span>
            <StatusBadge status={status} />
          </div>
          <h1>Camera Explorer</h1>
          <p>{LAB_TAGLINE}</p>
        </div>
        <div className="hero__progress">
          <span className="hero__mission">
            {MISSION_CODE} · {MISSION_TITLE}
          </span>
          <ProgressBar value={percent} label="Progress" size="lg" />
        </div>
      </section>

      <div className="video-lesson">
        <div className="video-lesson__frame">
          <video
            ref={videoRef}
            src={videoFile}
            poster={videoPoster}
            controls
            playsInline
            preload="metadata"
            onTimeUpdate={onTime}
            onEnded={onEnded}
          >
            Browser ini tidak dapat memutar video.
          </video>
        </div>
        <p className="hint">
          {percent === 100
            ? 'Semua tahap sudah selesai.'
            : 'Tonton sampai selesai. Video akan berhenti sendiri untuk beberapa tugas singkat.'}
        </p>
      </div>

      {popup && cur && (
        <div className="p13-modal" role="dialog" aria-modal="true" aria-label={cur.title}>
          <div className="p13-modal__box card stage">
            <div className="stage__head">
              <span className="stage__no">
                {popup.steps.length > 1 ? `Langkah ${step + 1} dari ${popup.steps.length}` : MISSION_CODE}
              </span>
              <h2>{cur.title}</h2>
            </div>

            <StageBody step={cur.id} state={state} update={update} setStep={setStep} />

            <div className="stage__nav">
              {popup.id === 'reflection' ? (
                curDone ? (
                  <>
                    <Button variant="secondary" onClick={() => setOpen(null)}>Tutup</Button>
                    <Button to="/virtual-lab/camera-explorer">Lanjut ke Virtual Lab</Button>
                  </>
                ) : (
                  <span className="hint">Simpan refleksimu untuk menyelesaikan Camera Explorer.</span>
                )
              ) : lastStep ? (
                <Button onClick={resume} disabled={!curDone} title={curDone ? undefined : 'Selesaikan tahap ini dulu'}>
                  Lanjut menonton ▶
                </Button>
              ) : (
                <Button onClick={() => setStep(step + 1)} disabled={!curDone} title={curDone ? undefined : 'Selesaikan tahap ini dulu'}>
                  Lanjut: {popup.steps[step + 1].title}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
