import { useState } from 'react'
import { QUIZ, DAYS, SLOTS, GENDERS } from '../data'
import School from './School'
import { ACHIEVEMENTS } from '../achievements'

export default function Profile({ me, stats, state, onReset }) {
  const [sure, setSure] = useState(false)
  return (
    <div className="page pop">
      <div className="profile-head">
        <div className="avatar xl me">{me.emoji}</div>
        <div>
          <h2>{me.name}</h2>
          <span className="muted"><School id={me.faculty} /> · {me.course} курс</span>
          {me.gender && <span className="gender-tag">{GENDERS[me.gender].icon} {GENDERS[me.gender].word}</span>}
        </div>
      </div>

      <div className="stats">
        <div><b>{stats.seen}</b><span>анкет</span></div>
        <div><b>{stats.likes}</b><span>лайков</span></div>
        <div><b>{stats.matches}</b><span>мэтчей</span></div>
      </div>

      <section className="sec">
        <h3>Достижения ({ACHIEVEMENTS.filter((a) => state.achievements?.[a.id]).length}/{ACHIEVEMENTS.length})</h3>
        <div className="ach-list">
          {ACHIEVEMENTS.map((a) => {
            const got = state.achievements?.[a.id]
            const val = Math.min(a.goal, a.progress(state))
            return (
              <div key={a.id} className={`ach ${got ? 'got' : 'locked'}`}>
                <span className="ach-icon">{got ? a.icon : '🔒'}</span>
                <div className="ach-text">
                  <b>{a.title}</b>
                  <span>{a.desc}</span>
                  {got ? (
                    <small>Получено {new Date(got).toLocaleDateString('ru-RU')}</small>
                  ) : (
                    <div className="ach-bar"><i style={{ width: `${(val / a.goal) * 100}%` }} /><em>{val}/{a.goal}</em></div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="sec">
        <h3>Вайб</h3>
        <div className="chips small">{me.tags.map((t) => <span key={t} className="chip static">{t}</span>)}</div>
      </section>

      <section className="sec">
        <h3>Зачётка</h3>
        <div className="zachetka">
          {QUIZ.map((q, i) => (
            <div key={i} className="z-row">
              <span>{q.q}</span>
              <b>{q.a[me.quiz[i]] ?? '—'}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="sec">
        <h3>Окна ({me.windows.length})</h3>
        <div className="mini-sched">
          {DAYS.map((d) => (
            <div key={d} className="mini-col">
              <span>{d}</span>
              {SLOTS.map((s) => <i key={s} className={me.windows.includes(`${d}-${s}`) ? 'on' : ''} />)}
            </div>
          ))}
        </div>
      </section>

      <section className="sec">
        <h3>Место для свиданий</h3>
        <p>📍 {me.spot}</p>
      </section>

      <button className="btn danger full" onClick={() => (sure ? onReset() : setSure(true))}>
        {sure ? 'Точно? Нажми ещё раз' : 'Отчислиться (сбросить всё)'}
      </button>
    </div>
  )
}
