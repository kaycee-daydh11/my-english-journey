import { getUser } from "@/lib/supabase/server";
import { signOut } from "../actions/auth";
import { Panel, Button, Field, inputClass } from "@/components/ui";

export default async function SettingsPage() {
  const user = await getUser();

  return (
    <Panel title="设置">
      <div className="space-y-6">
        <Field label="邮箱">
          <input type="email" disabled className={`${inputClass} opacity-60 cursor-not-allowed`} value={user?.email || ""} />
        </Field>
        <div className="border-t border-[var(--color-border)] pt-4">
          <p className="mb-3 text-sm text-[var(--color-muted)]">暂时只支持邮箱登录。更多设置功能敬请期待。</p>
        </div>
        <form action={signOut}>
          <Button type="submit" tone="mistake" className="w-full">退出登录</Button>
        </form>
      </div>
    </Panel>
  );
}
