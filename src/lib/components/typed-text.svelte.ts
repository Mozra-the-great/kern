/*
 * Text the user typed that the bound value does not (yet) hold: a date, a colour or a number while it is being edited, and
 * text that is none (#252). The browser only knows the visible text field, so the component reports here what is wrong with
 * the text, like the native `badInput`, and hears when the form is submitted or reset.
 *
 * In a native <form> the visible <input> carries the message (`setCustomValidity`). Inside a custom element the <input> has
 * no form: there `formControl()` (src/elements/control.svelte.ts) provides a host through the context and does that part.
 */
import { flushSync, getContext, setContext, untrack } from 'svelte';

export interface TextProblem {
	/** The flag of the native `ValidityState`; the elements set it, a native input can only set `customError`. */
	flag: 'badInput' | 'rangeUnderflow' | 'rangeOverflow';
	message: string;
}

export interface TypedText {
	/** Why the shown text cannot be submitted; undefined when it can. */
	readonly problem: TextProblem | undefined;
	/** What the edited text stands for before it is committed ('' = nothing); undefined when the bound value says it already. */
	readonly value?: string | undefined;
	/** The edited text itself, to keep it when an element is removed and inserted again; undefined when there is none to keep. */
	readonly text?: string | undefined;
	/** What the hidden input of a native form submits. */
	readonly sent: string;
	/** The user changed the text. */
	edit(): void;
	/**
	 * Before the `submit` event of the form: takes over an edit that no `change` event has reported yet. True when the
	 * browser has to check the form again, because the edit changed something or cannot be submitted.
	 */
	commit(): boolean;
	/** Form reset: drops the edit. Returns the text that shows the bound value. */
	discard(): string;
	/** Puts kept text back. */
	restore?(text: string): void;
	/** The browser blocked a submit because of this field. */
	blocked?(): void;
}

/** The custom element around the component. */
export interface TypedTextHost {
	field?: TypedText | undefined;
	/** `field.problem` may have changed: called at once, not with the next flush. */
	changed(): void;
}

const KEY = Symbol('kern.typedText');

/** Call during component init. */
export function provideTypedTextHost(host: TypedTextHost): void {
	setContext(KEY, host);
}

/** `flushSync()` that may be called from anywhere: inside an effect Svelte refuses it, the state is current there anyway. */
export function flushNow(): void {
	try {
		flushSync();
	} catch (error) {
		// Svelte names the case in the message, also in production. Any other error comes from an effect that ran just now; it
		// must not stop the event.
		if (!String(error).includes('flush_sync_in_effect')) reportError(error);
	}
}

/**
 * Listens to the submit of the form `node` belongs to, from the root of the tree: the form may change, and the capture phase
 * comes before the handlers of the page. `submit`, `reset` and `invalid` do not leave a shadow tree, so `update()` follows a
 * node that moved to another one.
 */
export function watchForm(
	node: HTMLElement,
	form: () => HTMLFormElement | null | undefined,
	field: () => TypedText | undefined,
	/** Brings the submitted value and the validity up to date. */
	sync: () => void,
	onreset?: () => void
): { update(): void; destroy(): void } {
	let root: Node | undefined;
	const submit = (e: Event) => {
		const owner = form();
		if (!owner || e.target !== owner || node.matches(':disabled')) return;
		const again = field()?.commit();
		sync();
		if (!again) return;
		// Through the prototype: a control with the name of the member would shadow it on the form.
		const skips = (el: Element | null | undefined, name: string) => !!el && Element.prototype.hasAttribute.call(el, name);
		if (skips(owner, 'novalidate') || skips((e as SubmitEvent).submitter, 'formnovalidate')) return;
		// The browser validated before the edit was taken over, and `onchange` may have rejected it.
		if (HTMLFormElement.prototype.reportValidity.call(owner)) return;
		e.preventDefault();
		e.stopImmediatePropagation();
	};
	const reset = (e: Event) => {
		if (onreset && e.target === form() && !e.defaultPrevented) onreset();
	};
	const invalid = (e: Event) => {
		if (e.target === node) field()?.blocked?.();
	};
	function destroy() {
		root?.removeEventListener('submit', submit, true);
		root?.removeEventListener('reset', reset);
		root?.removeEventListener('invalid', invalid, true);
		root = undefined;
	}
	function update() {
		const now = node.getRootNode();
		if (now === root) return;
		destroy();
		root = now;
		root.addEventListener('submit', submit, true);
		root.addEventListener('reset', reset);
		root.addEventListener('invalid', invalid, true);
	}
	update();
	return { update, destroy };
}

/**
 * Call during component init. Returns `mark()`, which writes the problem to the browser now: call it after every change an
 * event handler makes, before a callback of the app runs. The page may submit in the same task, before Svelte flushes.
 */
export function typedText(
	field: TypedText,
	input: () => HTMLInputElement | undefined,
	hidden: () => HTMLInputElement | undefined
): () => void {
	const host = getContext<TypedTextHost | undefined>(KEY);
	if (host) host.field = field;
	/** The message set here, and one the page set on the input itself: that one comes back when ours is gone. */
	let own = '';
	let foreign = '';
	let on: HTMLInputElement | undefined;
	function mark(): void {
		untrack(() => {
			if (host) {
				host.changed();
				return;
			}
			const el = input();
			if (!el) return;
			if (el !== on) own = foreign = '';
			on = el;
			// A disabled input does not tell its message.
			const current = el.willValidate ? (el.validity.customError ? el.validationMessage : '') : undefined;
			if (current !== undefined && current !== own) foreign = current;
			// As the browser normalises it, for the comparison above.
			own = (field.problem?.message ?? '').replace(/\r\n?/g, '\n');
			const next = own || foreign;
			if (next !== current) el.setCustomValidity(next);
		});
	}
	// What no handler sees: a new value, limit or language from outside.
	$effect(() => {
		void field.problem;
		void input();
		mark();
	});
	function send() {
		const el = hidden();
		if (el) el.value = field.sent;
	}
	// `send()` also runs ahead of Svelte, which then no longer knows what the hidden input holds.
	$effect(send);
	$effect(() => {
		const el = input();
		if (!el) return;
		return untrack(() => {
			const form = host
				? undefined
				: watchForm(
						el,
						() => el.form,
						() => field,
						() => {
							flushNow();
							send();
							mark();
						},
						// The browser resets the fields after the event, to their default value.
						() => (el.defaultValue = field.discard())
					);
			// Directly on the input, not delegated: a listener of the page further up already sees the new state.
			const onedit = () => {
				form?.update();
				field.edit();
				mark();
			};
			el.addEventListener('input', onedit);
			return () => {
				el.removeEventListener('input', onedit);
				form?.destroy();
			};
		});
	});
	return mark;
}

/** Whether a `blur` event moved the focus away, and not only the window lost it or the field was removed. */
export function leftField(e: FocusEvent): boolean {
	const el = e.currentTarget as HTMLInputElement;
	return el.isConnected && !el.matches(':disabled') && (el.getRootNode() as Document | ShadowRoot).activeElement !== el;
}
