"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function listDailyTopics(limit = 120) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("daily_topics")
    .select("*")
    .order("topic_date", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data || [];
}

/** 统计每条练习记录的话题被用过多少次，用来在主题卡上显示"已围绕它练 N 次"。 */
export async function listPracticeTopicCounts() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("practice_records").select("topic");
  if (error) throw new Error(error.message);
  const counts: Record<string, number> = {};
  for (const row of data || []) {
    const topic = (row as any).topic?.trim?.();
    if (topic) counts[topic] = (counts[topic] || 0) + 1;
  }
  return counts;
}

export async function createDailyTopic(input: {
  topic_date: string;
  title: string;
  note?: string | null;
}) {
  const supabase = await createClient();
  const { data: userRes } = await supabase.auth.getUser();
  if (!userRes.user) throw new Error("请先登录");

  const { data, error } = await supabase
    .from("daily_topics")
    .insert([{
      user_id: userRes.user.id,
      topic_date: input.topic_date,
      title: input.title.trim(),
      note: input.note?.trim() || null,
    }] as any)
    .select()
    .single();
  if (error) throw new Error(error.message);
  revalidatePath("/topics");
  revalidatePath("/dashboard");
  return data;
}

export async function updateDailyTopic(
  id: string,
  input: { topic_date: string; title: string; note?: string | null },
) {
  const supabase = await createClient();
  const { error } = await (supabase.from("daily_topics") as any)
    .update({
      topic_date: input.topic_date,
      title: input.title.trim(),
      note: input.note?.trim() || null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/topics");
  revalidatePath("/dashboard");
}

export async function deleteDailyTopic(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("daily_topics").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/topics");
  revalidatePath("/dashboard");
}
