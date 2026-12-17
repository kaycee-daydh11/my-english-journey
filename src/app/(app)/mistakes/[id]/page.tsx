import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Panel, En, Tag, Button } from "@/components/ui";
import AddToLibraryButton from "@/components/add-to-library-button";
import MistakeMastery from "../mastery-control";
import { mistakeCategoryLabel, mistakeMasteryLabel } from "@/lib/constants";

export default async function MistakeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: item } = await supabase.from("mistakes").select("*").eq("id", id).single();
  if (!item) notFound();

  return (
    <main className="space-y-4">
      <Link href="/mistakes" className="text-sm text-[var(--color-action)]">← 返回错误档案</Link>
      <Panel title="错误详情">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="mistake">{mistakeCategoryLabel((item as any).category)}</Tag>
            <Tag>{mistakeMasteryLabel((item as any).mastery)}</Tag>
            <MistakeMastery id={id} initial={(item as any).mastery || "to_learn"} />
          </div>
          <div>
            <div className="mb-1 text-xs text-[var(--color-muted)]">错误表达</div>
            <div className="text-sm text-[var(--color-muted)] line-through"><En>{(item as any).wrong_text}</En></div>
          </div>
          <div>
            <div className="mb-1 text-xs font-semibold text-[var(--color-action)]">正确表达</div>
            <div className="text-lg font-semibold text-[var(--color-action)]"><En>{(item as any).correct_text}</En></div>
          </div>
          {(item as any).explanation_zh && (
            <div>
              <div className="mb-1 text-xs text-[var(--color-muted)]">原因说明</div>
              <div>{(item as any).explanation_zh}</div>
            </div>
          )}
          <div className="text-xs text-[var(--color-muted)]">出现次数：{(item as any).occurrence_count}</div>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href={`/mistakes/${id}/edit`}><Button>编辑这条</Button></Link>
          </div>
          <AddToLibraryButton id={id} mode="mistake" />
        </div>
      </Panel>
    </main>
  );
}
