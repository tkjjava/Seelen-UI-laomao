<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  let editing = $state(false);
  let editTitle = $state("");
  let editDate = $state("");
  // Recomputed once a minute; cheap enough and keeps the count correct at midnight.
  let now = $state(Date.now());

  $effect(() => {
    Widget.self.ready();
    const timer = setInterval(() => {
      now = Date.now();
    }, 60000);
    return () => clearInterval(timer);
  });

  // Keep the `now` read so the interval above is not tree-shaken away.
  let daysLeft = $derived.by(() => {
    void now;
    return globalState.daysLeft;
  });

  function openEditor(): void {
    editTitle = globalState.title;
    editDate = globalState.date;
    editing = true;
  }

  function save(): void {
    if (editDate) {
      globalState.setData(editTitle, editDate);
    }
    editing = false;
  }

  function label(): string {
    if (daysLeft > 0) return $t("countdown_days_left", { count: String(daysLeft) });
    if (daysLeft === 0) return $t("countdown_today");
    return $t("countdown_days_ago", { count: String(-daysLeft) });
  }
</script>

<div
  class="laomao-countdown laomao-countdown--{globalState.style}"
  class:laomao-countdown--soon={globalState.reminder && daysLeft >= 0 && daysLeft <= 7}
  role="img"
  aria-label={$t("countdown_label")}
>
  {#if editing}
    <label class="laomao-countdown-edit">
      <span>{$t("countdown_edit_title")}</span>
      <input type="text" data-skin="default" bind:value={editTitle} maxlength="200" />
    </label>
    <label class="laomao-countdown-edit">
      <span>{$t("countdown_edit_date")}</span>
      <input type="date" data-skin="default" bind:value={editDate} />
    </label>
    <button type="button" data-skin="button" onclick={save}>{$t("countdown_save")}</button>
  {:else}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="laomao-countdown-view"
      role="button"
      tabindex="0"
      onclick={openEditor}
      onkeydown={(event) => {
        if (event.key === "Enter" || event.key === " ") openEditor();
      }}
    >
      <div class="laomao-countdown-number">{Math.abs(daysLeft)}</div>
      <div class="laomao-countdown-title">{globalState.title}</div>
      <div class="laomao-countdown-label">{label()}</div>
    </div>
  {/if}
</div>
