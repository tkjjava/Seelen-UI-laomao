<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  let now = $state(new Date());

  $effect(() => {
    Widget.self.ready();
    const timer = setInterval(() => {
      now = new Date();
    }, 1000);
    return () => clearInterval(timer);
  });

  function timeText(d: Date): string {
    return new Intl.DateTimeFormat(globalState.language, {
      hour: "2-digit",
      minute: "2-digit",
      ...(globalState.showSeconds ? { second: "2-digit" } : {}),
      hour12: globalState.hourFormat === "12h",
    }).format(d);
  }

  function dateText(d: Date): string {
    return new Intl.DateTimeFormat(globalState.language, {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(d);
  }

  // Fraction of the current day that has passed, for the progress style.
  let dayProgress = $derived.by(() => {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return (now.getTime() - start.getTime()) / 86400000;
  });

  // Individual characters of the time string, for the flip / pixel styles.
  let timeChars = $derived(timeText(now).split(""));
</script>

<div
  class="laomao-clock laomao-clock--{globalState.style}"
  role="img"
  aria-label={$t("clock_label")}
>
  {#if globalState.style === "simple"}
    <div class="laomao-clock-time">{timeText(now)}</div>
  {:else if globalState.style === "progress"}
    <div class="laomao-clock-time">{timeText(now)}</div>
    <div class="laomao-clock-date">{dateText(now)}</div>
    <div class="laomao-clock-progress" role="progressbar" aria-valuenow={Math.round(dayProgress * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div class="laomao-clock-progress-fill" style="width: {dayProgress * 100}%"></div>
    </div>
  {:else if globalState.style === "date"}
    <div class="laomao-clock-date laomao-clock-date--large">{dateText(now)}</div>
    <div class="laomao-clock-time laomao-clock-time--small">{timeText(now)}</div>
  {:else if globalState.style === "flip"}
    <div class="laomao-clock-flip" aria-hidden="true">
      {#each timeChars as ch}
        <span class="laomao-clock-flip-char" class:laomao-clock-flip-char--sep={ch === ":"}>{ch}</span>
      {/each}
    </div>
    <span class="laomao-clock-sr-only">{timeText(now)}</span>
    <div class="laomao-clock-date">{dateText(now)}</div>
  {:else if globalState.style === "pixel"}
    <div class="laomao-clock-pixel" aria-hidden="true">
      {#each timeChars as ch}
        <span class="laomao-clock-pixel-char" class:laomao-clock-pixel-char--sep={ch === ":"}>{ch}</span>
      {/each}
    </div>
    <span class="laomao-clock-sr-only">{timeText(now)}</span>
    <div class="laomao-clock-date">{dateText(now)}</div>
  {:else}
    <div class="laomao-clock-time">{timeText(now)}</div>
    <div class="laomao-clock-date">{dateText(now)}</div>
  {/if}
</div>
