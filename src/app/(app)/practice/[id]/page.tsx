import { createClient } from "@/lib/supabase/server";
import { Panel, En, Button, Tag } from "@/components/ui";
import Link from "next/link";
import { notFound } from "next/navigation";
import { practiceTypeLabel } from "@/lib/constants";

export default async function PracticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: practice } = await supabase.from("practice_records").select("*").eq("id", id).single();
  if (!practice) notFound();

  return (
    <Panel title="练习详情">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-xs text-[var(--color-muted)]">{practice.practice_date}</div>
          <Tag tone="action">{practiceTypeLabel(practice.practice_type)}</Tag>
          {practice.topic && <Tag>{practice.topic}</Tag>}
        </div>

        {practice.original_text && (
          <div>
            <div className="mb-1 text-xs text-[var(--color-muted)]">原话（你当时说的）</div>
            <div className="text-sm text-[var(--color-muted)]"><En>{practice.original_text}</En></div>
          </div>
        )}
        {practice.corrected_text && (
          <div className="rounded-lg border border-[var(--color-border)] p-4" style={{ background: "color-mix(in srgb, var(--color-action) 8%, transparent)" }}>
            <div className="mb-1 text-xs font-semibold text-[var(--color-action)]">正确表达</div>
            <div className="text-xl font-semibold text-[var(--color-action)]"><En>{practice.corrected_text}</En></div>
          </div>
        )}
        {practice.retold_text && (
          <div>
            <div className="mb-1 text-xs text-[var(--color-muted)]">你重新表达的版本</div>
            <div className="text-base font-serif"><En>{practice.retold_text}</En></div>
          </div>
        )}
        {practice.scenario && (
          <div>
            <div className="mb-1 text-xs text-[var(--color-muted)]">场景</div>
            <div>{practice.scenario}</div>
          </div>
        )}
        {practice.key_mistake_note && (
          <div>
            <div className="mb-1 text-xs text-[var(--color-muted)]">重点错误</div>
            <div className="text-sm">{practice.key_mistake_note}</div>
          </div>
        )}
        {practice.new_expression_note && (
          <div>
            <div className="mb-1 text-xs text-[var(--color-muted)]">新学表达</div>
            <div className="text-sm">{practice.new_expression_note}</div>
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-2">
          <Link href={`/practice/${id}/edit`}><Button>编辑</Button></Link>
          <Link href="/practice"><Button tone="quiet">返回列表</Button></Link>
        </div>
      </div>
    </Panel>
  );
}
