import { listMistakes } from "../actions/data";
import { Panel, Tag, Empty } from "@/components/ui";
import { mistakeCategoryLabel, mistakeMasteryLabel } from "@/lib/constants";
import AddToLibraryButton from "@/components/add-to-library-button";
import Link from "next/link";

export default async function MistakesPage() {
  const mistakes = await listMistakes();

  return (
    <Panel title="错误档案" action={<Link href="/mistakes/new" className="text-sm text-[var(--color-action)]">＋ 新增错误记录</Link>}>
      {mistakes.length === 0 ? (
        <Empty><Link href="/mistakes/new" className="underline">添加第一个错误记录</Link></Empty>
      ) : (
        <ul className="space-y-3">
          {mistakes.map(m => (
            <li key={m.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <Tag tone="mistake">{mistakeCategoryLabel(m.category)}</Tag>
                  <Tag>{mistakeMasteryLabel(m.mastery)}</Tag>
                </div>
                <span className="text-xs text-[var(--color-muted)]">出现 {m.occurrence_count} 次</span>
              </div>
              <div className="mb-1 text-sm"><del>{m.wrong_text}</del> → <span className="text-[var(--color-action)]">{m.correct_text}</span></div>
              {m.explanation_zh && <p className="text-xs text-[var(--color-muted)]">{m.explanation_zh}</p>}
              <div className="mt-2">
                <AddToLibraryButton id={m.id} mode="mistake" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
