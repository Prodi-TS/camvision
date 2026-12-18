import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Icon from '../components/Icon.jsx'
import { LabParentTag } from '../components/LabParent.jsx'
import useModuleProgress from '../data/useModuleProgress.js'
import { statusOf } from '../data/progressStore.js'

// P14, P15, dan P16 dipelajari dalam satu halaman Vision Pipeline, jadi tampil sebagai satu kartu.
const VP_IDS = ['p14', 'p15', 'p16']
function mergeVisionPipeline(modules) {
  const vp = modules.filter((m) => VP_IDS.includes(m.id))
  if (vp.length === 0) return modules
  const progress = Math.round(vp.reduce((s, m) => s + m.progress, 0) / vp.length)
  const card = {
    id: 'vision-pipeline',
    title: 'Vision Pipeline',
    description: 'Image Processing, Object Detection, dan AMR Vision Mission dalam satu video.',
    icon: 'robot',
    progress,
    status: statusOf(progress),
    parentOf: 'p14',
  }
  const out = []
  modules.forEach((m) => {
    if (m.id === 'p14') out.push(card)
    else if (!VP_IDS.includes(m.id)) out.push(m)
  })
  return out
}

export default function Learning() {
  const { modules } = useModuleProgress()
  const learningModules = mergeVisionPipeline(modules)
  return (
    <div className="page">
      <PageHeader
        title="Pembelajaran"
        description="Materi dari Camera sampai Vision Optimization."
        icon="book"
      />

      <div className="grid grid--cards">
        {learningModules.map((m) => (
          <Card key={m.id} className="item-card">
            <div className="item-card__top">
              <div className="card__icon">
                <Icon name={m.icon} size={22} />
              </div>
              <StatusBadge status={m.status} />
            </div>
            <h2>{m.title}</h2>
            <p>{m.description}</p>
            <LabParentTag moduleId={m.parentOf || m.id} hideStage={!!m.parentOf} />
            <div className="item-card__action">
              <Button to={`/pembelajaran/${m.id}`}>{m.progress > 0 ? 'Lanjutkan' : 'Mulai'}</Button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="card--accent quiz-banner">
        <div>
          <h2>Quiz</h2>
          <p>Uji pemahamanmu setelah mempelajari materi.</p>
        </div>
        <Button to="/quiz">Masuk Quiz</Button>
      </Card>
    </div>
  )
}
