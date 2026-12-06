"use server";
import { createClient, getUser } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { toDateString } from "@/lib/review";
import {
  buildQuiz,
  statusForRating,
  isCorrectRecall,
  nextSchedule,
  type QuizItem,
  type Question,
  type SelfRating,
} from "@/lib/quiz";
import type { QuizMode, QuizScope } from "@/lib/constants";

/** 取当前用户的资料作为抽题池（只取必要字段，服务端强制带 user_id）。 */
async function loadPool(): Promise<QuizItem[]> {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data, error } = await supabase
    .from("library_items")
    .select(
      "id,text_en,meaning_zh,example_en,example_zh,category,tags,is_favorite,importance,status,due_on,review_stage",
    )
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  return (data || []) as QuizItem[];
}

/** 生成一套测试题（在服务端抽题，答案只在客户端组件内按需展开）。 */
export async function buildQuizSet(opts: {
  size: 5 | 10 | 20;
  mode: QuizMode;
  scope: QuizScope;
  category?: string;
}): Promise<Question[]> {
  const pool = await loadPool();
  return buildQuiz(pool, {
    size: opts.size,
    mode: opts.mode,
    scope: opts.scope,
    category: opts.category,
    today: toDateString(new Date()),
  });
}

export type AnswerInput = {
  itemId: string;
  mode: string;
  rating: SelfRating;
  answerText: string | null;
  audioPath: string | null;
  /** 这条资料当前的复习阶段，用于推进统计 */
  currentStage: number;
};

/**
 * 提交一套测试结果：写复习历史 + 更新每条资料的掌握状态/次数/下次复习日。
 * 全部在服务端取 user_id，不信任前端；一次失败整体回滚由逐条事务外的处理保证最小影响。
 */
export async function submitQuizResults(answers: AnswerInput[]) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  if (!Array.isArray(answers) || answers.length === 0) return { saved: 0 };

  const validRatings = ["again", "hard", "good", "easy"];
  const now = new Date();
  let saved = 0;

  for (const a of answers) {
    if (!validRatings.includes(a.rating)) continue;
    // 校验资料归属，防止越权写别人的数据
    const { data: item, error: e1 } = await supabase
      .from("library_items")
      .select("review_count, correct_count, review_stage")
      .eq("id", a.itemId)
      .eq("user_id", user.id)
      .single();
    if (e1 || !item) continue;

    const schedule = nextSchedule(Number(a.currentStage) || 0, a.rating, now);
    const correct = isCorrectRecall(a.rating);

    // 1) 写一条真实历史
    const { error: e2 } = await supabase.from("library_review_history").insert({
      user_id: user.id,
      item_id: a.itemId,
      quiz_mode: ["zh_to_en", "en_to_zh", "scenario"].includes(a.mode)
        ? a.mode
        : "zh_to_en",
      answer_text: a.answerText?.trim() || null,
      answer_audio_path: a.audioPath || null,
      self_rating: a.rating,
      next_due_on: schedule.dueOn,
    });
    if (e2) throw new Error(e2.message);

    // 2) 更新资料汇总字段（次数与历史并行累加，不丢失历史）
    const { error: e3 } = await supabase
      .from("library_items")
      .update({
        status: statusForRating(a.rating),
        review_stage: schedule.stage,
        due_on: schedule.dueOn,
        review_count: (item.review_count as number) + 1,
        correct_count: (item.correct_count as number) + (correct ? 1 : 0),
        last_reviewed_at: now.toISOString(),
      })
      .eq("id", a.itemId)
      .eq("user_id", user.id);
    if (e3) throw new Error(e3.message);
    saved++;
  }

  revalidatePath("/library");
  revalidatePath("/library/quiz");
  revalidatePath("/library/review");
  revalidatePath("/dashboard");
  return { saved };
}

/** 某条资料的复习历史（含录音路径），按时间倒序。 */
export async function listItemHistory(itemId: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data, error } = await supabase
    .from("library_review_history")
    .select("*")
    .eq("user_id", user.id)
    .eq("item_id", itemId)
    .order("reviewed_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return data || [];
}

/** 最近的复习历史（今日学习中心/成长统计用）。 */
export async function listRecentHistory(limit = 10) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  const { data, error } = await supabase
    .from("library_review_history")
    .select("id, item_id, quiz_mode, self_rating, reviewed_at, next_due_on")
    .eq("user_id", user.id)
    .order("reviewed_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data || [];
}

/** 设置重要程度（1-5 星）。 */
export async function setLibraryImportance(id: string, importance: number) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  if (!Number.isInteger(importance) || importance < 1 || importance > 5)
    throw new Error("重要程度必须是 1 到 5");
  const { error } = await supabase
    .from("library_items")
    .update({ importance })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/library");
  revalidatePath(`/library/${id}`);
}

/** 手动改下一次复习日期（用户可随时调整学习状态）。 */
export async function setLibraryDueOn(id: string, dueOn: string) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) throw new Error("未登录");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueOn)) throw new Error("日期格式不正确");
  const { error } = await supabase
    .from("library_items")
    .update({ due_on: dueOn })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  revalidatePath("/library");
  revalidatePath(`/library/${id}`);
}
