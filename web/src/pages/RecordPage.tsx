// 记录页 —— 类型/单元筛选, 按日期分组, 可展开明细
import { useMemo, useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { Panel, PanelInner, toast } from '@/ui'
import { REC_KEY, allRecords, dateLabel, store, TYPE_LABEL, type QuizType, type Rec } from '@/lib/store'
import { IconBack, IconChart, IconChevronRight, IconTrash } from '@/icons'

type Props = { onBack: () => void }

const TYPE_TABS = [
  { value: 'all', label: '全部' },
  { value: 'word', label: '单词' },
  { value: 'phrase', label: '短语' },
  { value: 'tri', label: '三折叠' },
  { value: 'irr', label: '不规则' },
] as const

export default function RecordPage({ onBack }: Props) {
  const [recs, setRecs] = useState<Rec[]>(() => allRecords())
  const [type, setType] = useState<string>('all')
  const [unit, setUnit] = useState<string>('all')
  const [open, setOpen] = useState<Set<number>>(new Set())
  // 清空记录确认 (skill: 不可逆动作用 GlassDialog, 不用原生 confirm)
  const [askClear, setAskClear] = useState(false)

  const units = useMemo(() => {
    const set = new Set<string>()
    recs.forEach((r) => (r.units || []).forEach((u) => set.add(u)))
    return ['all', ...Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))]
  }, [recs])

  const shown = useMemo(
    () =>
      recs
        .filter((r) => type === 'all' || r.type === type)
        .filter((r) => unit === 'all' || (r.units || []).includes(unit)),
    [recs, type, unit],
  )

  let last = ''
  const groups: { label: string; items: Rec[] }[] = []
  shown.forEach((r) => {
    const label = dateLabel(r.ts)
    if (label !== last) {
      groups.push({ label, items: [] })
      last = label
    }
    groups[groups.length - 1].items.push(r)
  })

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2.5">
      <Panel className="flex flex-none flex-wrap items-center gap-3 px-3.5 py-2">
        <GlassButton size="sm" material="tinted" className="bg-white text-slate-600" icon={<IconBack />} iconPosition="start" onClick={onBack}>
          返回
        </GlassButton>
        <div className="flex flex-1 items-center gap-2 text-[16px] font-black">
          <IconChart className="size-[18px] text-blue-600" />
          默写记录
        </div>
        <GlassButton
          size="sm"
          material="tinted"
          className="bg-rose-50 text-rose-600"
          icon={<IconTrash />}
          iconPosition="start"
          onClick={() => setAskClear(true)}
        >
          清空记录
        </GlassButton>
      </Panel>

      <PanelInner className="flex flex-none flex-wrap items-center gap-2.5 px-3 py-1.5">
        <span className="text-[11px] font-extrabold text-[#7c8aa5]">类型</span>
        {/* 玻璃分段控件 (skill 的「Travel」动词) */}
        <GlassTabs
          aria-label="记录类型"
          size="sm"
          options={TYPE_TABS.map((t) => ({ value: t.value, label: t.label }))}
          value={type}
          onValueChange={setType}
        />
        <span className="ml-2 text-[11px] font-extrabold text-[#7c8aa5]">单元</span>
        <div className="flex flex-wrap gap-1.5">
          {units.map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                unit === u ? 'border-transparent bg-blue-600 text-white' : 'border-slate-200/90 bg-white/60 text-slate-600'
              }`}
            >
              {u === 'all' ? '全部' : u.replace('U', 'Unit ')}
            </button>
          ))}
        </div>
      </PanelInner>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {!shown.length && <div className="py-10 text-center font-bold text-slate-400">暂无默写记录</div>}
        {groups.map((g) => (
          <div key={g.label} className="flex flex-col gap-2">
            <div className="px-1 pt-1 text-[11px] font-black tracking-[1px] text-[#7c8aa5]">{g.label}</div>
            {g.items.map((r) => {
              const isOpen = open.has(r.id)
              return (
                <PanelInner key={r.id} className="px-3.5 py-2.5">
                  <div
                    className="flex cursor-pointer items-center gap-2.5 select-none"
                    onClick={() =>
                      setOpen((prev) => {
                        const n = new Set(prev)
                        n.has(r.id) ? n.delete(r.id) : n.add(r.id)
                        return n
                      })
                    }
                  >
                    <span className="text-[12px] font-extrabold whitespace-nowrap text-slate-700">{r.time}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${badgeCls(r.type)}`}>{TYPE_LABEL[r.type]}</span>
                    <span className="flex-1 truncate text-[12px] font-bold text-slate-500">{r.scope}</span>
                    <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap text-blue-600">
                      {r.count}个
                    </span>
                    <span className={`text-slate-400 transition-transform ${isOpen ? 'rotate-90 text-blue-500' : ''}`}><IconChevronRight className="size-[15px]" /></span>
                  </div>

                  {isOpen && (
                    <div className="mt-2 border-t border-dashed border-slate-400/40 pt-2">
                      {r.items.map((it, i) => (
                        <div key={i} className="flex items-baseline gap-2 border-b border-slate-100/90 py-1.5 text-[12.5px] last:border-b-0">
                          <span className="w-[22px] shrink-0 text-[11px] font-extrabold text-slate-400">{i + 1}</span>
                          <span className="font-extrabold text-slate-800">{it.en}</span>
                          <span className="ml-auto text-right text-[11px] text-slate-400">
                            {r.type === 'tri'
                              ? [...(it.usages ?? []), ...(it.forms ?? []), ...(it.fusages ?? [])].join(' / ')
                              : r.type === 'irr'
                                ? [...String(it.past ?? '').split('|'), ...String(it.pp ?? '').split('|')].map((x) => x.trim()).filter(Boolean).join(' / ')
                                : it.cn}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </PanelInner>
              )
            })}
          </div>
        ))}
      </div>

      {/* 清空记录确认: skill 的 Rise 动词。用户主动选的销毁 → 确认键 solid(蓝) */}
      <GlassDialog alert open={askClear} onOpenChange={(o) => !o && setAskClear(false)}>
        <GlassDialogContent>
          <GlassDialogTitle>清空全部默写记录？</GlassDialogTitle>
          <GlassDialogDescription>所有默写记录都会被删掉，这个动作找不回来。</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose onClick={() => setAskClear(false)}>取消</GlassDialogClose>
            <GlassDialogClose
              variant="solid"
              onClick={() => {
                store.set(REC_KEY, [])
                setRecs([])
                setAskClear(false)
                toast('记录已清空')
              }}
            >
              清空记录
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </section>
  )
}

function badgeCls(t: QuizType) {
  if (t === 'word') return 'bg-blue-500/15 text-blue-700'
  if (t === 'phrase') return 'bg-cyan-700/12 text-cyan-800'
  if (t === 'irr') return 'bg-cyan-800/14 text-cyan-700'
  return 'bg-violet-500/15 text-violet-700'
}