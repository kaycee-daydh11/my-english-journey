"use client";
import { useState } from "react";
import { updatePractice } from "../../../actions/data";
import { Panel, Button, Field, Notice, inputClass, textareaClass } from "@/components/ui";
import { ExpandableTextarea } from "@/components/expandable-textarea";
import { PRACTICE_TYPES } from "@/lib/constants";
import { useRouter } from "next/navigation";

export default function EditForm({ id, practice }: { id: string; practice: any }) {
  const router = useRouter();
  const [form, setForm] = useState({
    practice_date: String(practice.practice_date || ""),
    practice_type: String(practice.practice_type || "daily_conversation"),
    topic: practice.topic || "",
    scenario: practice.scenario || "",
    original_text: practice.original_text || "",
    corrected_text: practice.corrected_text || "",
    retold_text: practice.retold_text || "",
    key_mistake_note: practice.key_mistake_note || "",
    new_expression_note: practice.new_expression_note || "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.original_text.trim()) { setError("请填写原始表达"); return; }
    setBusy(true);
    setError(null);
    try {
      await updatePractice(id, { ...form, original_text: form.original_text.trim() });
      router.push(`/practice/${id}`);
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Panel title="编辑练习记录">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="日期" required>
            <input type="date" className={inputClass} value={form.practice_date} onChange={e => setForm({...form, practice_date: e.target.value})} />
          </Field>
          <Field label="练习类型" required>
            <select className={inputClass} value={form.practice_type} onChange={e => setForm({...form, practice_type: e.target.value})}>
              {PRACTICE_TYPES.map(t => <option key={t.value} value={t.value}>{t.zh}</option>)}
            </select>
          </Field>
        </div>
        <Field label="话题" hint="可选">
          <input type="text" className={inputClass} value={form.topic} onChange={e => setForm({...form, topic: e.target.value})} />
        </Field>
        <Field label="场景" hint="可选">
          <input type="text" className={inputClass} value={form.scenario} onChange={e => setForm({...form, scenario: e.target.value})} />
        </Field>
        <Field label="原始表达" required hint="你最初说的话">
          <ExpandableTextarea className={textareaClass} rows={3} value={form.original_text} onChange={e => setForm({...form, original_text: e.target.value})} />
        </Field>
        <Field label="更正后的表达" hint="老师或自己改后的版本">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.corrected_text} onChange={e => setForm({...form, corrected_text: e.target.value})} />
        </Field>
        <Field label="你重新表达的版本" hint="学了改法后自己重新说的话">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.retold_text} onChange={e => setForm({...form, retold_text: e.target.value})} />
        </Field>
        <Field label="今日重点错误" hint="可选">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.key_mistake_note} onChange={e => setForm({...form, key_mistake_note: e.target.value})} />
        </Field>
        <Field label="今日新学表达" hint="可选">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.new_expression_note} onChange={e => setForm({...form, new_expression_note: e.target.value})} />
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy} className="flex-1">{busy ? "保存中…" : "保存修改"}</Button>
          <Button type="button" tone="quiet" onClick={() => router.back()} className="flex-1">取消</Button>
        </div>
      </form>
    </Panel>
  );
}
