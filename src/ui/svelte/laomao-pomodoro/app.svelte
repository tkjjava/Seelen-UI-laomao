<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  $effect(() => {
    Widget.self.ready();
  });

  let clock = $derived.by(() => {
    const total = Math.max(globalState.remainingSeconds, 0);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  });
</script>

<div class="laomao-pomodoro" role="timer" aria-label={$t("pomodoro_label")}>
  <div class="laomao-pomodoro-phase">
    {globalState.phase === "focus" ? $t("pomodoro_focus") : $t("pomodoro_break")}
  </div>
  <div class="laomao-pomodoro-clock">{clock}</div>
  <div class="laomao-pomodoro-actions">
    {#if globalState.running}
      <button type="button" data-skin="button" onclick={() => globalState.pause()}>
        {$t("pomodoro_pause")}
      </button>
    {:else}
      <button type="button" data-skin="button" onclick={() => globalState.start()}>
        {$t("pomodoro_start")}
      </button>
    {/if}
    <button type="button" data-skin="button" onclick={() => globalState.reset()}>
      {$t("pomodoro_reset")}
    </button>
  </div>
  <div class="laomao-pomodoro-stats">
    {$t("pomodoro_done_today", { count: String(globalState.finishedToday) })}
  </div>
</div>
