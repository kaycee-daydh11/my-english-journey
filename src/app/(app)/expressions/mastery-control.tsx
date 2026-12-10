"use client";
import { useState } from "react";
import { updateExpression } from "../actions/data";
import { EXPRESSION_MASTERY } from "@/lib/constants";

export default function ExpressionMastery({ id, initial }: { id: string; initial: string }) {
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function change(v: string) {
    setValue(v);
    setBusy(true);
    try {
      await updateExpression(id, { mastery: v });
    } catch (err: any) {
      setValue(initial);
      alert("保存失败：" + (err.message || err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className="inline-flex items-center gap-1 text-xs text-[var(--color-muted)]">
      状态
      <select
        className="rounded border border-[var(--color-border)] bg-white px-2 py-1 text-xs"
        value={value}
        disabled={busy}
        onChange={(e) => change(e.target.value)}
      >
        {EXPRESSION_MASTERY.map((m) => <option key={m.value} value={m.value}>{m.zh}</option>)}
      </select>
    </label>
  );
}
