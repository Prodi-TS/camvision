import { CHAR_QUIZ, CHAR_TERMS } from './p13Data.js'

// Kuis di dalam video: cocokkan arti dengan istilah karakteristik kamera.
export default function CharacteristicQuiz({ answers, onAnswer }) {
  const correct = CHAR_QUIZ.filter((q) => answers[q.id] === q.answer).length
  return (
    <div className="scenarios">
      {CHAR_QUIZ.map((q, i) => {
        const chosen = answers[q.id]
        const ok = chosen === q.answer
        return (
          <div key={q.id} className="scenario">
            <p className="scenario__prompt">
              <span className="scenario__no">{i + 1}</span>
              {q.prompt}
            </p>
            <div className="scenario__choices" role="group" aria-label={`Pilihan untuk soal ${i + 1}`}>
              {CHAR_TERMS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`choice${chosen === t ? ' is-chosen' : ''}`}
                  aria-pressed={chosen === t}
                  onClick={() => onAnswer(q.id, t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {chosen && (
              <p className={`feedback ${ok ? 'feedback--ok' : 'feedback--retry'}`} role="status">
                {ok ? (
                  <>
                    <strong>Benar.</strong> {q.why}
                  </>
                ) : (
                  'Belum tepat. Ingat lagi penjelasan di video, lalu coba istilah lain.'
                )}
              </p>
            )}
          </div>
        )
      })}
      <p className="scenarios__count">
        Jawaban benar: <strong>{correct} dari {CHAR_QUIZ.length}</strong>
      </p>
    </div>
  )
}
