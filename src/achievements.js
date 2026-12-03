import { PROFILES } from './data'

export const ACHIEVEMENTS = [
  {
    id: 'truant', icon: '🙈', title: 'Прогульщик',
    desc: '20 свайпов влево', goal: 20,
    progress: (s) => s.nopeCount || 0,
  },
  {
    id: 'honors', icon: '🎓', title: 'Отличник',
    desc: '5 мэтчей', goal: 5,
    progress: (s) => s.matchIds.length,
  },
  {
    id: 'detective', icon: '🕵️', title: 'Краш-детектив',
    desc: 'Найти взаимность на радаре', goal: 1,
    progress: (s) => (s.scanned && PROFILES.some((p) => s.crushes.includes(p.id) && p.crushOnYou) ? 1 : 0),
  },
]

export const achievementById = (id) => ACHIEVEMENTS.find((a) => a.id === id)
