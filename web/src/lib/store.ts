// 本地存储与业务类型。原 App 的键名原样保留, 老数据不丢。
import { LIBS, PHRASE_SECTIONS } from './data'

export type QuizType = 'word' | 'phrase' | 'tri' | 'irr'

export type TriBlock = { t: 'usage' | 'form' | 'fusage'; v: string }
export type TriCard = { id: string; en: string; cat: string; sel: boolean; blocks: TriBlock[] }

export type WordItem = { en: string; cn: string; past?: string; pp?: string; usages?: string[]; forms?: string[]; fusages?: string[] }

export type Quiz = {
  type: QuizType
  items: WordItem[]
  idx: number
  scope: string
  units: string[]
  lib?: string
}

export type RecItem = WordItem
export type Rec = {
  id: number
  ts: number
  time: string
  type: QuizType
  scope: string
  lib?: string
  units: string[]
  count: number
  items: RecItem[]
}

export const store = {
  get<T>(k: string, d: T): T {
    try {
      const v = localStorage.getItem(k)
      return v ? (JSON.parse(v) as T) : d
    } catch {
      return d
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v))
    } catch {
      /* 忽略配额错误 */
    }
  },
}

// 老键 -> 新键 迁移(只搬不删)
;(function migrate() {
  const mv = (from: string, to: string) => {
    const hasNew = localStorage.getItem(to) !== null
    const old = store.get<unknown>(from, null)
    if (!hasNew && old !== null) store.set(to, old)
  }
  mv('writeRecords_v2', 'writeRecords_v3')
  mv('phraseLibs_v2', 'phraseLibs_v3')
})()

export const REC_KEY = 'writeRecords_v3'
export const PHRASE_KEY = 'phraseLibs_v3'
export const TRI_KEY = 'triFold_v2'

export const allRecords = () => store.get<Rec[]>(REC_KEY, [])

export const PHRASE_SECTION_NAMES = PHRASE_SECTIONS

export function fmtTime(ts: number) {
  const d = new Date(ts)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function dateLabel(ts: number) {
  const d = new Date(ts)
  const now = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const ds = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  const ns = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
  if (ds === ns) return '今天'
  const y = new Date(now.getTime() - 86400000)
  const ys = `${y.getFullYear()}-${p(y.getMonth() + 1)}-${p(y.getDate())}`
  if (ds === ys) return '昨天'
  return `${d.getMonth() + 1}月${d.getDate()}日${d.getFullYear() !== now.getFullYear() ? d.getFullYear() + '年' : ''}`
}

export function shuffle<T>(a: T[]): T[] {
  const c = a.slice()
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

/** 单元显示名: Unit 1 / 课外 */
export function unitLabel(lib: string, id: string) {
  const l = LIBS[lib]
  if (l?.units) {
    for (const u of l.units) {
      if (u.id === id) return /^Unit\s/.test(u.name) ? u.name : u.name === '课外' ? '课外' : `Unit ${id.replace('U', '')}`
    }
  }
  return (id || '').replace('U', 'Unit ')
}

export const QUIZ_LABEL: Record<QuizType, string> = {
  word: '单词默写',
  phrase: '短语默写',
  tri: '三折叠默写',
  irr: '不规则动词默写',
}

export const TYPE_LABEL: Record<QuizType, string> = {
  word: '单词',
  phrase: '短语',
  tri: '三折叠',
  irr: '不规则',
}