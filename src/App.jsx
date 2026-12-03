import { useEffect, useMemo, useState } from 'react'
import { PROFILES, LEGACY_FACULTY, visibleProfiles } from './data'
import { GenderPicker } from './components/Onboarding'
import { compatibility, loadState, saveState } from './utils'
import Onboarding from './components/Onboarding'
import Deck from './components/Deck'
import MatchModal from './components/MatchModal'
import Matches from './components/Matches'
import CrushRadar from './components/CrushRadar'
import Profile from './components/Profile'
import Bottle from './components/Bottle'
import { ACHIEVEMENTS, achievementById } from './achievements'

const EMPTY = { me: null, swiped: {}, matchIds: [], chats: {}, crushes: [], scanned: false, nopeCount: 0, achievements: {} }

const TABS = [
  { id: 'deck', icon: '🃏', label: 'Пары' },
  { id: 'matches', icon: '💬', label: 'Мэтчи' },
  { id: 'bottle', icon: '🍾', label: 'Бутылочка' },
  { id: 'radar', icon: '📡', label: 'Радар' },
  { id: 'profile', icon: '🎓', label: 'Я' },
]

export default function App() {
  const [state, setState] = useState(() => {
    const saved = loadState() || {}
    const nopeCount = saved.nopeCount ?? Object.values(saved.swiped || {}).filter((d) => d === 'nope').length
    const me = saved.me ? { ...saved.me, faculty: LEGACY_FACULTY[saved.me.faculty] || saved.me.faculty } : null
    return { ...EMPTY, ...saved, me, nopeCount }
  })
  const [tab, setTab] = useState('deck')
  const [modal, setModal] = useState(null)
  const [openChat, setOpenChat] = useState(null)
  const [toast, setToast] = useState(null)
  const [achQueue, setAchQueue] = useState([])

  useEffect(() => saveState(state), [state])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 1800)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!state.me) return
    const fresh = ACHIEVEMENTS.filter((a) => !state.achievements[a.id] && a.progress(state) >= a.goal)
    if (!fresh.length) return
    const now = Date.now()
    setState((s) => ({ ...s, achievements: { ...s.achievements, ...Object.fromEntries(fresh.map((a) => [a.id, now])) } }))
    setAchQueue((q) => [...q, ...fresh.map((a) => a.id).filter((id) => !q.includes(id))])
  }, [state])
  useEffect(() => {
    if (!achQueue.length) return
    const t = setTimeout(() => setAchQueue((q) => q.slice(1)), 3200)
    return () => clearTimeout(t)
  }, [achQueue])

  const { me } = state
  const patch = (p) => setState((s) => ({ ...s, ...(typeof p === 'function' ? p(s) : p) }))

  const queue = useMemo(() => {
    if (!me) return []
    return visibleProfiles(me).filter((p) => !state.swiped[p.id])
      .sort((a, b) => compatibility(me, b).score - compatibility(me, a).score)
  }, [me, state.swiped])

  const matches = PROFILES.filter((p) => state.matchIds.includes(p.id))
  const unread = matches.filter((p) => !(state.chats[p.id] || []).length).length

  const onSwipe = (p, dir) => {
    const isMatch = dir !== 'nope' && (p.likesYou || (dir === 'super' && compatibility(me, p).score >= 60))
    patch((s) => ({
      swiped: { ...s.swiped, [p.id]: dir },
      nopeCount: s.nopeCount + (dir === 'nope' ? 1 : 0),
      matchIds: isMatch && !s.matchIds.includes(p.id) ? [...s.matchIds, p.id] : s.matchIds,
    }))
    if (isMatch) setModal({ p, superLike: dir === 'super' })
    else if (dir === 'nope') setToast('Прогул засчитан 🙈')
    else setToast(dir === 'super' ? 'Приглашение отправлено ⭐' : 'Лайк отправлен 💌')
  }

  const onScan = () => {
    patch((s) => {
      const mutual = PROFILES.filter((p) => s.crushes.includes(p.id) && p.crushOnYou).map((p) => p.id)
      return { scanned: true, matchIds: [...new Set([...s.matchIds, ...mutual])] }
    })
  }

  if (!me) {
    return (
      <Shell>
        <Onboarding onDone={(m) => patch({ me: m })} />
      </Shell>
    )
  }

  if (!me.gender) {
    return (
      <Shell>
        <div className="modal-bg">
          <div className="match-card pop">
            <p className="match-kicker">Обновление ПАРЫ</p>
            <h2 className="center">Кто ты, {me.name}?</h2>
            <p className="muted center">Теперь мы показываем анкеты противоположного пола. Выбери, чтобы продолжить.</p>
            <GenderPicker value={null} onChange={(g) => patch((s) => {
              const next = { ...s.me, gender: g }
              const ok = new Set(visibleProfiles(next).map((p) => p.id))
              return { me: next, crushes: s.crushes.filter((id) => ok.has(id)), scanned: false }
            })} />
          </div>
        </div>
      </Shell>
    )
  }

  const stats = {
    seen: Object.keys(state.swiped).length,
    likes: Object.values(state.swiped).filter((d) => d !== 'nope').length,
    matches: state.matchIds.length,
  }
  const inChat = tab === 'matches' && openChat

  return (
    <Shell>
      {!inChat && (
        <header className="topbar">
          <div className="logo">ПАРА<span>.</span></div>
          <div className="me-pill">{me.emoji} {me.name}</div>
        </header>
      )}

      <main className={`content ${inChat ? 'no-pad' : ''}`}>
        {tab === 'deck' && (
          <Deck me={me} queue={queue} onSwipe={onSwipe} onReset={() => patch({ swiped: {} })} />
        )}
        {tab === 'matches' && (
          <Matches me={me} matches={matches} chats={state.chats} openId={openChat} setOpenId={setOpenChat}
            onSend={(id, m) => patch((s) => ({ chats: { ...s.chats, [id]: [...(s.chats[id] || []), m] } }))} />
        )}
        {tab === 'bottle' && (
          <Bottle me={me} onWrite={(p) => {
            patch((s) => ({ matchIds: s.matchIds.includes(p.id) ? s.matchIds : [...s.matchIds, p.id] }))
            setOpenChat(p.id)
            setTab('matches')
          }} />
        )}
        {tab === 'radar' && (
          <CrushRadar me={me} crushes={state.crushes} scanned={state.scanned}
            setCrushes={(c) => patch({ crushes: c, scanned: false })} onScan={onScan} />
        )}
        {tab === 'profile' && (
          <Profile me={me} stats={stats} state={state}onReset={() => { setState(EMPTY); setTab('deck') }} />
        )}
      </main>

      {!inChat && (
        <nav className="tabbar">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => { setTab(t.id); setOpenChat(null) }}>
              <span className="ti">{t.icon}{t.id === 'matches' && unread > 0 && <em>{unread}</em>}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      )}

      {toast && <div className="toast">{toast}</div>}

      {achQueue.length > 0 && (() => {
        const a = achievementById(achQueue[0])
        return (
          <div key={a.id} className="ach-toast" role="status" onClick={() => setAchQueue((q) => q.slice(1))}>
            <span className="ach-icon">{a.icon}</span>
            <div>
              <small>Достижение получено!</small>
              <b>{a.title}</b>
              <span>{a.desc}</span>
            </div>
          </div>
        )
      })()}

      {modal && (
        <MatchModal me={me} p={modal.p} superLike={modal.superLike}
          onClose={() => setModal(null)}
          onChat={() => { setOpenChat(modal.p.id); setTab('matches'); setModal(null) }} />
      )}
    </Shell>
  )
}

function Shell({ children }) {
  return (
    <div className="stage">
      <aside className="side">
        <div className="side-logo">ПАРА<span>.</span></div>
        <h1>Сайт знакомств, где «пара» — это не только лекция.</h1>
        <p>Свайпы, зачётка совместимости, совпадение по окнам в расписании и тайный краш-радар.</p>
        <div className="side-stickers">
          <span className="sticker s1">📅 общие окна</span>
          <span className="sticker s2">🧪 зачётка</span>
          <span className="sticker s3">📡 краш-радар</span>
          <span className="sticker s4">🎟 билет на свидание</span>
          <span className="sticker s1">🍾 бутылочка</span>
          <span className="sticker s2">🎭 слепое свидание</span>
        </div>
      </aside>
      <div className="phone">{children}</div>
    </div>
  )
}
