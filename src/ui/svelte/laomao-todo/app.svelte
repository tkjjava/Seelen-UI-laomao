<script lang="ts">
  import { globalState } from "./state.svelte";
  import { Widget } from "@seelen-ui/lib";
  import { t } from "./i18n";

  let newTitle = $state("");

  $effect(() => {
    Widget.self.ready();
  });

  function add(): void {
    globalState.add(newTitle);
    newTitle = "";
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === "Enter") add();
  }

  let visibleItems = $derived(
    globalState.showCompleted
      ? globalState.items
      : globalState.items.filter((i) => !i.done),
  );
</script>

<div class="laomao-todo" role="list" aria-label={$t("todo_label")}>
  <div class="laomao-todo-add">
    <input
      type="text"
      data-skin="default"
      bind:value={newTitle}
      placeholder={$t("todo_add_placeholder")}
      maxlength="200"
      onkeydown={onKeyDown}
    />
    <button type="button" data-skin="button" onclick={add}>{$t("todo_add")}</button>
  </div>
  {#if visibleItems.length === 0}
    <div class="laomao-todo-empty">{$t("todo_empty")}</div>
  {:else}
    {#each visibleItems as item (item.id)}
      <div class="laomao-todo-item" class:laomao-todo-item--done={item.done}>
        <input
          type="checkbox"
          data-skin="default"
          checked={item.done}
          onchange={() => globalState.toggle(item.id)}
          aria-label={item.title}
        />
        <span class="laomao-todo-title">{item.title}</span>
        <button
          type="button"
          class="laomao-todo-remove"
          onclick={() => globalState.remove(item.id)}
          aria-label={$t("todo_remove")}
        >
          ×
        </button>
      </div>
    {/each}
  {/if}
  <div class="laomao-todo-footer">
    <span>{$t("todo_done_count", { done: String(globalState.doneCount), total: String(globalState.items.length) })}</span>
    {#if globalState.doneCount > 0}
      <button type="button" data-skin="button" onclick={() => globalState.clearDone()}>
        {$t("todo_clear_done")}
      </button>
    {/if}
  </div>
</div>
