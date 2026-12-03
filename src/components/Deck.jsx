import { useEffect, useRef, useState } from 'react'
import { compatibility, sharedWindows, verdict } from '../utils'
import School from './School'

function Ring({ value }) {
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <div className="ring" title="Совместимость">
      <svg viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} className="ring-bg" />
        <circle cx="32" cy="32" r={r} className="ring-fg"
          strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} />
      </svg>
      <span>{value}%</span>
    </div>
  )
}

function SwipeCard({ me, p, onSwipe, isTop, depth }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false })
  const [leaving, setLeaving] = useState(null)
  const start = useRef(null)
  const comp = compatibility(me, p)
  const wins = sharedWindows(me, p)

  const fly = (dir) => {
    if (leaving) return
    setLeaving(dir)
    setTimeout(() => onSwipe(p, dir), 280)
  }

  useEffect(() => {
    if (!isTop) return
    const onKey = (e) => {
      if (e.key === 'ArrowRight') fly('like')
      if (e.key === 'ArrowLeft') fly('nope')
      if (e.key === 'ArrowUp') fly('super')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (!isTop) return
    const h = (e) => fly(e.detail)
    window.addEventListener('para-swipe', h)
    return () => window.removeEventListener('para-swipe', h)
  })

  const down = (e) => {
    if (!isTop || leaving) return
    start.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDrag({ x: 0, y: 0, active: true })
  }
  const move = (e) => {
    if (!start.current) return
    setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, active: true })
  }
  const up = () => {
    if (!start.current) return
    start.current = null
    if (drag.x > 110) fly('like')
    else if (drag.x < -110) fly('nope')
    else if (drag.y < -130) fly('super')
    setDrag({ x: 0, y: 0, active: false })
  }

  let tx = drag.x, ty = drag.y, rot = drag.x / 14
  if (leaving === 'like') { tx = 600; rot = 30 }
  if (leaving === 'nope') { tx = -600; rot = -30 }
  if (leaving === 'super') { ty = -900; tx = 0; rot = 0 }

  const style = isTop
    ? {
        transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`,
        transition: drag.active ? 'none' : 'transform .3s cubic-bezier(.2,.8,.3,1.2)',
      }
    : { transform: `translateY(${depth * 12}px) scale(${1 - depth * 0.05})` }

  const likeO = Math.max(0, Math.min(1, drag.x / 110))
  const nopeO = Math.max(0, Math.min(1, -drag.x / 110))
  const superO = Math.max(0, Math.min(1, -drag.y / 130))

  return (
    <div className={`swipe-card ${isTop ? 'top' : ''}`} style={{ ...style, zIndex: 10 - depth }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="stamp like" style={{ opacity: leaving === 'like' ? 1 : likeO }}>ПАРА ✓</div>
      <div className="stamp nope" style={{ opacity: leaving === 'nope' ? 1 : nopeO }}>ПРОГУЛ ✗</div>
      <div className="stamp super" style={{ opacity: leaving === 'super' ? 1 : superO }}>НА ПАРУ! ⭐</div>

      <div className="photo" style={{ background: `linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})` }}>
        <span className="photo-emoji">{p.emoji}</span>
        <Ring value={comp.score} />
        <div className="photo-name">
          <h3>{p.name}, {p.age}</h3>
          <span><School id={p.faculty} /> · {p.course} курс</span>
        </div>
      </div>

      <div className="card-body">
        <p className="verdict">{verdict(comp.score)}</p>
        <p className="bio">{p.bio}</p>
        <div className="chips small">
          {p.tags.map((t) => (
            <span key={t} className={`chip static ${me.tags.includes(t) ? 'match' : ''}`}>{t}</span>
          ))}
        </div>
        <div className="facts">
          <div className="fact">
            <b>📅 {wins.length === 0 ? 'Нет общих окон' : wins.length === 1 ? '1 общее окно' : `${wins.length} общих окна`}</b>
            <span>{wins.length ? wins.slice(0, 3).join(' · ').replaceAll('-', ' ') : 'придётся прогулять 😈'}</span>
          </div>
          <div className="fact">
            <b>🧪 {comp.quiz}/5 в зачётке</b>
            <span>одинаковые ответы</span>
          </div>
        </div>
        <div className="flags">
          <div className="flag green">🟢 {p.green}</div>
          <div className="flag red">🔴 {p.red}</div>
        </div>
      </div>
    </div>
  )
}

export default function Deck({ me, queue, onSwipe, onReset }) {
  const shown = queue.slice(0, 3)
  const push = (dir) => window.dispatchEvent(new CustomEvent('para-swipe', { detail: dir }))

  if (!queue.length) {
    return (
      <div className="empty pop">
        <div className="empty-emoji">🎓</div>
        <h2>Пары на сегодня закончились</h2>
        <p className="muted">Ты посмотрел(а) все анкеты. Проверь мэтчи или краш-радар, а можно начать заново.</p>
        <button className="btn primary" onClick={onReset}>Пересмотреть анкеты ↺</button>
      </div>
    )
  }

  return (
    <div className="deck-wrap">
      <div className="deck">
        {shown.map((p, i) => (
          <SwipeCard key={p.id} me={me} p={p} isTop={i === 0} depth={i} onSwipe={onSwipe} />
        )).reverse()}
      </div>
      <div className="actions">
        <button className="act nope" aria-label="Прогул" onClick={() => push('nope')}>✗</button>
        <button className="act super" aria-label="Пригласить на пару" onClick={() => push('super')}>⭐</button>
        <button className="act like" aria-label="Пара" onClick={() => push('like')}>♥</button>
      </div>
      <p className="hint">Свайпай карточку или жми ← ↑ →</p>
    </div>
  )
}
