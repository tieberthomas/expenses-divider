<script lang="ts">
	import { avatarColor, memberInitials } from '$lib/names';

	let {
		name,
		index,
		size = 'md'
	}: {
		name: string;
		index: number;
		size?: 'sm' | 'md' | 'lg';
	} = $props();

	const dim = $derived(
		size === 'sm'
			? 'size-[22px] text-[10px] tracking-[-0.05em]'
			: size === 'lg'
				? 'size-10 text-[15px] tracking-[-0.03em]'
				: 'size-[26px] text-[11px] tracking-[-0.04em]'
	);
</script>

<span
	class="inline-grid place-items-center overflow-hidden rounded-full leading-none font-medium text-white {dim}"
	style:background={avatarColor(index)}
	aria-hidden="true">{memberInitials(name)}</span
>
