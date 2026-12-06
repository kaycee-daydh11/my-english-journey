import { requireUser } from "@/lib/supabase/server";
import { getLibraryItem } from "../../../actions/library";
import { listItemHistory } from "../../../actions/quiz";
import { Panel, Tag, En, Empty, Notice } from "@/components/ui";
import { quizModeLabel, quizRatingLabel } from "@/lib/constants";
import Link from "next/link";

export default async function HistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  let item;
  let history;
  try {
    [item, history] = await Promise.all([getLibraryItem(id), listItemHistory(id)]);
  } catch (err: any) {
    return <Notice kind="error">加载失败：{String(err?.message || err)}</Notice>;
  }

  return (
    <main className="space-y-4">
      <Link href={`/library/${id}`} className="text-sm text-[var(--color-action)]">← 返回资料详情</Link>
      <div>
        <h1 className="font-serif text-xl">复习历史</h1>
        <p className="mt-1 font-serif text-sm text-[var(--color-muted)]"><En>{item.text_en}</En></p>
      </div>

      <Panel title={`共 ${history.length} 次记录`}>
        {history.length === 0 ? (
          <Empty>还没有复习记录。做一次「随机测试」后，这里会显示每次的结果。</Empty>
        ) : (
          <ul className="space-y-3">
            {history.map((h) => (
              <li key={h.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[var(--color-muted)]">
                    {new Date(h.reviewed_at).toLocaleString("zh-CN")}
                  </span>
                  <div className="flex gap-1.5">
                    <Tag>{quizModeLabel(h.quiz_mode)}</Tag>
                    <Tag tone={h.self_rating === "again" ? "mistake" : "action"}>
                      {quizRatingLabel(h.self_rating)}
                    </Tag>
                  </div>
                </div>
                {h.answer_text && (
                  <p lang="en" className="font-serif text-sm">{h.answer_text}</p>
                )}
                {h.answer_audio_path && (
                  <p className="mt-1 text-xs text-[var(--color-muted)]">🎤 本次有录音作答</p>
                )}
                <p className="mt-1 text-xs text-[var(--color-muted)]">下次复习：{h.next_due_on}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </main>
  );
}
