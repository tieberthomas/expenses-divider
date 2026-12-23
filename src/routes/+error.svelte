<script lang="ts">
	import { page } from '$app/state';
	import Screen from '$lib/components/app/screen.svelte';
	import { m } from '$lib/paraglide/messages';
</script>

<svelte:head>
	<title>{m.error_title()}</title>
</svelte:head>

<Screen>
	<p class="text-[15px] font-medium">
		{page.status === 404 ? m.error_not_found() : m.error_generic()}
	</p>
</Screen>
