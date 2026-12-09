"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Tag } from "@/components/ui";
import { ExpandableTextarea } from "@/components/expandable-textarea";
import AudioRecorder from "@/components/audio-recorder";
import { REVIEW_RESULTS, quizModeLabel } from "@/lib/constants";
import {
  submitQuizResults,
  type AnswerInput,
} from "../../actions/quiz";
import type { Question } from "@/lib/quiz";

type Answer = {
  text: string;
  audioPath: string | null;
  revealed: boolean;
  rating: "again" | "hard" | "good" | "easy" | null;
};

export default function QuizSession({ questions }: { questions: Question[] }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>(
    questions.map(() => ({ text: "", audioPath: null, revealed: false, rating: null })),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (questions.length === 0) {
    return (
      <main className="space-y-4">
        <h1 className="font-serif text-xl">没有抽到题目</h1>
        <p className="text-sm text-[var(--color-muted)]">
          当前范围没有符合条件的资料。换个范围或分类再试。
        </p>
        <Link href="/library/quiz" className="text-sm text-[var(--color-action)] underline">
          返回测试设置
        </Link>
      </main>
    );
  }

  const q = questions[index];
  const a = answers[index];
  const current = answers.filter((x) => x.rating !== null).length;

  function patch(next: Partial<Answer>) {
    setAnswers((prev) => prev.map((x, i) => (i === index ? { ...x, ...next } : x)));
  }

  function setAudioPath(path: string | null) {
    patch({ audioPath: path });
  }

  async function finish() {
    setSubmitting(true);
    setError(null);
    try {
      const payload: AnswerInput[] = questions.map((qq, i) => ({
        itemId: qq.itemId,
        mode: qq.mode,
        rating: answers[i].rating || "hard",
        answerText: answers[i].text || null,
        audioPath: answers[i].audioPath,
        currentStage: qq.currentStage,
      }));
      await submitQuizResults(payload);
      setDone(true);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "提交失败");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    const counts = { again: 0, hard: 0, good: 0, easy: 0 };
    for (const x of answers) counts[x.rating || "hard"]++;
    return (
      <main className="space-y-5">
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-6 text-center">
          <h1 className="font-serif text-2xl">测试完成 ✓</h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">共 {questions.length} 题，结果已记录到复习历史。</p>
          <div className="mt-4 grid grid-cols-4 gap-2 text-sm">
            {REVIEW_RESULTS.map((r) => (
              <div key={r.value} className="rounded-md border border-[var(--color-border)] py-2">
                <div className="text-lg font-semibold">{counts[r.value]}</div>
                <div className="text-xs text-[var(--color-muted)]">{r.zh}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/library/quiz" className="flex-1">
            <Button tone="quiet" className="w-full">再来一套</Button>
          </Link>
          <Link href="/library" className="flex-1">
            <Button className="w-full">返回资料库</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl">随机测试</h1>
        <span className="text-sm text-[var(--color-muted)]">
          第 {index + 1} / {questions.length} 题 · 已评 {current}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[var(--color-border)]">
        <div
          className="h-1.5 rounded-full bg-[var(--color-action)] transition-all"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <section className="rounded-lg border border-[var(--color-border)] bg-white p-5">
        <div className="mb-3 flex items-center gap-2">
          <Tag tone="action">{quizModeLabel(q.mode)}</Tag>
          <Tag>{q.category}</Tag>
          {q.importance >= 4 && <Tag tone="mistake">重点 {q.importance}★</Tag>}
        </div>
        {q.scenario && (
          <p className="mb-3 rounded-md bg-[var(--color-border)]/20 px-3 py-2 text-sm text-[var(--color-muted)]">
            {q.scenario}
          </p>
        )}
        <p className="mb-1 text-xs text-[var(--color-muted)]">
          {q.mode === "en_to_zh" ? "请写出中文意思：" : "请说出或写出英文表达："}
        </p>
        <p
          lang={q.promptLang}
          className={`${q.promptLang === "en" ? "font-serif text-2xl" : "text-2xl"} leading-relaxed`}
        >
          {q.prompt}
        </p>
      </section>

      {/* 作答区：答题前不显示参考答案 */}
      {!a.revealed && (
        <section className="space-y-4 rounded-lg border border-[var(--color-border)] bg-white p-5">
          <div>
            <p className="mb-2 text-sm font-medium">方式一 · 打字作答</p>
            <ExpandableTextarea
              value={a.text}
              onChange={(e) => patch({ text: e.target.value })}
              lang={q.answerLang}
              rows={3}
              placeholder={q.answerLang === "en" ? "Type your answer here…" : "在这里写出中文意思…"}
              className="w-full rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-[15px] leading-relaxed focus:border-[var(--color-action)] focus:outline-none"
            />
          </div>
          <div className="border-t border-[var(--color-border)] pt-4">
            <p className="mb-2 text-sm font-medium">方式二 · 录音作答（可选）</p>
            <AudioRecorder keyName={q.itemId} onUploaded={setAudioPath} />
          </div>
          <Button
            className="w-full"
            disabled={!a.text.trim() && !a.audioPath}
            onClick={() => patch({ revealed: true })}
          >
            查看参考答案
          </Button>
          <p className="text-center text-xs text-[var(--color-muted)]">
            先自己作答，再点开对照。打字或录音至少完成一项。
          </p>
        </section>
      )}

      {/* 参考答案 + 自评 */}
      {a.revealed && (
        <section className="space-y-4 rounded-lg border border-[var(--color-action)] bg-white p-5">
          <div>
            <p className="mb-1 text-xs text-[var(--color-action)]">参考答案</p>
            <p lang={q.answerLang} className={`${q.answerLang === "en" ? "font-serif text-xl" : "text-xl"} leading-relaxed`}>
              {q.answer}
            </p>
            {q.example && (
              <div className="mt-3 border-t border-[var(--color-border)] pt-3">
                <p lang="en" className="font-serif text-sm">{q.example}</p>
                {q.exampleZh && <p className="mt-1 text-sm text-[var(--color-muted)]">{q.exampleZh}</p>}
              </div>
            )}
            {a.text.trim() && (
              <div className="mt-3 rounded-md bg-[var(--color-border)]/20 px-3 py-2">
                <p className="text-xs text-[var(--color-muted)]">你的作答（自我对照，系统不判定对错）</p>
                <p lang={q.answerLang} className="mt-1 text-sm">{a.text}</p>
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">这次掌握得怎么样？</p>
            <div className="grid grid-cols-2 gap-2">
              {REVIEW_RESULTS.map((r) => (
                <Button
                  key={r.value}
                  tone={a.rating === r.value ? "action" : "quiet"}
                  onClick={() => patch({ rating: r.value })}
                  className="text-xs"
                >
                  <span className="block">{r.zh}</span>
                  <span className="block text-[10px] opacity-70">{r.hint}</span>
                </Button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[var(--color-muted)]">
              系统不会自动判断对错，由你自评；结果决定下次复习时间。
            </p>
          </div>
        </section>
      )}

      {error && <p className="text-sm text-[var(--color-mistake)]">{error}</p>}

      <div className="flex gap-2">
        {index > 0 && (
          <Button tone="quiet" onClick={() => setIndex((i) => i - 1)} className="flex-1">上一题</Button>
        )}
        {index < questions.length - 1 ? (
          <Button
            className="flex-1"
            disabled={!a.rating}
            onClick={() => setIndex((i) => i + 1)}
          >
            下一题
          </Button>
        ) : (
          <Button
            className="flex-1"
            disabled={submitting || current < questions.length}
            onClick={finish}
          >
            {submitting ? "提交中…" : `完成并保存（${current}/${questions.length} 已评）`}
          </Button>
        )}
      </div>
      {!a.rating && a.revealed && index === questions.length - 1 && (
        <p className="text-center text-xs text-[var(--color-muted)]">请先给本题自评，才能完成测试。</p>
      )}
    </main>
  );
}
