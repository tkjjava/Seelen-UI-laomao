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
</script>

<div class="laomao-clock" role="img" aria-label={$t("clock_label")}>
  <div class="laomao-clock-time">{timeText(now)}</div>
  <div class="laomao-clock-date">{dateText(now)}</div>
</div>
