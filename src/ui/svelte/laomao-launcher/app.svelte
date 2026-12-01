<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  $effect(() => {
    Widget.self.ready();
  });
</script>

<div class="laomao-launcher" aria-label={$t("launcher_label")}>
  {#if globalState.showSearch}
    <input
      type="text"
      class="laomao-launcher-search"
      data-skin="default"
      value={globalState.query}
      placeholder={$t("launcher_search_placeholder")}
      oninput={(event) => globalState.setQuery(event.currentTarget.value)}
    />
  {/if}
  {#if globalState.items.length === 0}
    <div class="laomao-launcher-empty">{$t("launcher_empty")}</div>
  {:else}
    <div class="laomao-launcher-grid">
      {#each globalState.items as item (item.path)}
        <button
          type="button"
          class="laomao-launcher-app"
          onclick={() => globalState.open(item)}
          title={item.display_name}
        >
          <span class="laomao-launcher-icon">{item.display_name.slice(0, 1)}</span>
          <span class="laomao-launcher-name">{item.display_name}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>
