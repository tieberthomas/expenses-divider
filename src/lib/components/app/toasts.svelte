<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { m } from '$lib/paraglide/messages';
	import { dismissToast, toasts } from '$lib/toasts.svelte';
</script>

<div class="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
	<div class="flex w-full max-w-md flex-col gap-2">
		{#each toasts as toast (toast.id)}
			<div
				class="pointer-events-auto flex items-start gap-3 rounded-2xl bg-white px-3 py-3 shadow-[0_8px_24px_#14161c24] dark:bg-[#1c2030]"
				role="status"
				aria-live="assertive"
			>
				<p class="min-w-0 flex-1 text-[15px] font-medium text-[#8a3b2a]">{toast.message}</p>
				<button
					type="button"
					class="inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-[#5c6478] hover:bg-[#f0f2f7] hover:text-[#14161c] dark:text-[#9aa3b8] dark:hover:bg-[#2a2e3a] dark:hover:text-[#eef0f6]"
					aria-label={m.close()}
					onclick={() => dismissToast(toast.id)}
				>
					<X class="size-4" />
				</button>
			</div>
		{/each}
	</div>
</div>
