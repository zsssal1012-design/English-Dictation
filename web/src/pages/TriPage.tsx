// 三折叠准备页 —— 卡片 + 积木模型 (本体/变形/变形用法)
import { useMemo, useRef, useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { Checkbox as GlassCheckbox } from '@/components/liquid-glass/controls/Checkbox'
import { Panel, PanelInner, toast } from '@/ui'
import { BK_META, LIBS, TRI_CAT } from '@/lib/data'
import { TRI_KEY, store, shuffle, unitLabel, type TriBlock, type TriCard, type WordItem } from '@/lib/store'
import { IconBlocks, IconCheckAll, IconChevronRight, IconClose, IconLock, IconPlus } from '@/icons'

type TriData = Record<string, { cards: TriCard[]; folded?: Record<string, boolean> }>
type Props = { onStart: (items: WordItem[], scope: string, units: string[], lib: string) => void }

const uid = () => Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36)
const BK_ORDER: TriBlock['t'][] = ['usage', 'form', 'fusage']

export default function TriPage({ onStart }: Props) {
  const [data, setData] = useState<TriData>(() => store.get(TRI_KEY, {}))
  const [libKey, setLibKey] = useState('g9a')
  const [unit, setUnit] = useState('U1')
  const [picked, setPicked] = useState<TriBlock['t'] | null>(null)
  const [drag, setDrag] = useState<{ t: TriBlock['t']; x: number; y: number; over: number | null } | null>(null)
  const ghostStart = useRef<{ x: number; y: number } | null>(null)

  const key = `${libKey}|${unit}`
  const lib = LIBS[libKey]
  const ready = lib.ready && lib.units.some((u) => u.id === unit)

  const entry = data[key] ?? { cards: [] }
  const cards = entry.cards ?? []

  const persist = (next: TriData) => {
    setData(next)
    store.set(TRI_KEY, next)
  }
  const setCards = (updater: (c: TriCard[]) => TriCard[]) => {
    const next = { ...data, [key]: { ...entry, cards: updater(cards.slice()) } }
    persist(next)
  }

  const unitOpts = useMemo(
    () => (lib.units.length ? lib.units.map((u) => ({ value: u.id, label: u.name })) : [{ value: 'U1', label: 'Unit 1' }]),
    [lib],
  )

  const selCount = cards.filter((c) => c.sel && c.en.trim()).length

  /** 组装本次要默写的词条 */
  const collect = () => {
    const items: WordItem[] = []
    cards.forEach((c) => {
      if (!c.sel || !c.en.trim()) return
      const usages: string[] = []
      const forms: string[] = []
      const fusages: string[] = []
      c.blocks.forEach((b) => {
        const v = b.v.trim()
        if (!v) return
        if (b.t === 'usage') usages.push(v)
        else if (b.t === 'form') forms.push(v)
        else if (b.t === 'fusage') fusages.push(v)
      })
      items.push({ en: c.en.trim(), cn: '', usages, forms, fusages })
    })
    if (!items.length) return null
    return { items: shuffle(items), scope: `${lib.short} · ${unitLabel(libKey, unit)}`, units: [unit] }
  }

  /** sweep 完成后翻页 */
  const enter = () => {
    const c = collect()
    if (!c) return
    onStart(c.items, c.scope, c.units, libKey)
  }

  const addCard = (cat: string) => {
    const nc: TriCard = { id: uid(), en: '', cat, sel: true, blocks: [] }
    setCards((c) => [...c, nc])
  }

  const fold = (cat: string) => {
    const folded = { ...(entry.folded ?? {}) }
    folded[cat] = !folded[cat]
    persist({ ...data, [key]: { ...entry, cards, folded } })
  }

  /** 拖拽: 落点在卡片上则加一个积木块 */
  const dropOn = (ci: number, t: TriBlock['t']) => {
    setCards((c) => {
      const n = c.slice()
      n[ci] = { ...n[ci], blocks: [...n[ci].blocks, { t, v: '' }] }
      return n
    })
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
      {/* 工具行: 玻璃控件 */}
      <Panel className="flex flex-none flex-wrap items-center gap-2.5 px-3.5 py-2">
        <GlassSelect
          label="年级"
          className="w-[150px]"
          options={Object.keys(LIBS).map((k) => ({ value: k, label: LIBS[k].name }))}
          value={libKey}
          onValueChange={(v) => setLibKey(v ?? 'g9a')}
        />
        <GlassSelect label="单元" className="w-[120px]" options={unitOpts} value={unit} onValueChange={(v) => setUnit(v ?? 'U1')} />
        <div className="flex-1" />
        {/* 主操作: 带 sweep 过渡 (整屏蓝色色彩带扫过再翻页) */}
        <div className="relative w-[220px]">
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
            disabled={selCount === 0}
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

      {/* 积木托盘: 玻璃按钮, 可点选也可拖拽 */}
      <PanelInner className="flex flex-none flex-wrap items-center gap-2.5 px-3.5 py-2">
        <IconBlocks className="mr-0.5 size-[15px] text-blue-600" />
        <span className="mr-0.5 text-[12px] font-extrabold text-[#7c8aa5]">积木</span>
        {BK_ORDER.map((t) => {
          const m = BK_META[t]
          const on = picked === t
          const tint: Record<string, string> = {
            usage: 'bg-sky-500 text-white',
            form: 'bg-indigo-500 text-white',
            fusage: 'bg-purple-500 text-white',
          }
          return (
            <GlassButton
              key={t}
              size="sm"
              material="tinted"
              className={tint[t] + (on ? ' outline outline-[3px] outline-blue-600/55' : '')}
              onClick={() => setPicked(on ? null : t)}
              onPointerDown={(e) => {
                ghostStart.current = { x: e.clientX, y: e.clientY }
                const startX = e.clientX
                const startY = e.clientY
                let moved = false
                const move = (ev: PointerEvent) => {
                  if (!moved && (Math.abs(ev.clientX - startX) > 6 || Math.abs(ev.clientY - startY) > 6)) moved = true
                  if (!moved) return
                  const el = document.elementFromPoint(ev.clientX, ev.clientY)
                  const cardEl = el?.closest?.('[data-card]') as HTMLElement | null
                  setDrag({ t, x: ev.clientX, y: ev.clientY, over: cardEl ? Number(cardEl.dataset.card) : null })
                }
                const up = (ev: PointerEvent) => {
                  document.removeEventListener('pointermove', move)
                  document.removeEventListener('pointerup', up)
                  if (moved) {
                    const el = document.elementFromPoint(ev.clientX, ev.clientY)
                    const cardEl = el?.closest?.('[data-card]') as HTMLElement | null
                    if (cardEl) dropOn(Number(cardEl.dataset.card), t)
                  }
                  setDrag(null)
                }
                document.addEventListener('pointermove', move)
                document.addEventListener('pointerup', up)
              }}
            >
              {m.tag}
            </GlassButton>
          )
        })}
        <span className="ml-auto text-[11px] font-bold text-slate-400">点选积木 → 拖/点到卡片上</span>
      </PanelInner>

      {/* 卡片墙 */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
        {!ready ? (
          <div className="flex flex-none flex-col items-center gap-2 py-3.5 text-center text-[13px] font-bold text-slate-400">
            <IconLock className="size-8" />
            当前仅「九年级上册」可选单元，请先选九年级上册。
          </div>
        ) : (
          <>
            <div className="flex flex-none gap-3">
              {TRI_CAT.slice(0, 2).map((cat) => renderCat(cat))}
            </div>
            <div className="flex flex-none gap-3">
              {TRI_CAT.slice(2).map((cat) => renderCat(cat))}
            </div>
          </>
        )}
      </div>

      {/* 拖拽幽灵 */}
      {drag && (
        <div
          className="pointer-events-none fixed z-[9999] -translate-x-1/2 -translate-y-1/2 rotate-[-3deg] rounded-[12px] px-3.5 py-2 text-[12.5px] font-extrabold text-white shadow-[0_12px_28px_rgba(30,64,175,.4)]"
          style={{ left: drag.x, top: drag.y }}
        >
          {BK_META[drag.t].tag}
        </div>
      )}

      {/* 点选积木后, 点卡片空白处也添加 */}
      <span className="hidden" />
      <div id="tri-picked-sink" className="hidden" />
    </section>
  )

  function renderCat(cat: [string, string, string]) {
    const [cid, tag, name] = cat
    const idxs = cards.map((c, i) => ({ c, i })).filter(({ c }) => (c.cat || 'other') === cid)
    const folded = !!entry.folded?.[cid]
    const allSel = idxs.length > 0 && idxs.every(({ c }) => c.sel)
    return (
      <div key={cid} className="min-w-0 flex-1 rounded-[22px] border border-white/70 bg-white/45 p-3 shadow-[0_12px_32px_rgba(30,64,175,.14)] backdrop-blur-xl">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[12px] font-extrabold text-white">{tag}</span>
          <span className="text-[12.5px] font-extrabold text-[#7c8aa5]">{name}</span>
          <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-extrabold text-blue-600">{idxs.length} 个</span>
          <GlassButton size="sm" material="tinted" className="ml-auto bg-white text-blue-600" icon={<IconChevronRight className={`transition-transform ${folded ? '' : 'rotate-90'}`} />} iconPosition="start" onClick={() => fold(cid)}>
            {folded ? '展开' : '折叠'}
          </GlassButton>
          <GlassButton
            size="sm"
            material="tinted"
            className="bg-white text-violet-600"
            icon={<IconCheckAll />}
            iconPosition="start"
            onClick={() => {
              if (!idxs.length) return
              const to = !allSel
              setCards((c) => {
                const n = c.slice()
                idxs.forEach(({ i }) => (n[i] = { ...n[i], sel: to }))
                return n
              })
            }}
          >
            全选
          </GlassButton>
          <GlassButton size="sm" material="tinted" className="bg-sky-500 text-white" icon={<IconPlus />} iconPosition="start" onClick={() => addCard(cid)}>
            添加
          </GlassButton>
        </div>

        {!folded && (
          <div className="flex flex-col gap-2.5">
            {!idxs.length && <div className="px-0.5 py-1.5 text-[12px] font-bold text-slate-400">该分类暂无单词，点右上「+ 添加」开始搭积木。</div>}
            {idxs.map(({ c, i }) => (
              <div
                key={c.id}
                data-card={i}
                onClick={() => {
                  if (picked) {
                    dropOn(i, picked)
                    setPicked(null)
                  }
                }}
                className={`relative flex flex-col gap-2 rounded-[15px] border p-3 ${
                  drag?.over === i
                    ? 'border-blue-500 bg-white/60 shadow-[0_0_0_2.5px_rgba(37,99,235,.7)]'
                    : 'border-blue-300/55 bg-white/40 shadow-[0_6px_16px_rgba(30,64,175,.10)]'
                } backdrop-blur-lg`}
              >
                <div className="flex items-center gap-2">
                  <span onClick={(e) => e.stopPropagation()}>
                    <GlassCheckbox
                      size="sm"
                      checked={c.sel}
                      color="#2563eb"
                      label=""
                      onChange={(on) => setCards((list) => list.map((x, j) => (j === i ? { ...x, sel: on } : x)))}
                    />
                  </span>
                  <input
                    className="min-w-0 flex-1 border-none bg-transparent text-[14px] font-extrabold text-slate-900 outline-none"
                    placeholder="填写单词"
                    value={c.en}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setCards((list) => list.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))}
                  />
                  <button
                    type="button"
                    className="shrink-0 px-0.5 text-slate-300 active:text-rose-500"
                    aria-label="删除这张卡片"
                    onClick={(e) => {
                      e.stopPropagation()
                      setCards((list) => list.filter((_, j) => j !== i))
                    }}
                  >
                    <IconClose className="size-[15px]" />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  {!c.blocks.length && <div className="py-0.5 text-[11px] font-bold text-slate-400">拖积木到这里 →</div>}
                  {c.blocks.map((b, bi) => {
                    const m = BK_META[b.t]
                    const tagCls: Record<string, string> = {
                      usage: 'bg-sky-500/15 text-sky-700',
                      form: 'bg-indigo-500/15 text-indigo-600',
                      fusage: 'bg-purple-500/15 text-purple-700',
                    }
                    return (
                      <div key={bi} className="flex w-full items-center gap-2 rounded-[11px] border border-white/80 bg-white/70 px-2.5 py-1.5">
                        <span className={`shrink-0 rounded-[7px] px-1.5 py-0.5 text-[10px] font-extrabold ${tagCls[b.t]}`}>
                          {m.tag}
                        </span>
                        <input
                          className="min-w-0 flex-1 border-none bg-transparent text-[12.5px] font-bold text-slate-800 outline-none"
                          placeholder={m.ph}
                          value={b.v}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            setCards((list) =>
                              list.map((x, j) =>
                                j === i ? { ...x, blocks: x.blocks.map((y, k) => (k === bi ? { ...y, t: y.t, v: e.target.value } : y)) } : x,
                              ),
                            )
                          }
                        />
                        <button
                          type="button"
                          className="shrink-0 px-0.5 text-slate-300 active:text-rose-500"
                          aria-label="删除这个积木"
                          onClick={(e) => {
                            e.stopPropagation()
                            setCards((list) => list.map((x, j) => (j === i ? { ...x, blocks: x.blocks.filter((_, k) => k !== bi) } : x)))
                          }}
                        >
                          <IconClose className="size-[13px]" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }
}

export { BK_ORDER }