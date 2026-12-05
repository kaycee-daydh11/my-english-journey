import { listPractice } from "../actions/data";
import { Panel, En, Tag, Empty } from "@/components/ui";
import { practiceTypeLabel } from "@/lib/constants";
import Link from "next/link";

export default async function PracticeListPage({ searchParams }: { searchParams: Promise<{ type?: string; date?: string }> }) {
  const params = await searchParams;
  let { data: practices } = await listPractice(100);

  if (params.type) practices = practices.filter(p => p.practice_type === params.type);
  if (params.date) practices = practices.filter(p => p.practice_date === params.date);

  return (
    <Panel title="练习记录">
      {practices.length === 0 ? (
        <Empty><Link href="/practice/new" className="underline">创建第一条练习记录</Link></Empty>
      ) : (
        <ul className="space-y-3">
          {practices.map(p => (
            <li key={p.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--color-muted)]">{p.practice_date}</span>
                <Tag tone="action">{practiceTypeLabel(p.practice_type)}</Tag>
              </div>
              <p className="mb-1 font-serif text-sm"><En>{p.original_text}</En></p>
              {p.corrected_text && <p className="mb-1 text-xs text-[var(--color-muted)]">更正：<En className="text-[var(--color-action)]">{p.corrected_text}</En></p>}
              <Link href={`/practice/${p.id}`} className="text-xs text-[var(--color-action)]">查看详情</Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
