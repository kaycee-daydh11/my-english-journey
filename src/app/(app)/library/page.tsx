import { requireUser } from "@/lib/supabase/server";
import {
  listLibraryItems,
  getLibrarySummary,
  listLibraryTags,
} from "../actions/library";
import { Panel, En, Tag, Empty, Stat, Button } from "@/components/ui";
import BackfillScenesButton from "@/components/backfill-scenes-button";
import {
  LIBRARY_CATEGORIES,
  libraryCategoryLabel,
  libraryStatusLabel,
} from "@/lib/constants";
import { SCENE_NAMES, SCENE_PREFIX, UNCLASSIFIED } from "@/lib/scene-classifier";
import Link from "next/link";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; tag?: string; fav?: string }>;
}) {
  await requireUser();
  const sp = await searchParams;
  const category = sp.category || "all";
  const q = sp.q || "";
  const tag = sp.tag || "";
  const favOnly = sp.fav === "1";
  const inputCls =
    "w-full min-h-11 rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-[15px] focus:border-[var(--color-action)] focus:outline-none";

  let summary: Awaited<ReturnType<typeof getLibrarySummary>>;
  let items: Awaited<ReturnType<typeof listLibraryItems>>;
  let favorites: Awaited<ReturnType<typeof listLibraryItems>>;
  let tags: string[];
  try {
    [summary, items, favorites, tags] = await Promise.all([
      getLibrarySummary(),
      listLibraryItems({ category, q, tag, favorite: favOnly }),
      listLibraryItems({ favorite: true, limit: 5 }),
      listLibraryTags(),
    ]);
  } catch (err: any) {
    return (
      <main className="space-y-4">
        <h1 className="text-lg font-semibold">资料库加载失败</h1>
        <p className="text-sm text-[var(--color-muted)]">
          若提示表不存在，请在 Supabase SQL Editor 执行
          <code>supabase/migrations/0002_library.sql</code>。原始错误：
        </p>
        <pre className="overflow-auto rounded-md border border-[var(--color-border)] bg-white p-3 text-xs">
          {String(err?.message || err)}
        </pre>
      </main>
    );
  }

  const plainTags = tags.filter((t) => !t.startsWith(SCENE_PREFIX));

  const qp = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    if (category !== "all") p.set("category", category);
    if (q) p.set("q", q);
    if (tag) p.set("tag", tag);
    if (favOnly) p.set("fav", "1");
    for (const [k, v] of Object.entries(extra)) {
      if (!v || v === "all" || v === "") p.delete(k);
      else p.set(k, v);
    }
    const s = p.toString();
    return s ? `/library?${s}` : "/library";
  };

  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-2xl">英语资料库</h1>
        <Link href="/library/new">
          <Button className="whitespace-nowrap">新增资料</Button>
        </Link>
      </div>

      {/* 今日学习 */}
      <section className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat value={summary.total} label="资料总数" tone="action" />
          <Stat value={summary.dueToday} label="今日待复习" tone="review" />
          <Stat value={summary.favorites} label="我的收藏" tone="mistake" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/library/quiz">
            <Button className="w-full">开始随机测试</Button>
          </Link>
          <Link href="/library/review">
            <Button tone="quiet" className="w-full">开始今日复习</Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/library/import">
            <Button tone="quiet" className="w-full text-xs">导入 / 导出</Button>
          </Link>
          <BackfillScenesButton />
        </div>

        <Panel title="今日推荐">
          {summary.recommended.length === 0 ? (
            <Empty>
              还没有资料，<Link href="/library/new" className="underline">添加第一条</Link>
              后这里会推荐 5 条给你。
            </Empty>
          ) : (
            <ul className="space-y-3">
              {summary.recommended.map((it) => (
                <li key={it.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <Link href={`/library/${it.id}`} className="font-serif font-semibold underline decoration-[var(--color-border)] underline-offset-2">
                      <En>{it.text_en}</En>
                    </Link>
                    <Tag>{libraryStatusLabel(it.status)}</Tag>
                  </div>
                  <p className="text-sm">{it.meaning_zh}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {summary.important.length > 0 && (
          <Panel title="今日重点 · 4 星以上">
            <ul className="flex flex-wrap gap-2">
              {summary.important.map((it) => (
                <li key={it.id}>
                  <Link href={`/library/${it.id}`}>
                    <Tag tone="mistake"><En>{it.text_en}</En> {it.importance}★</Tag>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {summary.recentlyLearned.length > 0 && (
          <Panel title="最近学习">
            <ul className="space-y-2">
              {summary.recentlyLearned.map((it) => (
                <li key={it.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/library/${it.id}`} className="font-serif underline decoration-[var(--color-border)] underline-offset-2">
                    <En>{it.text_en}</En>
                  </Link>
                  <span className="shrink-0 text-xs text-[var(--color-muted)]">
                    复习 {it.review_count} 次 · 答对 {it.correct_count} 次
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {favorites.length > 0 && (
          <Panel title="最近收藏">
            <ul className="flex flex-wrap gap-2">
              {favorites.map((it) => (
                <li key={it.id}>
                  <Link href={`/library/${it.id}`}>
                    <Tag tone="mistake"><En>{it.text_en}</En></Tag>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </section>

      {/* 检索区 */}
      <Panel title="浏览与检索">
        <form method="get" action="/library" className="space-y-3">
          {category !== "all" && <input type="hidden" name="category" value={category} />}
          {tag && <input type="hidden" name="tag" value={tag} />}
          {favOnly && <input type="hidden" name="fav" value="1" />}
          <div className="flex gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="搜索英文、中文解释或例句…"
              className={inputCls}
            />
            <Button type="submit" tone="quiet" className="whitespace-nowrap">搜索</Button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={qp({ category: "all" })}>
            <Tag tone={category === "all" ? "action" : undefined}>全部</Tag>
          </Link>
          {LIBRARY_CATEGORIES.map((c) => (
            <Link key={c.value} href={qp({ category: c.value })}>
              <Tag tone={category === c.value ? "action" : undefined}>{c.zh}</Tag>
            </Link>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--color-muted)]">场景：</span>
          <Link href={qp({ tag: "" })}>
            <Tag tone={!tag.startsWith(SCENE_PREFIX) ? "review" : undefined}>全部</Tag>
          </Link>
          <Link href={qp({ tag: SCENE_PREFIX + UNCLASSIFIED })}>
            <Tag tone={tag === SCENE_PREFIX + UNCLASSIFIED ? "mistake" : undefined}>待分类</Tag>
          </Link>
          {SCENE_NAMES.map((s) => {
            const full = SCENE_PREFIX + s;
            return (
              <Link key={s} href={qp({ tag: full })}>
                <Tag tone={tag === full ? "review" : undefined}>{s}</Tag>
              </Link>
            );
          })}
        </div>

        {plainTags.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--color-muted)]">标签：</span>
            <Link href={qp({ tag: "" })}>
              <Tag tone={!tag ? "review" : undefined}>全部</Tag>
            </Link>
            {plainTags.map((t) => (
              <Link key={t} href={qp({ tag: t })}>
                <Tag tone={tag === t ? "review" : undefined}>{t}</Tag>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-3">
          <Link href={qp({ fav: favOnly ? "" : "1" })}>
            <Tag tone={favOnly ? "mistake" : undefined}>{favOnly ? "只看收藏 ✓" : "只看收藏"}</Tag>
          </Link>
        </div>
      </Panel>

      {/* 资料列表 */}
      <Panel title={`资料列表（${items.length}）`}>
        {items.length === 0 ? (
          <Empty>没有符合条件的资料。换个关键词，或新增一条。</Empty>
        ) : (
          <ul className="space-y-3">
            {items.map((it) => (
              <li key={it.id} className="border-b border-[var(--color-border)] pb-3 last:border-0">
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <Link href={`/library/${it.id}`} className="font-serif font-semibold underline decoration-[var(--color-border)] underline-offset-2">
                    <En>{it.text_en}</En>
                  </Link>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {it.is_favorite && <Tag tone="mistake">收藏</Tag>}
                    <Tag>{libraryStatusLabel(it.status)}</Tag>
                  </div>
                </div>
                <p className="text-sm">{it.meaning_zh}</p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  {libraryCategoryLabel(it.category)}
                  {it.tags.length > 0 && ` · ${it.tags.join(" / ")}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </main>
  );
}
