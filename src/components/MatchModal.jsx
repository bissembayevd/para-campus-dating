import { compatibility, planDate } from '../utils'

const BITS = ['💘', '✨', '💗', '🎓', '⭐', '💞']

export default function MatchModal({ me, p, superLike, onChat, onClose }) {
  const plan = planDate(me, p)
  const { score } = compatibility(me, p)
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="confetti" aria-hidden>
        {Array.from({ length: 26 }).map((_, i) => (
          <span key={i} style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i % 9) * 0.12}s`,
            animationDuration: `${2.2 + (i % 5) * 0.4}s`,
            fontSize: `${16 + (i % 4) * 6}px`,
          }}>{BITS[i % BITS.length]}</span>
        ))}
      </div>
      <div className="match-card pop" onClick={(e) => e.stopPropagation()}>
        <p className="match-kicker">{superLike ? 'Ты позвал(а) на пару и…' : 'Взаимно!'}</p>
        <h2 className="match-title">Это ПАРА!</h2>
        <div className="duo">
          <div className="avatar xl me">{me.emoji}</div>
          <div className="duo-heart">♥</div>
          <div className="avatar xl" style={{ background: `linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})` }}>{p.emoji}</div>
        </div>
        <p className="muted center">Вы с {p.name} совпали на <b>{score}%</b></p>

        <div className="ticket">
          <div className="ticket-l">
            <span className="ticket-label">Билет на свидание</span>
            <b>{plan.when || 'Найдите время вместе'}</b>
            <span>📍 {plan.spot}</span>
          </div>
          <div className="ticket-r">ADMIT<br />2</div>
        </div>

        <div className="stack">
          <button className="btn primary big" onClick={onChat}>Написать {p.name} 💬</button>
          <button className="btn ghost" onClick={onClose}>Свайпать дальше</button>
        </div>
      </div>
    </div>
  )
}
