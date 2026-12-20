import { requireUser } from "@/lib/supabase/server";
import { listDailyTopics, listPracticeTopicCounts } from "../actions/topics";
import { toDateString } from "@/lib/review";
import TopicBoard from "./topic-board";

export default async function TopicsPage() {
  await requireUser();

  let topics: any[] = [];
  let counts: Record<string, number> = {};
  let loadError = "";
  try {
    [topics, counts] = await Promise.all([
      listDailyTopics(),
      listPracticeTopicCounts(),
    ]);
  } catch (err: any) {
    // 迁移 SQL 还没执行时给出可操作的提示，而不是整页报错。
    loadError = String(err?.message || err);
  }

  return (
    <TopicBoard
      topics={topics}
      counts={counts}
      today={toDateString(new Date())}
      loadError={loadError}
    />
  );
}
