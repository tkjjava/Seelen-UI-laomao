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

// The viewed month, in memory only. It always opens on the current month.
let viewYear = $state(new Date().getFullYear());
let viewMonth = $state(new Date().getMonth());

class State {
  get language(): string {
    return settings.value.language;
  }

  get style(): "default" | "chinese-almanac" {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["calendar-style"] === "chinese-almanac" ? "chinese-almanac" : "default";
  }

  get viewYear(): number {
    return viewYear;
  }

  get viewMonth(): number {
    return viewMonth;
  }

  prevMonth(): void {
    if (viewMonth === 0) {
      viewYear -= 1;
      viewMonth = 11;
    } else {
      viewMonth -= 1;
    }
  }

  nextMonth(): void {
    if (viewMonth === 11) {
      viewYear += 1;
      viewMonth = 0;
    } else {
      viewMonth += 1;
    }
  }

  goToday(): void {
    const now = new Date();
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
  }
}

export const globalState = new State();
