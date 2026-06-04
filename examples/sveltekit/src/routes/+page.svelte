<script lang="ts">
  import { onMount } from "svelte";

  onMount(async () => {
    await import("@webring-kit/element");
  });
</script>

<main>
  <h1>SvelteKit Example</h1>
  <webring-nav src="/rings/example.json" site="https://alice.example.com" random="true"></webring-nav>
</main>
