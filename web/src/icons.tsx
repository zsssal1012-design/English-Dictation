// 应用内图标集 —— 学「语文默写」的做法: 内联 SVG, 24×24 stroke, 继承 currentColor。
// skill 硬规矩: "The kit ships no icons… transport and editing actions are icons, each with an
// aria-label; tabs, options and the main call to action stay words." —— 所以图标只用在动作按钮
// 与分节标题上; 顶栏 Tabs / 选项保持纯文字。不再使用 emoji。
import type { ReactNode, SVGProps } from 'react'

type SvgProps = SVGProps<SVGSVGElement>

/** 图标外壳: 统一的线宽 / 圆角 / 描边风格 (照抄语文版的 <Ic>) */
const Ic = ({ children, ...rest }: SvgProps & { children: ReactNode }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.9}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
)

/** 单词 (书本) */
export const IconBook = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M4 19.5V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 0-2 2z" />
    <path d="M19 3v14" />
  </Ic>
)
/** 短语 (铅笔) */
export const IconPencil = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M4 20h4L20 8l-4-4L4 16z" />
    <path d="m14 6 4 4" />
  </Ic>
)
/** 三折叠 (层叠) */
export const IconLayers = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M12 3 3 8l9 5 9-5z" />
    <path d="m3 13 9 5 9-5" />
  </Ic>
)
/** 不规则 (循环) */
export const IconRepeat = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M17 2l4 4-4 4" />
    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
    <path d="M7 22l-4-4 4-4" />
    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
  </Ic>
)
/** 默写记录 (柱状) */
export const IconChart = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M3 20h18" />
    <path d="M6.5 20V12" />
    <path d="M11.5 20V5" />
    <path d="M16.5 20v-6" />
  </Ic>
)
/** 词库 (书目) */
export const IconLibrary = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M8 6h13M8 12h13M8 18h13" />
    <path d="M3 6h.01M3 12h.01M3 18h.01" />
  </Ic>
)
/** 全选 (双勾, 照抄语文) */
export const IconCheckAll = (p: SvgProps) => (
  <Ic {...p}>
    <path d="m2 12 4 4 8-11" />
    <path d="m12 15 3 3 7-12" />
  </Ic>
)
/** 清空 (横杠) */
export const IconErase = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M6 12h12" />
  </Ic>
)
/** 添加 */
export const IconPlus = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M12 5v14M5 12h14" />
  </Ic>
)
/** 删除 */
export const IconTrash = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M3 6h18M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v5M14 11v5" />
  </Ic>
)
/** 关闭 / 删除单项 */
export const IconClose = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Ic>
)
/** 开始 (播放) */
export const IconPlay = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M8 5.5v13l10-6.5z" />
  </Ic>
)
/** 展开箭头 (收起/展开) */
export const IconChevronRight = (p: SvgProps) => (
  <Ic {...p}>
    <path d="m9 6 6 6-6 6" />
  </Ic>
)
/** 向下箭头 */
export const IconChevronDown = (p: SvgProps) => (
  <Ic {...p}>
    <path d="m6 9 6 6 6-6" />
  </Ic>
)
/** 保存 */
export const IconSave = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <path d="M17 21v-8H7v8" />
    <path d="M7 3v5h8" />
  </Ic>
)
/** 翻译 */
export const IconTranslate = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M2 5h12" />
    <path d="M7 2h1" />
    <path d="m4 14 5-5 3 3-5 5z" />
    <path d="m5 8 5 5" />
    <path d="m13 22 4-9 4 9" />
    <path d="M14.5 18h5" />
  </Ic>
)
/** 返回 */
export const IconBack = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Ic>
)
/** 锁定 (词库未导入) */
export const IconLock = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M6.5 11V8a5.5 5.5 0 0 1 11 0v3" />
    <rect x="4.5" y="11" width="15" height="9.5" rx="2.5" />
  </Ic>
)
/** 完成 (单勾) */
export const IconCheck = (p: SvgProps) => (
  <Ic {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Ic>
)
/** 星光 (提示装饰) */
export const IconSparkle = (p: SvgProps) => (
  <Ic {...p}>
    <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z" />
  </Ic>
)
/** 积木块 (三折叠编辑器) */
export const IconBlocks = (p: SvgProps) => (
  <Ic {...p}>
    <rect x="3" y="3" width="8" height="8" rx="2" />
    <rect x="13" y="13" width="8" height="8" rx="2" />
    <path d="M13 7h8M7 13v8" />
  </Ic>
)

/** 板块 → 图标 的映射 (顶栏标签用纯文字, 这里给分节标题与提示卡用) */
export const TAB_ICONS = {
  word: IconBook,
  phrase: IconPencil,
  tri: IconLayers,
  irr: IconRepeat,
} as const