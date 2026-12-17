import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Panel, En, Tag, Button } from "@/components/ui";
import AddToLibraryButton from "@/components/add-to-library-button";
import ExpressionMastery from "../mastery-control";
import { expressionMasteryLabel } from "@/lib/constants";

export default async function ExpressionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: item } = await supabase.from("expressions").select("*").eq("id", id).single();
  if (!item) notFound();

  return (
    <main className="space-y-4">
      <Link href="/expressions" className="text-sm text-[var(--color-action)]">← 返回表达素材库</Link>
      <Panel title="表达详情">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Tag>{expressionMasteryLabel((item as any).mastery)}</Tag>
            <ExpressionMastery id={id} initial={(item as any).mastery || "not_learned"} />
          </div>
          <div>
            <div className="mb-1 text-xs text-[var(--color-muted)]">英文表达</div>
            <div className="text-lg font-semibold"><En>{(item as any).text_en}</En></div>
          </div>
          {(item as any).meaning_zh && (
            <div>
              <div className="mb-1 text-xs text-[var(--color-muted)]">中文含义</div>
              <div>{(item as any).meaning_zh}</div>
            </div>
          )}
          {(item as any).scenario && (
            <div>
              <div className="mb-1 text-xs text-[var(--color-muted)]">使用场景</div>
              <div>{(item as any).scenario}</div>
            </div>
          )}
          {(item as any).example_en && (
            <div>
              <div className="mb-1 text-xs text-[var(--color-muted)]">例句</div>
              <div className="font-serif"><En>{(item as any).example_en}</En></div>
            </div>
          )}
          <div className="text-xs text-[var(--color-muted)]">记录日期：{(item as any).source_date}</div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href={`/expressions/${id}/edit`}><Button>编辑这条</Button></Link>
          </div>
          <AddToLibraryButton id={id} mode="expression" />
        </div>
      </Panel>
    </main>
  );
}
