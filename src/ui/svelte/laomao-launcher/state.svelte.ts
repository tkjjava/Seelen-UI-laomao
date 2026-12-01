import { Settings, invoke, SeelenCommand, SeelenEvent, subscribe } from "@seelen-ui/lib";
import type { StartMenuItem } from "@seelen-ui/lib/types";
import { lazyRune } from "libs/ui/svelte/utils/LazyRune.svelte.ts";
import { locale } from "./i18n/index.ts";

const settings = lazyRune(() => Settings.getAsync());
Settings.onChange((s) => (settings.value = s));

// Start menu items from the backend; refreshed when the backend reports changes.
const items = lazyRune<StartMenuItem[]>(() => invoke(SeelenCommand.GetStartMenuItems));
subscribe(SeelenEvent.StartMenuItemsChanged, items.setByPayload);

await Promise.all([settings.init(), items.init()]);

$effect.root(() => {
  $effect(() => {
    locale.set(settings.value.language);
  });
});

let query = $state("");

class State {
  get language(): string {
    return settings.value.language;
  }

  get showSearch(): boolean {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["show-search"] !== false;
  }

  get query(): string {
    return query;
  }

  setQuery(value: string): void {
    query = value;
  }

  get items(): StartMenuItem[] {
    const q = query.trim().toLowerCase();
    const all = [...items.value].sort((a, b) => a.display_name.localeCompare(b.display_name));
    if (!q) return all;
    return all.filter((item) => item.display_name.toLowerCase().includes(q));
  }

  async open(item: StartMenuItem): Promise<void> {
    await invoke(SeelenCommand.OpenFile, { path: item.target ?? item.path });
  }
}

export const globalState = new State();
