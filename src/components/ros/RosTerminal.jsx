import { useEffect, useMemo, useRef, useState } from 'react'
import { buildGraph, run, complete } from './rosSim.js'
import './ros-terminal.css'

// Terminal ROS 2 tiruan untuk latihan siswa. Semua berjalan di browser.
// props:
//   scenario  : pengubah skenario dasar (lihat BASE_CAMERA di rosSim.js)
//   onCommand : dipanggil tiap perintah selesai diproses -> ({ ok, argv, line })
//   quick     : daftar contoh perintah yang bisa diketuk untuk diisi ke baris perintah
//   title     : judul kecil di bilah atas
const PROMPT = 'siswa@amr:~$'
const MAX_LINES = 400

export default function RosTerminal({ scenario, onCommand, quick = [], title = 'Terminal ROS 2 (simulasi)', height = 320 }) {
  const graph = useMemo(() => buildGraph(scenario), [scenario])
  const [lines, setLines] = useState(() => [
    { text: 'Terminal latihan ROS 2 Jazzy (simulasi). Ketik help untuk melihat perintah.', cls: 'muted' },
  ])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const hist = useRef([])
  const histIdx = useRef(-1)
  const timer = useRef(null)
  const screen = useRef(null)
  const inputRef = useRef(null)
  const onCmd = useRef(onCommand)
  onCmd.current = onCommand

  const push = (items) => setLines((prev) => [...prev, ...items].slice(-MAX_LINES))

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight
  }, [lines, streaming])

  useEffect(() => () => clearInterval(timer.current), [])

  function stop() {
    if (!streaming) return
    clearInterval(timer.current)
    timer.current = null
    setStreaming(false)
    push([{ text: '^C', cls: 'muted' }])
    setTimeout(() => inputRef.current && inputRef.current.focus(), 0)
  }

  function submit(raw) {
    const line = raw.replace(/\s+$/, '')
    push([{ text: `${PROMPT} ${line}`, cls: 'cmd' }])
    setInput('')
    histIdx.current = -1
    if (!line.trim()) return
    hist.current.push(line)
    const word = line.trim().split(/\s+/)[0]
    if (word === 'clear') { setLines([]); return }
    if (word === 'history') {
      push([{ text: hist.current.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join('\n') }])
      return
    }
    const out = []
    let streamFn = null
    let streamMs = 1000
    const io = {
      print: (text, cls) => out.push({ text, cls }),
      stream: (fn, ms) => { streamFn = fn; streamMs = ms },
    }
    const result = run(line, graph, io)
    push(out)
    if (streamFn) {
      setStreaming(true)
      timer.current = setInterval(() => {
        const t = streamFn()
        if (t != null) push([{ text: t }])
      }, streamMs)
      setTimeout(() => screen.current && screen.current.focus(), 0)
    }
    if (onCmd.current) onCmd.current({ ...result, line })
  }

  function doTab() {
    const r = complete(input, graph)
    if (r.options.length) push([{ text: `${PROMPT} ${input}`, cls: 'cmd' }, { text: r.options.join('    ') }])
    setInput(r.line)
    inputRef.current && inputRef.current.focus()
  }

  function histStep(dir) {
    const h = hist.current
    if (!h.length) return
    let i = histIdx.current === -1 ? h.length : histIdx.current
    i = Math.min(h.length, Math.max(0, i + dir))
    histIdx.current = i === h.length ? -1 : i
    setInput(i === h.length ? '' : h[i])
  }

  function onKey(e) {
    if (e.key === 'Enter') { e.preventDefault(); submit(input) }
    else if (e.key === 'Tab') { e.preventDefault(); doTab() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); histStep(-1) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); histStep(1) }
    else if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
      const sel = window.getSelection && String(window.getSelection())
      if (!sel) { e.preventDefault(); push([{ text: `${PROMPT} ${input}^C`, cls: 'cmd' }]); setInput('') }
    } else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); setLines([]) }
  }

  function onScreenKey(e) {
    if (streaming && e.ctrlKey && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); stop() }
  }

  return (
    <div className="rost">
      <div className="rost__bar">
        <span className="rost__dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="rost__title">{title}</span>
      </div>
      <div
        className="rost__screen"
        ref={screen}
        style={{ height }}
        tabIndex={-1}
        onKeyDown={onScreenKey}
        onClick={() => { if (!streaming && !String(window.getSelection())) inputRef.current && inputRef.current.focus() }}
        role="log"
        aria-live="polite"
      >
        {lines.map((l, i) => (
          <pre key={i} className={`rost__line${l.cls ? ` rost__line--${l.cls}` : ''}`}>{l.text}</pre>
        ))}
        {!streaming && (
          <div className="rost__input">
            <span className="rost__prompt">{PROMPT}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => { setInput(e.target.value); histIdx.current = -1 }}
              onKeyDown={onKey}
              aria-label="Ketik perintah"
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="send"
            />
          </div>
        )}
      </div>
      <div className="rost__tools">
        <button type="button" onClick={doTab} disabled={streaming}>Tab ⇥</button>
        <button type="button" onClick={() => histStep(-1)} disabled={streaming}>↑ Riwayat</button>
        <button type="button" onClick={() => submit(input)} disabled={streaming}>Enter ↵</button>
        <button type="button" className={`rost__stop${streaming ? ' is-on' : ''}`} onClick={stop} disabled={!streaming}>■ Stop (Ctrl+C)</button>
      </div>
      {quick.length > 0 && (
        <div className="rost__quick">
          <span>Contoh perintah (ketuk untuk mengisi):</span>
          {quick.map((q) => (
            <button key={q} type="button" disabled={streaming} onClick={() => { setInput(q); inputRef.current && inputRef.current.focus() }}>
              <code>{q}</code>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
