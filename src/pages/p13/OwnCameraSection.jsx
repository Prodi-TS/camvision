import Card from '../../components/Card.jsx'
import { useAuth } from '../../auth.jsx'
import OwnCamera from './OwnCamera.jsx'
import useP13State from './useP13State.js'
import './p13.css'

// Webcam-mu: kini bagian dari Virtual Lab › Camera Explorer (setelah 4 tiket bengkel).
// Data tetap disimpan di state P13 (ownCam) supaya portofolio lama tetap terbaca.
export default function OwnCameraSection() {
  const { user } = useAuth()
  const { state, update } = useP13State(user.username)
  return (
    <div className="page p13">
      <Card className="activity">
        <div className="section-head">
          <div>
            <h2>Webcam-mu</h2>
            <p>Ukur webcam yang kamu pegang, isi datasheet-nya, lalu nilai apakah cocok untuk misi AMR.</p>
          </div>
          <span className="badge badge--info">WEBCAM USB</span>
        </div>
        <OwnCamera
          value={state.ownCam}
          onChange={(patch) => update((prev) => ({ ownCam: { ...(prev.ownCam || {}), ...patch } }))}
        />
      </Card>
    </div>
  )
}
