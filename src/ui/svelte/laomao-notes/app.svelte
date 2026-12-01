<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  $effect(() => {
    Widget.self.ready();
  });
</script>

<div class="laomao-notes" data-empty={globalState.text.length === 0} role="group" aria-label={$t("notes_label")}>
  {#if globalState.showTitle}
    <div class="laomao-notes-title">{$t("notes_label")}</div>
  {/if}
  <textarea
    class="laomao-notes-text"
    value={globalState.text}
    placeholder={$t("notes_placeholder")}
    aria-label={$t("notes_label")}
    spellcheck="false"
    oninput={(event) => globalState.setText(event.currentTarget.value)}
  ></textarea>
</div>
