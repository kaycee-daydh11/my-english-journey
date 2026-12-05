import type { ReactNode } from "react";

/** 页面区块外壳：白底、细边框、小圆角。标题是可选的。 */
export function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-lg border border-[var(--color-border)] bg-white ${className}`}
    >
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
          {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
          {action}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

/** 空状态：说明现在没有内容，并指出下一步该做什么。 */
export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="py-6 text-center text-sm text-[var(--color-muted)]">{children}</p>
  );
}

const TONES = {
  action: "bg-[var(--color-action)] text-white",
  review: "bg-[var(--color-review)] text-white",
  mistake: "bg-[var(--color-mistake)] text-white",
  quiet: "border border-[var(--color-border)] bg-white text-[var(--color-ink)]",
} as const;

export type Tone = keyof typeof TONES;

/** 表单提交按钮。用 Tone 表示语义，不是单纯的颜色选择。 */
export function Button({
  tone = "action",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button
      {...props}
      className={`min-h-11 rounded-md px-4 text-sm font-medium transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50 ${TONES[tone]} ${className}`}
    />
  );
}

/** 小标记，用于分类、掌握状态这类短标签。 */
export function Tag({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: "action" | "review" | "mistake";
}) {
  const color = tone ? `var(--color-${tone})` : "var(--color-muted)";
  return (
    <span
      className="inline-block rounded border px-1.5 py-0.5 text-xs leading-5 whitespace-nowrap"
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
        background: `color-mix(in srgb, ${color} 7%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}

/** 英语内容统一用衬线字体，和中文界面区分开。 */
export function En({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span lang="en" className={`font-serif ${className}`}>
      {children}
    </span>
  );
}

/** 表单字段：标签 + 控件 + 可选说明。 */
export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">
        {label}
        {required && (
          <span className="ml-1 text-[var(--color-mistake)]" aria-hidden>
            *
          </span>
        )}
      </span>
      {children}
      {hint && (
        <span className="mt-1 block text-xs text-[var(--color-muted)]">{hint}</span>
      )}
    </label>
  );
}

export const inputClass =
  "w-full min-h-11 rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-[15px] focus:border-[var(--color-action)] focus:outline-none";

export const textareaClass =
  "w-full rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-[15px] leading-relaxed focus:border-[var(--color-action)] focus:outline-none";

/** 统计数字。label 在下，数字在上，方便一眼扫。 */
export function Stat({
  value,
  label,
  tone,
}: {
  value: ReactNode;
  label: string;
  tone?: "action" | "review" | "mistake";
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-3">
      <div
        className="text-2xl font-semibold tabular-nums"
        style={tone ? { color: `var(--color-${tone})` } : undefined}
      >
        {value}
      </div>
      <div className="mt-0.5 text-xs text-[var(--color-muted)]">{label}</div>
    </div>
  );
}

/** 操作结果提示。错误说明发生了什么以及怎么处理，不只是说"失败"。 */
export function Notice({
  kind,
  children,
}: {
  kind: "error" | "success" | "info";
  children: ReactNode;
}) {
  const color =
    kind === "error"
      ? "var(--color-mistake)"
      : kind === "success"
        ? "var(--color-action)"
        : "var(--color-muted)";
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className="rounded-md border px-3 py-2 text-sm"
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
        background: `color-mix(in srgb, ${color} 7%, transparent)`,
      }}
    >
      {children}
    </p>
  );
}
