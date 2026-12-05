import { requireUser } from "@/lib/supabase/server";
import { signOut } from "./actions/auth";
import { Button } from "@/components/ui";
import Link from "next/link";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex flex-col min-h-dvh">
      <header className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="font-serif text-lg font-semibold">My English Journey</Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/dashboard">首页</Link>
            <Link href="/practice">练习</Link>
            <Link href="/mistakes">错误</Link>
            <Link href="/expressions">表达</Link>
            <Link href="/review">复习</Link>
            <Link href="/settings">设置</Link>
          </nav>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--color-muted)]">{user.email?.split("@")[0]}</span>
            <form action={signOut}>
              <Button tone="quiet" className="text-xs px-2 py-1 min-h-8">退出</Button>
            </form>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-5 py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
