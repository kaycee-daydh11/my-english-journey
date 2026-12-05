import { listReviewTasks } from "../actions/data";
import { Panel, Empty } from "@/components/ui";
import ReviewTask from "./task";

export default async function ReviewPage() {
  const tasks = await listReviewTasks(50);

  return (
    <Panel title="复习中心">
      {tasks.length === 0 ? (
        <Empty>今天没有待复习的项目了，很棒！</Empty>
      ) : (
        <div className="space-y-3">
          {tasks.map(t => <ReviewTask key={t.id} task={t} />)}
        </div>
      )}
    </Panel>
  );
}
