import { invoke, SeelenCommand, SeelenEvent, Settings, subscribe } from "@seelen-ui/lib";
import type { AudioWaveform, MediaPlayer } from "@seelen-ui/lib/types";
import { lazyRune } from "libs/ui/svelte/utils/LazyRune.svelte.ts";
import { locale } from "./i18n/index.ts";

// Live spectrum of the system output mix (WASAPI loopback + FFT, ~50 ms).
// Backend: WaveformManager (src/background/modules/media/waveform/);
// silence reads as -120 dBFS on every bin. The first GetMediaWaveform call
// also starts the capture thread.
const waveform = lazyRune<AudioWaveform>(() => invoke(SeelenCommand.GetMediaWaveform));
subscribe(SeelenEvent.MediaWaveform, waveform.setByPayload);

const mediaSessions = lazyRune<MediaPlayer[]>(() => invoke(SeelenCommand.GetMediaSessions));
subscribe(SeelenEvent.MediaSessions, mediaSessions.setByPayload);

const settings = lazyRune(() => Settings.getAsync());
Settings.onChange((s) => (settings.value = s));

await Promise.all([waveform.init(), mediaSessions.init(), settings.init()]);

$effect.root(() => {
  $effect(() => {
    locale.set(settings.value.language);
  });
});

class State {
  get frequencies(): number[] {
    return waveform.value.frequencies;
  }

  get currentSession(): MediaPlayer | undefined {
    return (
      mediaSessions.value.find((s) => s.playing) ?? mediaSessions.value.find((s) => s.default)
    );
  }

  get barCount(): number {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    const raw = cfg["bar-count"];
    const n = typeof raw === "string" ? parseInt(raw, 10) : 32;
    return [16, 32, 48, 64].includes(n) ? n : 32;
  }

  get showTrackTitle(): boolean {
    const cfg = settings.value.getCurrentWidgetConfig() as unknown as Record<string, unknown>;
    return cfg["show-track-title"] !== false;
  }
}

export const globalState = new State();
