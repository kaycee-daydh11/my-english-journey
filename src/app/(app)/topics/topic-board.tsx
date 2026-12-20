"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createDailyTopic,
  updateDailyTopic,
  deleteDailyTopic,
} from "../actions/topics";
import { Button, Notice, Tag, inputClass, textareaClass } from "@/components/ui";

type Topic = {
  id: string;
  topic_date: string;
  title: string;
  note: string | null;
};

function practiceHref(t: Topic) {
  const q = new URLSearchParams({ topic: t.title, date: t.topic_date });
  return `/practice/new?${q.toString()}`;
}

function dateLabel(value: string) {
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  const weekday = "日一二三四五六"[d.getDay()];
  return `${d.getMonth() + 1}月${d.getDate()}日 · 周${weekday}`;
}

export default function TopicBoard({
  topics,
  counts,
  today,
  loadError,
}: {
  topics: Topic[];
  counts: Record<string, number>;
  today: string;
  loadError: string;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ topic_date: today, title: "", note: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const todayTopic = topics.find((t) => t.topic_date === today);
  const others = topics.filter((t) => t.topic_date !== today);

  function openCreate() {
    setEditingId(null);
    setForm({ topic_date: today, title: "", note: "" });
    setError(null);
    setShowForm(true);
  }

  function openEdit(t: Topic) {
    setShowForm(false);
    setForm({ topic_date: t.topic_date, title: t.title, note: t.note || "" });
    setError(null);
    setEditingId(t.id);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setError(null);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError("请写下主题名称");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (editingId) {
        await updateDailyTopic(editingId, {
          topic_date: form.topic_date,
          title,
          note: form.note,
        });
      } else {
        await createDailyTopic({
          topic_date: form.topic_date,
          title,
          note: form.note,
        });
      }
      closeForm();
      router.refresh();
    } catch (err: any) {
      const msg = String(err?.message || err);
      setError(
        msg.includes("duplicate") || msg.includes("unique")
          ? "这一天已经有主题了，直接编辑它就好。"
          : msg,
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setBusy(true);
    setError(null);
    try {
      await deleteDailyTopic(id);
      setConfirmDelete(null);
      router.refresh();
    } catch (err: any) {
      setError(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  function randomPractice() {
    const pool = topics.length ? topics : [];
    if (!pool.length) return;
    router.push(practiceHref(pool[Math.floor(Math.random() * pool.length)]));
  }

  const formFields = (
    <form onSubmit={save} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">日期</span>
          <input
            type="date"
            className={inputClass}
            value={form.topic_date}
            onChange={(e) => setForm({ ...form, topic_date: e.target.value })}
            required
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">主题名称</span>
          <input
            type="text"
            className={inputClass}
            placeholder="比如：职业规划"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">
          想聊什么 <span className="font-normal text-[var(--color-muted)]">（可选）</span>
        </span>
        <textarea
          className={textareaClass}
          rows={2}
          placeholder="记几个关键词或想表达的意思，练习时照着说"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />
      </label>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="flex gap-2">
        <Button type="submit" disabled={busy} className="flex-1">
          {busy ? "保存中…" : "保存主题"}
        </Button>
        <Button type="button" tone="quiet" onClick={closeForm} disabled={busy}>
          取消
        </Button>
      </div>
    </form>
  );

  return (
    <main className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">每日主题</h1>
          <p className="mt-0.5 text-xs text-[var(--color-muted)]">
            一天一个话题，攒起来就是你的口语题库
          </p>
        </div>
        <Button onClick={openCreate} className="shrink-0">＋ 记主题</Button>
      </div>

      {loadError && (
        <Notice kind="error">
          主题数据还没准备好，请先在 Supabase 执行一次 0005_daily_topics.sql（不会消耗 Netlify 额度）。错误信息：{loadError}
        </Notice>
      )}

      {!loadError && showForm && (
        <section className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <div className="mb-3 font-semibold">记录今天的主题</div>
          {formFields}
        </section>
      )}

      {!loadError && todayTopic && !editingId && (
        <section
          className="rounded-xl border border-[var(--color-border)] bg-white p-5"
          style={{
            background:
              "linear-gradient(135deg, color-mix(in srgb, var(--color-action) 9%, white), white)",
          }}
        >
          <div className="mb-1 flex items-center gap-2">
            <span className="text-xs text-[var(--color-muted)]">今天的主题</span>
            <Tag tone="action">今日</Tag>
          </div>
          <div className="text-xl font-semibold">{todayTopic.title}</div>
          {todayTopic.note && (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-muted)]">
              {todayTopic.note}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <LinkButton href={practiceHref(todayTopic)}>围绕它练习</LinkButton>
            <Button tone="quiet" onClick={() => openEdit(todayTopic)}>改一改</Button>
          </div>
        </section>
      )}

      {!loadError && !todayTopic && !showForm && (
        <section className="rounded-lg border border-dashed border-[var(--color-border)] bg-white p-5 text-center">
          <p className="text-sm text-[var(--color-muted)]">今天还没定主题。</p>
          <Button onClick={openCreate} className="mt-3">记下今天的主题</Button>
        </section>
      )}

      {!loadError && topics.length > 1 && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-white px-4 py-3">
          <div className="text-sm">
            已经攒了 <span className="font-semibold">{topics.length}</span> 个主题
          </div>
          <Button tone="quiet" onClick={randomPractice}>随机挑一个来练</Button>
        </div>
      )}

      {!loadError && others.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-[15px] font-semibold">往期主题</h2>
          <ul className="space-y-2">
            {others.map((t) => {
              const times = counts[t.title] || 0;
              return (
                <li
                  key={t.id}
                  className="rounded-lg border border-[var(--color-border)] bg-white p-4"
                >
                  {editingId === t.id ? (
                    formFields
                  ) : (
                    <>
                      <div className="mb-1 flex items-baseline justify-between gap-2">
                        <span className="font-semibold">{t.title}</span>
                        <span className="shrink-0 text-xs text-[var(--color-muted)]">
                          {dateLabel(t.topic_date)}
                        </span>
                      </div>
                      {t.note && (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-muted)]">
                          {t.note}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <LinkButton href={practiceHref(t)}>围绕它练习</LinkButton>
                        {times > 0 && <Tag tone="review">已练 {times} 次</Tag>}
                        <Button tone="quiet" onClick={() => openEdit(t)}>编辑</Button>
                        {confirmDelete === t.id ? (
                          <>
                            <Button tone="mistake" onClick={() => remove(t.id)} disabled={busy}>
                              确认删除
                            </Button>
                            <Button tone="quiet" onClick={() => setConfirmDelete(null)} disabled={busy}>
                              取消
                            </Button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(t.id)}
                            className="px-2 py-1 text-xs text-[var(--color-muted)] underline"
                          >
                            删除
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}

function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--color-action)] px-4 text-sm font-medium text-white transition-opacity hover:opacity-85"
    >
      {children}
    </Link>
  );
}
