// 共享 UI: 纯面板 + Toast 宿主。
// 面板不是玻璃控件 —— 按 skill 的规矩, 侧栏/面板用普通元素, 只有控件用 Liquid Glass。
import type { ReactNode } from 'react'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'

export { toast }

/** 玻璃宿主: 页面里唯一一处 GlassToaster */
export function AppToaster() {
  return <GlassToaster side="top" align="center" />
}

/** 普通面板(半透明毛玻璃), 用作布局容器 */
export function Panel({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <div
      className={`rounded-[22px] border border-white/70 bg-white/45 shadow-[0_12px_32px_rgba(30,64,175,.14)] backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  )
}

/** 内嵌普通面板(比 Panel 浅一档) */
export function PanelInner({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <div
      className={`rounded-[16px] border border-white/65 bg-white/40 shadow-[0_6px_18px_rgba(30,64,175,.10)] backdrop-blur-lg ${className}`}
    >
      {children}
    </div>
  )
}

/** 提示卡。`icon` 收 ReactNode, 传 SVG 图标而不是 emoji (skill 要求用图标集) */
export function HintCard({ icon, lines }: { icon: ReactNode; lines: string[] }) {
  return (
    <div className="rounded-[20px] border border-white/60 bg-white/40 px-9 py-6 text-center text-[14.5px] font-semibold text-[#7c8aa5]">
      <span className="mb-3 flex justify-center text-blue-400/80">{icon}</span>
      {lines.map((l, i) => (
        <span key={i} className="block">
          {l}
        </span>
      ))}
    </div>
  )
}