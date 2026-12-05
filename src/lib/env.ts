/**
 * 读取并校验环境变量。
 * 缺少配置时抛出中文提示，而不是让页面在运行时报出难懂的错误。
 */
function read(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    throw new Error(
      `缺少环境变量 ${name}。请复制 .env.example 为 .env.local 并填写，或在 Vercel 的 Environment Variables 中配置。`,
    );
  }
  return value.trim();
}

export function supabaseConfig() {
  return {
    url: read("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    key: read(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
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
