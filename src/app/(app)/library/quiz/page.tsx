import { requireUser } from "@/lib/supabase/server";
import { Panel, Button, Tag } from "@/components/ui";
import {
  LIBRARY_CATEGORIES,
  QUIZ_MODES,
  QUIZ_SCOPES,
  QUIZ_SIZES,
  quizModeLabel,
  quizRatingLabel,
} from "@/lib/constants";
import Link from "next/link";
import { listRecentHistory } from "../../actions/quiz";

export default async function QuizSetupPage() {
  await requireUser();
  const recent = await listRecentHistory(5).catch(() => []);

  return (
    <main className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl">随机测试</h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          从资料库抽题，看提示主动回忆，打字或录音作答，再对照参考答案自评。
        </p>
      </div>

      <Panel title="测试设置">
        <form action="/library/quiz/session" method="get" className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">题目数量</legend>
            <div className="flex gap-2">
              {QUIZ_SIZES.map((n, i) => (
                <label key={n} className="flex-1">
                  <input type="radio" name="size" value={n} defaultChecked={i === 1} className="sr-only peer" />
                  <span className="block cursor-pointer rounded-md border border-[var(--color-border)] px-3 py-2 text-center text-sm peer-checked:border-[var(--color-action)] peer-checked:bg-[var(--color-action)] peer-checked:text-white">
                    {n} 题
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">测试范围</legend>
            <div className="grid grid-cols-2 gap-2">
              {QUIZ_SCOPES.map((s, i) => (
                <label key={s.value}>
                  <input type="radio" name="scope" value={s.value} defaultChecked={i === 0} className="sr-only peer" />
                  <span className="block cursor-pointer rounded-md border border-[var(--color-border)] px-3 py-2 text-center text-xs peer-checked:border-[var(--color-action)] peer-checked:bg-[var(--color-action)] peer-checked:text-white">
                    {s.zh}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">出题方向</legend>
            <div className="grid grid-cols-2 gap-2">
              {QUIZ_MODES.map((m, i) => (
                <label key={m.value}>
                  <input type="radio" name="mode" value={m.value} defaultChecked={i === 3} className="sr-only peer" />
                  <span className="block cursor-pointer rounded-md border border-[var(--color-border)] px-3 py-2 text-center text-xs peer-checked:border-[var(--color-action)] peer-checked:bg-[var(--color-action)] peer-checked:text-white">
                    {m.zh}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">分类（可选）</span>
            <select
              name="category"
              className="w-full min-h-11 rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
            >
              <option value="all">全部分类</option>
              {LIBRARY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.zh}</option>
              ))}
            </select>
          </label>

          <p className="rounded-md bg-[var(--color-border)]/20 px-3 py-2 text-xs text-[var(--color-muted)]">
            默认：10 题 · 混合模式 · 优先抽取待复习和重点内容。
          </p>

          <Button type="submit" className="w-full">开始测试</Button>
        </form>
      </Panel>

      {recent.length > 0 && (
        <Panel title="最近测试">
          <ul className="space-y-2">
            {recent.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-[var(--color-muted)]">
                  {new Date(h.reviewed_at).toLocaleString("zh-CN")}
                </span>
                <div className="flex gap-1.5">
                  <Tag>{quizModeLabel(h.quiz_mode)}</Tag>
                  <Tag tone="action">{quizRatingLabel(h.self_rating)}</Tag>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Link href="/library" className="block text-center text-sm text-[var(--color-action)] underline">
        返回资料库
      </Link>
    </main>
  );
}
