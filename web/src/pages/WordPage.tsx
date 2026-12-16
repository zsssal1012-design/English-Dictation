// 单词准备页 —— 选词库 / 勾选单词 / 开始默写
// 学「语文默写」: 主操作是 GlassActionButton + sweep (整屏色彩带扫过, 翻到默写页)
import { useMemo, useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { Checkbox as GlassCheckbox } from '@/components/liquid-glass/controls/Checkbox'
import { HintCard, Panel, PanelInner } from '@/ui'
import { LIBS } from '@/lib/data'
import { shuffle, type WordItem } from '@/lib/store'
import { IconCheckAll, IconErase, IconLibrary, IconLock } from '@/icons'

type Props = { onStart: (items: WordItem[], scope: string, units: string[], lib: string) => void }

export default function WordPage({ onStart }: Props) {
  const [libKey, setLibKey] = useState('g9a')
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  const lib = LIBS[libKey]

  const gradeOpts = useMemo(
    () =>
      Object.keys(LIBS).map((k) => ({
        value: k,
        label: LIBS[k].name + (LIBS[k].ready ? '' : '（词库待导入）'),
      })),
    [],
  )

  const total = sel.size

  const pick = (ui: number, wi: number, on?: boolean) => {
    setSel((prev) => {
      const next = new Set(prev)
      const k = `${ui}-${wi}`
      const to = on ?? !next.has(k)
      if (to) next.add(k)
      else next.delete(k)
      return next
    })
  }

  const unitAll = (ui: number, on: boolean) => {
    setSel((prev) => {
      const next = new Set(prev)
      lib.units[ui].w.forEach((_, wi) => {
        const k = `${ui}-${wi}`
        if (on) next.add(k)
        else next.delete(k)
      })
      return next
    })
  }

  /** 组装本次要默写的词条 */
  const collect = (): { items: WordItem[]; scope: string; units: string[] } | null => {
    const items: WordItem[] = []
    const unitsHit = new Set<string>()
    sel.forEach((k) => {
      const [ui, wi] = k.split('-').map(Number)
      const w = lib.units[ui].w[wi]
      items.push({ en: String(w[0]), cn: String(w[1]) })
      unitsHit.add(lib.units[ui].id)
    })
    if (!items.length) return null
    return {
      items: shuffle(items),
      scope: `${lib.short} · ${Array.from(unitsHit).join(' + ')}`,
      units: Array.from(unitsHit),
    }
  }

  /** sweep 成功后才真正翻页 (GlassActionButton 的 change) */
  const enter = () => {
    const c = collect()
    if (!c) return
    onStart(c.items, c.scope, c.units, libKey)
  }

  const allOpen = expanded.size === lib.units.length && lib.units.length > 0

  return (
    <section className="flex min-h-0 flex-1 gap-3">
      {/* 左侧: 面板(非玻璃) */}
      <Panel className="flex w-[46%] min-w-0 flex-col p-3.5">
        <div className="mb-2.5 flex items-center gap-2 text-[15px] font-extrabold">
          <IconLibrary className="size-[18px] text-blue-600" />
          选择词库
        </div>
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <GlassSelect
            label="年级"
            className="w-[180px]"
            options={gradeOpts}
            value={libKey}
            onValueChange={(v) => {
              setLibKey(v ?? 'g9a')
              setSel(new Set())
              setExpanded(new Set())
            }}
          />
          {/* skill: 相关的几个动作共用一块玻璃体 (Share 动词) */}
          <GlassButtonGroup aria-label="词库操作" size="sm">
            <GlassButtonGroupItem
              aria-label={allOpen ? '全部收起' : '全部展开'}
              reveal={allOpen ? '收起' : '展开'}
              onClick={() => {
                if (allOpen) setExpanded(new Set())
                else setExpanded(new Set(lib.units.map((_, i) => i)))
              }}
            >
              <IconCheckAll />
            </GlassButtonGroupItem>
            <GlassButtonGroupItem aria-label="清空已选" reveal="清空" onClick={() => setSel(new Set())}>
              <IconErase />
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
          {!lib.ready ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 font-bold text-slate-400">
              <IconLock className="size-9" />
              该年级词库暂未导入
            </div>
          ) : (
            lib.units.map((unit, ui) => {
              const open = expanded.has(ui)
              const allSel = unit.w.length > 0 && unit.w.every((_, wi) => sel.has(`${ui}-${wi}`))
              return (
                <PanelInner key={unit.id} className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    {/* 玻璃复选框 (skill 的 Tick 动词), 替换原生 input */}
                    <GlassCheckbox size="sm" checked={allSel} onChange={(on) => unitAll(ui, on)} color="#2563eb" label="" />
                    <button
                      type="button"
                      className="flex flex-1 items-center gap-2 text-left"
                      onClick={() =>
                        setExpanded((prev) => {
                          const n = new Set(prev)
                          n.has(ui) ? n.delete(ui) : n.add(ui)
                          return n
                        })
                      }
                    >
                      <span className="flex-1 text-[13.5px] font-extrabold">{unit.name}</span>
                      <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-bold text-blue-600">
                        {unit.w.length}词
                      </span>
                      <span className={`text-[12px] text-slate-400 transition-transform ${open ? 'rotate-90 text-blue-500' : ''}`}>▶</span>
                    </button>
                  </div>

                  {open && (
                    <div className="mt-2.5 border-t border-dashed border-slate-400/40 pt-2.5">
                      <div className="mb-1.5 flex justify-end">
                        <GlassButton
                          size="sm"
                          material="tinted"
                          className="bg-sky-500 text-white"
                          onClick={() => unitAll(ui, !allSel)}
                        >
                          全选本单元
                        </GlassButton>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {unit.w.map((w, wi) => {
                          const on = sel.has(`${ui}-${wi}`)
                          return (
                            <button
                              key={wi}
                              type="button"
                              onClick={() => pick(ui, wi)}
                              className={`rounded-[11px] border px-2.5 py-1.5 text-[12px] font-semibold transition ${
                                on
                                  ? 'scale-[1.04] border-blue-500/85 bg-gradient-to-br from-blue-300/60 to-blue-200/50 text-blue-700 shadow-[0_6px_16px_rgba(59,130,246,.3)]'
                                  : 'border-slate-200/90 bg-white/85 text-slate-700'
                              }`}
                            >
                              {String(w[0])}
                              {w[2] ? <span className={on ? 'text-[10px] text-blue-500' : 'text-[10px] text-slate-400'}>*</span> : null}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </PanelInner>
              )
            })
          )}
        </div>

        <PanelInner className="mt-2.5 flex items-center justify-between gap-2.5 px-3 py-1.5">
          <span className="text-[12.5px] font-bold text-slate-600">已选 {total} 个单词</span>
        </PanelInner>
      </Panel>

      {/* 右侧: 主操作区。
          skill 硬规定: clear(透明)玻璃背后必须有颜色可折, 否则读成一块灰药丸 ——
          所以下面垫一团蓝色柔光, 它是给玻璃折的, 不是装饰。 */}
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-5">
        {total === 0 ? (
          <HintCard icon={<IconLibrary className="size-9" />} lines={['在左侧勾选单词后', '点击「开始默写」']} />
        ) : (
          <div className="rounded-[20px] border border-white/60 bg-white/40 px-10 py-7 text-center">
            <div className="text-[46px] leading-none font-black tabular-nums text-blue-600">{total}</div>
            <div className="mt-1.5 text-[12.5px] font-bold text-[#7c8aa5]">个单词待默写</div>
          </div>
        )}

        <div className="relative w-[380px] max-w-full">
          {/* 给透明玻璃折的蓝色光团 */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 h-24 w-full -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(closest-side, rgba(37,99,235,.55), rgba(96,165,250,.28) 58%, rgba(96,165,250,0))',
            }}
          />
          {/* 主操作: 整屏只此一个。
              点击 → 玻璃水滴并拢 (Merge) → 整屏蓝色色彩带扫过 (Turn) → 翻到默写页。
              颜色保持英语 App 的蓝, 不改成语文的橙。 */}
          <GlassActionButton
            size="lg"
            className="relative w-full"
            disabled={total === 0}
            pendingLabel="准备中"
            successLabel="开始"
            onAction={() => new Promise<void>((r) => setTimeout(r, 300))}
            sweep={{
              change: enter,
              from: 'center', // 环从按钮本身张开, 比整条带更贴按钮
              colors: ['#123a8f', '#2563eb', '#60a5fa', '#dbeafe'],
            }}
          >
            开始默写
          </GlassActionButton>
        </div>
      </div>
    </section>
  )
}