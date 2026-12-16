// 结果页 —— 本次默写清单, 已自动存入记录
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { PanelInner, Panel } from '@/ui'
import type { Quiz } from '@/lib/store'
import { IconCheck } from '@/icons'

type Props = { quiz: Quiz; onBack: () => void; onViewRecord: () => void }

export default function ResultPage({ quiz, onBack, onViewRecord }: Props) {
  return (
    <section className="flex min-h-0 flex-1 flex-col items-center gap-3">
      <Panel className="flex w-[84%] max-w-[840px] min-h-0 flex-1 flex-col gap-3 px-6 py-4.5">
        <div>
          <div className="flex items-center justify-center gap-2 text-[19px] font-black">
            <IconCheck className="size-[22px] text-blue-600" />
            本次默写完成
          </div>
          <div className="text-center text-[12px] font-bold text-[#7c8aa5]">
            {quiz.scope} · 共 {quiz.items.length} 个 · 已自动存入默写记录
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-wrap content-start gap-2 overflow-y-auto">
          {quiz.items.map((it, i) => (
            <span
              key={i}
              className="flex items-center gap-1.5 rounded-[11px] border border-blue-500/55 bg-gradient-to-br from-blue-300/45 to-blue-200/35 px-3 py-1.5 text-[13px] font-extrabold text-blue-700"
            >
              <span className="text-[11px] font-extrabold text-blue-400">{i + 1}</span>
              {it.en}
            </span>
          ))}
        </div>

        <div className="flex justify-center gap-3">
          <GlassButton size="md" material="tinted" className="bg-blue-600 text-white" onClick={onBack}>
            返回默写页
          </GlassButton>
          <GlassButton size="md" material="tinted" className="bg-slate-500 text-white" onClick={onViewRecord}>
            查看默写记录
          </GlassButton>
        </div>
      </Panel>
      <span className="hidden">
        <PanelInner />
      </span>
    </section>
  )
}