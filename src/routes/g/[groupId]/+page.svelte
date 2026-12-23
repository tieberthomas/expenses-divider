<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import Share2 from '@lucide/svelte/icons/share-2';
	import Settings from '@lucide/svelte/icons/settings';
	import ActionButton from '$lib/components/app/action-button.svelte';
	import BackLink from '$lib/components/app/back-link.svelte';
	import Initials from '$lib/components/app/initials.svelte';
	import Screen from '$lib/components/app/screen.svelte';
	import { browser } from '$app/environment';
	import { readActingMemberCookie } from '$lib/acting-member-cookie';
	import { formatEuro } from '$lib/money';
	import { showUnexpectedError } from '$lib/toasts.svelte';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import { resolve } from '$app/paths';

	let { data, form } = $props();
	let copied = $state(false);
	let showJoin = $state(false);

	const locale = $derived(getLocale());
	const memberIndex = $derived(new Map(data.members.map((member, i) => [member.id, i])));
	const memberName = $derived(new Map(data.members.map((member) => [member.id, member.name])));
	const actingMemberId = $derived(browser ? readActingMemberCookie(data.group.id) : null);

	function isEveryone(expense: { costShares: { memberId: string }[] }) {
		return expense.costShares.length === data.members.length;
	}

	async function shareLink() {
		const url = `${window.location.origin}${resolve('/g/[groupId]', { groupId: data.group.id })}`;
		if (navigator.share) {
			try {
				await navigator.share({ title: data.group.name, url });
				return;
			} catch (err) {
				if (err instanceof DOMException && err.name === 'AbortError') return;
			}
		}
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
		} catch {
			showUnexpectedError();
		}
	}
</script>

<svelte:head>
	<title>{data.group.name}</title>
</svelte:head>

<Screen>
	<div class="mb-4 flex items-center gap-2">
		<BackLink href={resolve('/')} />
		<h1 class="min-w-0 flex-1 text-[1.05rem] font-medium">{data.group.name}</h1>
		{#if data.kind === 'ready'}
			<div class="ml-auto flex shrink-0 items-center gap-1">
				<button
					type="button"
					class="inline-grid size-8 place-items-center rounded-full bg-[#e8ebf4] dark:bg-[#2a2e3a]"
					onclick={shareLink}
					aria-label={copied ? m.link_copied() : m.share_link()}
				>
					<Share2 class="size-[18px]" />
				</button>
				{#if actingMemberId === data.group.creatorMemberId}
					<a
						href={resolve('/g/[groupId]/settings', { groupId: data.group.id })}
						class="inline-grid size-8 place-items-center rounded-full bg-[#e8ebf4] dark:bg-[#2a2e3a]"
						aria-label={m.manage_group()}
					>
						<Settings class="size-[18px]" />
					</a>
				{/if}
			</div>
		{/if}
	</div>

	{#if data.kind === 'claim'}
		<p class="mb-4 text-[1.05rem] font-medium">{m.who_are_you()}</p>
		<div class="grid gap-2">
			{#each data.members as member (member.id)}
				<form method="POST" action="?/claim">
					<input type="hidden" name="memberId" value={member.id} />
					<ActionButton variant="secondary">{m.continue_as({ name: member.name })}</ActionButton>
				</form>
			{/each}
		</div>
		{#if showJoin}
			<form method="POST" action="?/join" class="mt-4 grid gap-2">
				<label class="grid gap-2 text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
					{m.new_name_label()}
					<input
						name="newName"
						type="text"
						required
						class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
					/>
				</label>
				<ActionButton>{m.join_group()}</ActionButton>
			</form>
		{:else}
			<button
				type="button"
				class="mt-4 w-full rounded-[14px] bg-white py-3.5 text-[15px] font-medium text-[#14161c]"
				onclick={() => (showJoin = true)}
			>
				{m.im_someone_else()}
			</button>
		{/if}
		{#if form?.errorKey === 'error_names_required'}
			<p class="mt-3 text-sm text-[#8a3b2a]">{m.error_names_required()}</p>
		{:else if form?.errorKey === 'error_duplicate_names'}
			<p class="mt-3 text-sm text-[#8a3b2a]">{m.error_duplicate_names()}</p>
		{/if}
	{:else}
		<a
			href={resolve('/g/[groupId]/settle', { groupId: data.group.id })}
			class="mb-2 block w-full rounded-[14px] bg-white py-3.5 text-center text-[15px] font-medium text-[#14161c]"
		>
			{m.see_who_should_pay()}
		</a>
		{#if data.expenses.length === 0}
			<p class="py-6 text-sm text-[#5c6478] dark:text-[#9aa3b8]">{m.no_expenses()}</p>
		{:else}
			<div>
				{#each data.expenses as expense, i (expense.id)}
					<div
						class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 py-3.5 {i < data.expenses.length - 1
							? 'border-b border-[#e4e7ef] dark:border-[#2a2e3a]'
							: ''}"
					>
						<p class="text-base font-medium">
							{expense.description ?? m.untitled_expense()}
						</p>
						<span class="text-base font-medium whitespace-nowrap tabular-nums">
							{formatEuro(expense.amountCents, locale)}
						</span>
						<div
							class="col-span-full flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#5c6478] dark:text-[#9aa3b8]"
						>
							<span class="flex items-center gap-1.5">
								{m.paid_label()}
								{#each expense.payments as payment (payment.memberId)}
									<Initials
										name={memberName.get(payment.memberId) ?? ''}
										index={memberIndex.get(payment.memberId) ?? 0}
										size="sm"
									/>
								{/each}
							</span>
							<span class="flex items-center gap-1.5">
								{#if isEveryone(expense)}
									{m.for_everyone()}
								{:else}
									{m.for_label()}
									{#each expense.costShares as share (share.memberId)}
										<Initials
											name={memberName.get(share.memberId) ?? ''}
											index={memberIndex.get(share.memberId) ?? 0}
											size="sm"
										/>
									{/each}
								{/if}
							</span>
						</div>
					</div>
				{/each}
			</div>
		{/if}
		<a
			href={resolve('/g/[groupId]/expense', { groupId: data.group.id })}
			class="mt-2 grid h-11 w-full cursor-pointer place-items-center rounded-xl border-[1.5px] border-dashed border-[#b4b9c9] hover:border-[#8b91a3] hover:bg-[#f0f2f7] dark:border-[#5a6174] dark:hover:border-[#7a8090] dark:hover:bg-[#2a2e3a]"
			aria-label={m.add_expense()}
		>
			<Plus class="size-[22px] stroke-[#3b46d4] dark:stroke-[#8b93f0]" />
		</a>
	{/if}
</Screen>
