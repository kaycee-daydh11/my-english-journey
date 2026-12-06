import { describe, it, expect } from "vitest";
import {
  buildQuiz,
  inScope,
  toQuestion,
  statusForRating,
  isCorrectRecall,
  nextSchedule,
  type QuizItem,
} from "./quiz";

const TODAY = "2026-12-06";

function item(over: Partial<QuizItem> = {}): QuizItem {
  return {
    id: Math.random().toString(36).slice(2),
    text_en: "Could you give me a hand?",
    meaning_zh: "能帮我个忙吗？",
    example_en: "Could you give me a hand with this box?",
    example_zh: "能帮我搬下这个箱子吗？",
    category: "daily_english",
    tags: ["求助"],
    is_favorite: false,
    importance: 3,
    status: "not_learned",
    due_on: TODAY,
    review_stage: 0,
    ...over,
  };
}

describe("inScope 范围过滤", () => {
  it("收藏范围只留收藏项", () => {
    expect(inScope(item({ is_favorite: true }), "favorite", TODAY)).toBe(true);
    expect(inScope(item({ is_favorite: false }), "favorite", TODAY)).toBe(false);
  });
  it("重点范围只留 4-5 星", () => {
    expect(inScope(item({ importance: 5 }), "important", TODAY)).toBe(true);
    expect(inScope(item({ importance: 3 }), "important", TODAY)).toBe(false);
  });
  it("待复习范围只留到期且未掌握", () => {
    expect(inScope(item({ due_on: TODAY, status: "learning" }), "due", TODAY)).toBe(true);
    expect(inScope(item({ due_on: "2026-12-10" }), "due", TODAY)).toBe(false);
    expect(inScope(item({ due_on: TODAY, status: "mastered" }), "due", TODAY)).toBe(false);
  });
  it("全部范围包含已掌握内容", () => {
    expect(inScope(item({ status: "mastered" }), "all", TODAY)).toBe(true);
  });
});

describe("toQuestion 题型", () => {
  const sample = item();
  it("中译英：题面中文、答案英文", () => {
    const q = toQuestion(sample, "zh_to_en");
    expect(q.prompt).toBe(sample.meaning_zh);
    expect(q.answer).toBe(sample.text_en);
    expect(q.answerLang).toBe("en");
    expect(q.scenario).toBeNull();
  });
  it("英译中：题面英文、答案中文", () => {
    const q = toQuestion(sample, "en_to_zh");
    expect(q.prompt).toBe(sample.text_en);
    expect(q.answer).toBe(sample.meaning_zh);
    expect(q.answerLang).toBe("zh");
  });
  it("情境题：带场景说明", () => {
    const q = toQuestion(sample, "scenario");
    expect(q.mode).toBe("scenario");
    expect(typeof q.scenario).toBe("string");
    expect(q.scenario!.length).toBeGreaterThan(0);
  });
});

describe("buildQuiz 抽题", () => {
  it("按题数抽取且不重复", () => {
    const items = Array.from({ length: 30 }, (_, i) =>
      item({ text_en: `Expression ${i}`, meaning_zh: `意思 ${i}` }),
    );
    const qs = buildQuiz(items, {
      size: 10,
      mode: "zh_to_en",
      scope: "all",
      today: TODAY,
    });
    expect(qs.length).toBe(10);
    expect(new Set(qs.map((q) => q.itemId)).size).toBe(10);
  });
  it("资料不足时返回全部", () => {
    const qs = buildQuiz([item(), item()], {
      size: 10,
      mode: "mixed",
      scope: "all",
      today: TODAY,
    });
    expect(qs.length).toBe(2);
  });
  it("空池返回空数组", () => {
    const qs = buildQuiz([item({ is_favorite: false })], {
      size: 5,
      mode: "mixed",
      scope: "favorite",
      today: TODAY,
    });
    expect(qs).toEqual([]);
  });
  it("分类过滤生效", () => {
    const items = [
      item({ category: "daily_english", text_en: "A" }),
      item({ category: "business_english", text_en: "B" }),
    ];
    const qs = buildQuiz(items, {
      size: 10,
      mode: "zh_to_en",
      scope: "all",
      category: "business_english",
      today: TODAY,
    });
    expect(qs.length).toBe(1);
    expect(qs[0].answer).toBe("B");
  });
  it("混合模式只产生合法题型", () => {
    const items = Array.from({ length: 20 }, (_, i) =>
      item({ text_en: `E${i}`, meaning_zh: `M${i}` }),
    );
    const qs = buildQuiz(items, {
      size: 20,
      mode: "mixed",
      scope: "all",
      today: TODAY,
    });
    for (const q of qs) {
      expect(["zh_to_en", "en_to_zh", "scenario"]).toContain(q.mode);
    }
  });
});

describe("自评映射", () => {
  it("状态映射", () => {
    expect(statusForRating("again")).toBe("not_learned");
    expect(statusForRating("hard")).toBe("learning");
    expect(statusForRating("good")).toBe("learning");
    expect(statusForRating("easy")).toBe("mastered");
  });
  it("正确回忆只有后两档", () => {
    expect(isCorrectRecall("again")).toBe(false);
    expect(isCorrectRecall("hard")).toBe(false);
    expect(isCorrectRecall("good")).toBe(true);
    expect(isCorrectRecall("easy")).toBe(true);
  });
});

describe("间隔复习安排", () => {
  const today = new Date("2026-12-06T00:00:00");
  it("完全不会 → 次日", () => {
    expect(nextSchedule(0, "again", today).dueOn).toBe("2026-12-07");
  });
  it("回答困难 → 1-2 天", () => {
    const d = nextSchedule(1, "hard", today).dueOn;
    const offset = (Date.parse(d) - Date.parse("2026-12-06")) / 86400000;
    expect(offset).toBeGreaterThanOrEqual(1);
    expect(offset).toBeLessThanOrEqual(2);
  });
  it("基本掌握 → 3-4 天", () => {
    const d = nextSchedule(1, "good", today).dueOn;
    const offset = (Date.parse(d) - Date.parse("2026-12-06")) / 86400000;
    expect(offset).toBeGreaterThanOrEqual(3);
    expect(offset).toBeLessThanOrEqual(4);
  });
  it("能够独立表达 → 7-14 天", () => {
    const d = nextSchedule(1, "easy", today).dueOn;
    const offset = (Date.parse(d) - Date.parse("2026-12-06")) / 86400000;
    expect(offset).toBeGreaterThanOrEqual(7);
    expect(offset).toBeLessThanOrEqual(14);
  });
});
