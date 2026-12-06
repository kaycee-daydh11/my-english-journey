/** 资料导入解析工具：把粘贴文本 / CSV / JSON / Markdown 解析成统一的资料行。纯函数，无副作用。 */

export type ParsedRow = {
  text_en: string;
  meaning_zh: string;
  example_en?: string | null;
  example_zh?: string | null;
  category?: string;
  tags?: string[];
  source_url?: string | null;
  importance?: number;
  source: "paste" | "csv" | "json" | "markdown";
};

const CATEGORY_ALIASES: Record<string, string> = {
  daily: "daily_english",
  daily_english: "daily_english",
  日常: "daily_english",
  日常英语: "daily_english",
  business: "business_english",
  business_english: "business_english",
  职场: "business_english",
  职场英语: "business_english",
  interview: "interview_english",
  interview_english: "interview_english",
  面试: "interview_english",
  vocabulary: "vocabulary_phrases",
  vocabulary_phrases: "vocabulary_phrases",
  单词: "vocabulary_phrases",
  phrases: "vocabulary_phrases",
  grammar: "grammar_patterns",
  grammar_patterns: "grammar_patterns",
  语法: "grammar_patterns",
  句型: "grammar_patterns",
};

function normalizeCategory(raw: string | undefined): string {
  if (!raw) return "daily_english";
  const key = raw.trim().toLowerCase();
  return CATEGORY_ALIASES[key] || "daily_english";
}

