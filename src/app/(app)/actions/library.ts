"use server";
import { createClient, getUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { toDateString } from "@/lib/review";
import { classifyScenes, mergeSceneTags } from "@/lib/scene-classifier";

/** 列表：支持分类、关键词、标签、收藏筛选。user_id 在服务端取，不信任前端。 */
export async function listLibraryItems(opts: {
  category?: string;
  q?: string;
  tag?: string;
  favorite?: boolean;
  limit?: number;
} = {}) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");

  let query = supabase
    .from("library_items")
    .select("*")
    .eq("user_id", user.id);

  if (opts.category && opts.category !== "all") query = query.eq("category", opts.category);
  if (opts.favorite) query = query.eq("is_favorite", true);
  if (opts.tag) query = query.contains("tags", [opts.tag]);
  const q = opts.q?.trim();
  if (q) {
    // 英文、释义、例句都参与搜索；转义特殊字符避免 or 过滤器语法出错
    const safe = q.replace(/[,()]/g, " ").trim();
    query = query.or(
      `text_en.ilike.%${safe}%,meaning_zh.ilike.%${safe}%,example_en.ilike.%${safe}%`,
    );
  }

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 200);
  if (error) throw new Error(error.message);
  return data || [];
}

/** 取单条资料（服务端校验归属）。 */
export async function getLibraryItem(id: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data, error } = await supabase
    .from("library_items")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** 首页统计：总数、今日待复习、收藏数、今日推荐 5 条（全部来自真实数据）。 */
export async function getLibrarySummary() {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");

  const today = toDateString(new Date());
  const [allRes, dueRes, favRes, recRes, importantRes, recentRes] = await Promise.all([
    supabase.from("library_items").select("id", { count: "exact" }).eq("user_id", user.id),
    supabase
      .from("library_items")
      .select("id", { count: "exact" })
      .eq("user_id", user.id)
      .neq("status", "mastered")
      .lte("due_on", today),
    supabase
      .from("library_items")
      .select("id", { count: "exact" })
      .eq("user_id", user.id)
      .eq("is_favorite", true),
    supabase
      .from("library_items")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "not_learned")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("library_items")
      .select("*")
      .eq("user_id", user.id)
      .gte("importance", 4)
      .order("importance", { ascending: false })
      .limit(5),
    supabase
      .from("library_items")
      .select("*")
      .eq("user_id", user.id)
      .not("last_reviewed_at", "is", null)
      .order("last_reviewed_at", { ascending: false })
      .limit(5),
  ]);

  let recommended = recRes.data || [];
  // 未学习的不足 5 条时，用学习中的补足，始终只返回真实已有资料
  if (recommended.length < 5) {
    const { data: more } = await supabase
      .from("library_items")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "learning")
      .order("created_at", { ascending: false })
      .limit(5 - recommended.length);
    recommended = [...recommended, ...(more || [])];
  }

  return {
    total: allRes.count || 0,
    dueToday: dueRes.count || 0,
    favorites: favRes.count || 0,
    recommended,
    important: importantRes.data || [],
    recentlyLearned: recentRes.data || [],
  };
}

/** 随机抽取一条待复习资料（到期且未掌握），没有则取任意未掌握资料。 */
export async function getRandomReviewItem() {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const today = toDateString(new Date());

  const { data: due } = await supabase
    .from("library_items")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "mastered")
    .lte("due_on", today)
    .limit(20);
  if (due && due.length > 0) return due[Math.floor(Math.random() * due.length)];

  const { data: any } = await supabase
    .from("library_items")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "mastered")
    .limit(50);
  return any && any.length > 0 ? any[Math.floor(Math.random() * any.length)] : null;
}

/** 复习会话资料池：到期的未掌握资料优先，最多 20 条，前端随机抽取不重复。 */
export async function listLibraryReviewItems() {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const today = toDateString(new Date());

  const { data: due, error: e1 } = await supabase
    .from("library_items")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "mastered")
    .lte("due_on", today)
    .order("due_on")
    .limit(20);
  if (e1) throw new Error(e1.message);
  if (due && due.length > 0) return due;

  // 没有到期的，取任意未掌握资料，让复习随时可用
  const { data: any, error: e2 } = await supabase
    .from("library_items")
    .select("*")
    .eq("user_id", user.id)
    .neq("status", "mastered")
    .order("created_at", { ascending: false })
    .limit(20);
  if (e2) throw new Error(e2.message);
  return any || [];
}

/** 全部标签（去重），用于标签筛选。 */
export async function listLibraryTags() {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data, error } = await supabase
    .from("library_items")
    .select("tags")
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  const set = new Set<string>();
  for (const row of data || []) for (const t of (row.tags as string[]) || []) set.add(t);
  return Array.from(set).sort();
}

export type LibraryInput = {
  text_en: string;
  meaning_zh: string;
  example_en?: string | null;
  example_zh?: string | null;
  category?: string;
  tags?: string[];
  source_url?: string | null;
  status?: string;
  source?: string;
  importance?: number;
  expression_id?: string | null;
  practice_id?: string | null;
};

function normalize(input: LibraryInput, userId: string) {
  // 自动场景分类：英文、例句、中文解释都参与；认不出来就保留原标签，不乱标。
  const scenes = classifyScenes(input.text_en, input.meaning_zh, input.example_en);
  return {
    user_id: userId,
    text_en: input.text_en.trim(),
    meaning_zh: input.meaning_zh.trim(),
    example_en: input.example_en?.trim() || null,
    example_zh: input.example_zh?.trim() || null,
    category: input.category || "daily_english",
    tags: mergeSceneTags(input.tags, scenes),
    source: input.source || "manual",
    source_url: input.source_url?.trim() || null,
    status: input.status || "not_learned",
    importance:
      input.importance && input.importance >= 1 && input.importance <= 5
        ? Math.round(input.importance)
        : 3,
    expression_id: input.expression_id || null,
    practice_id: input.practice_id || null,
  };
}

