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

class State {
  get language(): string {
    return settings.value.language;
  }

  get showSeconds(): boolean {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["show-seconds"] === true;
  }

  get hourFormat(): "12h" | "24h" {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["hour-format"] === "12h" ? "12h" : "24h";
  }

  get style(): "simple" | "progress" | "digital" | "date" | "flip" | "pixel" {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    const raw = cfg["clock-style"];
    return raw === "simple" || raw === "progress" || raw === "date" || raw === "flip" || raw === "pixel"
      ? raw
      : "digital";
  }
}

export const globalState = new State();
