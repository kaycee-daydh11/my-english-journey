import { describe, it, expect } from "vitest";
import { parseCSV, parseJSON, parseMarkdown, parsePaste, parseImport, toCSV } from "./library-import";

describe("parseCSV", () => {
  it("解析带表头和引号逗号的 CSV", () => {
    const csv = 'text_en,meaning_zh,example_en,example_zh,category,tags\n"Could you elaborate?","能展开说说吗","Could you elaborate on that?","能详细讲讲吗",business_english,"会议, 高频"';
    const rows = parseCSV(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0].text_en).toBe("Could you elaborate?");
    expect(rows[0].meaning_zh).toBe("能展开说说吗");
    expect(rows[0].category).toBe("business_english");
    expect(rows[0].tags).toEqual(["会议", "高频"]);
  });
  it("无表头时按列顺序解析", () => {
    const rows = parseCSV("Hello,你好");
    expect(rows).toHaveLength(1);
    expect(rows[0].text_en).toBe("Hello");
    expect(rows[0].meaning_zh).toBe("你好");
  });
});

describe("parseJSON", () => {
  it("解析数组与 items 包装", () => {
    expect(parseJSON('[{"text_en":"Thanks","meaning_zh":"谢谢"}]')[0].text_en).toBe("Thanks");
    expect(parseJSON('{"items":[{"english":"Sorry","chinese":"抱歉"}]}')[0].meaning_zh).toBe("抱歉");
  });
});

describe("parseMarkdown", () => {
  it("解析标题 + 列表条目", () => {
    const md = "## Let's call it a day\n- 中文：今天就到这里吧\n- 例句：Let's call it a day.\n- 标签：职场, 下班";
    const rows = parseMarkdown(md);
    expect(rows).toHaveLength(1);
    expect(rows[0].text_en).toBe("Let's call it a day");
    expect(rows[0].meaning_zh).toBe("今天就到这里吧");
    expect(rows[0].example_en).toBe("Let's call it a day.");
    expect(rows[0].tags).toEqual(["职场", "下班"]);
  });
});

describe("parsePaste", () => {
  it("解析 英文 - 中文 逐行", () => {
    const rows = parsePaste("Piece of cake - 小菜一碟\nHit the nail on the head - 一针见血");
    expect(rows).toHaveLength(2);
    expect(rows[0].meaning_zh).toBe("小菜一碟");
  });
});

describe("parseImport auto", () => {
  it("自动识别 JSON 与 Markdown", () => {
    expect(parseImport("auto", '[{"text_en":"OK","meaning_zh":"好的"}]')).toHaveLength(1);
    expect(parseImport("auto", "## No worries\n- 中文：没关系")).toHaveLength(1);
  });
});

describe("toCSV", () => {
  it("导出带 BOM 且字段转义正确", () => {
    const csv = toCSV([{ text_en: 'Say "Hi"', meaning_zh: "打招呼" }]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"Say ""Hi"""');
  });
});
