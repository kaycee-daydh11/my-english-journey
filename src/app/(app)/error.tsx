"use client";

import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App page error:", error);
  }, [error]);

  return (
    <div className="space-y-4 rounded-lg border border-[var(--color-border)] bg-white p-5">
      <h1 className="text-lg font-semibold">页面加载失败</h1>
      <p className="text-sm text-[var(--color-muted)]">
        这一页读取数据时出错了。下面是具体原因，把它发给帮你部署的人即可。
      </p>
      <pre className="overflow-auto rounded-md bg-[var(--color-border)] p-3 text-xs">
        {error.message || "未知错误"}
        {error.digest ? `\n\ndigest: ${error.digest}` : ""}
        {error.stack ? `\n\nstack: ${error.stack}` : ""}
      </pre>
      <button
        onClick={reset}
        className="rounded-md bg-[var(--color-action)] px-4 py-2 text-sm text-white"
      >
        重试
      </button>
    </div>
  );
}
