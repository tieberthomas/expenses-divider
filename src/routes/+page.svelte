<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import Initials from '$lib/components/app/initials.svelte';
	import LanguageSelect from '$lib/components/app/language-select.svelte';
	import Screen from '$lib/components/app/screen.svelte';
	import { m } from '$lib/paraglide/messages';
	import { resolve } from '$app/paths';

	let { data } = $props();
</script>

<svelte:head>
	<title>{m.app_name()}</title>
</svelte:head>

<Screen>
	<div class="mb-4 flex items-center gap-2">
		<h1 class="min-w-0 flex-1 text-[1.05rem] font-medium">{m.app_name()}</h1>
		<LanguageSelect />
	</div>
	<div class="grid grid-cols-2 items-stretch gap-3">
		<a
			href={resolve('/new')}
			class="flex min-h-[88px] items-center justify-center rounded-2xl border-[1.5px] border-dashed border-[#b4b9c9] p-3 hover:border-[#8b91a3] hover:bg-[#f0f2f7] dark:border-[#5a6174] dark:hover:border-[#7a8090] dark:hover:bg-[#2a2e3a]"
			aria-label={m.create_title()}
		>
			<Plus class="size-[22px] stroke-[#3b46d4] dark:stroke-[#8b93f0]" />
		</a>
		{#each data.groups as group (group.id)}
			<a
				href={resolve('/g/[groupId]', { groupId: group.id })}
				class="flex min-h-[88px] flex-col items-start gap-2.5 rounded-2xl bg-white p-3 text-left shadow-[inset_0_0_0_1px_#e4e7ef] dark:bg-[#1c2030] dark:shadow-[inset_0_0_0_1px_#2a2e3a]"
			>
				<strong class="text-sm font-medium">{group.name}</strong>
				<span class="flex flex-wrap gap-2">
					{#each group.members as member, i (member.id)}
						<Initials name={member.name} index={i} />
					{/each}
				</span>
			</a>
		{/each}
	</div>
</Screen>