function splitTags(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[,，;；|/]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** 解析 CSV。支持带引号字段、逗号/中文逗号、首行表头自动识别。 */
export function parseCSV(text: string): ParsedRow[] {
  const rows = parseDelimited(text, ",");
  if (rows.length === 0) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const hasHeader = header.some((h) =>
    ["text_en", "english", "英文", "expression", "表达"].includes(h),
  );
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const idx = (names: string[], fallback: number) => {
    for (const n of names) {
      const i = header.indexOf(n);
      if (i >= 0) return i;
    }
    return fallback;
  };
  const iEn = idx(["text_en", "english", "英文", "expression", "表达"], 0);
  const iZh = idx(["meaning_zh", "中文", "chinese", "解释", "释义"], 1);
  const iExEn = idx(["example_en", "例句", "英文例句"], 2);
  const iExZh = idx(["example_zh", "例句翻译", "例句中文"], 3);
  const iCat = idx(["category", "分类"], 4);
  const iTags = idx(["tags", "标签"], 5);
  const iUrl = idx(["source_url", "链接", "来源链接"], 6);
  const iImp = idx(["importance", "重要程度", "星级"], 7);

  return dataRows
    .map((r) => {
      const imp = Number((r[iImp] || "").trim());
      return {
        text_en: (r[iEn] || "").trim(),
        meaning_zh: (r[iZh] || "").trim(),
        example_en: (r[iExEn] || "").trim() || null,
        example_zh: (r[iExZh] || "").trim() || null,
        category: normalizeCategory(r[iCat]),
        tags: splitTags(r[iTags]),
        source_url: (r[iUrl] || "").trim() || null,
        importance: Number.isInteger(imp) && imp >= 1 && imp <= 5 ? imp : 3,
        source: "csv" as const,
      };
    })
    .filter((r) => r.text_en && r.meaning_zh);
}

/** 通用分隔符解析，支持双引号包裹与转义。 */
function parseDelimited(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/\r\n/g, "\n");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '"') {
      if (inQuotes && src[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === delimiter && !inQuotes) {
      row.push(field);
      field = "";
    } else if (c === "\n" && !inQuotes) {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  row.push(field);
  rows.push(row);
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

/** 解析 JSON：接受数组，或 {items:[...]} / {data:[...]}。 */
export function parseJSON(text: string): ParsedRow[] {
  const obj = JSON.parse(text);
  const arr = Array.isArray(obj)
    ? obj
    : Array.isArray(obj.items)
      ? obj.items
      : Array.isArray(obj.data)
        ? obj.data
        : [];
  return arr
    .map((o: any) => ({
      text_en: String(o.text_en ?? o.english ?? o.en ?? "").trim(),
      meaning_zh: String(o.meaning_zh ?? o.chinese ?? o.zh ?? "").trim(),
      example_en: o.example_en ? String(o.example_en) : null,
      example_zh: o.example_zh ? String(o.example_zh) : null,
      category: normalizeCategory(o.category),
      tags: Array.isArray(o.tags) ? o.tags.map(String) : splitTags(o.tags),
      source_url: o.source_url ? String(o.source_url) : null,
      importance:
        Number.isInteger(Number(o.importance)) && Number(o.importance) >= 1 && Number(o.importance) <= 5
          ? Number(o.importance)
          : 3,
      source: "json" as const,
    }))
    .filter((r: ParsedRow) => r.text_en && r.meaning_zh);
}

/**
 * 解析 Markdown：每条形如
 *   ## English expression
 *   - 中文：解释
 *   - 例句：English example
 *   - 例句翻译：中文翻译
 *   - 分类：daily
 *   - 标签：a, b
 */
export function parseMarkdown(text: string): ParsedRow[] {
  const lines = text.split(/\r?\n/);
  const result: ParsedRow[] = [];
  let cur: ParsedRow | null = null;
  for (const line of lines) {
    const h = line.match(/^#{1,4}\s+(.+)$/);
    if (h) {
      if (cur && cur.text_en && cur.meaning_zh) result.push(cur);
      cur = {
        text_en: h[1].trim(),
        meaning_zh: "",
        example_en: null,
        example_zh: null,
        category: "daily_english",
        tags: [],
        source: "markdown",
      };
      continue;
    }
    if (!cur) continue;
    const m = line.match(/^\s*[-*]\s*(.+?)\s*[:：]\s*(.*)$/);
    if (!m) continue;
    const key = m[1].trim();
    const val = m[2].trim();
    if (/^(中文|解释|释义|意思)$/.test(key)) cur.meaning_zh = val;
    else if (/^(例句|英文例句|example)$/i.test(key)) cur.example_en = val;
    else if (/^(例句翻译|例句中文|翻译)$/.test(key)) cur.example_zh = val;
    else if (/^(分类|category)$/i.test(key)) cur.category = normalizeCategory(val);
    else if (/^(标签|tags)$/i.test(key)) cur.tags = splitTags(val);
    else if (/^(链接|来源|source_url)$/i.test(key)) cur.source_url = val;
  }
  if (cur && cur.text_en && cur.meaning_zh) result.push(cur);
  return result;
}

/** 解析「英文 - 中文」逐行粘贴文本。也兼容 Tab/多空格分隔。 */
export function parsePaste(text: string): ParsedRow[] {
  const result: ParsedRow[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    let m = line.match(/^(.+?)\s+[-–—]\s+(.+)$/);
    if (!m) m = line.match(/^(.+?)\t+(.+)$/);
    if (!m) m = line.match(/^(.+?)\s{2,}(.+)$/);
    if (!m) continue;
    const text_en = m[1].trim();
    const meaning_zh = m[2].trim();
    if (!text_en || !meaning_zh) continue;
    result.push({ text_en, meaning_zh, category: "daily_english", tags: [], source: "paste" });
  }
  return result;
}

/** 自动识别格式：JSON 优先，其次 CSV（含表头或逗号），再 Markdown，最后纯文本。 */
export function parseImport(kind: "auto" | "csv" | "json" | "markdown" | "paste", text: string): ParsedRow[] {
  const t = text.trim();
  if (!t) return [];
  if (kind === "json") return parseJSON(t);
  if (kind === "csv") return parseCSV(t);
  if (kind === "markdown") return parseMarkdown(t);
  if (kind === "paste") return parsePaste(t);
  // auto
  if (t.startsWith("{") || t.startsWith("[")) {
    try {
      return parseJSON(t);
    } catch {
      // 不是合法 JSON，继续尝试其它格式
    }
  }
  if (/^#{1,4}\s/m.test(t)) return parseMarkdown(t);
  if (t.includes(",") || t.includes("，")) {
    const csv = parseCSV(t);
    if (csv.length > 0) return csv;
  }
  return parsePaste(t);
}

/** 导出为 CSV（带 BOM，Excel 中文不乱码）。 */
export function toCSV(rows: {
  text_en: string;
  meaning_zh: string;
  example_en?: string | null;
  example_zh?: string | null;
  category?: string;
  tags?: string[];
  source_url?: string | null;
  importance?: number;
}[]): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = ["text_en", "meaning_zh", "example_en", "example_zh", "category", "tags", "source_url", "importance"];
  const body = rows.map((r) =>
    [
      esc(r.text_en),
      esc(r.meaning_zh),
      esc(r.example_en || ""),
      esc(r.example_zh || ""),
      esc(r.category || ""),
      esc((r.tags || []).join(", ")),
      esc(r.source_url || ""),
      String(r.importance || 3),
    ].join(","),
  );
  return "\uFEFF" + [header.join(","), ...body].join("\n");
}
