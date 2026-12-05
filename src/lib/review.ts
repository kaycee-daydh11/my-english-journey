import type { ReviewResult } from "@/lib/constants";

/**
 * 复习间隔（天）。阶段 0 是学习当天，之后依次为第 2、4、7、14 天。
 * 后面继续延长，但不会无限变长。
 */
export const REVIEW_INTERVALS = [0, 1, 3, 6, 13, 29, 59] as const;

/** 某个阶段的下次间隔天数。 */
export function intervalForStage(stage: number): number {
  const i = Math.max(0, Math.min(stage, REVIEW_INTERVALS.length - 1));
  return REVIEW_INTERVALS[i];
}

export interface NextReview {
  /** 下一个阶段序号 */
  stage: number;
  /** 下次复习日期，YYYY-MM-DD */
  dueOn: string;
  /**
   * 掌握状态是否可以往前推进一档。
   * 只有"能独立使用"才算一次有效进步，点"基本掌握"不等于掌握。
   */
  advanceMastery: boolean;
}

/**
 * 根据这次复习的自评结果，算出下次复习时间。
 *
 * - 不会：回到第 0 阶段，明天再来。
 * - 有点困难：阶段退一格，间隔缩短。
 * - 基本掌握：按计划进入下一阶段。
 * - 能独立使用：跳过一个阶段，并把掌握状态往前推一档。
 */
export function scheduleNext(
  currentStage: number,
  result: ReviewResult,
  today: Date = new Date(),
): NextReview {
  const max = REVIEW_INTERVALS.length - 1;
  let stage: number;
  let advanceMastery = false;

  switch (result) {
    case "again":
      stage = 0;
      break;
    case "hard":
      stage = Math.max(0, currentStage - 1);
      break;
    case "good":
      stage = Math.min(max, currentStage + 1);
      break;
    case "easy":
      stage = Math.min(max, currentStage + 2);
      advanceMastery = true;
      break;
  }

  const days = result === "again" ? 1 : Math.max(1, intervalForStage(stage));
  return { stage, dueOn: addDays(today, days), advanceMastery };
}

/** 新建素材时要安排的复习日期：当天 + 第 2、4、7、14 天。 */
export function initialSchedule(sourceDate: Date): { stage: number; dueOn: string }[] {
  return [0, 1, 2, 3, 4].map((stage) => ({
    stage,
    dueOn: addDays(sourceDate, cumulativeOffset(stage)),
  }));
}

/** 从学习当天起算的第几天（0、1、3、6、13 → 当天、第2天、第4天、第7天、第14天）。 */
export function cumulativeOffset(stage: number): number {
  return intervalForStage(stage);
}

/** 日期加减，按本地日期计算，返回 YYYY-MM-DD。 */
export function addDays(date: Date, days: number): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

/** 把 Date 格式化为本地时区的 YYYY-MM-DD（不要用 toISOString，它会偏到 UTC）。 */
export function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function today(): string {
  return toDateString(new Date());
}

/** 两个 YYYY-MM-DD 之间相差多少天（后者减前者）。 */
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00`);
  const b = Date.parse(`${to}T00:00:00`);
  return Math.round((b - a) / 86_400_000);
}

export const EXPRESSION_MASTERY_ORDER = [
  "not_learned",
  "understood",
  "practiced",
  "fluent",
  "transferable",
] as const;

export const MISTAKE_MASTERY_ORDER = [
  "to_learn",
  "reviewing",
  "mostly",
  "mastered",
] as const;

/** 把掌握状态往前推一档，已经到顶就保持不变。 */
export function advanceMastery<T extends string>(
  current: string,
  order: readonly T[],
): T {
  const i = order.indexOf(current as T);
  if (i < 0) return order[0];
  return order[Math.min(i + 1, order.length - 1)];
}
