/**
 * 读取并校验环境变量。
 * 缺少配置时抛出中文提示，而不是让页面在运行时报出难懂的错误。
 */
function read(name: string, value: string | undefined, fallback?: string): string {
  const resolved = value?.trim() || fallback;
  if (!resolved) {
    throw new Error(
      `缺少环境变量 ${name}。请复制 .env.example 为 .env.local 并填写，或在部署平台的 Environment Variables 中配置。`,
    );
  }
  return resolved;
}

// 内置的公开配置：部署平台无法注入环境变量时作为兜底。
// publishable key 按设计就是可公开的（真正的保护来自数据库 RLS），
// 这里只放 publishable key，绝不放 service_role / secret key。
const DEFAULT_SUPABASE_URL = "https://cbgpzxyzitqrvfpqzfac.supabase.co";
const DEFAULT_SUPABASE_KEY = "sb_publishable_cjQgi02uKNfymbMM16zrWg_eQdX7ydl";

export function supabaseConfig() {
  return {
    url: read("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL, DEFAULT_SUPABASE_URL),
    key: read(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      DEFAULT_SUPABASE_KEY,
    ),
  };
}

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.NEXT_PUBLIC_VERCEL_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
