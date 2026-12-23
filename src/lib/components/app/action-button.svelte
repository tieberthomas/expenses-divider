<script lang="ts" module>
	import { enhance } from '$app/forms';
	import { isExpectedActionError, showUnexpectedError } from '$lib/toasts.svelte';
	import type { ActionResult } from '@sveltejs/kit';

	type FormEntry = {
		setPending: Map<HTMLButtonElement, (pending: boolean) => void>;
		destroy: () => void;
	};

	const forms = new WeakMap<HTMLFormElement, FormEntry>();

	function failureErrorKey(result: ActionResult): unknown {
		if (result.type !== 'failure' || !result.data || typeof result.data !== 'object') return;
		if (!('errorKey' in result.data)) return;
		return result.data.errorKey;
	}

	function registerForm(
		form: HTMLFormElement,
		button: HTMLButtonElement,
		setPending: (pending: boolean) => void
	) {
		let entry = forms.get(form);
		if (!entry) {
			const enhanced = enhance(form, ({ submitter }) => {
				const current = forms.get(form);
				const active = submitter instanceof HTMLButtonElement ? submitter : button;
				current?.setPending.get(active)?.(true);
				return async ({ result, update }) => {
					try {
						if (result.type === 'error') {
							showUnexpectedError();
							return;
						}
						if (result.type === 'failure' && !isExpectedActionError(failureErrorKey(result))) {
							showUnexpectedError();
						}
						await update();
					} finally {
						current?.setPending.get(active)?.(false);
					}
				};
			});
			entry = { setPending: new Map(), destroy: enhanced.destroy };
			forms.set(form, entry);
		}
		entry.setPending.set(button, setPending);
		return () => {
			entry.setPending.delete(button);
			if (entry.setPending.size === 0) {
				entry.destroy();
				forms.delete(form);
			}
		};
	}
</script>

<script lang="ts">
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';
	import { cn } from '$lib/utils.js';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Variant = 'primary' | 'secondary';

	let {
		class: className,
		variant = 'primary',
		disabled = false,
		type = 'submit',
		onclick,
		children,
		...rest
	}: HTMLButtonAttributes & { variant?: Variant; children: Snippet } = $props();

	let buttonEl = $state<HTMLButtonElement>();
	let pending = $state(false);
	const busy = $derived(Boolean(disabled) || pending);

	$effect(() => {
		const el = buttonEl;
		if (!el || type !== 'submit') return;
		const form = el.form;
		if (!form) return;
		return registerForm(form, el, (value) => {
			pending = value;
		});
	});

	async function handleClick(
		event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }
	) {
		if (!onclick) return;
		const result = onclick(event);
		if (result == null || typeof result !== 'object' || !('then' in result)) return;
		pending = true;
		try {
			await result;
		} catch (err) {
			if (err instanceof DOMException && err.name === 'AbortError') return;
			showUnexpectedError();
		} finally {
			pending = false;
		}
	}
</script>

<button
	bind:this={buttonEl}
	{...rest}
	class={cn(
		'inline-flex w-full cursor-pointer items-center justify-center rounded-[14px] py-3.5 text-[15px] font-medium disabled:cursor-not-allowed disabled:opacity-70',
		variant === 'primary' ? 'bg-[#3b46d4] text-white' : 'bg-white text-[#14161c]',
		className
	)}
	{type}
	disabled={busy}
	aria-busy={pending}
	onclick={handleClick}
>
	<span class="inline-flex items-center justify-center gap-2">
		{#if pending}
			<LoaderCircle class="size-5 animate-spin" />
		{/if}
		{@render children()}
	</span>
</button>
