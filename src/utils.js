import { SPOTS } from './data'

const KEY = 'para-app-v1'

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
  }
}

export function sharedWindows(me, other) {
  const mine = new Set(me.windows || [])
  return other.windows.filter((c) => mine.has(c))
}

export function compatibility(me, other) {
  const tags = other.tags.filter((t) => me.tags.includes(t)).length
  const quiz = other.quiz.filter((a, i) => me.quiz?.[i] === a).length
  const wins = sharedWindows(me, other).length
  const raw = 28 + tags * 9 + quiz * 8 + wins * 6
  return {
    score: Math.max(31, Math.min(99, raw)),
    tags,
    quiz,
    wins,
  }
}

export function verdict(score) {
  if (score >= 85) return 'Идеальная пара — как кофе и дедлайн'
  if (score >= 70) return 'Сдадите этот предмет на отлично'
  if (score >= 55) return 'Твёрдая четвёрка, есть потенциал'
  return 'Пересдача возможна, но шансы есть'
}

export function planDate(me, other) {
  const wins = sharedWindows(me, other)
  const order = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт']
  wins.sort((a, b) => order.indexOf(a.split('-')[0]) - order.indexOf(b.split('-')[0]))
  const spot = me.spot || SPOTS[other.name.length % SPOTS.length]
  if (!wins.length) return { when: null, spot }
  const [d, t] = wins[0].split('-')
  return { when: `${d}, ${t}`, spot }
}
