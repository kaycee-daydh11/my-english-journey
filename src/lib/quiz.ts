/** 随机测试的纯逻辑：抽题、间隔安排、情境题提示。不依赖 Supabase，便于单测。 */

import { addDays } from "./review";
import type { QuizMode, QuizScope } from "./constants";

export type QuizItem = {
  id: string;
  text_en: string;
  meaning_zh: string;
  example_en: string | null;
  example_zh: string | null;
  category: string;
  tags: string[];
  is_favorite: boolean;
  importance: number;
  status: string;
  due_on: string;
  review_stage: number;
};

export type Question = {
  itemId: string;
  mode: Exclude<QuizMode, "mixed">;
  /** 题面提示（要回忆的内容） */
  prompt: string;
  /** 题面是英文还是中文，决定输入框语言 */
  promptLang: "en" | "zh";
  /** 标准答案（答题后显示） */
  answer: string;
  answerLang: "en" | "zh";
  /** 参考答案的例句（答题后显示） */
  example: string | null;
  exampleZh: string | null;
  category: string;
  importance: number;
  /** 该资料当前复习阶段，提交时用于推进统计 */
  currentStage: number;
  /** 情境题的场景说明；其它题型为 null */
  scenario: string | null;
};

export type QuizSettings = {
  size: 5 | 10 | 20;
  mode: QuizMode;
  scope: QuizScope;
  category?: string;
  today: string;
};

/** 情境题的场景提示语。不用 AI，按分类给出固定的场景句。 */
const SCENARIO_BY_CATEGORY: Record<string, string> = {
  daily_english: "日常交流中，请用英语自然地表达下面这个意思。",
  business_english: "职场沟通中（会议、协作或汇报），请用英语得体地表达下面这个意思。",
  interview_english: "外企面试中，请用英语清楚地表达下面这个意思。",
  vocabulary_phrases: "请用这个短语造一个贴合真实场景的英文句子。",
  grammar_patterns: "请用这个句型造一个语法正确的英文句子。",
};

/** 判断一条资料是否落在用户选择的范围里。 */
export function inScope(
  item: QuizItem,
  scope: QuizScope,
  today: string,
): boolean {
  switch (scope) {
    case "favorite":
      return item.is_favorite;
    case "important":
      return item.importance >= 4;
    case "due":
      return item.status !== "mastered" && item.due_on <= today;
    case "all":
    default:
      return true;
  }
}

/** 抽题优先级：待复习 > 重要 > 未学习 > 其它。数字越小越优先。 */
function priority(item: QuizItem, today: string): number {
  let p = 0;
  if (item.status !== "mastered" && item.due_on <= today) p -= 100;
  if (item.importance >= 4) p -= 20;
  if (item.status === "not_learned") p -= 5;
  return p;
}

/** 洗牌（Fisher-Yates），不修改原数组。 */
export function shuffle<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 给单条资料定题型。mixed 时随机分配三种题型。 */
export function modeForItem(mode: QuizMode): Exclude<QuizMode, "mixed"> {
  if (mode !== "mixed") return mode;
  const pool = ["zh_to_en", "en_to_zh", "scenario"] as const;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** 把一条资料转成一道题。 */
export function toQuestion(
  item: QuizItem,
  mode: Exclude<QuizMode, "mixed">,
): Question {
  const base = {
    itemId: item.id,
    mode,
    category: item.category,
    importance: item.importance,
    currentStage: item.review_stage,
  };
  if (mode === "en_to_zh") {
    return {
      ...base,
      prompt: item.text_en,
      promptLang: "en",
      answer: item.meaning_zh,
      answerLang: "zh",
      example: item.example_en,
      exampleZh: item.example_zh,
      scenario: null,
    };
  }
  if (mode === "scenario") {
    return {
      ...base,
      prompt: item.meaning_zh,
      promptLang: "zh",
      answer: item.text_en,
      answerLang: "en",
      example: item.example_en,
      exampleZh: item.example_zh,
      scenario:
        SCENARIO_BY_CATEGORY[item.category] ||
        "请用英语表达下面这个意思。",
    };
  }
  return {
    ...base,
    prompt: item.meaning_zh,
    promptLang: "zh",
    answer: item.text_en,
    answerLang: "en",
    example: item.example_en,
    exampleZh: item.example_zh,
    scenario: null,
  };
}

/**
 * 按设置生成一套题。
 * 步骤：范围过滤 → 分类过滤 → 按优先级排序 → 取前 3 倍数量做随机池 → 洗牌抽 size 条 → 定题型。
 * 优先级高的更容易入选，但仍保留随机性；已掌握的内容也会有机会被抽查。
 */
export function buildQuiz(
  items: readonly QuizItem[],
  settings: QuizSettings,
): Question[] {
  let pool = items.filter((i) => inScope(i, settings.scope, settings.today));
  if (settings.category && settings.category !== "all") {
    pool = pool.filter((i) => i.category === settings.category);
  }
  if (pool.length === 0) return [];

  const ranked = [...pool].sort(
    (a, b) => priority(b, settings.today) - priority(a, settings.today),
  );
  const candidateCount = Math.min(ranked.length, settings.size * 3);
  const candidates = ranked.slice(0, candidateCount);
  return shuffle(candidates)
    .slice(0, settings.size)
    .map((item) => toQuestion(item, modeForItem(settings.mode)));
}

/** 四档自评的反馈结果（复用现有复习算法）。 */
export type SelfRating = "again" | "hard" | "good" | "easy";

/** 自评结果 → 学习状态。 */
export function statusForRating(rating: SelfRating): string {
  if (rating === "again") return "not_learned";
  if (rating === "easy") return "mastered";
  return "learning";
}

/** 这次是否算"正确回忆"（用于正确回忆次数）。前两档不算，后两档算。 */
export function isCorrectRecall(rating: SelfRating): boolean {
  return rating === "good" || rating === "easy";
}

/**
 * 根据自评算出下次复习安排——严格按需求指定的区间，不按阶段：
 * - 完全不会(again)：次日
 * - 回答困难(hard)：1-2 天（取 1 天）
 * - 基本掌握(good)：3-4 天（取 3 天）
 * - 能够独立表达(easy)：7-14 天（取 7 天）
 * 阶段只作为统计推进，不参与间隔计算。
 */
export function nextSchedule(
  currentStage: number,
  rating: SelfRating,
  today: Date = new Date(),
): { stage: number; dueOn: string } {
  const MAX_STAGE = 10;
  let stage: number;
  let days: number;
  switch (rating) {
    case "again":
      stage = 0;
      days = 1;
      break;
    case "hard":
      stage = Math.max(0, currentStage - 1);
      days = 2;
      break;
    case "good":
      stage = Math.min(MAX_STAGE, currentStage + 1);
      days = 4;
      break;
    case "easy":
      stage = Math.min(MAX_STAGE, currentStage + 2);
      days = 7;
      break;
  }
  return { stage, dueOn: addDays(today, days) };
}

/** 距今天多少天的日期字符串，供展示/测试用。 */
export function dateAfter(today: string, days: number): string {
  return addDays(new Date(`${today}T00:00:00`), days);
}
