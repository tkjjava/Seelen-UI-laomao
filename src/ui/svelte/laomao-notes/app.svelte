<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  $effect(() => {
    Widget.self.ready();
  });
</script>

<div class="laomao-notes" aria-label={$t("notes_label")}>
  {#if globalState.showTitle}
    <div class="laomao-notes-title">{$t("notes_label")}</div>
  {/if}
  <textarea
    value={globalState.text}
    placeholder={$t("notes_placeholder")}
    oninput={(event) => globalState.setText(event.currentTarget.value)}
  ></textarea>
</div>
