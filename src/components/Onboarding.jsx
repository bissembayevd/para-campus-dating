import { useState } from 'react'
import { DAYS, SLOTS, FACULTIES, SCHOOL_NAMES, GENDERS, TAGS, QUIZ, SPOTS } from '../data'

const EMOJIS = ['😎', '🦊', '🐼', '🌻', '🔥', '🦄', '🐸', '🍉', '🚀', '🎧', '🐱', '⭐']

export function GenderPicker({ value, onChange }) {
  return (
    <div className="gender-pick">
      {Object.entries(GENDERS).map(([g, v]) => (
        <button key={g} type="button" className={`gender-btn ${value === g ? 'on' : ''}`} aria-pressed={value === g}
          onClick={() => onChange(g)}>
          <span>{v.icon}</span>{v.label}
        </button>
      ))}
    </div>
  )
}

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0)
  const [qi, setQi] = useState(0)
  const [me, setMe] = useState({
    name: '', gender: null, faculty: 'SITE', course: 1, emoji: '😎',
    tags: [], quiz: [], windows: [], spot: SPOTS[0],
  })
  const set = (patch) => setMe((m) => ({ ...m, ...patch }))
  const toggle = (key, val, max = 99) =>
    setMe((m) => {
      const has = m[key].includes(val)
      if (!has && m[key].length >= max) return m
      return { ...m, [key]: has ? m[key].filter((x) => x !== val) : [...m[key], val] }
    })

  const steps = 6
  const canNext =
    (step === 1 && me.name.trim().length > 1 && !!me.gender) ||
    (step === 2 && me.tags.length >= 3) ||
    (step === 4 && me.windows.length >= 1) ||
    step === 0 || step === 5

  const next = () => (step === 5 ? onDone(me) : setStep(step + 1))

  return (
    <div className="onb">
      {step > 0 && (
        <div className="progress">
          {Array.from({ length: steps - 1 }).map((_, i) => (
            <span key={i} className={i < step ? 'on' : ''} />
          ))}
        </div>
      )}

      {step === 0 && (
        <div className="onb-hero pop">
          <div className="logo-big">ПАРА<span>.</span></div>
          <p className="lead">
            Найди свою пару — <s>в расписании</s> в универе.
          </p>
          <ul className="feature-list">
            <li><b>📅 Совпадение по окнам.</b> Мы ищем людей, у которых свободны те же часы, что и у тебя.</li>
            <li><b>🧪 Зачётка совместимости.</b> Пять честных вопросов о дедлайнах и столовой.</li>
            <li><b>📡 Краш-радар.</b> Тайно отметь, кто нравится. Узнаешь, только если это взаимно.</li>
          </ul>
          <button className="btn primary big" onClick={next}>Записаться на пару →</button>
          <p className="tiny">Демо: все анкеты вымышленные, данные хранятся только в твоём браузере.</p>
        </div>
      )}

      {step === 1 && (
        <div className="card-panel pop" key="s1">
          <h2>Кто ты?</h2>
          <label className="field">
            <span>Имя</span>
            <input autoFocus value={me.name} maxLength={20} placeholder="Например, Дос"
              onChange={(e) => set({ name: e.target.value })} />
          </label>
          <div className="field">
            <span>Пол</span>
            <GenderPicker value={me.gender} onChange={(g) => set({ gender: g })} />
          </div>
          <div className="field">
            <span>Школа KBTU</span>
            <div className="chips school-chips">
              {FACULTIES.map((f) => (
                <button key={f} title={SCHOOL_NAMES[f]} className={`chip ${me.faculty === f ? 'on' : ''}`} onClick={() => set({ faculty: f })}>{f}</button>
              ))}
            </div>
            <p className="tiny left">{SCHOOL_NAMES[me.faculty]}</p>
          </div>
          <div className="field">
            <span>Курс</span>
            <div className="chips">
              {[1, 2, 3, 4].map((c) => (
                <button key={c} className={`chip ${me.course === c ? 'on' : ''}`} onClick={() => set({ course: c })}>{c} курс</button>
              ))}
            </div>
          </div>
          <div className="field">
            <span>Аватар</span>
            <div className="emoji-grid">
              {EMOJIS.map((e) => (
                <button key={e} className={`emoji-btn ${me.emoji === e ? 'on' : ''}`} onClick={() => set({ emoji: e })}>{e}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card-panel pop" key="s2">
          <h2>Твой вайб</h2>
          <p className="muted">Выбери от 3 до 6 тегов ({me.tags.length}/6)</p>
          <div className="chips">
            {TAGS.map((t) => (
              <button key={t} className={`chip ${me.tags.includes(t) ? 'on' : ''}`} onClick={() => toggle('tags', t, 6)}>{t}</button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card-panel pop" key={`q${qi}`}>
          <div className="quiz-head">
            <button className="link" onClick={() => (qi > 0 ? setQi(qi - 1) : setStep(2))}>← назад</button>
            <span className="badge">Зачётка · {qi + 1}/{QUIZ.length}</span>
          </div>
          <h2>{QUIZ[qi].q}</h2>
          <div className="quiz-opts">
            {QUIZ[qi].a.map((a, i) => (
              <button key={a} className="opt" onClick={() => {
                const quiz = [...me.quiz]
                quiz[qi] = i
                set({ quiz })
                if (qi < QUIZ.length - 1) setQi(qi + 1)
                else setStep(4)
              }}>
                <span className="opt-letter">{'АБВГ'[i]}</span>{a}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="card-panel pop" key="s4">
          <h2>Твои окна</h2>
          <p className="muted">Отметь, когда у тебя нет пар. По этим часам мы подберём время для свиданий.</p>
          <div className="sched">
            <div className="sched-row head">
              <span />
              {DAYS.map((d) => <span key={d}>{d}</span>)}
            </div>
            {SLOTS.map((s) => (
              <div className="sched-row" key={s}>
                <span className="time">{s}</span>
                {DAYS.map((d) => {
                  const id = `${d}-${s}`
                  const on = me.windows.includes(id)
                  return (
                    <button key={id} aria-label={id} className={`cell ${on ? 'on' : ''}`} onClick={() => toggle('windows', id)}>
                      {on ? '✓' : ''}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="card-panel pop" key="s5">
          <h2>Любимое место в кампусе</h2>
          <p className="muted">Сюда мы будем звать на свидания.</p>
          <div className="quiz-opts">
            {SPOTS.map((s) => (
              <button key={s} className={`opt ${me.spot === s ? 'on' : ''}`} onClick={() => set({ spot: s })}>📍 {s}</button>
            ))}
          </div>
        </div>
      )}

      {step > 0 && step !== 3 && (
        <div className="onb-nav">
          <button className="btn ghost" onClick={() => setStep(step === 4 ? 3 : step - 1)}>← Назад</button>
          <button className="btn primary" disabled={!canNext} onClick={next}>
            {step === 5 ? 'Готово 🎉' : 'Дальше →'}
          </button>
        </div>
      )}
    </div>
  )
}
