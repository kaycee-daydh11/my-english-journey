"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  toggleLibraryFavorite,
  setLibraryStatus,
  deleteLibraryItem,
} from "../../actions/library";
import { setLibraryImportance, setLibraryDueOn } from "../../actions/quiz";
import { Button, Tag } from "@/components/ui";
import { LIBRARY_STATUS } from "@/lib/constants";

type Item = {
  id: string;
  text_en: string;
  meaning_zh: string;
  example_en: string | null;
  example_zh: string | null;
  is_favorite: boolean;
  status: string;
  importance?: number;
  due_on?: string;
};

export default function ItemControls({ item }: { item: Item }) {
  const router = useRouter();
  const [hideEn, setHideEn] = useState(false);
  const [hideZh, setHideZh] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run(fn: () => Promise<unknown>, okMsg?: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (okMsg) {
        setMsg(okMsg);
        router.refresh();
      }
    } catch (err: any) {
      setMsg("操作失败：" + err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* 背诵卡片 */}
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
        <div className="mb-2 flex items-center gap-2">
          <Tag tone="action">英文</Tag>
          <button
            onClick={() => setHideEn((v) => !v)}
            className="text-xs text-[var(--color-action)] underline"
          >
            {hideEn ? "显示英文" : "隐藏英文"}
          </button>
        </div>
        <p
          lang="en"
          className={`font-serif text-xl leading-relaxed ${hideEn ? "select-none blur-[7px]" : ""}`}
        >
          {item.text_en}
        </p>

        <div className="my-4 border-t border-[var(--color-border)]" />

        <div className="mb-2 flex items-center gap-2">
          <Tag>中文</Tag>
          <button
            onClick={() => setHideZh((v) => !v)}
            className="text-xs text-[var(--color-action)] underline"
          >
            {hideZh ? "显示中文" : "隐藏中文"}
          </button>
        </div>
        <p className={`text-[15px] ${hideZh ? "select-none blur-[7px]" : ""}`}>
          {item.meaning_zh}
        </p>

        {(item.example_en || item.example_zh) && (
          <div className="mt-4 border-t border-[var(--color-border)] pt-3">
            <button
              onClick={() => setShowExample((v) => !v)}
              className="text-sm text-[var(--color-action)] underline"
            >
              {showExample ? "收起例句" : "查看例句"}
            </button>
            {showExample && (
              <div className="mt-2 space-y-1">
                {item.example_en && (
                  <p lang="en" className="font-serif text-sm">{item.example_en}</p>
                )}
                {item.example_zh && (
                  <p className="text-sm text-[var(--color-muted)]">{item.example_zh}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {msg && <p className="text-sm text-[var(--color-muted)]">{msg}</p>}

      {/* 学习状态 */}
      <div>
        <p className="mb-2 text-sm font-medium">学习状态</p>
        <div className="grid grid-cols-3 gap-2">
          {LIBRARY_STATUS.map((s) => (
            <Button
              key={s.value}
              tone={item.status === s.value ? "action" : "quiet"}
              disabled={busy}
              onClick={() => run(() => setLibraryStatus(item.id, s.value), "状态已更新")}
              className="w-full text-xs"
            >
              {s.zh}
            </Button>
          ))}
        </div>
      </div>

      {/* 重要程度（1-5 星） */}
      <div>
        <p className="mb-2 text-sm font-medium">重要程度</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              disabled={busy}
              onClick={() => run(() => setLibraryImportance(item.id, n), "重要程度已更新")}
              className="min-h-9 flex-1 rounded-md border border-[var(--color-border)] text-lg"
              style={{ color: n <= (item.importance || 3) ? "var(--color-mistake)" : "var(--color-muted)" }}
              aria-label={`设为 ${n} 星`}
            >
              ★
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-[var(--color-muted)]">越重要越优先出现在「重点」测试与今日重点中。</p>
      </div>

      {/* 下次复习日期（手动调整） */}
      {item.due_on && (
        <div>
          <p className="mb-2 text-sm font-medium">下次复习日期</p>
          <div className="flex gap-2">
            <input
              type="date"
              defaultValue={item.due_on}
              id="due-date-input"
              className="min-h-11 flex-1 rounded-md border border-[var(--color-border)] bg-white px-3 text-sm"
            />
            <Button
              tone="quiet"
              disabled={busy}
              onClick={() => {
                const el = document.getElementById("due-date-input") as HTMLInputElement;
                if (el?.value) run(() => setLibraryDueOn(item.id, el.value), "复习日期已更新");
              }}
              className="text-xs"
            >
              保存
            </Button>
          </div>
        </div>
      )}

      {/* 收藏 / 编辑 / 删除 */}
      <div className="grid grid-cols-3 gap-2">
        <Button
          tone={item.is_favorite ? "mistake" : "quiet"}
          disabled={busy}
          onClick={() => run(() => toggleLibraryFavorite(item.id), item.is_favorite ? "已取消收藏" : "已收藏")}
          className="w-full text-xs"
        >
          {item.is_favorite ? "★ 已收藏" : "☆ 收藏"}
        </Button>
        <Link href={`/library/${item.id}/edit`}>
          <Button tone="quiet" className="w-full text-xs">编辑</Button>
        </Link>
        <Button tone="quiet" disabled={busy} onClick={() => setConfirmDelete(true)} className="w-full text-xs">
          删除
        </Button>
      </div>

      {confirmDelete && (
        <div className="rounded-md border border-[var(--color-mistake)] bg-white p-3">
          <p className="mb-3 text-sm">
            确定删除这条资料吗？此操作不可撤销。
          </p>
          <div className="flex gap-2">
            <Button
              tone="mistake"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await deleteLibraryItem(item.id);
                  router.push("/library");
                })
              }
              className="flex-1 text-xs"
            >
              确认删除
            </Button>
            <Button tone="quiet" onClick={() => setConfirmDelete(false)} className="flex-1 text-xs">
              取消
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
