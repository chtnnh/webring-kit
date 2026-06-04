# SvelteKit

```svelte
<script lang="ts">
  import { onMount } from "svelte";
  onMount(() => import("@webring-kit/element"));
</script>

<webring-nav src="/rings/example.json" />
```
