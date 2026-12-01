import { Settings, Widget } from "@seelen-ui/lib";
import { lazyRune } from "libs/ui/svelte/utils/LazyRune.svelte.ts";
import { locale } from "./i18n/index.ts";

const settings = lazyRune(() => Settings.getAsync());
Settings.onChange((s) => (settings.value = s));

await settings.init();

$effect.root(() => {
  $effect(() => {
    locale.set(settings.value.language);
  });
});

// Per-instance local data (widget settings only support switch/select/number,
// so the title and target date live here, not in metadata.yml).
// Keyed by widget id + instance id so Multiple instances do not share one date.
function storageKey(): string {
  const instance = Widget.self.decoded.instanceId ?? "default";
  return `laomao:countdown:${Widget.self.id}:${instance}`;
}

interface CountdownData {
  title: string;
  date: string; // yyyy-mm-dd, local time
}

function defaultData(): CountdownData {
  const next = new Date();
  next.setDate(next.getDate() + 30);
  return {
    title: "Countdown",
    date: `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`,
  };
}

function loadData(): CountdownData {
  try {
    const raw = globalThis.window.localStorage.getItem(storageKey());
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CountdownData>;
      if (typeof parsed.title === "string" && typeof parsed.date === "string") {
        return { title: parsed.title, date: parsed.date };
      }
    }
  } catch {
    // corrupted entry: fall through to defaults
  }
  return defaultData();
}

let stored = $state(loadData());

function persist(): void {
  try {
    globalThis.window.localStorage.setItem(storageKey(), JSON.stringify(stored));
  } catch {
    // storage full or unavailable: keep the in-memory value
  }
}

class State {
  get language(): string {
    return settings.value.language;
  }

  get style(): "standard" | "violet" {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["countdown-style"] === "violet" ? "violet" : "standard";
  }

  get reminder(): boolean {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["countdown-reminder"] !== false;
  }

  get title(): string {
    return stored.title;
  }

  get date(): string {
    return stored.date;
  }

  /** Days from today (local midnight) to the target date. Negative = past. */
  get daysLeft(): number {
    const parts = stored.date.split("-").map(Number);
    const target = new Date(parts[0] ?? 2000, (parts[1] || 1) - 1, parts[2] || 1);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - today.getTime()) / 86400000);
  }

  setData(title: string, date: string): void {
    stored = { title: title.trim() || "Countdown", date };
    persist();
  }
}

export const globalState = new State();
