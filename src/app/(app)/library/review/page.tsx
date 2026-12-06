import { requireUser } from "@/lib/supabase/server";
import { listLibraryReviewItems } from "../../actions/library";
import ReviewSession from "./review-session";
import { Panel, Empty, Notice } from "@/components/ui";
import Link from "next/link";

export default async function LibraryReviewPage() {
  await requireUser();
  let items: Awaited<ReturnType<typeof listLibraryReviewItems>>;
  try {
    items = await listLibraryReviewItems();
  } catch (err: any) {
    return (
      <Panel title="复习加载失败">
        <Notice kind="error">{String(err?.message || err)}</Notice>
      </Panel>
    );
  }

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-2xl">今日复习</h1>
        <Link href="/library" className="text-sm text-[var(--color-action)]">← 返回资料库</Link>
      </div>

      {items.length === 0 ? (
        <Panel title="暂无可复习内容">
          <Empty>
            资料库里还没有需要复习的资料。<Link href="/library/new" className="underline">添加一条</Link>后即可开始。
          </Empty>
        </Panel>
      ) : (
        <ReviewSession items={items as any} />
      )}
    </main>
  );
}
