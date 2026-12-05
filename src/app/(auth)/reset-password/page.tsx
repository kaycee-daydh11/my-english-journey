"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { Button, Field, Notice, inputClass } from "@/components/ui";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // 邮件链接里的恢复会话需要一点时间建立，先确认它存在再让用户改密码。
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
      else
        setError(
          "这个重置链接已经失效或者已经用过了。请回到忘记密码页面重新获取一封邮件。",
        );
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError("密码至少 8 位。");
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(`修改失败：${error.message}`);
      return;
    }
    router.replace("/dashboard");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="设置新密码" required hint="至少 8 位">
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          disabled={!ready}
          className={inputClass}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      {error && <Notice kind="error">{error}</Notice>}
      <Button type="submit" disabled={busy || !ready} className="w-full">
        {busy ? "正在保存…" : "保存新密码"}
      </Button>
    </form>
  );
}
