<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  $effect(() => {
    Widget.self.ready();
  });

  interface Cell {
    date: Date;
    inMonth: boolean;
    isToday: boolean;
  }

  let cells = $derived.by((): Cell[] => {
    const year = globalState.viewYear;
    const month = globalState.viewMonth;
    const first = new Date(year, month, 1);
    // Week starts on Monday, matching the Chinese calendar convention.
    const lead = (first.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - lead);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const out: Cell[] = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      out.push({
        date,
        inMonth: date.getMonth() === month,
        isToday: date.getTime() === today.getTime(),
      });
    }
    return out;
  });

  let monthTitle = $derived(
    new Intl.DateTimeFormat(globalState.language, { year: "numeric", month: "long" }).format(
      new Date(globalState.viewYear, globalState.viewMonth, 1),
    ),
  );

  let weekdays = $derived.by(() => {
    // 2026-01-05 is a Monday; take seven consecutive short weekday names.
    const base = new Date(2026, 0, 5);
    return Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(globalState.language, { weekday: "short" }).format(
        new Date(base.getFullYear(), base.getMonth(), base.getDate() + i),
      ),
    );
  });

  let isCurrentMonth = $derived.by(() => {
    const today = new Date();
    return globalState.viewYear === today.getFullYear() && globalState.viewMonth === today.getMonth();
  });

  function lunarDay(date: Date): string {
    try {
      return new Intl.DateTimeFormat("zh-CN-u-ca-chinese", { day: "numeric" }).format(date);
    } catch {
      return "";
    }
  }
</script>

<div class="laomao-calendar" role="group" aria-label={$t("calendar_label")}>
  <div class="laomao-calendar-head">
    <button
      type="button"
      class="laomao-calendar-nav"
      data-skin="transparent"
      onclick={() => globalState.prevMonth()}
      aria-label={$t("calendar_prev")}
      title={$t("calendar_prev")}
    >
      ‹
    </button>
    <button
      type="button"
      class="laomao-calendar-title"
      data-skin="transparent"
      data-current-month={isCurrentMonth}
      onclick={() => globalState.goToday()}
      title={$t("calendar_today")}
    >
      {monthTitle}
    </button>
    <button
      type="button"
      class="laomao-calendar-nav"
      data-skin="transparent"
      onclick={() => globalState.nextMonth()}
      aria-label={$t("calendar_next")}
      title={$t("calendar_next")}
    >
      ›
    </button>
  </div>
  <div class="laomao-calendar-weekdays" aria-hidden="true">
    {#each weekdays as day, i}
      <span class="laomao-calendar-weekday" class:laomao-calendar-weekday--weekend={i >= 5}>{day}</span>
    {/each}
  </div>
  <div class="laomao-calendar-grid">
    {#each cells as cell}
      <div
        class="laomao-calendar-cell"
        class:laomao-calendar-cell--outside={!cell.inMonth}
        class:laomao-calendar-cell--today={cell.isToday}
        data-today={cell.isToday}
        aria-current={cell.isToday ? "date" : undefined}
      >
        <span class="laomao-calendar-day">{cell.date.getDate()}</span>
        {#if globalState.style === "chinese-almanac"}
          <span class="laomao-calendar-lunar">{lunarDay(cell.date)}</span>
        {/if}
      </div>
    {/each}
  </div>
</div>
