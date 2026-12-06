import { requireUser } from "@/lib/supabase/server";
import { getLibraryItem } from "../../actions/library";
import { Panel, Tag, Notice } from "@/components/ui";
import {
  libraryCategoryLabel,
  libraryCategoryEn,
  libraryStatusLabel,
} from "@/lib/constants";
import ItemControls from "./item-controls";
import Link from "next/link";

export default async function LibraryItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  let item: Awaited<ReturnType<typeof getLibraryItem>>;
  try {
    item = await getLibraryItem(id);
  } catch (err: any) {
    return (
      <Panel title="无法加载">
        <Notice kind="error">找不到这条资料，或它不是你的：{String(err?.message || err)}</Notice>
        <Link href="/library" className="mt-3 inline-block text-sm text-[var(--color-action)] underline">
          返回资料库
        </Link>
      </Panel>
    );
  }

  return (
    <main className="space-y-4">
      <Link href="/library" className="text-sm text-[var(--color-action)]">← 返回资料库</Link>

      <Panel
        title="资料详情"
        action={<Tag tone="action">{libraryCategoryLabel(item.category)}</Tag>}
      >
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted)]">
          <span>{libraryCategoryEn(item.category)}</span>
          <span>·</span>
          <span>{libraryStatusLabel(item.status)}</span>
          {item.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <ItemControls item={item as any} />

        <div className="mt-4 space-y-1 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-muted)]">
          <p>来源：{sourceLabel(item.source)}</p>
          {item.source_url && (
            <p>
              原始链接：
              <a href={item.source_url} target="_blank" rel="noreferrer" className="text-[var(--color-action)] underline">
                {item.source_url}
              </a>
            </p>
          )}
          <p>创建时间：{new Date(item.created_at).toLocaleString("zh-CN")}</p>
          <p>重要程度：{item.importance} ★</p>
          <p>复习次数：{item.review_count} 次 · 正确回忆：{item.correct_count} 次</p>
          <p>
            最近复习：{item.last_reviewed_at ? new Date(item.last_reviewed_at).toLocaleString("zh-CN") : "暂无"}
            {' · '}下次复习：{item.due_on}
          </p>
          <p className="pt-1">
            <Link href={`/library/${id}/history`} className="text-[var(--color-action)] underline">
              查看复习历史 →
            </Link>
          </p>
        </div>
      </Panel>
    </main>
  );
}

function sourceLabel(source: string) {
  const map: Record<string, string> = {
    manual: "手动创建",
    paste: "文本粘贴",
    csv: "CSV 导入",
    json: "JSON 导入",
    markdown: "Markdown 导入",
    mistake: "错误档案",
    expression: "表达素材库",
  };
  return map[source] || source;
}