export async function createLibraryItem(input: LibraryInput) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  if (!input.text_en?.trim() || !input.meaning_zh?.trim())
    throw new Error("英文表达和中文解释都不能为空");

  const { data, error } = await supabase
    .from("library_items")
    .insert([normalize(input, user.id)])
    .select()
    .single();
  if (error) {
    if (error.code === "23505") throw new Error("这条英文表达已经存在，没有重复添加");
    throw new Error(error.message);
  }
  revalidatePath("/library");
  revalidatePath("/dashboard");
  return data;
}

export async function updateLibraryItem(id: string, input: LibraryInput) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  if (!input.text_en?.trim() || !input.meaning_zh?.trim())
    throw new Error("英文表达和中文解释都不能为空");

  const { data, error } = await supabase
    .from("library_items")
    .update(normalize(input, user.id))
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();
  if (error) {
    if (error.code === "23505") throw new Error("这条英文表达已经存在");
    throw new Error(error.message);
  }
  revalidatePath("/library");
  revalidatePath(`/library/${id}`);
  return data;
}

export async function deleteLibraryItem(id: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { error } = await supabase
    .from("library_items")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/library");
  revalidatePath("/dashboard");
}

export async function toggleLibraryFavorite(id: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data: item, error: e1 } = await supabase
    .from("library_items")
    .select("is_favorite")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (e1) throw new Error(e1.message);
  const { error } = await supabase
    .from("library_items")
    .update({ is_favorite: !item.is_favorite })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/library");
}

export async function setLibraryStatus(id: string, status: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  if (!["not_learned", "learning", "mastered"].includes(status))
    throw new Error("无效的学习状态");
  const { error } = await supabase
    .from("library_items")
    .update({ status })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/library");
}

/** 复习打分：复用现有复习间隔算法，更新到期日/阶段/状态/次数。 */
export async function rateLibraryReview(
  id: string,
  result: "again" | "hard" | "good",
) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");

  const { data: item, error: e1 } = await supabase
    .from("library_items")
    .select("review_stage, review_count")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (e1) throw new Error(e1.message);

  // 三档映射到现有四档算法：不会→again，还不熟悉→hard，基本掌握→good
  const { scheduleNext } = await import("@/lib/review");
  const next = scheduleNext(item.review_stage as number, result as any);
  const newStatus = result === "again" ? "not_learned" : "learning";

  const { error } = await supabase
    .from("library_items")
    .update({
      review_stage: next.stage,
      due_on: next.dueOn,
      status: newStatus,
      review_count: (item.review_count as number) + 1,
      last_reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/library");
  revalidatePath("/library/review");
  revalidatePath("/dashboard");
}

/** 批量导入：先按英文表达去重（库内已有 + 本批内部），再插入。 */
export async function importLibraryItems(inputs: LibraryInput[]) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");

  const valid = inputs.filter((i) => i.text_en?.trim() && i.meaning_zh?.trim());
  if (valid.length === 0) throw new Error("没有可导入的有效资料（需有英文和中文解释）");

  const { data: existing } = await supabase
    .from("library_items")
    .select("text_en")
    .eq("user_id", user.id);
  const seen = new Set((existing || []).map((r) => (r.text_en as string).trim().toLowerCase()));

  const rows: any[] = [];
  for (const i of valid) {
    const key = i.text_en.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(normalize(i, user.id));
  }
  if (rows.length === 0) return { imported: 0, skipped: valid.length };

  // 分批插入，避免单次请求过大
  let imported = 0;
  for (let i = 0; i < rows.length; i += 50) {
    const { error } = await supabase.from("library_items").insert(rows.slice(i, i + 50));
    if (error) throw new Error(error.message);
    imported += Math.min(50, rows.length - i);
  }
  revalidatePath("/library");
  revalidatePath("/dashboard");
  return { imported, skipped: valid.length - imported };
}

/** 从错误档案的纠正表达加入资料库（引用关联，不重复存储原记录）。 */
export async function addMistakeToLibrary(mistakeId: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data: m, error } = await supabase
    .from("mistakes")
    .select("correct_text, explanation_zh, category, tags")
    .eq("id", mistakeId)
    .eq("user_id", user.id)
    .single();
  if (error || !m) throw new Error("找不到这条错误记录");

  // 把错误分类粗略映射到资料库分类；主要靠用户后续编辑
  const categoryMap: Record<string, string> = {
    vocabulary: "vocabulary_phrases",
    collocation: "vocabulary_phrases",
    grammar: "grammar_patterns",
    sentence_structure: "grammar_patterns",
  };
  const category = categoryMap[m.category as string] || "daily_english";
  return createLibraryItem({
    text_en: m.correct_text as string,
    meaning_zh: (m.explanation_zh as string) || "（来自错误档案，请补充中文解释）",
    category,
    tags: (m.tags as string[]) || [],
    source: "mistake",
  });
}

/** 从表达素材库加入资料库（引用关联，不复制原表达记录）。 */
export async function addExpressionToLibrary(expressionId: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data: e, error } = await supabase
    .from("expressions")
    .select("text_en, meaning_zh, example_en, tags")
    .eq("id", expressionId)
    .eq("user_id", user.id)
    .single();
  if (error || !e) throw new Error("找不到这条表达");

  return createLibraryItem({
    text_en: e.text_en as string,
    meaning_zh: (e.meaning_zh as string) || "（来自表达素材库，请补充中文解释）",
    example_en: (e.example_en as string) || null,
    tags: (e.tags as string[]) || [],
    source: "expression",
    expression_id: expressionId,
  });
}
