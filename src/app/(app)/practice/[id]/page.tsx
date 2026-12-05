import { createClient } from "@/lib/supabase/server";
import { Panel, En, Button } from "@/components/ui";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function PracticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: practice } = await supabase.from("practice_records").select("*").eq("id", id).single();
  if (!practice) notFound();

  return (
    <Panel title="练习详情">
      <div className="space-y-4">
        <div>
          <div className="text-xs font-semibold text-[var(--color-muted)]">日期</div>
          <div>{practice.practice_date}</div>
        </div>
        <div>
          <div className="text-xs font-semibold text-[var(--color-muted)]">原始表达</div>
          <div className="font-serif"><En>{practice.original_text}</En></div>
        </div>
        {practice.corrected_text && (
          <div>
            <div className="text-xs font-semibold text-[var(--color-muted)]">更正后</div>
            <div className="font-serif text-[var(--color-action)]"><En>{practice.corrected_text}</En></div>
          </div>
        )}
        {practice.retold_text && (
          <div>
            <div className="text-xs font-semibold text-[var(--color-muted)]">重新表达</div>
            <div className="font-serif"><En>{practice.retold_text}</En></div>
          </div>
        )}
        <div className="flex gap-2 pt-4">
          <Link href={`/practice/${id}/edit`}><Button>编辑</Button></Link>
          <Button tone="quiet">删除</Button>
        </div>
      </div>
    </Panel>
  );
}
