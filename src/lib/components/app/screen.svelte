<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		children,
		footer
	}: {
		children: Snippet;
		footer?: Snippet;
	} = $props();
</script>

<div
	class="mx-auto flex min-h-svh w-full max-w-md flex-col bg-[#f7f8fb] px-4 pt-5 pb-6 text-[#14161c] dark:bg-[#12141a] dark:text-[#eef0f6]"
>
	<div class="flex min-h-0 flex-1 flex-col">
		{@render children()}
	</div>
	{#if footer}
		<div class="mt-auto pt-4">
			{@render footer()}
		</div>
	{/if}
</div>
