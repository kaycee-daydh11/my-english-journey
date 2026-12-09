"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createMistake } from "../../actions/data";
import { Panel, Button, Field, Notice, inputClass, textareaClass } from "@/components/ui";
import { ExpandableTextarea } from "@/components/expandable-textarea";
import { MISTAKE_CATEGORIES } from "@/lib/constants";

/** 新增一条错误档案。新建后由 createMistake 落库，用户可在列表里继续维护。 */
export default function NewMistakePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    wrong_text: "",
    correct_text: "",
    explanation_zh: "",
    category: "grammar",
    tags: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.wrong_text.trim()) { setError("请填写错误表达"); return; }
    if (!form.correct_text.trim()) { setError("请填写正确表达"); return; }
    setBusy(true);
    setError(null);
    try {
      const user = await (await fetch("/api/user")).json();
      const tags = form.tags
        .split(/[,，\s]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      await createMistake({
        user_id: user.id,
        wrong_text: form.wrong_text.trim(),
        correct_text: form.correct_text.trim(),
        explanation_zh: form.explanation_zh.trim() || null,
        category: form.category,
        tags,
      });
      router.push("/mistakes");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "保存失败");
      setBusy(false);
    }
  }

  return (
    <main className="space-y-4">
      <Link href="/mistakes" className="text-sm text-[var(--color-action)]">← 返回错误档案</Link>
      <Panel title="新增错误记录">
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="错误表达" required hint="你当时说错或写错的英文">
            <ExpandableTextarea
              className={textareaClass}
              rows={2}
              value={form.wrong_text}
              onChange={(e) => setForm({ ...form, wrong_text: e.target.value })}
              placeholder="例如：I am agree with you"
            />
          </Field>
          <Field label="正确表达" required hint="老师或工具给出的正确说法">
            <ExpandableTextarea
              className={textareaClass}
              rows={2}
              value={form.correct_text}
              onChange={(e) => setForm({ ...form, correct_text: e.target.value })}
              placeholder="例如：I agree with you"
            />
          </Field>
          <Field label="原因说明" hint="可选，用中文记下为什么错">
            <ExpandableTextarea
              className={textareaClass}
              rows={3}
              value={form.explanation_zh}
              onChange={(e) => setForm({ ...form, explanation_zh: e.target.value })}
              placeholder="例如：agree 是动词，前面不加 am"
            />
          </Field>
          <Field label="错误类型" required>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {MISTAKE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.zh}</option>
              ))}
            </select>
          </Field>
          <Field label="标签" hint="可选，用逗号或空格分隔">
            <input
              type="text"
              className={inputClass}
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="例如：时态 面试"
            />
          </Field>
          {error && <Notice kind="error">{error}</Notice>}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "保存中…" : "保存错误记录"}
          </Button>
        </form>
      </Panel>
    </main>
  );
}
