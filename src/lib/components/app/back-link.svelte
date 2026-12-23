<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import { m } from '$lib/paraglide/messages';

	let { href }: { href: string } = $props();
</script>

<a
	class="inline-grid size-8 shrink-0 place-items-center rounded-full bg-[#e8ebf4] text-inherit dark:bg-[#2a2e3a]"
	{href}
	aria-label={m.back()}
>
	<ArrowLeft class="size-[18px]" />
</a>
