import { useState } from 'react'
import { visibleProfiles } from '../data'

export default function CrushRadar({ me, crushes, setCrushes, scanned, onScan }) {
  const PROFILES = visibleProfiles(me)
  const [scanning, setScanning] = useState(false)
  const toggle = (id) => {
    if (scanning) return
    setCrushes(crushes.includes(id) ? crushes.filter((c) => c !== id) : crushes.length < 3 ? [...crushes, id] : crushes)
  }
  const run = () => {
    setScanning(true)
    setTimeout(() => {
      setScanning(false)
      onScan()
    }, 2600)
  }
  const picked = PROFILES.filter((p) => crushes.includes(p.id))

  return (
    <div className="page pop">
      <h2 className="page-title">Краш-радар 📡</h2>
      <p className="muted">
        Тайно выбери до трёх человек. Если кто-то из них тоже отметил тебя, радар покажет совпадение.
        Если нет, никто ничего не узнает.
      </p>

      <div className={`radar ${scanning ? 'scanning' : ''}`}>
        <div className="radar-sweep" />
        <div className="radar-ring r1" /><div className="radar-ring r2" /><div className="radar-ring r3" />
        {picked.map((p, i) => {
          const mutual = scanned && p.crushOnYou
          const ang = (i / Math.max(picked.length, 1)) * Math.PI * 2 - Math.PI / 2
          return (
            <div key={p.id} className={`blip ${mutual ? 'mutual' : ''} ${scanned && !mutual ? 'quiet' : ''}`}
              style={{ left: `${50 + Math.cos(ang) * 32}%`, top: `${50 + Math.sin(ang) * 32}%` }}>
              {p.emoji}
            </div>
          )
        })}
        <div className="radar-center">{scanning ? '…' : '♥'}</div>
      </div>

      {scanned && picked.length > 0 && (
        <div className="radar-results pop">
          {picked.map((p) => (
            <div key={p.id} className={`result ${p.crushOnYou ? 'yes' : 'no'}`}>
              <span>{p.emoji} {p.name}</span>
              <b>{p.crushOnYou ? 'ВЗАИМНО 💘 — уже в мэтчах' : 'пока тишина 🤫'}</b>
            </div>
          ))}
        </div>
      )}

      <div className="crush-grid">
        {PROFILES.map((p) => (
          <button key={p.id} className={`crush-pick ${crushes.includes(p.id) ? 'on' : ''}`} onClick={() => toggle(p.id)}>
            <div className="avatar sm" style={{ background: `linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})` }}>{p.emoji}</div>
            <span>{p.name}</span>
          </button>
        ))}
      </div>

      <button className="btn primary big full" disabled={!crushes.length || scanning} onClick={run}>
        {scanning ? 'Сканирую кампус…' : `Запустить радар (${crushes.length}/3)`}
      </button>
    </div>
  )
}
