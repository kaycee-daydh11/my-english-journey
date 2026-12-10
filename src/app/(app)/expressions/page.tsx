import { listExpressions } from "../actions/data";
import { Panel, En, Tag, Empty } from "@/components/ui";
import { expressionMasteryLabel } from "@/lib/constants";
import AddToLibraryButton from "@/components/add-to-library-button";
import Link from "next/link";
import ExpressionMastery from "./mastery-control";

export default async function ExpressionsPage() {
  const expressions = await listExpressions();

  return (
    <Panel title="表达素材库" action={<Link href="/expressions/new" className="text-sm text-[var(--color-action)]">＋ 新增表达</Link>}>
      {expressions.length === 0 ? (
        <Empty><Link href="/expressions/new" className="underline">添加第一个表达</Link></Empty>
      ) : (
        <ul className="space-y-3">
          {expressions.map(e => (
            <li key={e.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <Link href={`/expressions/${e.id}`} className="font-serif font-semibold hover:opacity-75"><En>{e.text_en}</En></Link>
                <Tag>{expressionMasteryLabel(e.mastery)}</Tag>
              </div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <ExpressionMastery id={e.id} initial={e.mastery} />
                <span className="text-xs text-[var(--color-muted)]">{e.source_date}</span>
              </div>
              {e.meaning_zh && <p className="text-sm">{e.meaning_zh}</p>}
              {e.example_en && <p className="text-xs text-[var(--color-muted)] font-serif"><En>例：{e.example_en}</En></p>}
              <div className="mt-2">
                <AddToLibraryButton id={e.id} mode="expression" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
