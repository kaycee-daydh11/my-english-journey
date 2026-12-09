"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createLibraryItem } from "../../actions/library";
import { Panel, Button, Field, Notice, inputClass, textareaClass } from "@/components/ui";
import { ExpandableTextarea } from "@/components/expandable-textarea";
import { LIBRARY_CATEGORIES, LIBRARY_STATUS } from "@/lib/constants";

export default function NewLibraryItemPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    text_en: "",
    meaning_zh: "",
    example_en: "",
    example_zh: "",
    category: "daily_english",
    tags: "",
    source_url: "",
    status: "not_learned",
    importance: "3",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.text_en.trim() || !form.meaning_zh.trim()) {
      setError("英文表达和中文解释都要填");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await createLibraryItem({
        text_en: form.text_en,
        meaning_zh: form.meaning_zh,
        example_en: form.example_en,
        example_zh: form.example_zh,
        category: form.category,
        tags: form.tags.split(/[,，\s]+/).filter(Boolean),
        source_url: form.source_url,
        status: form.status,
        importance: Number(form.importance),
        source: "manual",
      });
      router.push("/library");
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Panel title="新增学习资料">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="英文表达或单词" required>
          <input className={inputClass} value={form.text_en} onChange={(e) => set("text_en", e.target.value)} placeholder="例如：I'd rather keep it low-key" />
        </Field>
        <Field label="中文解释" required>
          <ExpandableTextarea className={textareaClass} rows={2} value={form.meaning_zh} onChange={(e) => set("meaning_zh", e.target.value)} placeholder="这条表达是什么意思、什么场合用" />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="英文例句" hint="选填">
            <ExpandableTextarea className={textareaClass} rows={2} value={form.example_en} onChange={(e) => set("example_en", e.target.value)} />
          </Field>
          <Field label="例句中文翻译" hint="选填">
            <ExpandableTextarea className={textareaClass} rows={2} value={form.example_zh} onChange={(e) => set("example_zh", e.target.value)} />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="分类">
            <select className={inputClass} value={form.category} onChange={(e) => set("category", e.target.value)}>
              {LIBRARY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.en} · {c.zh}</option>
              ))}
            </select>
          </Field>
          <Field label="学习状态">
            <select className={inputClass} value={form.status} onChange={(e) => set("status", e.target.value)}>
              {LIBRARY_STATUS.map((s) => (
                <option key={s.value} value={s.value}>{s.zh}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="重要程度" hint="1-5 星，默认 3 星；越重要越优先复习">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => set("importance", String(n))}
                className="min-h-10 flex-1 rounded-md border border-[var(--color-border)] text-lg"
                style={{ color: n <= Number(form.importance) ? "var(--color-mistake)" : "var(--color-muted)" }}
              >
                ★
              </button>
            ))}
          </div>
        </Field>
        <Field label="标签" hint="用逗号或空格分隔，例如：寒暄 高频">
          <input className={inputClass} value={form.tags} onChange={(e) => set("tags", e.target.value)} />
        </Field>
        <Field label="原始来源链接" hint="选填">
          <input className={inputClass} value={form.source_url} onChange={(e) => set("source_url", e.target.value)} placeholder="https://…" />
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy} className="flex-1">{busy ? "保存中…" : "保存资料"}</Button>
          <Link href="/library" className="flex-1"><Button type="button" tone="quiet" className="w-full">取消</Button></Link>
        </div>
      </form>
    </Panel>
  );
}
