<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  $effect(() => {
    Widget.self.ready();
  });

  let hasQuery = $derived(globalState.query.trim().length > 0);
</script>

<div class="laomao-launcher" role="group" aria-label={$t("launcher_label")}>
  {#if globalState.showSearch}
    <input
      type="search"
      class="laomao-launcher-search"
      data-skin="default"
      value={globalState.query}
      placeholder={$t("launcher_search_placeholder")}
      aria-label={$t("launcher_search_placeholder")}
      oninput={(event) => globalState.setQuery(event.currentTarget.value)}
    />
  {/if}
  {#if globalState.items.length === 0}
    <div class="laomao-launcher-empty" data-reason={hasQuery ? "no-match" : "no-apps"}>
      {#if hasQuery}
        {$t("launcher_no_results", { query: globalState.query.trim() })}
      {:else}
        {$t("launcher_empty")}
      {/if}
    </div>
  {:else}
    <div class="laomao-launcher-grid">
      {#each globalState.items as item (item.path)}
        <button
          type="button"
          class="laomao-launcher-app"
          data-skin="transparent"
          onclick={() => globalState.open(item)}
          title={item.display_name}
        >
          <span class="laomao-launcher-icon" aria-hidden="true">{item.display_name.slice(0, 1)}</span>
          <span class="laomao-launcher-name">{item.display_name}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>
