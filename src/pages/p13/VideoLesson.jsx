import { useEffect, useRef, useState } from 'react'
import Button from '../../components/Button.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import CameraVsLidar from './CameraVsLidar.jsx'
import CharacteristicQuiz from './CharacteristicQuiz.jsx'
import DatasheetChallenge from './DatasheetChallenge.jsx'
import { VIDEO, youtubeId, checkpointDone } from './p13Data.js'
import videoFile from '../../assets/video/kamera-amr-p13.mp4'
import videoPoster from '../../assets/video/kamera-amr-p13-poster.jpg'

// Video pembelajaran interaktif: video berhenti di titik tertentu,
// Sumber video: file MP4 di src/assets/video (bawaan). Bila VIDEO.url diisi tautan YouTube, YouTube yang dipakai.
// kuis muncul di bawahnya, lalu siswa melanjutkan menonton setelah kuis selesai.

let ytPromise = null
function loadYouTubeApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT)
  if (ytPromise) return ytPromise
  ytPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev()
      resolve(window.YT)
    }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.async = true
    s.onerror = () => { ytPromise = null; reject(new Error('YouTube tidak dapat dimuat')) }
    document.head.appendChild(s)
  })
  return ytPromise
}

function QuizBody({ id, state, update }) {
  if (id === 'lidar')
    return <CameraVsLidar answers={state.lidar || {}} onAnswer={(k, v) => update((p) => ({ lidar: { ...(p.lidar || {}), [k]: v } }))} />
  if (id === 'char')
    return <CharacteristicQuiz answers={state.charQuiz || {}} onAnswer={(k, v) => update((p) => ({ charQuiz: { ...(p.charQuiz || {}), [k]: v } }))} />
  return <DatasheetChallenge answers={state.datasheet || {}} onAnswer={(k, v) => update((p) => ({ datasheet: { ...(p.datasheet || {}), [k]: v } }))} />
}

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function VideoLesson({ state, update }) {
  const vid = youtubeId(VIDEO.url)
  const holder = useRef(null)
  const player = useRef(null)
  const panel = useRef(null)
  const passed = useRef(new Set())
  const stateRef = useRef(state)
  stateRef.current = state
  const [active, setActive] = useState(null) // kuis yang sedang dibuka
  const [paused, setPaused] = useState(null) // kuis yang menghentikan video
  const [failed, setFailed] = useState(false)
  const fileRef = useRef(null)

  // Dipanggil terus selama video berjalan (YouTube maupun file MP4).
  const checkTime = (t, d, pause) => {
    if (d && t >= d - 1.5) update({ videoDone: true })
    for (const cp of VIDEO.checkpoints) {
      if (t >= cp.at && !passed.current.has(cp.id) && !checkpointDone(cp.id, stateRef.current)) {
        pause()
        setPaused(cp.id)
        setActive(cp.id)
        setTimeout(() => panel.current && panel.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
        break
      }
    }
  }
  const checkRef = useRef(checkTime)
  checkRef.current = checkTime

  useEffect(() => {
    if (!vid) return undefined
    let timer = null
    let alive = true
    loadYouTubeApi()
      .then((YT) => {
        if (!alive || !holder.current) return
        player.current = new YT.Player(holder.current, {
          videoId: vid,
          playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
          events: {
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.ENDED) update({ videoDone: true })
            },
          },
        })
        timer = setInterval(() => {
          const p = player.current
          if (!p || typeof p.getCurrentTime !== 'function' || typeof p.getPlayerState !== 'function') return
          if (p.getPlayerState() !== YT.PlayerState.PLAYING) return
          checkRef.current(p.getCurrentTime(), p.getDuration ? p.getDuration() : 0, () => p.pauseVideo())
        }, 300)
      })
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
      if (timer) clearInterval(timer)
      try { player.current && player.current.destroy() } catch { /* abaikan */ }
      player.current = null
    }
  }, [vid, update])

  function resume() {
    if (paused) passed.current.add(paused)
    setPaused(null)
    setActive(null)
    try {
      if (player.current) player.current.playVideo()
      if (fileRef.current) fileRef.current.play()
      document.querySelector('.video-lesson__frame')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } catch { /* abaikan */ }
  }

  const activeCp = VIDEO.checkpoints.find((c) => c.id === active)
  const activeDone = activeCp ? checkpointDone(activeCp.id, state) : false

  return (
    <div className="video-lesson">
      <div className="video-lesson__frame">
        {!vid ? (
          <video
            ref={fileRef}
            src={videoFile}
            poster={videoPoster}
            controls
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => checkRef.current(e.currentTarget.currentTime, e.currentTarget.duration, () => e.currentTarget.pause())}
            onEnded={() => update({ videoDone: true })}
          >
            Browser ini tidak dapat memutar video.
          </video>
        ) : !failed ? (
          <div ref={holder} />
        ) : (
          <div className="video-lesson__empty">
            <p>Video tidak dapat dimuat. Periksa koneksi internet, lalu muat ulang halaman. Kuis di bawah tetap bisa dikerjakan.</p>
          </div>
        )}
      </div>

      {!failed && !state.videoDone && (
        <p className="hint">Video akan berhenti sendiri di {VIDEO.checkpoints.length} titik untuk kuis singkat. Tonton sampai selesai.</p>
      )}
      {vid && failed && !state.videoDone && (
        <div className="p13-section__action">
          <Button variant="secondary" onClick={() => update({ videoDone: true })}>Saya sudah menonton video</Button>
        </div>
      )}
      {state.videoDone && <p className="hint hint--ok">Video sudah ditonton sampai selesai.</p>}

      <div className="video-quiz" ref={panel}>
        <div className="video-quiz__tabs" role="tablist" aria-label="Kuis dalam video">
          {VIDEO.checkpoints.map((cp, i) => {
            const done = checkpointDone(cp.id, state)
            return (
              <button
                key={cp.id}
                type="button"
                role="tab"
                aria-selected={active === cp.id}
                className={`video-quiz__tab${active === cp.id ? ' is-active' : ''}${done ? ' is-done' : ''}`}
                onClick={() => setActive(active === cp.id ? null : cp.id)}
              >
                <span className="video-quiz__no">{done ? '✓' : i + 1}</span>
                <span>
                  <strong>{cp.title}</strong>
                  <small>di menit {fmt(cp.at)}</small>
                </span>
              </button>
            )
          })}
        </div>

        {activeCp ? (
          <div className="video-quiz__panel" role="tabpanel">
            <div className="section-head">
              <div>
                <h3>{activeCp.title}</h3>
                <p>{activeCp.hint}</p>
              </div>
              <StatusBadge status={activeDone ? 'Selesai' : 'Sedang dipelajari'} />
            </div>
            <QuizBody id={activeCp.id} state={state} update={update} />
            {paused === activeCp.id && (
              <div className="p13-section__action">
                <Button onClick={resume} disabled={!activeDone} title={activeDone ? undefined : 'Selesaikan kuis ini dulu'}>
                  Lanjut menonton ▶
                </Button>
                {!activeDone && <span className="hint">Selesaikan kuis ini untuk melanjutkan video.</span>}
              </div>
            )}
          </div>
        ) : (
          <p className="hint">Kuis muncul otomatis saat video berhenti. Kamu juga bisa membukanya dengan menekan salah satu kuis di atas.</p>
        )}
      </div>
    </div>
  )
}
