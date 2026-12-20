"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "mej_daily_checkins_v1";

const CHEERS = [
  "打卡成功！今天的你又往前走了一小步，很棒。",
  "坚持就是超能力，今天的你又给自己充了一次电。",
  "连续 {n} 天！好习惯正在悄悄变成你的实力。",
  "每天一点点，六个月后的你会感谢现在坚持的自己。",
  "又见面啦！愿意点开，就已经赢过昨天的自己。",
  "学习最好的时机是现在，你做到了。",
  "稳稳地积累，口语的进步就是这么一天天来的。",
  "连续 {n} 天，你的坚持正在被记录下来。",
];

function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "夜深了";
  if (h < 11) return "早上好";
  if (h < 14) return "中午好";
  if (h < 18) return "下午好";
  return "晚上好";
}

function calcStreak(dates: string[]) {
  const set = new Set(dates);
  const d = new Date();
  if (!set.has(dateKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dateKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export default function CheckInCard() {
  const [dates, setDates] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cheer, setCheer] = useState("");
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setDates(parsed.filter((x) => typeof x === "string"));
      }
    } catch {
      /* 本地数据损坏时忽略，从零开始 */
    }
    setLoaded(true);
  }, []);

  const set = new Set(dates);
  const today = dateKey(new Date());
  const checkedToday = set.has(today);
  const streak = calcStreak(dates);

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = dateKey(d);
    return { k, label: "日一二三四五六"[d.getDay()], on: set.has(k), today: i === 6 };
  });

  function doCheckIn() {
    let next = dates;
    if (!checkedToday) {
      next = [...dates, today];
      setDates(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* 隐私模式下无法写入，仍在本页显示鼓励 */
      }
    }
    const n = calcStreak(next);
    const base = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    setCheer(base.replace("{n}", String(n)));
    setPulse(false);
    requestAnimationFrame(() => setPulse(true));
  }

  const dateLabel = new Date().toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return (
    <section
      className="rounded-xl border border-[var(--color-border)] bg-white p-5"
      style={{
        background:
          "linear-gradient(135deg, color-mix(in srgb, var(--color-action) 9%, white), white)",
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">{loaded ? greeting() : "你好"}，Kaycee</div>
          <div className="mt-0.5 text-xs text-[var(--color-muted)]">
            {dateLabel} · 每天来一点点
          </div>
        </div>
        <div className="text-right">
          <div
            className="text-3xl font-semibold leading-none tabular-nums"
            style={{ color: "var(--color-action)" }}
          >
            {streak}
          </div>
          <div className="mt-1 text-xs text-[var(--color-muted)]">连续打卡天数</div>
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <div className="mb-2 text-xs text-[var(--color-muted)]">最近 7 天</div>
          <div className="flex gap-1.5">
            {week.map((w) => (
              <div key={w.k} className="flex flex-col items-center gap-1">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-md border text-sm leading-none"
                  style={{
                    borderColor: w.on ? "var(--color-action)" : "var(--color-border)",
                    background: w.on ? "var(--color-action)" : "transparent",
                    color: w.on ? "white" : "var(--color-muted)",
                    boxShadow: w.today
                      ? "0 0 0 2px color-mix(in srgb, var(--color-action) 22%, transparent)"
                      : undefined,
                  }}
                >
                  {w.on ? "·" : ""}
                </div>
                <span className="text-[10px] text-[var(--color-muted)]">{w.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right text-xs text-[var(--color-muted)]">
          累计 <span className="font-semibold text-[var(--color-ink)]">{dates.length}</span> 天
        </div>
      </div>

      <button
        type="button"
        onClick={doCheckIn}
        disabled={!loaded}
        className="mt-5 min-h-12 w-full rounded-lg px-4 text-sm font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
        style={{ background: checkedToday ? "var(--color-muted)" : "var(--color-action)" }}
      >
        {!loaded
          ? "准备中…"
          : checkedToday
            ? "今天已打卡 · 再给我一句加油"
            : "今日打卡"}
      </button>

      {cheer && (
        <div
          className="mt-3 rounded-md border-l-2 px-3 py-2 text-sm"
          style={{
            borderColor: "var(--color-action)",
            background: "color-mix(in srgb, var(--color-action) 6%, transparent)",
            transition: "all .35s ease",
            opacity: pulse ? 1 : 0,
            transform: pulse ? "translateY(0)" : "translateY(4px)",
          }}
        >
          {cheer}
        </div>
      )}
    </section>
  );
}
