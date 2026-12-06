/** 界面用的中英文标签表。数据库里存英文 key，页面上显示中文。 */

export const PRACTICE_TYPES = [
  { value: "daily_conversation", en: "Daily Conversation", zh: "日常对话" },
  { value: "college_life", en: "College Life", zh: "校园生活" },
  { value: "personal_opinions", en: "Personal Opinions", zh: "观点表达" },
  { value: "internship_experience", en: "Internship Experience", zh: "实习经历" },
  { value: "job_interview", en: "Job Interview", zh: "求职面试" },
  { value: "workplace_communication", en: "Workplace Communication", zh: "职场沟通" },
  { value: "business_meeting", en: "Business Meeting", zh: "商务会议" },
  { value: "logistics_management", en: "Logistics Management", zh: "物流管理" },
  { value: "customer_communication", en: "Customer Communication", zh: "客户沟通" },
] as const;

export type PracticeType = (typeof PRACTICE_TYPES)[number]["value"];

export const MISTAKE_CATEGORIES = [
  { value: "grammar", en: "Grammar", zh: "语法问题" },
  { value: "vocabulary", en: "Vocabulary", zh: "词汇使用" },
  { value: "collocation", en: "Collocation", zh: "词汇搭配" },
  { value: "sentence_structure", en: "Sentence Structure", zh: "句子组织" },
  { value: "chinese_translation", en: "Chinese Translation", zh: "中文直译" },
  { value: "repetition", en: "Repetition", zh: "表达重复" },
  { value: "fluency", en: "Fluency", zh: "流利度" },
] as const;

export type MistakeCategory = (typeof MISTAKE_CATEGORIES)[number]["value"];

export const MISTAKE_MASTERY = [
  { value: "to_learn", zh: "待学习" },
  { value: "reviewing", zh: "复习中" },
  { value: "mostly", zh: "基本掌握" },
  { value: "mastered", zh: "已掌握" },
] as const;

export const EXPRESSION_MASTERY = [
  { value: "not_learned", zh: "未学习" },
  { value: "understood", zh: "已看懂" },
  { value: "practiced", zh: "已练习" },
  { value: "fluent", zh: "能脱稿使用" },
  { value: "transferable", zh: "能迁移到新场景" },
] as const;

/** 英语资料库分类 */
export const LIBRARY_CATEGORIES = [
  { value: "daily_english", en: "Daily English", zh: "日常英语" },
  { value: "business_english", en: "Business English", zh: "职场英语" },
  { value: "interview_english", en: "Interview English", zh: "外企面试英语" },
  { value: "vocabulary_phrases", en: "Vocabulary & Phrases", zh: "单词与短语" },
  { value: "grammar_patterns", en: "Grammar & Sentence Patterns", zh: "语法与句型" },
] as const;

export type LibraryCategory = (typeof LIBRARY_CATEGORIES)[number]["value"];

/** 资料库学习状态：三档 */
export const LIBRARY_STATUS = [
  { value: "not_learned", zh: "未学习" },
  { value: "learning", zh: "学习中" },
  { value: "mastered", zh: "已掌握" },
] as const;

export type LibraryStatus = (typeof LIBRARY_STATUS)[number]["value"];

/** 资料库复习自评三档，映射到现有复习算法的结果档位 */
export const LIBRARY_REVIEW_RESULTS = [
  { value: "again", zh: "不会", hint: "明天再来", status: "not_learned" },
  { value: "hard", zh: "还不熟悉", hint: "缩短间隔", status: "learning" },
  { value: "good", zh: "基本掌握", hint: "按计划推进", status: "learning" },
] as const;

export type LibraryReviewResult = (typeof LIBRARY_REVIEW_RESULTS)[number]["value"];

export const REVIEW_RESULTS = [
  { value: "again", zh: "不会", hint: "明天再来一次" },
  { value: "hard", zh: "有点困难", hint: "缩短间隔" },
  { value: "good", zh: "基本掌握", hint: "按计划推进" },
  { value: "easy", zh: "能独立使用", hint: "拉长间隔" },
] as const;

export type ReviewResult = (typeof REVIEW_RESULTS)[number]["value"];

/** 随机测试题型 */
export const QUIZ_MODES = [
  { value: "zh_to_en", en: "中文 → 英文", zh: "看中文回忆英文" },
  { value: "en_to_zh", en: "英文 → 中文", zh: "看英文回忆中文" },
  { value: "scenario", en: "情境表达", zh: "情境题自由表达" },
  { value: "mixed", en: "Mixed", zh: "混合模式" },
] as const;
export type QuizMode = (typeof QUIZ_MODES)[number]["value"];

/** 随机测试范围 */
export const QUIZ_SCOPES = [
  { value: "all", zh: "全部资料" },
  { value: "favorite", zh: "我的收藏" },
  { value: "important", zh: "重点内容（4-5 星）" },
  { value: "due", zh: "待复习内容" },
] as const;
export type QuizScope = (typeof QUIZ_SCOPES)[number]["value"];

/** 每套测试题数 */
export const QUIZ_SIZES = [5, 10, 20] as const;

/** 重要程度 1-5 星 */
export const IMPORTANCE_STARS = [1, 2, 3, 4, 5] as const;

export const PRACTICE_STATUS = [
  { value: "completed", zh: "已完成" },
  { value: "draft", zh: "草稿" },
] as const;

function labeller<T extends { value: string; zh: string }>(list: readonly T[]) {
  const map = new Map(list.map((i) => [i.value, i.zh]));
  return (value: string | null | undefined) =>
    (value && map.get(value)) || value || "";
}

export const practiceTypeLabel = labeller(PRACTICE_TYPES);
export const mistakeCategoryLabel = labeller(MISTAKE_CATEGORIES);
export const mistakeMasteryLabel = labeller(MISTAKE_MASTERY);
export const expressionMasteryLabel = labeller(EXPRESSION_MASTERY);
export const reviewResultLabel = labeller(REVIEW_RESULTS);
export const practiceStatusLabel = labeller(PRACTICE_STATUS);
export const libraryCategoryLabel = labeller(LIBRARY_CATEGORIES);
export const libraryCategoryEn = (value: string | null | undefined) =>
  (value && LIBRARY_CATEGORIES.find((c) => c.value === value)?.en) || value || "";
export const libraryStatusLabel = labeller(LIBRARY_STATUS);
export const quizModeLabel = labeller(QUIZ_MODES);
export const quizScopeLabel = labeller(QUIZ_SCOPES);
export const quizRatingLabel = labeller(REVIEW_RESULTS);
