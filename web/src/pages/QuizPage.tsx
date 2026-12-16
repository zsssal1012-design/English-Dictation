// 默写页 —— 大卡片翻题, 点卡片看答案, 点左/右半屏翻页
import { useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassCard } from '@/components/liquid-glass/glass-card'
import { GlassSlideToConfirm } from '@/components/liquid-glass/glass-slide-to-confirm'
import { toast } from '@/ui'
import { QUIZ_LABEL, type Quiz, type WordItem } from '@/lib/store'
import { IconClose } from '@/icons'

type Props = {
  quiz: Quiz
  onIndex: (idx: number) => void
  onExit: () => void
  onFinish: () => void
  onCommit: () => Promise<void>
}

const esc = (s: string) => s

export default function QuizPage({ quiz, onIndex, onExit, onFinish, onCommit }: Props) {
  const [showAns, setShowAns] = useState(false)
  const it = quiz.items[quiz.idx]
  const ask = quiz.type === 'tri' || quiz.type === 'irr' ? it.en : it.cn
  const ans = quiz.type === 'tri' ? it.cn : it.en
  const pct = ((quiz.idx + 1) / quiz.items.length) * 100

  const prev = () => (quiz.idx > 0 ? onIndex(quiz.idx - 1) : toast('已经是第一个了'))
  const next = () => (quiz.idx < quiz.items.length - 1 ? onIndex(quiz.idx + 1) : finish())

  const finish = () => {
    void onCommit().then(() => onFinish())
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
      {/* 顶行: 玻璃卡片 + 玻璃控件 */}
      <GlassCard blur={0} tint={0.35} className="flex flex-none items-center gap-3 px-3.5 py-2">
        <GlassButton size="sm" material="tinted" className="bg-white text-slate-600" aria-label="退出本次默写" onClick={onExit}>
          <IconClose className="size-4" />
        </GlassButton>
        <span className="text-[14px] font-extrabold whitespace-nowrap text-slate-600">
          {quiz.idx + 1} / {quiz.items.length}
        </span>
        <div className="h-3 flex-1 overflow-hidden rounded-full border border-white/70 bg-white/60">
          <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-700 transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        <span className="rounded-full bg-blue-500/15 px-3 py-1 text-[11px] font-extrabold text-blue-600">{QUIZ_LABEL[quiz.type]}</span>
      </GlassCard>

      {/* 主体: 大卡片。点空白处按 clientX 判定上一题/下一题(与原版一致) */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('[data-quizcard]')) return
          if (e.clientX < window.innerWidth / 2) prev()
          else next()
        }}
      >
        <GlassCard
          live
          data-quizcard=""
          className="flex w-[88%] max-w-[960px] cursor-pointer flex-col items-center gap-6 px-10 py-12 text-center select-none"
          onClick={(e) => {
            e.stopPropagation()
            setShowAns((v) => !v)
          }}
        >
          <div
            className={`max-h-[36vh] overflow-y-auto leading-snug font-black break-words text-[#111826] ${
              ask.length > 18 ? 'text-[36px]' : 'text-[54px]'
            }`}
          >
            {esc(ask)}
          </div>

          {showAns && (
            <div className="flex max-w-[95%] flex-wrap items-stretch justify-center gap-4">
              {quiz.type === 'tri' ? (
                <>
                  {[...(it.usages ?? [])].map((u, i) => (
                    <AnswerBox key={`u${i}`} label="用法" value={u} kind="cn" />
                  ))}
                  {(it.forms ?? []).map((f, i) => (
                    <AnswerBox key={`f${i}`} label="变形" value={f} kind="form" />
                  ))}
                  {(it.fusages ?? []).map((f, i) => (
                    <AnswerBox key={`fu${i}`} label="变形用法" value={f} kind="form" />
                  ))}
                  {!(it.usages?.length || it.forms?.length || it.fusages?.length) && <AnswerBox label="" value={it.en} kind="cn" />}
                </>
              ) : quiz.type === 'irr' ? (
                <>
                  {String(it.past ?? '')
                    .split('|')
                    .map((x) => x.trim())
                    .filter(Boolean)
                    .map((x, i) => (
                      <AnswerBox key={`p${i}`} label="过去式" value={x} kind="cn" />
                    ))}
                  {String(it.pp ?? '')
                    .split('|')
                    .map((x) => x.trim())
                    .filter(Boolean)
                    .map((x, i) => (
                      <AnswerBox key={`q${i}`} label="过去分词" value={x} kind="form" />
                    ))}
                </>
              ) : (
                <AnswerBox label="" value={ans} kind="plain" />
              )}
            </div>
          )}
        </GlassCard>

        <div className="pointer-events-none absolute bottom-3.5 left-6 text-[12.5px] font-extrabold text-blue-600/45 select-none">‹ 点左侧=上一题</div>
        <div className="pointer-events-none absolute bottom-3.5 right-6 text-[12.5px] font-extrabold text-blue-600/45 select-none">点右侧=下一题 ›</div>
        <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-[12.5px] font-extrabold text-blue-600/70 opacity-70 select-none">
          点卡片看答案
        </div>
      </div>

      {/* 滑到底交卷: 玻璃滑杆 (skill 的「Drag」动词) */}
      <div className="flex flex-none items-center justify-center pb-1">
        <GlassSlideToConfirm
          pendingLabel="正在交卷"
          successLabel="已交卷"
          onConfirm={onCommit}
          size="md"
          fillClassName="bg-blue-600 text-white"
          className="w-[420px] max-w-full"
        >
          滑到底交卷
        </GlassSlideToConfirm>
      </div>
    </section>
  )
}

function AnswerBox({ label, value, kind }: { label: string; value: string; kind: 'cn' | 'form' | 'plain' }) {
  const cls =
    kind === 'cn'
      ? 'border-blue-500/50 bg-gradient-to-br from-blue-300/40 to-blue-200/35'
      : kind === 'form'
        ? 'border-violet-500/50 bg-gradient-to-br from-violet-300/40 to-violet-200/35'
        : 'border-white/70 bg-white/60'
  const lbl = kind === 'form' ? 'text-violet-600' : 'text-slate-500'
  const val = kind === 'form' ? 'text-purple-700' : kind === 'plain' ? 'text-slate-800' : 'text-blue-700'
  return (
    <div className={`flex min-w-[140px] flex-col items-center justify-center gap-1.5 rounded-[18px] border px-8 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,.9)] ${cls}`}>
      {label && <span className={`text-[13px] font-extrabold tracking-[2px] ${lbl}`}>{label}</span>}
      <span className={`text-[30px] leading-tight font-black break-words ${val}`}>{value}</span>
    </div>
  )
}

export type { WordItem }