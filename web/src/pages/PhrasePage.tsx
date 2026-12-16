// 短语准备页 —— 按单元分节录入/翻译/勾选短语, 开始默写
import { useMemo, useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { Checkbox as GlassCheckbox } from '@/components/liquid-glass/controls/Checkbox'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { HintCard, Panel, PanelInner, toast } from '@/ui'
import { LIBS, PHRASE_SECTIONS } from '@/lib/data'
import { PHRASE_KEY, store, shuffle, unitLabel, type WordItem } from '@/lib/store'
import { IconCheckAll, IconClose, IconPencil, IconSave, IconTranslate, IconTrash } from '@/icons'

type PhraseItem = { en: string; cn: string; sel: boolean }
type PhData = Record<string, PhraseItem[] | string>

type Props = { onStart: (items: WordItem[], scope: string, units: string[]) => void }

const UNIT_OPTS = Array.from({ length: 8 }, (_, i) => ({ value: `U${i + 1}`, label: `Unit ${i + 1}` }))

export default function PhrasePage({ onStart }: Props) {
  const [libKey, setLibKey] = useState('g9a')
  const [unit, setUnit] = useState('U1')
  const [libs, setLibs] = useState<Record<string, PhData>>(() => store.get(PHRASE_KEY, {}))
  const [inputs, setInputs] = useState<Record<string, string>>({})
  // 每节的"翻译中"标记
  const [busy, setBusy] = useState<Record<string, boolean>>({})
  const [tick, setTick] = useState(0) // 强制重渲染
  // 删除题库确认 (skill: 不可逆动作用 GlassDialog, 不用原生 confirm)
  const [askDel, setAskDel] = useState(false)

  const key = `${libKey}|${unit}`
  const data = useMemo<PhData>(() => {
    const d = libs[key] ?? {}
    PHRASE_SECTIONS.forEach((s) => {
      if (!Array.isArray(d[s])) d[s] = []
    })
    return d
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [libs, key, tick])

  const save = (next: Record<string, PhData>) => {
    setLibs(next)
    store.set(PHRASE_KEY, next)
  }
  const commit = () => save({ ...libs, [key]: data })

  const arr = (sec: string) => data[sec] as PhraseItem[]
  const selCount = PHRASE_SECTIONS.reduce((n, s) => n + arr(s).filter((it) => it.sel).length, 0)
  const totalCount = PHRASE_SECTIONS.reduce((n, s) => n + arr(s).length, 0)

  /** 翻译并添加 */
  const translateAdd = async (sec: string) => {
    const text = (inputs[sec] ?? '').trim()
    if (!text) return toast('请先输入英文短语')
    const list = arr(sec)
    const lines = text.split('\n').map((s) => s.trim()).filter(Boolean)
    const fresh = lines.filter((l) => !list.some((it) => it.en.toLowerCase() === l.toLowerCase()))
    if (!fresh.length) return toast('这些短语已存在')

    setBusy((b) => ({ ...b, [sec]: true }))
    let ok = 0
    let fail = 0
    for (const line of fresh) {
      let cn = ''
      try {
        const r = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(line)}&langpair=en|zh-CN`,
        )
        const j = await r.json()
        const t: string = j?.responseData?.translatedText ?? ''
        if (t && !/MYMEMORY WARNING|QUERY LENGTH|INVALID/i.test(t)) cn = t
        else fail++
      } catch {
        fail++
      }
      list.push({ en: line, cn: cn || '（未获取到翻译）', sel: true })
      if (cn) ok++
    }
    data[sec] = list
    data[`${sec}_input`] = ''
    setInputs((v) => ({ ...v, [sec]: '' }))
    commit()
    setBusy((b) => ({ ...b, [sec]: false }))
    setTick((t) => t + 1)
    toast(fail ? `${ok} 条已添加，${fail} 条翻译失败` : `已添加 ${ok} 条并自动勾选`)
  }

  /** 组装本次要默写的短语 */
  const collect = () => {
    const items: WordItem[] = []
    const secs: string[] = []
    PHRASE_SECTIONS.forEach((s) => {
      const list = arr(s)
      list.forEach((it) => it.sel && items.push({ en: it.en, cn: it.cn }))
      if (list.some((it) => it.sel)) secs.push(s)
    })
    if (!items.length) return null
    return {
      items: shuffle(items),
      scope: `${LIBS[libKey].short} · ${unitLabel(libKey, unit)} ${secs.join('+')}`,
      units: [unit],
    }
  }

  /** sweep 清扫完成后再翻页 (学语文的 onEnterRun) */
  const enter = () => {
    const c = collect()
    if (!c) return
    onStart(c.items, c.scope, c.units)
  }

  return (
    <section className="flex min-h-0 flex-1 gap-3">
      <div className="flex min-w-0 items-center justify-center" style={{ flex: '0 0 42%' }}>
        <HintCard icon={<IconPencil className="size-9" />} lines={['在右侧输入或勾选短语', '然后点击「开始默写」']} />
      </div>

      <Panel className="flex w-[58%] min-w-0 flex-col gap-2 px-3.5 py-3">
        <div className="flex items-center gap-2">
          <GlassSelect
            label="年级"
            className="w-[150px]"
            options={Object.keys(LIBS).map((k) => ({ value: k, label: LIBS[k].name }))}
            value={libKey}
            onValueChange={(v) => setLibKey(v ?? 'g9a')}
          />
          <GlassSelect label="单元" className="w-[120px]" options={UNIT_OPTS} value={unit} onValueChange={(v) => setUnit(v ?? 'U1')} />
          <GlassButton
            size="sm"
            material="tinted"
            className="ml-auto bg-blue-600 text-white"
            icon={<IconSave />}
            iconPosition="start"
            onClick={() => {
              let added = 0
              PHRASE_SECTIONS.forEach((s) => {
                const text = (inputs[s] ?? '').trim()
                if (!text) return
                const list = arr(s)
                text
                  .split('\n')
                  .map((x) => x.trim())
                  .filter(Boolean)
                  .forEach((line) => {
                    if (!list.some((it) => it.en.toLowerCase() === line.toLowerCase())) {
                      list.push({ en: line, cn: '（未翻译）', sel: true })
                      added++
                    }
                  })
                data[s] = list
                data[`${s}_input`] = ''
              })
              setInputs({})
              commit()
              setTick((t) => t + 1)
              toast(added ? `已保存 ${added} 条 ✓` : '没有新内容需要保存')
            }}
          >
            保存题库
          </GlassButton>
        </div>

        <div className="flex items-center gap-2">
          <GlassButton
            size="sm"
            material="tinted"
            className="bg-rose-50 text-rose-600"
            icon={<IconTrash />}
            iconPosition="start"
            onClick={() => setAskDel(true)}
          >
            删除当前题库
          </GlassButton>
          <span className="ml-auto text-[12.5px] font-bold text-slate-600">已选 {selCount} 条</span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
          {PHRASE_SECTIONS.map((sec) => {
            const list = arr(sec)
            const all = list.length > 0 && list.every((it) => it.sel)
            return (
              <PanelInner key={sec} className="px-3 py-2.5">
                <div className="mb-1.5 flex items-center gap-2">
                  <IconPencil className="size-[15px] text-blue-600" />
                  <span className="flex-1 text-[13.5px] font-extrabold">{sec}</span>
                  <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-bold text-blue-600">
                    {list.length}条
                  </span>
                  <GlassButton
                    size="sm"
                    material="tinted"
                    className="bg-white text-slate-600"
                    icon={<IconCheckAll />}
                    iconPosition="start"
                    onClick={() => {
                      list.forEach((it) => (it.sel = !all))
                      data[sec] = list
                      commit()
                      setTick((t) => t + 1)
                    }}
                  >
                    全选
                  </GlassButton>
                </div>

                <div className="mb-1.5 flex gap-1.5">
                  <textarea
                    className="min-h-[46px] flex-1 resize-none rounded-[10px] border border-slate-200/90 bg-white/80 px-2.5 py-1.5 text-[12px] outline-none focus:border-blue-400"
                    placeholder="输入英文短语/句子，每行一个"
                    value={inputs[sec] ?? ''}
                    onChange={(e) => setInputs((v) => ({ ...v, [sec]: e.target.value }))}
                  />
                  <GlassButton
                    size="sm"
                    material="tinted"
                    className="bg-sky-500 text-white"
                    disabled={!!busy[sec]}
                    icon={<IconTranslate />}
                    iconPosition="start"
                    onClick={() => translateAdd(sec)}
                  >
                    {busy[sec] ? '翻译中…' : '翻译并添加'}
                  </GlassButton>
                </div>

                <div className="flex flex-col gap-1.5">
                  {!list.length && <div className="px-0.5 py-1 text-[12px] text-slate-400">暂无短语，输入后点击「翻译并添加」</div>}
                  {list.map((it, ii) => (
                    <div
                      key={ii}
                      className={`flex items-center gap-1.5 rounded-[11px] border px-2.5 py-1.5 ${
                        it.sel ? 'border-blue-500/60 bg-gradient-to-br from-blue-300/40 to-blue-200/30' : 'border-slate-100/90 bg-white/55'
                      }`}
                    >
                      <GlassCheckbox
                        size="sm"
                        checked={it.sel}
                        color="#2563eb"
                        label=""
                        onChange={(on) => {
                          it.sel = on
                          commit()
                          setTick((t) => t + 1)
                        }}
                      />
                      <span className="flex-1 break-words text-[12px] font-bold text-slate-800">{it.en}</span>
                      <span className="max-w-[38%] text-right text-[11px] break-words text-slate-400">{it.cn}</span>
                      <button
                        type="button"
                        className="shrink-0 text-slate-300 active:text-rose-500"
                        aria-label="删除这一条"
                        onClick={() => {
                          list.splice(ii, 1)
                          data[sec] = list
                          commit()
                          setTick((t) => t + 1)
                          toast('已删除')
                        }}
                      >
                        <IconClose className="size-[15px]" />
                      </button>
                    </div>
                  ))}
                </div>
              </PanelInner>
            )
          })}
        </div>

        <PanelInner className="flex items-center justify-between gap-2.5 px-3 py-1.5">
          <span className="text-[12.5px] font-bold text-slate-600">共 {totalCount} 条短语 · 已选 {selCount}</span>
          {/* 主操作: 与单词页同款 sweep 过渡 (整屏蓝色色彩带扫过再翻页) */}
          <div className="relative w-[260px]">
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
        </PanelInner>
      </Panel>

      {/* 删除题库确认: skill 的 Rise 动词。
          规矩: 用户自己主动选的销毁 → 确认键是 solid(蓝), 不是红; 取消永远排在最前。 */}
      <GlassDialog alert open={askDel} onOpenChange={(o) => !o && setAskDel(false)}>
        <GlassDialogContent>
          <GlassDialogTitle>删除当前题库？</GlassDialogTitle>
          <GlassDialogDescription>
            {LIBS[libKey].short} {unitLabel(libKey, unit)} 的全部短语会被删除，删了找不回来。
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose onClick={() => setAskDel(false)}>取消</GlassDialogClose>
            <GlassDialogClose
              variant="solid"
              onClick={() => {
                const next = { ...libs }
                delete next[key]
                save(next)
                setTick((t) => t + 1)
                setAskDel(false)
                toast('题库已删除')
              }}
            >
              删除题库
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </section>
  )
}