"use client";
import { useState } from "react";
import { createPractice } from "../../actions/data";
import { Panel, Button, Field, Notice, inputClass, textareaClass, En } from "@/components/ui";
import { ExpandableTextarea } from "@/components/expandable-textarea";
import { PRACTICE_TYPES } from "@/lib/constants";
import { toDateString } from "@/lib/review";
import { useRouter } from "next/navigation";

export default function NewPracticePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    practice_date: toDateString(new Date()),
    practice_type: "daily_conversation",
    topic: "",
    scenario: "",
    original_text: "",
    corrected_text: "",
    retold_text: "",
    key_mistake_note: "",
    new_expression_note: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.original_text.trim()) { setError("请填写原始表达"); return; }
    setBusy(true);
    setError(null);
    try {
      const user = await (await fetch("/api/user")).json();
      await createPractice({ ...form, user_id: user.id, original_text: form.original_text.trim() });
      router.push("/practice");
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Panel title="新建练习记录">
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
        <Field label="话题" hint="可选，比如'职业规划'">
          <input type="text" className={inputClass} value={form.topic} onChange={e => setForm({...form, topic: e.target.value})} />
        </Field>
        <Field label="场景" hint="可选，比如'和朋友聊天'">
          <input type="text" className={inputClass} value={form.scenario} onChange={e => setForm({...form, scenario: e.target.value})} />
        </Field>
        <Field label="原始表达" required hint="你最初说的话，直接从豆包聊天记录粘贴也可以">
          <ExpandableTextarea className={textareaClass} rows={3} value={form.original_text} onChange={e => setForm({...form, original_text: e.target.value})} />
        </Field>
        <Field label="更正后的表达" hint="豆包或老师给的改法">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.corrected_text} onChange={e => setForm({...form, corrected_text: e.target.value})} />
        </Field>
        <Field label="你重新表达的版本" hint="学了改法后，你自己重新说的话">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.retold_text} onChange={e => setForm({...form, retold_text: e.target.value})} />
        </Field>
        <Field label="今日重点错误" hint="可选">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.key_mistake_note} onChange={e => setForm({...form, key_mistake_note: e.target.value})} />
        </Field>
        <Field label="今日新学表达" hint="可选">
          <ExpandableTextarea className={textareaClass} rows={2} value={form.new_expression_note} onChange={e => setForm({...form, new_expression_note: e.target.value})} />
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? "保存中…" : "保存练习记录"}</Button>
      </form>
    </Panel>
  );
}
