import { listPractice } from "../actions/data";
import { Panel, En, Tag, Empty } from "@/components/ui";
import { practiceTypeLabel } from "@/lib/constants";
import Link from "next/link";

export default async function PracticeListPage({ searchParams }: { searchParams: Promise<{ type?: string; topic?: string; date?: string }> }) {
  const params = await searchParams;
  let { data: practices } = await listPractice(100);

  if (params.type) practices = practices.filter((p) => p.practice_type === params.type);
  if (params.date) practices = practices.filter((p) => p.practice_date === params.date);

  const topics = Array.from(new Set(practices.map((p) => p.topic).filter(Boolean))) as string[];
  if (params.topic) practices = practices.filter((p) => p.topic === params.topic);

  return (
    <Panel title="练习记录" action={<Link href="/practice/new" className="text-sm text-[var(--color-action)]">＋ 新建记录</Link>}>
      {topics.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Link href="/practice" className={`rounded-full border px-3 py-1 text-xs ${params.topic ? "border-[var(--color-border)] text-[var(--color-muted)]" : "border-[var(--color-action)] bg-[var(--color-action)] text-white"}`}>全部主题</Link>
          {topics.map((t) => (
            <Link key={t} href={`/practice?topic=${encodeURIComponent(t)}`} className={`rounded-full border px-3 py-1 text-xs ${params.topic === t ? "border-[var(--color-action)] bg-[var(--color-action)] text-white" : "border-[var(--color-border)] text-[var(--color-muted)]"}`}>{t}</Link>
          ))}
        </div>
      )}

      {practices.length === 0 ? (
        <Empty>{params.topic ? "这个主题下还没有记录。" : <>还没有记录，<Link href="/practice/new" className="underline">创建第一条</Link></>}</Empty>
      ) : (
        <ul className="space-y-4">
          {practices.map((p) => (
            <li key={p.id} className="rounded-lg border border-[var(--color-border)] p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[var(--color-muted)]">{p.practice_date}</span>
                <Tag tone="action">{practiceTypeLabel(p.practice_type)}</Tag>
                {p.topic && <Tag>{p.topic}</Tag>}
              </div>
              {p.original_text && (
                <div className="mb-2">
                  <div className="text-[11px] text-[var(--color-muted)]">原话</div>
                  <div className="text-xs text-[var(--color-muted)]"><En>{p.original_text}</En></div>
                </div>
              )}
              {p.corrected_text && (
                <div className="mb-2 rounded-md border border-[var(--color-border)] px-3 py-2" style={{ background: "color-mix(in srgb, var(--color-action) 8%, transparent)" }}>
                  <div className="text-[11px] font-semibold text-[var(--color-action)]">正确表达</div>
                  <div className="text-base font-semibold text-[var(--color-action)]"><En>{p.corrected_text}</En></div>
                </div>
              )}
              <Link href={`/practice/${p.id}`} className="text-xs text-[var(--color-action)] underline">查看详情</Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
