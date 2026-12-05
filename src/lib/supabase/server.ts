import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabaseConfig } from "@/lib/env";
import type { Database } from "@/lib/types";

/** 服务端（Server Component / Server Action / Route Handler）使用的 Supabase 客户端。 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = supabaseConfig();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // 在 Server Component 渲染过程中无法写 cookie，由 proxy.ts 负责刷新会话。
        }
      },
    },
  });
}

/** 取当前登录用户；未登录返回 null。 */
export async function getUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user ?? null;
}

/** 页面里要求必须登录：未登录时跳转到登录页。 */
export async function requireUser() {
  const user = await getUser();
  if (!user) {
    const { redirect } = await import("next/navigation");
    redirect("/login");
  }
  return user;
}
