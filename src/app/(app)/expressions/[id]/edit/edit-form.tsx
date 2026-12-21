"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateExpression } from "../../../actions/data";
import { Panel, Button, Field, Notice, inputClass, textareaClass } from "@/components/ui";
import { ExpandableTextarea } from "@/components/expandable-textarea";
import ScenePicker from "@/components/scene-picker";
import { SCENE_PREFIX, sceneNamesFromTags } from "@/lib/scene-classifier";

export default function EditExpressionForm({ id, item }: { id: string; item: any }) {
  const router = useRouter();
  const [form, setForm] = useState({
    text_en: item.text_en || "",
    meaning_zh: item.meaning_zh || "",
    scenario: item.scenario || "",
    example_en: item.example_en || "",
    source_date: String(item.source_date || ""),
    tags: Array.isArray(item.tags) ? item.tags.filter((t: string) => !t.startsWith(SCENE_PREFIX)).join(" ") : "",
  });
  const [scenes, setScenes] = useState<string[]>(sceneNamesFromTags(item.tags));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.text_en.trim()) { setError("请填写英文表达"); return; }
    setBusy(true);
    setError(null);
    try {
      const tags = [
        ...form.tags.split(/[,，\s]+/).map((t: string) => t.trim()).filter(Boolean),
        ...scenes.map((s) => SCENE_PREFIX + s),
      ];
      await updateExpression(id, {
        text_en: form.text_en.trim(),
        meaning_zh: form.meaning_zh.trim() || null,
        scenario: form.scenario.trim() || null,
        example_en: form.example_en.trim() || null,
        source_date: form.source_date,
        tags,
      });
      router.push(`/expressions/${id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "保存失败");
      setBusy(false);
    }
  }

  return (
    <main className="space-y-4">
      <Link href={`/expressions/${id}`} className="text-sm text-[var(--color-action)]">← 返回表达详情</Link>
      <Panel title="编辑表达素材">
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="英文表达" required hint="值得记住的地道说法">
            <ExpandableTextarea className={textareaClass} rows={2} value={form.text_en}
              onChange={(e) => setForm({ ...form, text_en: e.target.value })} placeholder="例如：Let me get back to you on this." />
          </Field>
          <Field label="中文含义" hint="可选">
            <input type="text" className={inputClass} value={form.meaning_zh}
              onChange={(e) => setForm({ ...form, meaning_zh: e.target.value })} placeholder="例如：这件事我稍后回复你" />
          </Field>
          <Field label="使用场景" hint="可选，什么时候用得上">
            <input type="text" className={inputClass} value={form.scenario}
              onChange={(e) => setForm({ ...form, scenario: e.target.value })} placeholder="例如：职场邮件 / 会议" />
          </Field>
          <Field label="例句" hint="可选">
            <ExpandableTextarea className={textareaClass} rows={2} value={form.example_en}
              onChange={(e) => setForm({ ...form, example_en: e.target.value })} placeholder="例如：Thanks for the update — let me get back to you on this." />
          </Field>
          <Field label="记录日期" required>
            <input type="date" className={inputClass} value={form.source_date}
              onChange={(e) => setForm({ ...form, source_date: e.target.value })} />
          </Field>
          <Field label="场景" hint="点选场景；认不出来的已标为「待分类」，可在这里手动指定">
            <ScenePicker selected={scenes} onChange={setScenes} />
          </Field>
          <Field label="标签" hint="可选，用逗号或空格分隔">
            <input type="text" className={inputClass} value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="例如：职场 邮件" />
          </Field>
          {error && <Notice kind="error">{error}</Notice>}
          <div className="flex gap-2">
            <Button type="submit" disabled={busy} className="flex-1">{busy ? "保存中…" : "保存修改"}</Button>
            <Button type="button" tone="quiet" onClick={() => router.back()} className="flex-1">取消</Button>
          </div>
        </form>
      </Panel>
    </main>
  );
}
