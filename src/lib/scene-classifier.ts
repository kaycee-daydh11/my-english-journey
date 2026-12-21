/**
 * 免费关键词场景分类。
 *
 * 设计原则：宁可漏标，绝不乱标。
 * - 只用中英文关键词匹配，不联网、不花钱、不依赖任何 AI 服务。
 * - 英文按单词边界匹配，减少 "art" 命中 "cart" 这类误判。
 * - 中文直接包含匹配；中文解释、例句都参与判断，提高命中率。
 * - 一条内容最多打 2 个场景标签；一个都认不出来就返回空数组，交给调用方保留原样。
 *
 * 场景标签以「场景:」为前缀存进现有 tags 字段，不新增数据库列。
 */

export const SCENE_PREFIX = "场景:";

/** 关键词认不出来时打的兜底标签，方便用户一眼筛出需要手动分类的内容。 */
export const UNCLASSIFIED = "待分类";

export type Scene = {
  key: string;
  zh: string;
  /** 英文关键词（小写），按单词边界匹配 */
  en: string[];
  /** 中文关键词，包含匹配 */
  zhKw: string[];
};

export const SCENES: readonly Scene[] = [
  {
    key: "restaurant",
    zh: "餐厅",
    en: ["menu", "bill", "waiter", "waitress", "reservation", "appetizer", "dessert", "delicious", "place an order", "order the", "table for", "the usual", "tip"],
    zhKw: ["点餐", "点菜", "菜单", "餐厅", "结账", "服务员", "菜品", "预订座位", "好吃", "外卖"],
  },
  {
    key: "campus",
    zh: "校园",
    en: ["homework", "assignment", "exam", "professor", "dorm", "semester", "lecture", "course", "campus", "classmate", "presentation"],
    zhKw: ["上课", "作业", "考试", "教授", "宿舍", "课程", "学期", "同学", "校园", "论文", "组会"],
  },
  {
    key: "workplace",
    zh: "职场",
    en: ["deadline", "colleague", "project", "client", "meeting", "report", "promotion", "workload", "delegate", "follow up", "touch base"],
    zhKw: ["会议", "截止", "同事", "老板", "项目", "报告", "邮件", "客户", "加班", "职场", "汇报", "领导"],
  },
  {
    key: "interview",
    zh: "面试",
    en: ["interview", "resume", "candidate", "position", "salary", "strength", "weakness", "qualification", "hire", "recruiter"],
    zhKw: ["面试", "简历", "应聘", "职位", "薪资", "优势", "录用", "候选人", "面试官", "跳槽"],
  },
  {
    key: "directions",
    zh: "问路",
    en: ["turn left", "turn right", "go straight", "how do i get", "which way", "is it far", "around the corner", "directions", "cross the street"],
    zhKw: ["问路", "怎么走", "向左", "向右", "直走", "地址", "附近", "路口", "拐", "地铁站怎么"],
  },
  {
    key: "shopping",
    zh: "购物",
    en: ["price", "discount", "try on", "checkout", "refund", "expensive", "receipt", "on sale", "size", "shopping"],
    zhKw: ["价格", "打折", "购物", "试穿", "尺码", "退款", "便宜", "太贵", "结账", "促销", "买单"],
  },
  {
    key: "transport",
    zh: "交通",
    en: ["subway", "train", "platform", "taxi", "bus stop", "transfer", "terminal", "commute", "ticket", "boarding"],
    zhKw: ["公交", "地铁", "火车", "车站", "打车", "换乘", "交通", "堵车", "站台", "通勤", "检票"],
  },
  {
    key: "medical",
    zh: "医疗",
    en: ["doctor", "hospital", "medicine", "symptom", "prescription", "appointment", "fever", "pharmacy", "pain", "checkup"],
    zhKw: ["医生", "医院", "吃药", "疼痛", "症状", "挂号", "发烧", "看病", "药房", "体检", "处方"],
  },
  {
    key: "bank",
    zh: "银行",
    en: ["bank account", "withdraw", "deposit", "credit card", "atm", "loan", "interest rate", "balance", "transaction"],
    zhKw: ["银行", "账户", "取款", "存款", "转账", "信用卡", "贷款", "余额", "利率", "汇款"],
  },
  {
    key: "travel",
    zh: "旅行",
    en: ["hotel", "booking", "luggage", "passport", "tourist", "sightseeing", "vacation", "check in", "itinerary", "flight"],
    zhKw: ["酒店", "预订", "行李", "护照", "旅游", "景点", "度假", "旅行", "机票", "入住", "行程"],
  },
  {
    key: "social",
    zh: "社交",
    en: ["nice to meet", "how are you", "birthday", "congratulations", "catch up", "long time no see", "invite", "apologize", "hang out"],
    zhKw: ["寒暄", "生日", "恭喜", "道歉", "感谢", "邀请", "周末", "好久不见", "社交", "聚会", "认识你"],
  },
  {
    key: "home",
    zh: "居家",
    en: ["laundry", "furniture", "neighbor", "apartment", "grocery", "do the dishes", "vacuum", "roommate"],
    zhKw: ["家里", "房间", "打扫", "做饭", "家具", "邻居", "公寓", "洗衣", "室友", "买菜"],
  },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 判断一条内容属于哪些场景，返回中文场景名（最多 2 个）。
 * 认不出来返回 [UNCLASSIFIED]（待分类），方便用户筛出来手动分。
 * textEn / meaningZh / exampleEn 都参与判断。
 */
export function classifyScenes(
  textEn?: string | null,
  meaningZh?: string | null,
  exampleEn?: string | null,
): string[] {
  const en = `${textEn || ""} ${exampleEn || ""}`.toLowerCase();
  const zh = `${meaningZh || ""}`;
  if (!en.trim() && !zh.trim()) return [UNCLASSIFIED];

  const scored = SCENES.map((scene) => {
    let score = 0;
    for (const kw of scene.en) {
      if (new RegExp(`\\b${escapeRegExp(kw)}\\b`).test(en)) score += 1;
    }
    for (const kw of scene.zhKw) {
      if (zh.includes(kw)) score += 1;
    }
    return { zh: scene.zh, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  const hits = scored.slice(0, 2).map((s) => s.zh);
  return hits.length > 0 ? hits : [UNCLASSIFIED];
}

/**
 * 把自动识别的场景合并进已有标签。
 * - 已有的普通标签全部保留。
 * - 若用户已手动指定了明确场景（非"待分类"），完全尊重，不被自动结果覆盖。
 * - 否则清掉旧的自动场景标签，按新结果写回。
 * - "待分类" 永远可以被自动结果或用户手动分类替换掉。
 */
export function mergeSceneTags(
  existing: string[] | null | undefined,
  scenes: string[],
): string[] {
  const list = (existing || []).map((t) => String(t).trim()).filter(Boolean);
  const plain = list.filter((t) => !t.startsWith(SCENE_PREFIX));
  const existingScenes = list
    .filter((t) => t.startsWith(SCENE_PREFIX))
    .map((t) => t.slice(SCENE_PREFIX.length))
    .filter((s) => s !== UNCLASSIFIED);

  // 用户手动分过的明确场景：一个都不动，直接保留原标签。
  if (existingScenes.length > 0) return list;

  const sceneTags = scenes.map((s) => SCENE_PREFIX + s);
  return Array.from(new Set([...plain, ...sceneTags]));
}

/** 从标签里取出场景名（去掉前缀），用于页面显示。 */
export function sceneNamesFromTags(tags: string[] | null | undefined): string[] {
  return (tags || [])
    .filter((t) => t.startsWith(SCENE_PREFIX))
    .map((t) => t.slice(SCENE_PREFIX.length));
}

/** 所有可选场景的中文名，用于生成筛选按钮。 */
export const SCENE_NAMES = SCENES.map((s) => s.zh);
