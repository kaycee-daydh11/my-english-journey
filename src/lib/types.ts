/** Supabase 数据库表结构（从迁移文件生成的类型定义） */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          learning_stage: string;
          weekly_goal: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          learning_stage?: string;
          weekly_goal?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          learning_stage?: string;
          weekly_goal?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      practice_records: {
        Row: {
          id: string;
          user_id: string;
          practice_date: string;
          topic: string | null;
          scenario: string | null;
          practice_type: string;
          original_text: string;
          corrected_text: string | null;
          retold_text: string | null;
          key_mistake_note: string | null;
          new_expression_note: string | null;
          reflection: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          practice_date?: string;
          topic?: string | null;
          scenario?: string | null;
          practice_type?: string;
          original_text: string;
          corrected_text?: string | null;
          retold_text?: string | null;
          key_mistake_note?: string | null;
          new_expression_note?: string | null;
          reflection?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          practice_date?: string;
          topic?: string | null;
          scenario?: string | null;
          practice_type?: string;
          original_text?: string;
          corrected_text?: string | null;
          retold_text?: string | null;
          key_mistake_note?: string | null;
          new_expression_note?: string | null;
          reflection?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      mistakes: {
        Row: {
          id: string;
          user_id: string;
          wrong_text: string;
          correct_text: string;
          explanation_zh: string | null;
          category: string;
          tags: string[];
          first_seen_on: string;
          last_seen_on: string;
          occurrence_count: number;
          mastery: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          wrong_text: string;
          correct_text: string;
          explanation_zh?: string | null;
          category?: string;
          tags?: string[];
          first_seen_on?: string;
          last_seen_on?: string;
          occurrence_count?: number;
          mastery?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          wrong_text?: string;
          correct_text?: string;
          explanation_zh?: string | null;
          category?: string;
          tags?: string[];
          first_seen_on?: string;
          last_seen_on?: string;
          occurrence_count?: number;
          mastery?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      expressions: {
        Row: {
          id: string;
          user_id: string;
          text_en: string;
          meaning_zh: string | null;
          scenario: string | null;
          example_en: string | null;
          source_date: string;
          tags: string[];
          mastery: string;
          is_favorite: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          text_en: string;
          meaning_zh?: string | null;
          scenario?: string | null;
          example_en?: string | null;
          source_date?: string;
          tags?: string[];
          mastery?: string;
          is_favorite?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          text_en?: string;
          meaning_zh?: string | null;
          scenario?: string | null;
          example_en?: string | null;
          source_date?: string;
          tags?: string[];
          mastery?: string;
          is_favorite?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      review_tasks: {
        Row: {
          id: string;
          user_id: string;
          item_type: "expression" | "mistake";
          expression_id: string | null;
          mistake_id: string | null;
          due_on: string;
          stage: number;
          status: string;
          last_result: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          item_type: "expression" | "mistake";
          expression_id?: string | null;
          mistake_id?: string | null;
          due_on?: string;
          stage?: number;
          status?: string;
          last_result?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          item_type?: "expression" | "mistake";
          expression_id?: string | null;
          mistake_id?: string | null;
          due_on?: string;
          stage?: number;
          status?: string;
          last_result?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      practice_mistake_links: {
        Row: {
          practice_id: string;
          mistake_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          practice_id: string;
          mistake_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          practice_id?: string;
          mistake_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      practice_expression_links: {
        Row: {
          practice_id: string;
          expression_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          practice_id: string;
          expression_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          practice_id?: string;
          expression_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      library_items: {
        Row: {
          id: string;
          user_id: string;
          text_en: string;
          meaning_zh: string;
          example_en: string | null;
          example_zh: string | null;
          category: string;
          tags: string[];
          source: string;
          source_url: string | null;
          status: string;
          is_favorite: boolean;
          importance: number;
          due_on: string;
          review_stage: number;
          last_reviewed_at: string | null;
          review_count: number;
          correct_count: number;
          expression_id: string | null;
          practice_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          text_en: string;
          meaning_zh: string;
          example_en?: string | null;
          example_zh?: string | null;
          category?: string;
          tags?: string[];
          source?: string;
          source_url?: string | null;
          status?: string;
          is_favorite?: boolean;
          importance?: number;
          due_on?: string;
          review_stage?: number;
          last_reviewed_at?: string | null;
          review_count?: number;
          correct_count?: number;
          expression_id?: string | null;
          practice_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          text_en?: string;
          meaning_zh?: string;
          example_en?: string | null;
          example_zh?: string | null;
          category?: string;
          tags?: string[];
          source?: string;
          source_url?: string | null;
          status?: string;
          is_favorite?: boolean;
          importance?: number;
          due_on?: string;
          review_stage?: number;
          last_reviewed_at?: string | null;
          review_count?: number;
          correct_count?: number;
          expression_id?: string | null;
          practice_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      library_review_history: {
        Row: {
          id: string;
          user_id: string;
          item_id: string;
          quiz_mode: string;
          answer_text: string | null;
          answer_audio_path: string | null;
          self_rating: string;
          next_due_on: string | null;
          reviewed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          item_id: string;
          quiz_mode?: string;
          answer_text?: string | null;
          answer_audio_path?: string | null;
          self_rating: string;
          next_due_on?: string | null;
          reviewed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          item_id?: string;
          quiz_mode?: string;
          answer_text?: string | null;
          answer_audio_path?: string | null;
          self_rating?: string;
          next_due_on?: string | null;
          reviewed_at?: string;
        };
      };
      daily_topics: {
        Row: {
          id: string;
          user_id: string;
          topic_date: string;
          title: string;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          topic_date?: string;
          title: string;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          topic_date?: string;
          title?: string;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
