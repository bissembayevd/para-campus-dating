import { SCHOOL_NAMES } from '../data'

export default function School({ id }) {
  return <abbr className="school" title={SCHOOL_NAMES[id] || id}>{id}</abbr>
}
