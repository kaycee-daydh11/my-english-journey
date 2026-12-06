"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { Button, Field, Notice, inputClass } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setBusy(false);
      setError(
        error.message.includes("Invalid login credentials")
          ? "邮箱或密码不正确。如果忘记了密码，可以用下面的链接重置。"
          : error.message.includes("Email not confirmed")
            ? "邮箱还没有验证。请打开注册时收到的邮件，点击里面的确认链接。"
            : `登录失败：${error.message}`,
      );
      return;
    }
    const next = params.get("next");
    router.replace(next && next.startsWith("/") ? next : "/dashboard");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="邮箱" required>
        <input
          type="email"
          required
          autoComplete="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field label="密码" required>
        <input
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      {error && <Notice kind="error">{error}</Notice>}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "正在登录…" : "登录"}
      </Button>
      <div className="flex justify-between pt-1 text-sm">
        <Link href="/signup" className="text-[var(--color-action)] underline">
          注册新账号
        </Link>
        <Link
          href="/forgot-password"
          className="text-[var(--color-muted)] underline"
        >
          忘记密码
        </Link>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-[var(--color-muted)]">正在加载登录表单…</div>}>
      <LoginForm />
    </Suspense>
  );
}
