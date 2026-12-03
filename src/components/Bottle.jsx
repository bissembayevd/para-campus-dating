import { useRef, useState } from 'react'
import { visibleProfiles } from '../data'
import School from './School'
import { compatibility } from '../utils'

const SPIN_MS = 3000

const grad = (p) => ({ background: `linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})` })

export default function Bottle({ me, onWrite }) {
  const PROFILES = visibleProfiles(me)
  const STEP = 360 / PROFILES.length
  const [angle, setAngle] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [picked, setPicked] = useState(null)
  const [result, setResult] = useState(null)
  const timer = useRef(null)

  const spin = () => {
    if (spinning) return
    const i = Math.floor(Math.random() * PROFILES.length)
    const jitter = (Math.random() - 0.5) * STEP * 0.4
    const current = ((angle % 360) + 360) % 360
    const delta = ((i * STEP + jitter - current) % 360 + 360) % 360
    setPicked(null)
    setResult(null)
    setSpinning(true)
    setAngle(angle + 360 * 5 + delta)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSpinning(false)
      setPicked(PROFILES[i].id)
      setTimeout(() => setResult(PROFILES[i]), 450)
    }, SPIN_MS)
  }

  return (
    <div className="page pop">
      <h2 className="page-title">Бутылочка 🍾</h2>
      <p className="muted">Крути — и бутылочка сама выберет тебе обязательную пару. Отказ = прогул.</p>

      <div className="wheel">
        <div className="wheel-ring" />
        {PROFILES.map((p, i) => {
          const a = (i * STEP * Math.PI) / 180
          return (
            <div key={p.id}
              className={`wheel-seat ${picked === p.id ? 'picked' : ''} ${picked && picked !== p.id ? 'dim' : ''}`}
              style={{ left: `${50 + Math.sin(a) * 40}%`, top: `${50 - Math.cos(a) * 40}%` }}>
              <div className="avatar md" style={grad(p)}>{p.emoji}</div>
              <span>{p.name}</span>
            </div>
          )
        })}
        <div className="bottle" style={{ transform: `translate(-50%, -50%) rotate(${angle}deg)`, transitionDuration: `${SPIN_MS}ms` }}>
          <svg viewBox="0 0 40 120" aria-hidden>
            <rect x="15" y="2" width="10" height="10" rx="2" fill="var(--coral)" stroke="var(--ink)" strokeWidth="2.5" />
            <path d="M15 12 h10 v18 q10 8 10 22 v58 q0 6 -6 6 h-18 q-6 0 -6 -6 v-58 q0 -14 10 -22 z"
              fill="#3ddc97" stroke="var(--ink)" strokeWidth="2.5" />
            <rect x="8" y="62" width="24" height="26" rx="3" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="2.5" />
            <text x="20" y="80" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--ink)">♥</text>
          </svg>
        </div>
      </div>

      <button className="btn primary big full" onClick={spin} disabled={spinning}>
        {spinning ? 'Крутится…' : 'Крутить 🍾'}
      </button>

      {result && (
        <div className="modal-bg" onClick={() => setResult(null)}>
          <div className="match-card pop" onClick={(e) => e.stopPropagation()}>
            <p className="match-kicker">Бутылочка решила…</p>
            <h2 className="match-title small">Обязательная пара</h2>
            <div className="duo">
              <div className="avatar xl me">{me.emoji}</div>
              <div className="duo-heart">🍾</div>
              <div className="avatar xl" style={grad(result)}>{result.emoji}</div>
            </div>
            <p className="muted center">
              <b>{result.name}</b>, <School id={result.faculty} /> · {result.course} курс<br />
              Совместимость: <b>{compatibility(me, result).score}%</b>. Посещение обязательно!
            </p>
            <div className="stack">
              <button className="btn primary big" onClick={() => onWrite(result)}>Написать 💬</button>
              <button className="btn ghost" onClick={() => { setResult(null); spin() }}>Крутить ещё</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
