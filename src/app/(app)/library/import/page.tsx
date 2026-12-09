"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { importLibraryItems } from "../../actions/library";
import { Panel, Button, Field, Notice, textareaClass, Tag } from "@/components/ui";
import { ExpandableTextarea } from "@/components/expandable-textarea";
import { parseImport, toCSV, type ParsedRow } from "@/lib/library-import";
import { LIBRARY_CATEGORIES, libraryCategoryLabel } from "@/lib/constants";

type Kind = "auto" | "paste" | "csv" | "json" | "markdown";

const SAMPLES: Record<string, string> = {
  paste: `Piece of cake - 小菜一碟
Hit the nail on the head - 一针见血`,
  csv: `text_en,meaning_zh,example_en,category,tags
Could you elaborate?,能展开说说吗,Could you elaborate on that?,business_english,会议 高频`,
  json: `[{"text_en":"No worries","meaning_zh":"没关系","category":"daily_english","tags":["口语"]}]`,
  markdown: `## Let's call it a day
- 中文：今天就到这里吧
- 例句：Let's call it a day.
- 分类：business_english`,
};

export default function ImportLibraryPage() {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>("paste");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);

  const parsed = useMemo(() => {
    try {
      return { rows: parseImport(kind, text), error: null as string | null };
    } catch (e: any) {
      return { rows: [] as ParsedRow[], error: "解析失败：" + e.message };
    }
  }, [kind, text]);

  // 预览层去重：同批次内英文不重复
  const { rows, dupInBatch } = useMemo(() => {
    const seen = new Set<string>();
    const unique: ParsedRow[] = [];
    let dup = 0;
    for (const r of parsed.rows) {
      const k = r.text_en.trim().toLowerCase();
      if (seen.has(k)) { dup++; continue; }
      seen.add(k);
      unique.push(r);
    }
    return { rows: unique, dupInBatch: dup };
  }, [parsed.rows]);

  async function doImport() {
    if (rows.length === 0) { setError("没有可导入的有效资料"); return; }
    setBusy(true);
    setError(null);
    try {
      const res = await importLibraryItems(rows);
      setResult(res);
      if (res.imported > 0) router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function exportData(format: "csv" | "json") {
    // 通过服务端接口导出当前用户全部资料（见 api/library/export）
    window.location.href = `/api/library/export?format=${format}`;
  }

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-2xl">导入 / 导出</h1>
        <Link href="/library" className="text-sm text-[var(--color-action)]">← 返回资料库</Link>
      </div>

      <Panel title="选择格式">
        <div className="flex flex-wrap gap-2">
          {([
            ["paste", "文本粘贴"],
            ["csv", "CSV"],
            ["json", "JSON"],
            ["markdown", "Markdown"],
          ] as [Kind, string][]).map(([v, label]) => (
            <button key={v} onClick={() => { setKind(v); setText(SAMPLES[v] || ""); setResult(null); }}>
              <Tag tone={kind === v ? "action" : undefined}>{label}</Tag>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-[var(--color-muted)]">
          选中格式后下方会自动填入一个示例，可直接清空改成你自己的内容。
        </p>
      </Panel>

      <Panel title="粘贴内容">
        <Field label="内容">
          <ExpandableTextarea
            className={textareaClass}
            rows={8}
            value={text}
            onChange={(e) => { setText(e.target.value); setResult(null); }}
            placeholder="按所选格式粘贴…"
          />
        </Field>
        <p className="mt-2 text-xs text-[var(--color-muted)]">
          文本粘贴：每行「英文 - 中文」；CSV 首行支持表头；JSON 为数组；Markdown 用 ## 标题 + - 中文：…
        </p>
      </Panel>

      <Panel title={`导入预览（${rows.length} 条有效）`}>
        {parsed.error && <Notice kind="error">{parsed.error}</Notice>}
        {dupInBatch > 0 && (
          <p className="mb-3 text-xs text-[var(--color-muted)]">
            已跳过本批内重复的 {dupInBatch} 条。
          </p>
        )}
        {rows.length === 0 ? (
          <p className="py-4 text-center text-sm text-[var(--color-muted)]">
            粘贴内容后，这里会显示将要导入的资料。
          </p>
        ) : (
          <ul className="space-y-2">
            {rows.slice(0, 30).map((r, i) => (
              <li key={i} className="rounded-md border border-[var(--color-border)] p-2 text-sm">
                <p lang="en" className="font-serif font-medium">{r.text_en}</p>
                <p className="text-[var(--color-muted)]">{r.meaning_zh}</p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  {libraryCategoryLabel(r.category)}
                  {r.tags && r.tags.length > 0 && ` · ${r.tags.join(" / ")}`}
                </p>
              </li>
            ))}
            {rows.length > 30 && (
              <li className="text-center text-xs text-[var(--color-muted)]">…还有 {rows.length - 30} 条</li>
            )}
          </ul>
        )}
        {error && <div className="mt-3"><Notice kind="error">{error}</Notice></div>}
        {result && (
          <div className="mt-3">
            <Notice kind="success">
              成功导入 {result.imported} 条{result.skipped > 0 ? `，跳过重复 ${result.skipped} 条` : ""}。
            </Notice>
          </div>
        )}
        <Button onClick={doImport} disabled={busy || rows.length === 0} className="mt-4 w-full">
          {busy ? "导入中…" : `确认导入 ${rows.length} 条`}
        </Button>
        <p className="mt-2 text-center text-xs text-[var(--color-muted)]">
          库中已有的相同英文表达会被自动跳过，不会重复导入。
        </p>
      </Panel>

      <Panel title="导出资料">
        <p className="mb-3 text-sm text-[var(--color-muted)]">导出你资料库里的全部资料，用于备份或在其它工具中使用。</p>
        <div className="flex gap-2">
          <Button tone="quiet" onClick={() => exportData("csv")} className="flex-1">导出 CSV</Button>
          <Button tone="quiet" onClick={() => exportData("json")} className="flex-1">导出 JSON</Button>
        </div>
      </Panel>
    </main>
  );
}
