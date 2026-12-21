"use client";

import { SCENE_NAMES } from "@/lib/scene-classifier";

/**
 * 场景选择器：一键选/取消场景。
 * 只负责场景名数组，普通标签由调用方独立管理，两者互不干扰。
 */
export default function ScenePicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (scenes: string[]) => void;
}) {
  function toggle(scene: string) {
    const has = selected.includes(scene);
    const next = has ? selected.filter((s) => s !== scene) : [...selected, scene];
    // 选了明确场景就不再保留"待分类"
    onChange(next.filter((s) => s !== "待分类"));
  }

  return (
    <div className="flex flex-wrap gap-2">
      {SCENE_NAMES.map((scene) => {
        const on = selected.includes(scene);
        return (
          <button
            key={scene}
            type="button"
            onClick={() => toggle(scene)}
            className="min-h-9 rounded-full border px-3 text-sm transition-colors"
            style={{
              borderColor: on ? "var(--color-action)" : "var(--color-border)",
              background: on ? "var(--color-action)" : "transparent",
              color: on ? "#fff" : "var(--color-ink)",
            }}
          >
            {scene}
          </button>
        );
      })}
    </div>
  );
}
