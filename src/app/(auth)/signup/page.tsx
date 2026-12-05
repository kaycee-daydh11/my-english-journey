"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/browser";
import { Button, Field, Notice, inputClass } from "@/components/ui";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("密码至少 8 位。");
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) {
      setError(
        error.message.includes("already registered")
          ? "这个邮箱已经注册过了，直接登录就可以。"
          : `注册失败：${error.message}`,
      );
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <Notice kind="success">
          验证邮件已发送到 {email}。打开邮件点击确认链接，就可以登录了。
        </Notice>
        <p className="text-sm text-[var(--color-muted)]">
          如果几分钟后还没收到，检查一下垃圾邮件文件夹。
        </p>
        <Link
          href="/login"
          className="inline-block text-sm text-[var(--color-action)] underline"
        >
          返回登录
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="邮箱" required hint="用来登录和找回密码，请填一个你能收到邮件的地址">
        <input
          type="email"
          required
          autoComplete="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field label="密码" required hint="至少 8 位">
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      {error && <Notice kind="error">{error}</Notice>}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "正在创建…" : "创建账号"}
      </Button>
      <Link
        href="/login"
        className="block pt-1 text-sm text-[var(--color-action)] underline"
      >
        已经有账号了，去登录
      </Link>
    </form>
  );
}
