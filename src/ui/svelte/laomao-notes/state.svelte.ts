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

// Per-instance note text, saved on this computer only.
function storageKey(): string {
  const instance = Widget.self.decoded.instanceId ?? "default";
  return `laomao:notes:${Widget.self.id}:${instance}`;
}

function loadText(): string {
  try {
    return globalThis.window.localStorage.getItem(storageKey()) ?? "";
  } catch {
    return "";
  }
}

let text = $state(loadText());
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function persist(): void {
  try {
    globalThis.window.localStorage.setItem(storageKey(), text);
  } catch {
    // storage full or unavailable: keep the in-memory value
  }
}

class State {
  get language(): string {
    return settings.value.language;
  }

  get showTitle(): boolean {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["show-title"] !== false;
  }

  get text(): string {
    return text;
  }

  setText(value: string): void {
    text = value;
    if (saveTimer !== undefined) clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 500);
  }
}

export const globalState = new State();
