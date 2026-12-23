<script lang="ts">
	import BackLink from '$lib/components/app/back-link.svelte';
	import Screen from '$lib/components/app/screen.svelte';
	import { formatEuro } from '$lib/money';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import { resolve } from '$app/paths';

	let { data } = $props();
	const locale = $derived(getLocale());
	const memberName = $derived(new Map(data.members.map((member) => [member.id, member.name])));
</script>

<svelte:head>
	<title>{m.settlement_heading()}</title>
</svelte:head>

<Screen>
	<div class="mb-4 flex items-center gap-2">
		<BackLink href={resolve('/g/[groupId]', { groupId: data.group.id })} />
		<h1 class="min-w-0 flex-1 text-[1.05rem] font-medium">{m.settlement_heading()}</h1>
	</div>
	{#if data.transfers.length === 0}
		<p class="text-sm text-[#5c6478] dark:text-[#9aa3b8]">{m.settlement_empty()}</p>
	{:else}
		<ul class="grid gap-3">
			{#each data.transfers as transfer (transfer.fromMemberId + transfer.toMemberId)}
				<li class="rounded-2xl bg-white p-4 text-[15px] font-medium dark:bg-[#1c2030]">
					{m.settlement_line({
						from: memberName.get(transfer.fromMemberId) ?? '',
						to: memberName.get(transfer.toMemberId) ?? '',
						amount: formatEuro(transfer.amountCents, locale)
					})}
				</li>
			{/each}
		</ul>
	{/if}
</Screen>
