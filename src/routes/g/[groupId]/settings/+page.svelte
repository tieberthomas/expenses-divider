<script lang="ts">
	import ActionButton from '$lib/components/app/action-button.svelte';
	import BackLink from '$lib/components/app/back-link.svelte';
	import Initials from '$lib/components/app/initials.svelte';
	import Screen from '$lib/components/app/screen.svelte';
	import { m } from '$lib/paraglide/messages';
	import { resolve } from '$app/paths';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>{m.manage_group()}</title>
</svelte:head>

<Screen>
	<div class="mb-4 flex items-center gap-2">
		<BackLink href={resolve('/g/[groupId]', { groupId: data.group.id })} />
		<h1 class="min-w-0 flex-1 text-[1.05rem] font-medium">{m.manage_group()}</h1>
	</div>
	<ul class="mb-6 grid gap-2">
		{#each data.members as member, i (member.id)}
			<li class="flex items-center gap-3 rounded-2xl bg-white p-3 dark:bg-[#1c2030]">
				<Initials name={member.name} index={i} />
				<span class="text-[15px] font-medium">{member.name}</span>
			</li>
		{/each}
	</ul>
	<form method="POST" action="?/addMember" class="grid gap-2">
		<label class="grid gap-2 text-[13px] font-medium text-[#5c6478] dark:text-[#9aa3b8]">
			{m.add_person()}
			<input
				name="name"
				type="text"
				required
				placeholder={m.add_person_placeholder()}
				class="h-11 rounded-xl bg-white px-3 text-[15px] font-normal text-[#14161c] shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:text-[#eef0f6] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
			/>
		</label>
		<ActionButton>{m.add_person_submit()}</ActionButton>
		{#if form?.errorKey === 'error_duplicate_names'}
			<p class="text-sm text-[#8a3b2a]">{m.error_duplicate_names()}</p>
		{:else if form?.errorKey === 'error_names_required'}
			<p class="text-sm text-[#8a3b2a]">{m.error_names_required()}</p>
		{/if}
	</form>
</Screen>
