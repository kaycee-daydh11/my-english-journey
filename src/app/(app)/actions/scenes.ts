"use server";

import { createClient, getUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { classifyScenes, mergeSceneTags } from "@/lib/scene-classifier";

type BackfillResult = {
  libraryUpdated: number;
  expressionsUpdated: number;
  error?: string;
};

type Row = {
  id: string;
  text_en: string | null;
  meaning_zh: string | null;
  example_en: string | null;
  tags: string[] | null;
};

type Client = Awaited<ReturnType<typeof createClient>>;
type Update = { id: string; tags: string[] };

/** 收集需要更新的行：只补没有明确场景的记录，用户手动分过的一律不动。 */
function planUpdates(rows: Row[]): Update[] {
  const updates: Update[] = [];
  for (const row of rows) {
    const scenes = classifyScenes(row.text_en, row.meaning_zh, row.example_en);
    const merged = mergeSceneTags(row.tags, scenes);
    if (JSON.stringify(merged) !== JSON.stringify(row.tags || [])) {
      updates.push({ id: row.id, tags: merged });
    }
  }
  return updates;
}

/** 并发分批更新，避免逐条串行 100+ 次请求导致 server action 超时。 */
async function applyUpdates(
  supabase: Client,
  table: string,
  userId: string,
  updates: Update[],
): Promise<number> {
  let done = 0;
  const BATCH = 20;
  for (let i = 0; i < updates.length; i += BATCH) {
    const chunk = updates.slice(i, i + BATCH);
    const results = await Promise.all(
      chunk.map(async (u) => {
        const { error } = await (supabase as any)
          .from(table)
          .update({ tags: u.tags })
          .eq("id", u.id)
          .eq("user_id", userId);
        return !error;
      }),
    );
    done += results.filter(Boolean).length;
  }
  return done;
}

/**
 * 批量补齐场景标签：扫描当前用户所有资料库和表达记录，
 * 只给还没有「明确场景」的记录补上自动分类结果（含"待分类"）。
 * 用户手动分过的场景一律不动。一次调用完成，不分页。
 */
export async function backfillSceneTags(): Promise<BackfillResult> {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");

  const result: BackfillResult = { libraryUpdated: 0, expressionsUpdated: 0 };

  const { data: items, error: e1 } = await supabase
    .from("library_items")
    .select("id, text_en, meaning_zh, example_en, tags")
    .eq("user_id", user.id);
  if (e1) return { ...result, error: e1.message };
  result.libraryUpdated = await applyUpdates(
    supabase,
    "library_items",
    user.id,
    planUpdates((items || []) as unknown as Row[]),
  );

  const { data: exprs, error: e2 } = await supabase
    .from("expressions")
    .select("id, text_en, meaning_zh, example_en, tags")
    .eq("user_id", user.id);
  if (e2) return { ...result, error: e2.message };
  result.expressionsUpdated = await applyUpdates(
    supabase,
    "expressions",
    user.id,
    planUpdates((exprs || []) as unknown as Row[]),
  );

  revalidatePath("/library");
  revalidatePath("/expressions");
  revalidatePath("/dashboard");
  return result;
}
