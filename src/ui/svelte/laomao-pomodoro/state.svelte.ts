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

// Finished-today count survives reloads; the running timer itself is in-memory.
const STORAGE_KEY = "laomao:pomodoro:stats";

interface PomodoroStats {
  date: string; // yyyy-mm-dd, local time
  finished: number;
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function loadStats(): PomodoroStats {
  try {
    const raw = globalThis.window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PomodoroStats>;
      if (parsed.date === todayKey() && typeof parsed.finished === "number") {
        return { date: parsed.date, finished: parsed.finished };
      }
    }
  } catch {
    // corrupted entry: fall through to fresh
  }
  return { date: todayKey(), finished: 0 };
}

let stats = $state(loadStats());

function persistStats(): void {
  try {
    globalThis.window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // storage full or unavailable: keep the in-memory value
  }
}

export type PomodoroPhase = "focus" | "break";

let phase = $state<PomodoroPhase>("focus");
// First open must show the configured focus length, not a hard-coded 25:00.
function configuredFocusSeconds(): number {
  const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
  const n = typeof cfg["focus-minutes"] === "number" ? cfg["focus-minutes"] : 25;
  return (n >= 5 && n <= 120 ? n : 25) * 60;
}
let remainingSeconds = $state(configuredFocusSeconds());
// Length of the current phase as it started, for the progress bar only.
let phaseTotalSeconds = $state(remainingSeconds);
let running = $state(false);
let timer: ReturnType<typeof setInterval> | undefined;

function phaseSeconds(p: PomodoroPhase, focusMinutes: number, breakMinutes: number): number {
  return (p === "focus" ? focusMinutes : breakMinutes) * 60;
}

class State {
  get language(): string {
    return settings.value.language;
  }

  get focusMinutes(): number {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    const n = typeof cfg["focus-minutes"] === "number" ? cfg["focus-minutes"] : 25;
    return n >= 5 && n <= 120 ? n : 25;
  }

  get breakMinutes(): number {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    const n = typeof cfg["break-minutes"] === "number" ? cfg["break-minutes"] : 5;
    return n >= 1 && n <= 60 ? n : 5;
  }

  get phase(): PomodoroPhase {
    return phase;
  }

  get running(): boolean {
    return running;
  }

  get remainingSeconds(): number {
    return remainingSeconds;
  }

  /** 0..1 share of the current phase already elapsed (display only). */
  get progress(): number {
    if (phaseTotalSeconds <= 0) return 0;
    return Math.min(Math.max(1 - remainingSeconds / phaseTotalSeconds, 0), 1);
  }

  get finishedToday(): number {
    return stats.date === todayKey() ? stats.finished : 0;
  }

  start(): void {
    if (running) return;
    running = true;
    timer = setInterval(() => this.tick(), 1000);
  }

  pause(): void {
    running = false;
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  }

  reset(): void {
    this.pause();
    phase = "focus";
    remainingSeconds = this.focusMinutes * 60;
    phaseTotalSeconds = remainingSeconds;
  }

  private tick(): void {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      return;
    }
    // Phase finished: count a finished focus session, flip the phase.
    this.pause();
    if (phase === "focus") {
      stats = { date: todayKey(), finished: this.finishedToday + 1 };
      persistStats();
      phase = "break";
    } else {
      phase = "focus";
    }
    remainingSeconds = phaseSeconds(phase, this.focusMinutes, this.breakMinutes);
    phaseTotalSeconds = remainingSeconds;
  }
}

export const globalState = new State();
