import { requireUser } from "@/lib/supabase/server";
import { getDashboardStats, listPractice } from "../actions/data";
import { Stat, Button, Empty, En } from "@/components/ui";
import CheckInCard from "@/components/check-in-card";
import Link from "next/link";

export default async function DashboardPage() {
  await requireUser();

  let stats: Awaited<ReturnType<typeof getDashboardStats>>;
  let practices: any[];
  try {
    [stats, { data: practices }] = await Promise.all([
      getDashboardStats(),
      listPractice(3, 0),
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
    <main className="space-y-5">
      <CheckInCard />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat value={stats.totalPractices} label="练习记录" tone="action" />
        <Stat value={stats.totalMistakes} label="错误档案" tone="mistake" />
        <Stat value={stats.masteredExpressions} label="已掌握表达" />
        <Stat value={stats.todayReviews} label="今日待复习" tone="review" />
      </section>

      <section className="rounded-lg border border-[var(--color-border)] bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-semibold">今日复习</div>
            <div className="mt-0.5 text-xs text-[var(--color-muted)]">
              {stats.todayReviews > 0
                ? `有 ${stats.todayReviews} 条到期，花几分钟过一遍`
                : "今天的任务都完成啦"}
            </div>
          </div>
          <Link href="/review">
            <Button tone={stats.todayReviews > 0 ? "action" : "quiet"}>
              {stats.todayReviews > 0 ? "去复习" : "看看"}
            </Button>
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">最近练习</h2>
          <Link href="/practice" className="text-sm text-[var(--color-action)]">全部</Link>
        </div>
        {practices.length === 0 ? (
          <div className="rounded-lg border border-[var(--color-border)] bg-white">
            <Empty>还没有记录，<Link href="/practice/new" className="underline">创建第一条</Link></Empty>
          </div>
        ) : (
          <ul className="space-y-2">
            {practices.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/practice/${p.id}`}
                  className="block rounded-lg border border-[var(--color-border)] bg-white p-3 transition-opacity hover:opacity-80"
                >
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className="text-xs text-[var(--color-muted)]">{p.practice_date}</span>
                    {p.topic && <span className="text-xs text-[var(--color-muted)]">{p.topic}</span>}
                  </div>
                  {p.corrected_text && (
                    <p className="truncate font-serif text-sm font-semibold text-[var(--color-action)]">
                      <En>{p.corrected_text}</En>
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex gap-2">
        <Link href="/practice/new" className="flex-1"><Button className="w-full">新建练习记录</Button></Link>
        <Link href="/mistakes" className="flex-1"><Button tone="mistake" className="w-full">查看错误档案</Button></Link>
      </div>
    </main>
  );
}
