"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { rateLibraryReview, setLibraryStatus } from "../../actions/library";
import { Button, Panel, Tag, En } from "@/components/ui";
import { LIBRARY_REVIEW_RESULTS } from "@/lib/constants";

type Item = {
  id: string;
  text_en: string;
  meaning_zh: string;
  example_en: string | null;
  example_zh: string | null;
  category: string;
};

export default function ReviewSession({ items }: { items: Item[] }) {
  const router = useRouter();
  // 洗牌后依次复习，一轮内不重复
  const [queue] = useState<Item[]>(() => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  });
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  const total = queue.length;
  const current = queue[index];

  async function grade(result: "again" | "hard" | "good") {
    if (!current || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await rateLibraryReview(current.id, result);
      setDone((d) => d + 1);
      setRevealed(false);
      if (index + 1 >= total) {
        // 一轮结束，保留统计信息直到用户主动离开
        setIndex(index + 1);
      } else {
        setIndex((i) => i + 1);
      }
    } catch (err: any) {
      setMsg("保存失败：" + err.message);
    } finally {
      setBusy(false);
    }
  }

  async function markMastered() {
    if (!current || busy) return;
    setBusy(true);
    try {
      await setLibraryStatus(current.id, "mastered");
      setDone((d) => d + 1);
      setRevealed(false);
      setIndex((i) => i + 1);
      router.refresh();
    } catch (err: any) {
      setMsg("保存失败：" + err.message);
      setBusy(false);
    }
  }

  if (index >= total) {
    return (
      <Panel title="复习完成">
        <p className="text-lg font-semibold">太棒了，这一轮完成了！</p>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          本轮复习了 {done} 条资料。状态与下次复习日期已自动更新。
        </p>
        <div className="mt-4 flex gap-2">
          <Button onClick={() => window.location.reload()} className="flex-1">再来一轮</Button>
          <button onClick={() => router.push("/library")} className="flex-1">
            <Button tone="quiet" className="w-full">返回资料库</Button>
          </button>
        </div>
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      <Panel title={`第 ${index + 1} / ${total} 条`}>
        <div className="mb-4">
          <Tag>请根据中文回忆英文</Tag>
        </div>
        <p className="text-lg font-medium">{current.meaning_zh}</p>

        <div className="my-5 border-t border-[var(--color-border)]" />

        {revealed ? (
          <div>
            <p lang="en" className="font-serif text-xl leading-relaxed">
              <En>{current.text_en}</En>
            </p>
            {current.example_en && (
              <p lang="en" className="mt-2 font-serif text-sm text-[var(--color-muted)]">
                例：<En>{current.example_en}</En>
              </p>
            )}
            {current.example_zh && (
              <p className="mt-1 text-sm text-[var(--color-muted)]">{current.example_zh}</p>
            )}
          </div>
        ) : (
          <Button onClick={() => setRevealed(true)} className="w-full">查看正确表达</Button>
        )}

        {msg && <p className="mt-3 text-sm text-[var(--color-mistake)]">{msg}</p>}
      </Panel>

      {revealed && (
        <Panel title="这次记得怎么样？">
          <div className="grid grid-cols-3 gap-2">
            {LIBRARY_REVIEW_RESULTS.map((r) => (
              <Button
                key={r.value}
                tone={r.value === "again" ? "mistake" : r.value === "good" ? "action" : "review"}
                disabled={busy}
                onClick={() => grade(r.value)}
                className="w-full text-xs"
              >
                {r.zh}
              </Button>
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
            评价后会自动更新学习状态和下次复习日期
          </p>
          <button
            onClick={markMastered}
            disabled={busy}
            className="mt-3 w-full text-sm text-[var(--color-action)] underline disabled:opacity-50"
          >
            直接标记为已掌握
          </button>
        </Panel>
      )}
    </div>
  );
}
