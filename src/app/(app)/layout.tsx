import { requireUser } from "@/lib/supabase/server";
import { signOut } from "./actions/auth";
import { Button } from "@/components/ui";
import Link from "next/link";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex flex-col min-h-dvh">
      <header className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto flex max-w-2xl flex-col gap-2 px-5 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="font-serif text-lg font-semibold">My English Journey</Link>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--color-muted)]">{user.email?.split("@")[0]}</span>
              <form action={signOut}>
                <Button tone="quiet" className="text-xs px-2 py-1 min-h-8">退出</Button>
              </form>
            </div>
          </div>
          <nav className="-mx-1 flex items-center gap-4 overflow-x-auto px-1 pb-0.5 text-sm sm:justify-center sm:gap-6">
            <Link href="/dashboard" className="shrink-0 py-1">首页</Link>
            <Link href="/practice" className="shrink-0 py-1">练习</Link>
            <Link href="/topics" className="shrink-0 py-1">主题</Link>
            <Link href="/mistakes" className="shrink-0 py-1">错误</Link>
            <Link href="/expressions" className="shrink-0 py-1">表达</Link>
            <Link href="/library" className="shrink-0 py-1">资料库</Link>
            <Link href="/library/quiz" className="shrink-0 py-1">测试</Link>
            <Link href="/review" className="shrink-0 py-1">复习</Link>
            <Link href="/settings" className="shrink-0 py-1">设置</Link>
          </nav>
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
