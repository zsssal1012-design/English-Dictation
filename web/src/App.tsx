// 应用外壳 —— 顶栏 (玻璃分段控件) + 页面路由 + 记录入库
import { useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group'
import { AppToaster, Panel, toast } from '@/ui'
import { fmtTime, REC_KEY, allRecords, store, type Quiz, type QuizType, type WordItem } from '@/lib/store'
import { IconChart } from '@/icons'
import WordPage from '@/pages/WordPage'
import PhrasePage from '@/pages/PhrasePage'
import TriPage from '@/pages/TriPage'
import IrrPage from '@/pages/IrrPage'
import QuizPage from '@/pages/QuizPage'
import ResultPage from '@/pages/ResultPage'
import RecordPage from '@/pages/RecordPage'

type Tab = 'word' | 'phrase' | 'tri' | 'irr'
type View = Tab | 'quiz' | 'result' | 'record'

// skill: tabs / options 是"选择", 保持纯文字 —— 不加 emoji 图标
const TABS = [
  { value: 'word' as const, label: '单词' },
  { value: 'phrase' as const, label: '短语' },
  { value: 'tri' as const, label: '三折叠' },
  { value: 'irr' as const, label: '不规则' },
]

/** 交卷 = 把本次默写写入记录(原版 finishQuiz) */
function commitQuiz(quiz: Quiz) {
  const recs = allRecords()
  const items = quiz.items.map((it) =>
    quiz.type === 'tri'
      ? { en: it.en, cn: '', usages: it.usages ?? [], forms: it.forms ?? [], fusages: it.fusages ?? [] }
      : quiz.type === 'irr'
        ? { en: it.en, cn: '', past: it.past ?? '', pp: it.pp ?? '' }
        : { en: it.en, cn: it.cn },
  )
  recs.unshift({
    id: Date.now(),
    ts: Date.now(),
    time: fmtTime(Date.now()),
    type: quiz.type,
    scope: quiz.scope,
    lib: quiz.lib,
    units: quiz.units,
    count: quiz.items.length,
    items,
  })
  store.set(REC_KEY, recs)
}

export default function App() {
  const [view, setView] = useState<View>('word')
  const [tab, setTab] = useState<Tab>('word')
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [recFrom, setRecFrom] = useState<Tab>('word')

  const begin = (type: QuizType, items: WordItem[], scope: string, units: string[], lib?: string) => {
    setQuiz({ type, items, idx: 0, scope, units, lib })
    setView('quiz')
  }

  const switchTab = (t: Tab) => {
    setTab(t)
    setView(t)
  }

  const backToTab = (t: QuizType) => {
    const map: Record<QuizType, Tab> = { word: 'word', phrase: 'phrase', tri: 'tri', irr: 'irr' }
    switchTab(map[t])
  }

  const showTopbar = view !== 'quiz'

  return (
    <div className="flex h-full flex-col gap-2.5 p-2 md:px-3 md:pb-2.5">
      <AppToaster />

      {showTopbar && (
        <Panel className="flex flex-none flex-wrap items-center gap-3 px-3.5 py-1.5">
          {/* 品牌标记 (照抄语文的做法: 跟随主题的蓝渐变方块, 不是 emoji) */}
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#60a5fa] to-[#1d4ed8] text-[15px] font-bold text-white shadow-[0_2px_6px_rgba(29,78,216,.3),inset_0_1px_0_rgba(255,255,255,.5)]">
              英
            </span>
            <h1 className="text-[17px] font-extrabold whitespace-nowrap">英语默写</h1>
          </div>

          {/* 主控件居中 (skill: 顶栏 = 名字在一端, 动作在另一端, 主控制在中间;
              不再用空的 flex-1 撑开) */}
          <div className="mx-auto">
            <GlassTabs
              aria-label="板块"
              size="md"
              options={TABS}
              value={view === 'record' || view === 'result' ? tab : (view as Tab)}
              onValueChange={(v) => switchTab(v as Tab)}
            />
          </div>

          {/* 动作: 图标式工具条 (skill: 工具条动作是图标, 每个带 aria-label) */}
          <GlassButtonGroup aria-label="记录" size="md" className="shrink-0">
            <GlassButtonGroupItem
              aria-label="默写记录"
              reveal="记录"
              onClick={() => {
                setRecFrom(tab)
                setView('record')
              }}
            >
              <IconChart />
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        </Panel>
      )}

      <main className="flex min-h-0 flex-1">
        {view === 'word' && <WordPage onStart={(items, scope, units, lib) => begin('word', items, scope, units, lib)} />}
        {view === 'phrase' && <PhrasePage onStart={(items, scope, units) => begin('phrase', items, scope, units)} />}
        {view === 'tri' && <TriPage onStart={(items, scope, units, lib) => begin('tri', items, scope, units, lib)} />}
        {view === 'irr' && <IrrPage onStart={(items, scope, units) => begin('irr', items, scope, units)} />}
        {view === 'quiz' && quiz && (
          <QuizPage
            quiz={quiz}
            onIndex={(idx) => setQuiz({ ...quiz, idx })}
            onExit={() => {
              const t = quiz.type
              setQuiz(null)
              toast('已退出本次默写（未保存）')
              backToTab(t)
            }}
            onCommit={async () => {
              commitQuiz(quiz)
            }}
            onFinish={() => setView('result')}
          />
        )}
        {view === 'result' && quiz && (
          <ResultPage
            quiz={quiz}
            onBack={() => {
              const t = quiz.type
              setQuiz(null)
              backToTab(t)
            }}
            onViewRecord={() => {
              setRecFrom(tab)
              setView('record')
            }}
          />
        )}
        {view === 'record' && <RecordPage onBack={() => switchTab(recFrom)} />}
      </main>
    </div>
  )
}