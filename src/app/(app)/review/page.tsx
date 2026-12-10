import { listReviewTasks } from "../actions/data";
import { Panel, Empty } from "@/components/ui";
import ReviewQueue from "./review-queue";

export default async function ReviewPage() {
  const tasks = await listReviewTasks(50);

  return (
    <Panel title="复习中心">
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        每次只显示一条。看完内容后做个自评，系统会按你的掌握程度安排下次复习。
      </p>
      {tasks.length === 0 ? (
        <Empty>今天没有待复习的项目了，很棒！</Empty>
      ) : (
        <ReviewQueue tasks={tasks as any[]} />
      )}
    </Panel>
  );
}
