"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  /** 放大窗口标题里显示的名字，例如「原始表达」 */
  label?: string;
};

/**
 * 可放大的多行输入框。
 * - 右上角有一个放大按钮，点开后全屏编辑，长文本可完整阅读、上下滚动。
 * - 小输入框会随内容自动长高（最多约 480px），避免文字挤成一小条。
 * - 大小两个框共享同一个 value / onChange，内容实时同步，不会丢数据。
 */
export function ExpandableTextarea({
  label = "文本",
  className = "",
  rows = 3,
  value,
  ...props
}: Props) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const inlineRef = useRef<HTMLTextAreaElement>(null);
  const bigRef = useRef<HTMLTextAreaElement>(null);

  // 小框自动长高：内容多时撑开，超过上限后在小框内滚动，可点放大按钮看全文
  useEffect(() => {
    const el = inlineRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 480)}px`;
  }, [value]);

  // 打开大窗口时锁背景滚动、支持 Esc 和点遮罩关闭
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  function openEditor() {
    setOpen(true);
    requestAnimationFrame(() => {
      bigRef.current?.focus();
      const len = bigRef.current?.value.length ?? 0;
      bigRef.current?.setSelectionRange(len, len);
    });
  }

  return (
    <div className="relative">
      <textarea
        {...props}
        ref={inlineRef}
        value={value}
        rows={rows}
        className={`${className} pr-12`}
      />
      <button
        type="button"
        onClick={openEditor}
        aria-label={`放大编辑${label}`}
        title="放大编辑"
        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-border)] bg-white text-[var(--color-muted)] transition-colors hover:border-[var(--color-action)] hover:text-[var(--color-action)]"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/50 p-2 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="mx-auto flex h-full w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-2xl">
            <header className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
              <h2 id={titleId} className="text-[15px] font-semibold">放大编辑 · {label}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-9 rounded-md border border-[var(--color-border)] px-4 text-sm font-medium hover:border-[var(--color-action)] hover:text-[var(--color-action)]"
              >
                完成
              </button>
            </header>
            <textarea
              {...props}
              ref={bigRef}
              value={value}
              className="min-h-0 w-full flex-1 resize-none bg-white px-4 py-3 text-base leading-relaxed focus:outline-none"
            />
            <footer className="border-t border-[var(--color-border)] px-4 py-2 text-xs text-[var(--color-muted)]">
              内容实时同步 · 点「完成」或按 Esc 收起
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
