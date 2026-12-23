<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import X from '@lucide/svelte/icons/x';
	import ActionButton from '$lib/components/app/action-button.svelte';
	import BackLink from '$lib/components/app/back-link.svelte';
	import Screen from '$lib/components/app/screen.svelte';
	import { m } from '$lib/paraglide/messages';
	import { resolve } from '$app/paths';

	let { form } = $props();
	let nextOtherId = 3;
	let others = $state([
		{ id: 1, name: '' },
		{ id: 2, name: '' }
	]);

	const errorText = $derived.by(() => {
		if (!form?.errorKey) return '';
		if (form.errorKey === 'error_names_required') return m.error_names_required();
		if (form.errorKey === 'error_duplicate_names') return m.error_duplicate_names();
		return '';
	});

	function removeLabel(name: string) {
		const trimmed = name.trim();
		return trimmed
			? m.remove_name({ name: trimmed })
			: m.remove_name({ name: m.other_members_label() });
	}
</script>

<svelte:head>
	<title>{m.create_title()}</title>
</svelte:head>

<Screen>
	{#snippet footer()}
		<ActionButton form="create-group">{m.create_group()}</ActionButton>
	{/snippet}
	<div class="mb-4 flex items-center gap-2">
		<BackLink href={resolve('/')} />
		<h1 class="min-w-0 flex-1 text-[1.05rem] font-medium">{m.create_title()}</h1>
	</div>
	<form id="create-group" method="POST" class="flex flex-1 flex-col">
		<label class="mb-3.5 grid gap-2 text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
			{m.group_name_label()} *
			<input
				name="name"
				type="text"
				required
				placeholder={m.group_name_placeholder()}
				class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
			/>
		</label>
		<label class="mb-3.5 grid gap-2 text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
			{m.your_name_label()} *
			<input
				name="yourName"
				type="text"
				required
				placeholder={m.your_name_placeholder()}
				class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
			/>
		</label>
		<div class="mb-3.5 grid gap-2">
			<span class="text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
				{m.other_members_label()}
			</span>
			{#each others as row, i (row.id)}
				<div class="grid grid-cols-[1fr_auto] items-center gap-2">
					<input
						name="otherName"
						type="text"
						bind:value={row.name}
						placeholder={i === 0 ? m.other_member_placeholder() : ''}
						aria-label={row.name.trim() || m.other_members_label()}
						class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
					/>
					<button
						type="button"
						class="inline-grid size-8 cursor-pointer place-items-center rounded-full text-[#5c6478] hover:bg-[#f0f2f7] hover:text-[#14161c] dark:text-[#9aa3b8] dark:hover:bg-[#2a2e3a] dark:hover:text-[#eef0f6]"
						aria-label={removeLabel(row.name)}
						onclick={() => (others = others.filter((other) => other.id !== row.id))}
					>
						<X class="size-4" />
					</button>
				</div>
			{/each}
			<button
				type="button"
				class="grid h-11 w-full cursor-pointer place-items-center rounded-xl border-[1.5px] border-dashed border-[#b4b9c9] hover:border-[#8b91a3] hover:bg-[#f0f2f7] dark:border-[#5a6174] dark:hover:border-[#7a8090] dark:hover:bg-[#2a2e3a]"
				aria-label={m.add_member_row()}
				onclick={() => (others = [...others, { id: nextOtherId++, name: '' }])}
			>
				<Plus class="size-[22px] stroke-[#3b46d4] dark:stroke-[#8b93f0]" />
			</button>
		</div>
		{#if errorText}
			<p class="mt-3 text-sm text-[#8a3b2a]">{errorText}</p>
		{/if}
	</form>
</Screen>
