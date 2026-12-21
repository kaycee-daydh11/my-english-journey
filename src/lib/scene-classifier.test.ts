import { describe, it, expect } from "vitest";
import {
  classifyScenes,
  mergeSceneTags,
  sceneNamesFromTags,
  SCENE_PREFIX,
  SCENE_NAMES,
  UNCLASSIFIED,
} from "./scene-classifier";

describe("classifyScenes 关键词场景分类", () => {
  it("靠英文关键词识别餐厅", () => {
    expect(classifyScenes("Could I see the menu, please?", "", "")).toContain("餐厅");
  });

  it("英文没线索时靠中文解释识别餐厅", () => {
    expect(classifyScenes("I'll have the usual.", "点餐时说我按老样子来", "")).toContain("餐厅");
  });

  it("靠英文例句里的关键词补足判断", () => {
    expect(classifyScenes("It's on me.", "我请客", "Let me pick up the bill tonight.")).toContain("餐厅");
  });

  it("识别职场", () => {
    expect(classifyScenes("Let's touch base tomorrow.", "我们明天对一下", "")).toContain("职场");
  });

  it("识别面试", () => {
    expect(classifyScenes("What's your greatest strength?", "面试常问：你最大的优势", "")).toContain("面试");
  });

  it("识别问路中文", () => {
    expect(classifyScenes("Excuse me?", "请问地铁站怎么走", "")).toContain("问路");
  });

  it("认不出来时打「待分类」，方便用户手动分", () => {
    expect(classifyScenes("Hello there.", "你好", "")).toEqual([UNCLASSIFIED]);
    expect(classifyScenes("", "", "")).toEqual([UNCLASSIFIED]);
  });

  it("不会把 in order to 误判成餐厅", () => {
    expect(classifyScenes("I study hard in order to pass.", "为了通过我努力学习", "")).toEqual([UNCLASSIFIED]);
  });

  it("最多返回两个场景", () => {
    const r = classifyScenes("meal menu bill", "点餐 菜单 餐厅", "reservation dessert");
    expect(r.length).toBeLessThanOrEqual(2);
  });

  it("场景名都在预置列表里", () => {
    for (const s of classifyScenes("menu bill meeting deadline", "餐厅 会议")) {
      expect(SCENE_NAMES).toContain(s);
    }
  });
});

describe("mergeSceneTags 标签合并", () => {
  it("保留已有普通标签并追加场景标签", () => {
    expect(mergeSceneTags(["高频", "寒暄"], ["餐厅"])).toEqual([
      "高频",
      "寒暄",
      "场景:餐厅",
    ]);
  });

  it("待分类会被新的自动结果替换", () => {
    expect(mergeSceneTags(["高频", "场景:待分类"], ["餐厅"])).toEqual([
      "高频",
      "场景:餐厅",
    ]);
  });

  it("用户手动分的明确场景被完全尊重，不被自动结果覆盖", () => {
    expect(mergeSceneTags(["高频", "场景:餐厅"], ["职场"])).toEqual([
      "高频",
      "场景:餐厅",
    ]);
  });

  it("认不出时打上待分类标签", () => {
    expect(mergeSceneTags(["高频"], [UNCLASSIFIED])).toEqual([
      "高频",
      "场景:待分类",
    ]);
  });

  it("去重并去掉空白标签", () => {
    expect(mergeSceneTags(["a", " a ", ""], ["餐厅"])).toEqual(["a", "场景:餐厅"]);
  });

  it("空输入也能正常工作", () => {
    expect(mergeSceneTags(null, ["餐厅"])).toEqual(["场景:餐厅"]);
    expect(mergeSceneTags(undefined, ["餐厅"])).toEqual(["场景:餐厅"]);
  });
});

describe("sceneNamesFromTags 读出场景", () => {
  it("只取场景前缀的标签并去掉前缀", () => {
    expect(sceneNamesFromTags(["高频", "场景:餐厅", "场景:职场"])).toEqual([
      "餐厅",
      "职场",
    ]);
  });

  it("前缀常量正确", () => {
    expect(SCENE_PREFIX).toBe("场景:");
  });
});
