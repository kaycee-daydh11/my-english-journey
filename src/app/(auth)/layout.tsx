export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl tracking-tight">My English Journey</h1>
        <p className="mt-1.5 text-sm text-[var(--color-muted)]">
          记录每天的口语练习，把反复出现的问题变成下一次的进步。
        </p>
      </div>
      {children}
    </main>
  );
}
