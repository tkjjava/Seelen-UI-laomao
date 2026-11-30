<script lang="ts">
  import { globalState } from "./state.svelte";
  import { invoke, SeelenCommand, Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  $effect(() => {
    Widget.self.ready();
  });

  // dBFS [-120, 0] -> bar height 0..1. Floor at -90 dBFS so background
  // noise does not move the bars; -30 dBFS and above is full height.
  function level(db: number): number {
    return Math.min(1, Math.max(0, (db + 90) / 60));
  }

  // 128 log-spaced FFT bins -> N bars; each bar takes the max of its group.
  function toBars(frequencies: number[], count: number): number[] {
    const group = Math.max(1, Math.floor(frequencies.length / count));
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      let peak = -120;
      for (let j = i * group; j < (i + 1) * group && j < frequencies.length; j++) {
        if (frequencies[j] > peak) peak = frequencies[j];
      }
      out.push(level(peak));
    }
    return out;
  }

  async function togglePlayPause() {
    const session = globalState.currentSession;
    if (session) {
      await invoke(SeelenCommand.MediaTogglePlayPause, { id: session.umid });
    }
  }
</script>

<div class="laomao-audio-bar">
  <div class="laomao-audio-bars" role="img" aria-label={$t("visualizer_label")}>
    {#each toBars(globalState.frequencies, globalState.barCount) as h, i (i)}
      <!-- Bar height is live data, so it is an inline style by necessity. -->
      <span class="laomao-audio-bar-segment" style="height: {Math.max(0.06, h) * 100}%"></span>
    {/each}
  </div>
  {#if globalState.showTrackTitle && globalState.currentSession}
    <button class="laomao-audio-track" onclick={togglePlayPause} title={$t("play_pause")}>
      <span class="laomao-audio-track-title">{globalState.currentSession.title}</span>
      {#if globalState.currentSession.author}
        <span class="laomao-audio-track-author">{globalState.currentSession.author}</span>
      {/if}
    </button>
  {/if}
</div>
