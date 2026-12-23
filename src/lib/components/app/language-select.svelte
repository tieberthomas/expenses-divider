<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { getLocale, setLocale, type Locale } from '$lib/paraglide/runtime';

	const current = $derived(getLocale());
	let root = $state<HTMLDetailsElement>();

	function choose(locale: Locale) {
		if (root) root.open = false;
		if (locale !== current) setLocale(locale);
	}

	$effect(() => {
		function onPointerDown(event: PointerEvent) {
			if (!root?.open) return;
			if (event.target instanceof Node && root.contains(event.target)) return;
			root.open = false;
		}
		document.addEventListener('pointerdown', onPointerDown);
		return () => document.removeEventListener('pointerdown', onPointerDown);
	});
</script>

<details bind:this={root} class="relative">
	<summary
		class="flex size-6 list-none items-center justify-center rounded-full [&::-webkit-details-marker]:hidden"
		aria-label="{m.language()}, {current === 'de' ? m.lang_de() : m.lang_en()}"
	>
		{#if current === 'de'}
			<span class="block size-6 overflow-hidden rounded-full" aria-hidden="true">
				<svg viewBox="0 0 60 60" class="block size-6" xmlns="http://www.w3.org/2000/svg">
					<rect width="60" height="20" fill="#000" />
					<rect y="20" width="60" height="20" fill="#dd0000" />
					<rect y="40" width="60" height="20" fill="#ffce00" />
				</svg>
			</span>
		{:else}
			<span class="block size-6 overflow-hidden rounded-full" aria-hidden="true">
				<svg viewBox="0 0 60 60" class="block size-6" xmlns="http://www.w3.org/2000/svg">
					<rect width="60" height="60" fill="#012169" />
					<path d="M0 0l60 60M60 0L0 60" stroke="#fff" stroke-width="12" />
					<path d="M0 0l60 60M60 0L0 60" stroke="#c8102e" stroke-width="6" />
					<path d="M30 0v60M0 30h60" stroke="#fff" stroke-width="16" />
					<path d="M30 0v60M0 30h60" stroke="#c8102e" stroke-width="8" />
				</svg>
			</span>
		{/if}
	</summary>
	<div
		class="absolute top-8 right-0 z-10 min-w-44 rounded-[14px] bg-white p-1.5 shadow-[0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:shadow-[0_0_0_1px_#2a2e3a]"
	>
		<button
			type="button"
			class="flex w-full items-center gap-2.5 rounded-[10px] px-2 py-2 text-left text-sm font-medium hover:bg-[#f0f2f7] dark:hover:bg-[#2a2e3a]"
			onclick={() => choose('en')}
		>
			<span class="block size-[22px] overflow-hidden rounded-full" aria-hidden="true">
				<svg viewBox="0 0 60 60" class="block size-[22px]" xmlns="http://www.w3.org/2000/svg">
					<rect width="60" height="60" fill="#012169" />
					<path d="M0 0l60 60M60 0L0 60" stroke="#fff" stroke-width="12" />
					<path d="M0 0l60 60M60 0L0 60" stroke="#c8102e" stroke-width="6" />
					<path d="M30 0v60M0 30h60" stroke="#fff" stroke-width="16" />
					<path d="M30 0v60M0 30h60" stroke="#c8102e" stroke-width="8" />
				</svg>
			</span>
			{m.lang_en()}
		</button>
		<button
			type="button"
			class="flex w-full items-center gap-2.5 rounded-[10px] px-2 py-2 text-left text-sm font-medium hover:bg-[#f0f2f7] dark:hover:bg-[#2a2e3a]"
			onclick={() => choose('de')}
		>
			<span class="block size-[22px] overflow-hidden rounded-full" aria-hidden="true">
				<svg viewBox="0 0 60 60" class="block size-[22px]" xmlns="http://www.w3.org/2000/svg">
					<rect width="60" height="20" fill="#000" />
					<rect y="20" width="60" height="20" fill="#dd0000" />
					<rect y="40" width="60" height="20" fill="#ffce00" />
				</svg>
			</span>
			{m.lang_de()}
		</button>
	</div>
</details>
