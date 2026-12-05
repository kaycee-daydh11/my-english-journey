"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfig } from "@/lib/env";
import type { Database } from "@/lib/types";

let cached: ReturnType<typeof createBrowserClient<Database>> | null = null;

/** 浏览器端 Supabase 客户端（只用于登录、注册、改密码这类认证操作）。 */
export function createClient() {
  if (cached) return cached;
  const { url, key } = supabaseConfig();
  cached = createBrowserClient<Database>(url, key);
  return cached;
}
