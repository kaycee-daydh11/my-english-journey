import { requireUser } from "@/lib/supabase/server";
import { getDashboardStats, listReviewTasks, listPractice } from "../actions/data";
import { Panel, Stat, Button, Empty, En, Tag } from "@/components/ui";
import Link from "next/link";
import { practiceTypeLabel } from "@/lib/constants";

export default async function DashboardPage() {
  await requireUser();

  let stats: Awaited<ReturnType<typeof getDashboardStats>>;
  let reviews: Awaited<ReturnType<typeof listReviewTasks>>;
  let practices: any[];
  try {
    [stats, reviews, { data: practices }] = await Promise.all([
      getDashboardStats(),
      listReviewTasks(5),
      listPractice(5, 0),
    ]);
  } catch (err: any) {
    return (
      <main className="space-y-4">
        <h1 className="text-lg font-semibold">数据加载失败</h1>
        <p className="text-sm text-[var(--color-muted)]">请把下面这段错误发给帮你部署的人：</p>
        <pre className="overflow-auto rounded-md border border-[var(--color-border)] bg-white p-3 text-xs">
          {String(err?.message || err)}
          {err?.stack ? `\n\n${err.stack}` : ""}
        </pre>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <section>
        <h1 className="mb-4 font-serif text-2xl">今天要做什么</h1>
        <div className="grid gap-3 sm:grid-cols-4">
          <Stat value={stats.totalPractices} label="练习天数" tone="action" />
          <Stat value={stats.totalMistakes} label="错误档案" tone="mistake" />
          <Stat value={stats.masteredExpressions} label="已掌握表达" tone="action" />
          <Stat value={stats.todayReviews} label="今日待复习" tone="review" />
        </div>
      </section>

      <Panel title="待复习" action={<Link href="/review" className="text-sm text-[var(--color-action)]">全部</Link>}>
        {reviews.length === 0 ? (
          <Empty>今天没有待复习的项目了，很棒！</Empty>
        ) : (
          <ul className="space-y-2">
            {reviews.map((r) => (
              <li key={r.id} className="flex justify-between rounded-md border border-[var(--color-border)] p-2 text-sm">
                <span>到期：{r.due_on}</span>
                <Link href={`/review?id=${r.id}`} className="text-[var(--color-action)]">开始</Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="最近练习">
        {practices.length === 0 ? (
          <Empty>还没有记录，<Link href="/practice/new" className="underline">创建第一条</Link></Empty>
        ) : (
          <ul className="space-y-3">
            {practices.map((p) => (
              <li key={p.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-xs text-[var(--color-muted)]">{p.practice_date}</span>
                  <Tag tone="action">{practiceTypeLabel(p.practice_type)}</Tag>
                  {p.topic && <Tag>{p.topic}</Tag>}
                </div>
                {p.corrected_text && <p className="mb-1 text-base font-semibold text-[var(--color-action)]"><En>{p.corrected_text}</En></p>}
                <p className="text-xs text-[var(--color-muted)]">原话：<En>{p.original_text}</En></p>
                <Link href={`/practice/${p.id}`} className="text-xs text-[var(--color-action)]">查看详情</Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="flex gap-2">
        <Link href="/practice/new" className="flex-1"><Button className="w-full">新建练习记录</Button></Link>
        <Link href="/mistakes" className="flex-1"><Button tone="mistake" className="w-full">查看错误档案</Button></Link>
      </div>
    </main>
  );
}
