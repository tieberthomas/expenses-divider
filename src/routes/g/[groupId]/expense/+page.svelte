<script lang="ts">
	import ActionButton from '$lib/components/app/action-button.svelte';
	import BackLink from '$lib/components/app/back-link.svelte';
	import Initials from '$lib/components/app/initials.svelte';
	import Screen from '$lib/components/app/screen.svelte';
	import { browser } from '$app/environment';
	import { readActingMemberCookie } from '$lib/acting-member-cookie';
	import { m } from '$lib/paraglide/messages';
	import { resolve } from '$app/paths';
	import { untrack } from 'svelte';

	let { data, form } = $props();

	let total = $state('');
	let splitMode = $state<'even' | 'custom'>('even');
	let payerId = $state('');

	if (browser) {
		payerId = untrack(() => readActingMemberCookie(data.group.id) ?? '');
	}
	let included = $state<string[]>(untrack(() => data.members.map((member) => member.id)));

	const everyone = $derived(included.length === data.members.length);

	function toggleIncluded(id: string) {
		if (included.includes(id)) {
			if (included.length === 1) return;
			included = included.filter((x) => x !== id);
		} else {
			included = [...included, id];
		}
	}

	const errorText = $derived.by(() => {
		if (!form?.errorKey) return '';
		const key = form.errorKey;
		if (key === 'error_amount') return m.error_amount();
		if (key === 'error_shares_sum') return m.error_shares_sum();
		if (key === 'error_need_split_member') return m.error_need_split_member();
		if (key === 'error_need_identity') return m.error_need_identity();
		if (key === 'error_need_payer') return m.error_need_payer();
		return '';
	});
</script>

<svelte:head>
	<title>{m.add_expense()}</title>
</svelte:head>

<Screen>
	{#snippet footer()}
		<ActionButton form="add-expense">{m.save_expense()}</ActionButton>
	{/snippet}
	<div class="mb-4 flex items-center gap-2">
		<BackLink href={resolve('/g/[groupId]', { groupId: data.group.id })} />
		<h1 class="min-w-0 flex-1 text-[1.05rem] font-medium">{m.add_expense()}</h1>
	</div>
	<form id="add-expense" method="POST" class="flex flex-col">
		<input type="hidden" name="splitMode" value={splitMode} />
		<input type="hidden" name="payerId" value={payerId} />
		{#each included as id (id)}
			<input type="hidden" name="shareMember" value={id} />
		{/each}

		<label class="mb-3.5 grid gap-2 text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
			{m.description_label()}
			<input
				name="description"
				type="text"
				placeholder={m.description_placeholder()}
				class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
			/>
		</label>
		<label class="mb-3.5 grid gap-2 text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
			{m.amount_label()}
			<input
				name="amount"
				type="text"
				inputmode="decimal"
				bind:value={total}
				class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
			/>
		</label>

		<div class="mb-3.5 grid gap-2">
			<span class="text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
				{m.paid_label()}
			</span>
			<div class="flex flex-wrap items-center gap-2">
				{#each data.members as member, i (member.id)}
					<button
						type="button"
						class="rounded-full {payerId === member.id ? '' : 'opacity-40'}"
						aria-pressed={payerId === member.id}
						aria-label={member.name}
						onclick={() => (payerId = member.id)}
					>
						<Initials name={member.name} index={i} size="lg" />
					</button>
				{/each}
			</div>
		</div>

		<div class="mb-3.5 grid gap-2">
			<span class="text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
				{m.split_label()}
			</span>
			<div
				class="grid grid-cols-2 gap-0 rounded-xl bg-[#e8ebf4] p-[3px] dark:bg-[#2a2e3a]"
				role="group"
			>
				<button
					type="button"
					class="h-9 rounded-[10px] text-sm font-medium {splitMode === 'even'
						? 'bg-white text-[#14161c] shadow-[0_1px_2px_#14161c14] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[0_1px_2px_#00000040]'
						: 'bg-transparent text-[#5c6478] dark:text-[#9aa3b8]'}"
					aria-pressed={splitMode === 'even'}
					onclick={() => (splitMode = 'even')}
				>
					{m.split_even()}
				</button>
				<button
					type="button"
					class="h-9 rounded-[10px] text-sm font-medium {splitMode === 'custom'
						? 'bg-white text-[#14161c] shadow-[0_1px_2px_#14161c14] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[0_1px_2px_#00000040]'
						: 'bg-transparent text-[#5c6478] dark:text-[#9aa3b8]'}"
					aria-pressed={splitMode === 'custom'}
					onclick={() => (splitMode = 'custom')}
				>
					{m.split_custom()}
				</button>
			</div>
		</div>

		<div class="mb-3.5 grid gap-2">
			<span class="text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
				{m.for_label()}
			</span>
			<div class="flex flex-wrap items-center gap-2">
				{#each data.members as member, i (member.id)}
					<button
						type="button"
						class="rounded-full {included.includes(member.id) ? '' : 'opacity-40'}"
						aria-pressed={included.includes(member.id)}
						aria-label={member.name}
						onclick={() => toggleIncluded(member.id)}
					>
						<Initials name={member.name} index={i} size="lg" />
					</button>
				{/each}
				{#if everyone}
					<span class="self-center text-[13px] text-[#5c6478] dark:text-[#9aa3b8]">
						{m.everyone()}
					</span>
				{/if}
			</div>
			{#if splitMode === 'custom'}
				<div class="mt-2 grid gap-2">
					{#each data.members.filter( (member) => included.includes(member.id) ) as member (member.id)}
						<label class="grid gap-1 text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
							{member.name}
							<input
								name="custom-{member.id}"
								type="text"
								inputmode="decimal"
								class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
							/>
						</label>
					{/each}
				</div>
			{/if}
		</div>
		{#if errorText}
			<p class="text-sm text-[#8a3b2a]">{errorText}</p>
		{/if}
	</form>
</Screen>
