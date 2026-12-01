import { Settings } from "@seelen-ui/lib";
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

// One shared board: every instance (and the Dynamic Island in v2 phase 2)
// reads the same key, matching Lume's single todo board model.
const STORAGE_KEY = "laomao:todo:board";

export interface TodoItem {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
}

interface TodoData {
  items: TodoItem[];
}

function loadData(): TodoData {
  try {
    const raw = globalThis.window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TodoData>;
      if (Array.isArray(parsed.items)) {
        return {
          items: parsed.items.filter(
            (i): i is TodoItem =>
              typeof i?.id === "string" && typeof i?.title === "string" && typeof i?.done === "boolean",
          ),
        };
      }
    }
  } catch {
    // corrupted entry: fall through to empty
  }
  return { items: [] };
}

let stored = $state(loadData());

function persist(): void {
  try {
    globalThis.window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // storage full or unavailable: keep the in-memory value
  }
}

// Instances stay in sync within one session via the storage event.
globalThis.window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    stored = loadData();
  }
});

class State {
  get language(): string {
    return settings.value.language;
  }

  get showCompleted(): boolean {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["show-completed"] !== false;
  }

  get items(): TodoItem[] {
    return stored.items;
  }

  get doneCount(): number {
    return stored.items.filter((i) => i.done).length;
  }

  add(title: string): void {
    const text = title.trim();
    if (!text) return;
    stored = {
      items: [
        ...stored.items,
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title: text, done: false, createdAt: Date.now() },
      ],
    };
    persist();
  }

  toggle(id: string): void {
    stored = { items: stored.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) };
    persist();
  }

  remove(id: string): void {
    stored = { items: stored.items.filter((i) => i.id !== id) };
    persist();
  }

  clearDone(): void {
    stored = { items: stored.items.filter((i) => !i.done) };
    persist();
  }
}

export const globalState = new State();
