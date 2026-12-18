import { useState } from 'react'
import CameraDiagram from '../labs/camera-explorer/CameraDiagram.jsx'
import { PARTS, PARAMS } from '../labs/camera-explorer/labData.js'

// Pop-up 1:15 "Explore Camera": bagian kamera (Lens, Image Sensor, Interface, Mounting)
// ditambah karakteristik (Resolusi, FPS, FOV). Karakteristik yang diklik ikut menyorot
// bagian kamera yang menentukannya.
export const CHARS = [
  {
    id: 'res',
    name: 'Resolusi',
    part: 'sensor',
    partName: 'Image Sensor',
    arti: 'Ukuran gambar dalam piksel, lebar × tinggi. Makin besar, makin detail gambarnya.',
    robot: 'Teknisi memeriksa apakah detail gambar cukup untuk mengenali objek, misalnya membedakan kubus.',
  },
  {
    id: 'fps',
    name: 'FPS',
    part: 'sensor',
    partName: 'Image Sensor (dibatasi juga oleh jalur USB)',
    arti: 'Jumlah gambar (frame) yang dihasilkan setiap detik. Terlalu sedikit, gerakan jadi patah-patah.',
    robot: 'Menentukan seberapa sering robot menerima gambar baru, jadi seberapa cepat robot bisa bereaksi.',
  },
  {
    id: 'fov',
    name: 'FOV',
    part: 'lens',
    partName: 'Lens (bersama ukuran sensor)',
    arti: 'Luas sudut pandang kamera, dalam derajat. Makin lebar, makin banyak yang terlihat.',
    robot: 'Menentukan seberapa luas lingkungan yang dapat dilihat robot, termasuk objek di samping.',
  },
]
export const CHAR_IDS = CHARS.map((c) => c.id)

export default function ExploreCameraFull({ state, update }) {
  const [active, setActive] = useState(null) // { kind: 'part' | 'char', id }

  function pickPart(id) {
    setActive({ kind: 'part', id })
    update((prev) => (prev.partsExplored.includes(id) ? {} : { partsExplored: [...prev.partsExplored, id] }))
  }
  function pickChar(id) {
    setActive({ kind: 'char', id })
    update((prev) => (prev.paramsSeen.includes(id) ? {} : { paramsSeen: [...prev.paramsSeen, id] }))
  }

  const part = active && active.kind === 'part' ? PARTS.find((p) => p.id === active.id) : null
  const ch = active && active.kind === 'char' ? CHARS.find((c) => c.id === active.id) : null
  const value = ch ? (PARAMS.find((p) => p.id === ch.id) || {}).value : null
  const highlight = part ? part.id : ch ? ch.part : null
  const seen = state.partsExplored.length + CHARS.filter((c) => state.paramsSeen.includes(c.id)).length

  return (
    <div className="explore">
      <div className="explore__stage">
        <CameraDiagram activeId={highlight} onSelect={pickPart} mode="explore" />
        <p className="explore__hint">Klik bagian kamera, lalu klik juga karakteristiknya.</p>
        <div className="info-panel" aria-live="polite">
          {part && (
            <>
              <h3>{part.name}</h3>
              <dl>
                <dt>Fungsi</dt>
                <dd>{part.fungsi}</dd>
                <dt>Hubungan dengan sistem robot</dt>
                <dd>{part.hubungan}</dd>
              </dl>
            </>
          )}
          {ch && (
            <>
              <h3>
                {ch.name} {value && <span className="param-detail__value">contoh: {value}</span>}
              </h3>
              <dl>
                <dt>Artinya</dt>
                <dd>{ch.arti}</dd>
                <dt>Ditentukan oleh bagian</dt>
                <dd>{ch.partName}</dd>
                <dt>Bagi teknisi robot</dt>
                <dd>{ch.robot}</dd>
              </dl>
            </>
          )}
          {!active && <p className="empty">Belum ada yang dipilih. Mulai dari bagian atau karakteristik mana saja.</p>}
        </div>

        <p className="lab-count">
          Sudah diperiksa: <strong>{seen}/{PARTS.length + CHARS.length}</strong>
        </p>
      </div>

      <div className="explore__side">
        <p className="explore__lead">Klik <strong>setiap tombol</strong> di bawah ini untuk membaca penjelasannya.</p>
        <p className="explore__group">Bagian kamera</p>
        <div className="explore-btns" role="group" aria-label="Pilih bagian kamera">
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`explore-btn${part && part.id === p.id ? ' is-active' : ''}${state.partsExplored.includes(p.id) ? ' is-seen' : ''}`}
              aria-pressed={!!(part && part.id === p.id)}
              onClick={() => pickPart(p.id)}
            >
              <span className="explore-btn__mark" aria-hidden="true">{state.partsExplored.includes(p.id) ? '✓' : '👆'}</span>
              {p.name}
            </button>
          ))}
        </div>
        <p className="explore__group">Karakteristik</p>
        <div className="explore-btns" role="group" aria-label="Pilih karakteristik kamera">
          {CHARS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`explore-btn${ch && ch.id === c.id ? ' is-active' : ''}${state.paramsSeen.includes(c.id) ? ' is-seen' : ''}`}
              aria-pressed={!!(ch && ch.id === c.id)}
              onClick={() => pickChar(c.id)}
            >
              <span className="explore-btn__mark" aria-hidden="true">{state.paramsSeen.includes(c.id) ? '✓' : '👆'}</span>
              {c.name}
            </button>
          ))}
        </div>


      </div>
    </div>
  )
}
