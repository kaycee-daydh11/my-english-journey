"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/browser";
import { Button, Field, Notice, inputClass } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setBusy(false);
    if (error) {
      setError(`发送失败：${error.message}`);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <Notice kind="success">
          如果 {email} 是已注册的邮箱，重置链接已经发出去了。打开邮件里的链接就能设置新密码。
        </Notice>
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
      <Field label="注册时用的邮箱" required>
        <input
          type="email"
          required
          autoComplete="email"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      {error && <Notice kind="error">{error}</Notice>}
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? "正在发送…" : "发送重置链接"}
      </Button>
      <Link
        href="/login"
        className="block pt-1 text-sm text-[var(--color-muted)] underline"
      >
        返回登录
      </Link>
    </form>
  );
}
