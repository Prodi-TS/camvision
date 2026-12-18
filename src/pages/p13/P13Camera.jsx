import { useCallback, useEffect, useState } from 'react'
import Card from '../../components/Card.jsx'
import Button from '../../components/Button.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import ProgressBar from '../../components/ProgressBar.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { useAuth } from '../../auth.jsx'
import { saveProgress } from '../../data/progressStore.js'
import CameraExplorerLab from '../labs/camera-explorer/CameraExplorerLab.jsx'
import VideoLesson from './VideoLesson.jsx'
import useP13State from './useP13State.js'
import { TP_CODE, TUJUAN, getActivities } from './p13Data.js'
import './p13.css'

// Susunan P13 (Pembelajaran): video penjelasan interaktif, lalu Camera Explorer (Mission 01).
// Praktik lanjutan (4 tiket bengkel + Webcam-mu) ada di Virtual Lab › Camera Explorer.

function SectionHead({ title, badge, children }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {badge && <span className="badge badge--info">{badge}</span>}
    </div>
  )
}

export default function P13Camera() {
  const { user } = useAuth()
  const { state, update } = useP13State(user.username)
  const [explorer, setExplorer] = useState({ percent: 0, done: false })
  const onExplorer = useCallback((p) => setExplorer((prev) => (prev.percent === p.percent && prev.done === p.done ? prev : p)), [])

  const activities = getActivities(state, explorer.done)
  const doneCount = activities.filter((a) => a.done).length
  const percent = Math.round((doneCount / activities.length) * 100)
  const status = percent === 0 ? 'Belum dimulai' : percent === 100 ? 'Selesai' : 'Sedang dipelajari'

  useEffect(() => {
    saveProgress(user.username, 'p13', percent)
  }, [user.username, percent])

  return (
    <div className="page p13">
      <div className="p13__top">
        <PageHeader
          title="Camera"
          description="Memahami kamera sebagai sensor visual pada Autonomous Mobile Robot."
          icon="camera"
          status={status}
        />
        <div className="p13__tp">
          <span className="badge badge--info">TP {TP_CODE}</span>
        </div>
      </div>

      <Card className="goal">
        <h2>Tujuan Pembelajaran</h2>
        <p>{TUJUAN}</p>
      </Card>

      {/* 1. Video penjelasan interaktif */}
      <Card className="activity">
        <SectionHead title="Video Pembelajaran" badge="VIDEO INTERAKTIF">
          Tonton videonya. Video akan berhenti sebentar untuk kuis singkat, lalu lanjut lagi.
        </SectionHead>
        <VideoLesson state={state} update={update} />
      </Card>

      {/* 2. Camera Explorer (Mission 01) */}
      <section className="p13-section" aria-label="Mission 01 Camera Explorer">
        <CameraExplorerLab onProgress={onExplorer} />
      </section>

      <Card className="activity">
        <h2 className="card__heading">Progres belajar</h2>
        <ProgressBar value={percent} label="Progres belajar" size="lg" />
        <ul className="checklist">
          {activities.map((a) => (
            <li key={a.id} className="checklist__item">
              <span>{a.label}</span>
              <StatusBadge status={a.done ? 'Selesai' : 'Belum dimulai'} />
            </li>
          ))}
        </ul>
      </Card>

      <div className="page-actions">
        <Button to="/virtual-lab/camera-explorer">Lanjut ke Virtual Lab</Button>
        <Button to="/pembelajaran" variant="secondary">
          Kembali ke Pembelajaran
        </Button>
      </div>
      <p className="hint">Di Virtual Lab kamu memperbaiki 4 robot bermasalah, lalu menguji webcam milikmu sendiri.</p>
    </div>
  )
}
