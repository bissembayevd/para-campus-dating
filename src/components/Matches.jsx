import { Fragment, useEffect, useRef, useState } from 'react'
import { ICEBREAKERS } from '../data'
import { planDate } from '../utils'
import School from './School'

export const REVEAL_AT = 5
const isBlind = (msgs) => (msgs || []).length < REVEAL_AT

function Chat({ me, p, messages, onSend, onBack }) {
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [revealing, setRevealing] = useState(false)
  const endRef = useRef(null)
  const prevLen = useRef(messages.length)
  const plan = planDate(me, p)
  const blind = isBlind(messages)
  const left = REVEAL_AT - messages.length

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, typing])

  useEffect(() => {
    if (prevLen.current < REVEAL_AT && messages.length >= REVEAL_AT) {
      setRevealing(true)
      const t = setTimeout(() => setRevealing(false), 1600)
      prevLen.current = messages.length
      return () => clearTimeout(t)
    }
    prevLen.current = messages.length
  }, [messages.length])

  const idCls = blind ? 'blind' : revealing ? 'unblur' : ''

  const send = (body) => {
    const t = body.trim()
    if (!t) return
    onSend({ from: 'me', text: t })
    setText('')
    setTyping(true)
    const theirCount = messages.filter((m) => m.from === 'them').length
    const reply = p.replies[theirCount % p.replies.length]
    setTimeout(() => {
      setTyping(false)
      onSend({ from: 'them', text: reply })
    }, 900 + Math.random() * 900)
  }

  return (
    <div className="chat">
      <div className="chat-head">
        <button className="link" onClick={onBack}>←</button>
        <div className="reveal-wrap">
          <div className={`avatar sm ${idCls}`} style={{ background: `linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})` }}>{p.emoji}</div>
          {revealing && <div className="reveal-burst" aria-hidden>{['✨', '💥', '🎭', '✨', '💖', '⭐'].map((e, i) => <span key={i} style={{ '--i': i }}>{e}</span>)}</div>}
        </div>
        <div>
          <b className={idCls} aria-label={blind ? 'Тайный собеседник' : p.name}>{p.name}</b>
          <span className="online">{typing ? 'печатает…' : blind ? `🎭 слепое свидание · ещё ${left}` : 'в сети · на паре'}</span>
        </div>
      </div>

      <div className="chat-body">
        <div className="sys">
          🎟 Предложенное свидание: <b>{plan.when || 'ищите общее окно'}</b> · {plan.spot}
        </div>
        {blind && (
          <div className="sys blind-note">
            🎭 <b>Слепое свидание.</b> Имя и фото откроются после {REVEAL_AT} сообщений.
            <div className="pips">{Array.from({ length: REVEAL_AT }).map((_, i) => <i key={i} className={i < messages.length ? 'on' : ''} />)}</div>
          </div>
        )}
        {messages.length === 0 && (
          <div className="sys soft">Начни с ледокола 👇 Он сработает лучше, чем «привет».</div>
        )}
        {messages.map((m, i) => (
          <Fragment key={i}>
            <div className={`bubble ${m.from}`}>{m.text}</div>
            {i === REVEAL_AT - 1 && <div className="sys reveal-note">🎭 Маски сняты! Это <b>{p.name}</b> {p.emoji}</div>}
          </Fragment>
        ))}
        {typing && <div className="bubble them typing"><i /><i /><i /></div>}
        <div ref={endRef} />
      </div>

      <div className="chat-foot">
        <button className="ice" title="Ледокол" onClick={() => send(ICEBREAKERS[Math.floor(Math.random() * ICEBREAKERS.length)])}>🧊</button>
        <input value={text} placeholder="Сообщение…" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(text)} />
        <button className="send" onClick={() => send(text)} disabled={!text.trim()}>➤</button>
      </div>
    </div>
  )
}

export default function Matches({ me, matches, chats, openId, setOpenId, onSend }) {
  const open = matches.find((p) => p.id === openId)
  if (open) {
    return <Chat me={me} p={open} messages={chats[open.id] || []}
      onSend={(m) => onSend(open.id, m)} onBack={() => setOpenId(null)} />
  }

  return (
    <div className="page pop">
      <h2 className="page-title">Мэтчи <span className="count">{matches.length}</span></h2>
      {matches.length === 0 ? (
        <div className="empty small">
          <div className="empty-emoji">💌</div>
          <p className="muted">Пока пусто. Свайпни вправо тех, кто нравится. Взаимные симпатии появятся здесь.</p>
        </div>
      ) : (
        <>
          <div className="match-strip">
            {matches.map((p) => {
              const b = isBlind(chats[p.id]) ? 'blind' : ''
              return (
                <button key={p.id} className="strip-item" onClick={() => setOpenId(p.id)}>
                  <div className={`avatar md ${b}`} style={{ background: `linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})` }}>{p.emoji}</div>
                  <span className={b}>{p.name}</span>
                </button>
              )
            })}
          </div>
          <div className="list">
            {matches.map((p) => {
              const msgs = chats[p.id] || []
              const last = msgs[msgs.length - 1]
              const b = isBlind(msgs) ? 'blind' : ''
              return (
                <button key={p.id} className="row" onClick={() => setOpenId(p.id)}>
                  <div className={`avatar md ${b}`} style={{ background: `linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})` }}>{p.emoji}</div>
                  <div className="row-text">
                    <b><span className={b}>{p.name}</span> <small>{b ? '🎭 слепое свидание' : <School id={p.faculty} />}</small></b>
                    <span>{last ? (last.from === 'me' ? 'Ты: ' : '') + last.text : 'Новый мэтч! Напиши первым(ой) ✨'}</span>
                  </div>
                  {!last && <span className="dot" />}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
