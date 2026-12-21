"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { classifyScenes, mergeSceneTags } from "@/lib/scene-classifier";

/** 表达记录写入前统一自动打场景标签（认不出来则保留原标签）。 */
function withSceneTags(data: any) {
  const scenes = classifyScenes(data.text_en, data.meaning_zh, data.example_en);
  return { ...data, tags: mergeSceneTags(data.tags, scenes) };
}

export async function createPractice(data: any) {
  const supabase = await createClient();
  const { data: record, error } = await supabase.from("practice_records").insert([data]).select().single();
  if (error) throw new Error(error.message);
  revalidatePath("/practice");
  return record;
}

export async function updatePractice(id: string, data: any) {
  const supabase = await createClient();
  const { data: record, error } = await supabase.from("practice_records").update(data).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  revalidatePath("/practice");
  return record;
}

export async function deletePractice(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("practice_records").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/practice");
}

export async function listPractice(limit = 50, offset = 0) {
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("practice_records")
    .select("*", { count: "exact" })
    .order("practice_date", { ascending: false })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw new Error(error.message);
  return { data: data || [], total: count || 0 };
}

export async function createMistake(data: any) {
  const supabase = await createClient();
  const { data: record, error } = await supabase.from("mistakes").insert([data]).select().single();
  if (error) throw new Error(error.message);
  revalidatePath("/mistakes");
  return record;
}

export async function updateMistake(id: string, data: any) {
  const supabase = await createClient();
  const { data: record, error } = await supabase.from("mistakes").update(data).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  revalidatePath("/mistakes");
  return record;
}

export async function listMistakes(limit = 50) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("mistakes")
    .select("*")
    .order("last_seen_on", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data || [];
}

export async function createExpression(data: any) {
  const supabase = await createClient();
  const { data: expr, error } = await supabase.from("expressions").insert([withSceneTags(data)]).select().single();
  if (error) throw new Error(error.message);
  if (expr) await scheduleExpressionReview(expr.id);
  revalidatePath("/expressions");
  return expr;
}

export async function updateExpression(id: string, data: any) {
  const supabase = await createClient();
  const { data: expr, error } = await supabase.from("expressions").update(withSceneTags(data)).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  revalidatePath("/expressions");
  return expr;
}

export async function listExpressions(limit = 100, tag?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("expressions")
    .select("*")
    .order("source_date", { ascending: false });
  if (tag) query = query.contains("tags", [tag]);
  const { data, error } = await query.limit(limit);
  if (error) throw new Error(error.message);
  return data || [];
}

async function scheduleExpressionReview(expressionId: string) {
  const { initialSchedule } = await import("@/lib/review");
  const supabase = await createClient();
  const user = await supabase.auth.getUser();
  const schedule = initialSchedule(new Date());
  const tasks = schedule.map((s: any) => ({
    user_id: user.data.user?.id,
    item_type: "expression",
    expression_id: expressionId,
    due_on: s.dueOn,
    stage: s.stage,
  }));
  await supabase.from("review_tasks").insert(tasks);
}

export async function listReviewTasks(limit = 20) {
  const supabase = await createClient();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const { data, error } = await supabase
    .from("review_tasks")
    .select("*")
    .eq("status", "pending")
    .lte("due_on", todayStr)
    .order("due_on")
    .limit(limit);
  if (error) throw new Error(error.message);

  const tasks = (data || []) as any[];
  const exprIds = tasks.filter((t) => t.item_type === "expression" && t.expression_id).map((t) => t.expression_id);
  const mistakeIds = tasks.filter((t) => t.item_type === "mistake" && t.mistake_id).map((t) => t.mistake_id);

  const [exprRes, mistakeRes] = await Promise.all([
    exprIds.length ? supabase.from("expressions").select("*").in("id", exprIds) : Promise.resolve({ data: [] as any[] }),
    mistakeIds.length ? supabase.from("mistakes").select("*").in("id", mistakeIds) : Promise.resolve({ data: [] as any[] }),
  ]);

  const exprMap = new Map(((exprRes.data || []) as any[]).map((e) => [e.id, e]));
  const mistakeMap = new Map(((mistakeRes.data || []) as any[]).map((m) => [m.id, m]));

  return tasks.map((t) => ({
    ...t,
    content: t.item_type === "expression" ? exprMap.get(t.expression_id) || null : mistakeMap.get(t.mistake_id) || null,
  }));
}

export async function skipReviewTask(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("review_tasks")
    .update({ status: "skipped", completed_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/review");
}

export async function completeReviewTask(id: string, result: "again" | "hard" | "good" | "easy", masteryType: "expression" | "mistake") {
  const { scheduleNext, advanceMastery, EXPRESSION_MASTERY_ORDER, MISTAKE_MASTERY_ORDER } = await import("@/lib/review");
  const supabase = await createClient();
  const { data: task, error: taskErr } = await supabase.from("review_tasks").select("*").eq("id", id).single();
  if (taskErr) throw new Error(taskErr.message);

  const next = scheduleNext((task as any).stage, result as any);
  const { error: updateErr } = await supabase.from("review_tasks").update({
    status: "done",
    last_result: result,
    stage: next.stage,
    completed_at: new Date().toISOString(),
  }).eq("id", id);
  if (updateErr) throw new Error(updateErr.message);

  if (next.advanceMastery) {
    const table = masteryType === "expression" ? "expressions" : "mistakes";
    const field = masteryType === "expression" ? "expression_id" : "mistake_id";
    const order = masteryType === "expression" ? EXPRESSION_MASTERY_ORDER : MISTAKE_MASTERY_ORDER;
    const itemId = (task as any)[field];
    const { data: item, error: fetchErr } = await supabase.from(table).select("mastery").eq("id", itemId).single();
    if (!fetchErr && item) {
      const newMastery = advanceMastery((item as any).mastery, order as any);
      await supabase.from(table).update({ mastery: newMastery }).eq("id", itemId);
    }
  }

  if (result !== "again") {
    const nextTask = { ...(task as any), stage: next.stage, due_on: next.dueOn, status: "pending", completed_at: null, id: undefined };
    await supabase.from("review_tasks").insert([nextTask]);
  }

  revalidatePath("/review");
}

export async function getDashboardStats() {
  const supabase = await createClient();
  const user = await supabase.auth.getUser();
  if (!user.data.user) throw new Error("not authenticated");

  const userId = user.data.user.id;
  const today = new Date().toISOString().split("T")[0];

  const [practiceRes, mistakesRes, exprsRes, reviewRes] = await Promise.all([
    supabase.from("practice_records").select("id", { count: "exact" }).eq("user_id", userId),
    supabase.from("mistakes").select("id", { count: "exact" }).eq("user_id", userId),
    supabase.from("expressions").select("id", { count: "exact" }).eq("user_id", userId).eq("mastery", "transferable"),
    supabase.from("review_tasks").select("id", { count: "exact" }).eq("user_id", userId).eq("status", "pending").lte("due_on", today),
  ]);

  return {
    totalPractices: practiceRes.count || 0,
    totalMistakes: mistakesRes.count || 0,
    masteredExpressions: exprsRes.count || 0,
    todayReviews: reviewRes.count || 0,
  };
}
