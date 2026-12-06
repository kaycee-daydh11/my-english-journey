import { requireUser } from "@/lib/supabase/server";
import { buildQuizSet } from "../../../actions/quiz";
import QuizSession from "../quiz-session";
import type { QuizMode, QuizScope } from "@/lib/constants";

export default async function QuizSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ size?: string; mode?: string; scope?: string; category?: string }>;
}) {
  await requireUser();
  const sp = await searchParams;
  const size = ([5, 10, 20].includes(Number(sp.size)) ? Number(sp.size) : 10) as 5 | 10 | 20;
  const mode = (["zh_to_en", "en_to_zh", "scenario", "mixed"].includes(sp.mode || "")
    ? sp.mode
    : "mixed") as QuizMode;
  const scope = (["all", "favorite", "important", "due"].includes(sp.scope || "")
    ? sp.scope
    : "all") as QuizScope;
  const category = sp.category && sp.category !== "all" ? sp.category : undefined;

  let questions;
  try {
    questions = await buildQuizSet({ size, mode, scope, category });
  } catch (err: any) {
    return (
      <main className="space-y-4">
        <h1 className="font-serif text-xl">抽题失败</h1>
        <p className="text-sm text-[var(--color-muted)]">
          若提示表不存在，请在 Supabase 执行 supabase/migrations/0003_quiz_upgrade.sql。
        </p>
        <pre className="overflow-auto rounded-md border border-[var(--color-border)] bg-white p-3 text-xs">
          {String(err?.message || err)}
        </pre>
      </main>
    );
  }

  return <QuizSession questions={questions} />;
}
