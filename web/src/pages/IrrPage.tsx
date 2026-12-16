// 不规则动词页 —— 勾选动词组, 开始默写
// 学「语文默写」: 主操作 GlassActionButton + sweep 过渡
import { useState } from 'react'
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { Checkbox as GlassCheckbox } from '@/components/liquid-glass/controls/Checkbox'
import { Panel } from '@/ui'
import { IRR_VERBS } from '@/lib/data'
import { shuffle, type WordItem } from '@/lib/store'
import { IconCheckAll, IconErase, IconRepeat } from '@/icons'

type Props = { onStart: (items: WordItem[], scope: string, units: string[]) => void }

const fmt = (s: string) => s.replace(/\|/g, ' / ')

export default function IrrPage({ onStart }: Props) {
  const [sel, setSel] = useState<Set<number>>(new Set())

  const toggle = (i: number, on: boolean) =>
    setSel((prev) => {
      const n = new Set(prev)
      on ? n.add(i) : n.delete(i)
      return n
    })

  const allOn = IRR_VERBS.length > 0 && sel.size === IRR_VERBS.length

  const collect = () => {
    const items: WordItem[] = []
    IRR_VERBS.forEach((v, i) => {
      if (sel.has(i)) items.push({ en: v[0], cn: '', past: v[1], pp: v[2] })
    })
    if (!items.length) return null
    return { items: shuffle(items), scope: `不规则动词 · ${items.length}组`, units: [] as string[] }
  }

  /** sweep 完成后翻页 */
  const enter = () => {
    const c = collect()
    if (!c) return
    onStart(c.items, c.scope, c.units)
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
      <Panel className="flex flex-none flex-wrap items-center gap-2.5 px-3.5 py-2">
        <IconRepeat className="size-[16px] text-blue-600" />
        <span className="text-[12px] font-extrabold text-[#7c8aa5]">勾选要默写的动词（每行一组，或全选）</span>
        <div className="flex-1" />
        {/* skill: 相关的几个动作共用一块玻璃体 */}
        <GlassButtonGroup aria-label="动词选择" size="md">
          <GlassButtonGroupItem
            aria-label={allOn ? '清空' : '全选'}
            reveal={allOn ? '清空' : '全选'}
            onClick={() => setSel(new Set(allOn ? [] : IRR_VERBS.map((_, i) => i)))}
          >
            <IconCheckAll />
          </GlassButtonGroupItem>
          <GlassButtonGroupItem aria-label="清空" reveal="清空" onClick={() => setSel(new Set())}>
            <IconErase />
          </GlassButtonGroupItem>
        </GlassButtonGroup>
        {/* 主操作: 带 sweep 过渡 */}
        <div className="relative w-[200px]">
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 h-16 w-full -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(closest-side, rgba(37,99,235,.5), rgba(96,165,250,.24) 58%, rgba(96,165,250,0))',
            }}
          />
          <GlassActionButton
            size="md"
            className="relative w-full"
            disabled={sel.size === 0}
            pendingLabel="准备中"
            successLabel="开始"
            onAction={() => new Promise<void>((r) => setTimeout(r, 260))}
            sweep={{
              change: enter,
              from: 'center',
              colors: ['#123a8f', '#2563eb', '#60a5fa', '#dbeafe'],
            }}
          >
            开始默写
          </GlassActionButton>
        </div>
      </Panel>

      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-auto rounded-[16px] border border-white/65 bg-white/40 p-2 backdrop-blur-lg">
        {IRR_VERBS.map((v, i) => (
          <div key={i} className="flex items-center gap-2.5 rounded-[10px] bg-white/40 px-2.5 py-1.5">
            {/* 玻璃复选框 (skill 的「Tick」动词) */}
            <GlassCheckbox size="sm" checked={sel.has(i)} onChange={(on) => toggle(i, on)} color="#2563eb" aria-label={v[0]} />
            <span className="min-w-[118px] font-bold">{v[0]}</span>
            <span className="rounded-[8px] bg-blue-300/40 px-2.5 py-0.5 text-[13px] font-semibold text-blue-700">{fmt(v[1])}</span>
            <span className="rounded-[8px] bg-violet-300/40 px-2.5 py-0.5 text-[13px] font-semibold text-purple-700">{fmt(v[2])}</span>
          </div>
        ))}
      </div>
    </section>
  )
}