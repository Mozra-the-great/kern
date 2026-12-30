/*
 * Shared runtime of the form wrappers (#31): native attribute pass-through, constraint
 * validation into ElementInternals, and `autofocus`. Call during component init (the
 * functions create effects).
 */
import { untrack } from 'svelte';
import { BOOLEAN_ATTRS, type NativeAttr } from './native.js';
import { setFormValue, type FormHost } from './form.js';
import { submitOnEnter } from './implicit-submit.js';
import { flushNow, provideTypedTextHost, watchForm, type TypedTextHost } from '../lib/components/typed-text.svelte.js';

export type ForwardedAttrs<N extends NativeAttr> = { [K in N]: string | true | undefined };

/**
 * Mirrors the named attributes of the host into a reactive record for `{...attrs.current}` on
 * the inner control. Every name is always present (undefined when the attribute is absent), so a
 * removed attribute is removed from the inner control too. Setting the matching DOM property on
 * the host (`el.title = …`) works for properties that reflect to their attribute; React 19 sets
 * unknown names (`maxlength`, `pattern` …) as attributes.
 */
export function forwardAttributes<const N extends NativeAttr>(
	host: HTMLElement,
	names: readonly N[]
): { readonly current: ForwardedAttrs<N> } {
	const read = (): ForwardedAttrs<N> => {
		const out = {} as ForwardedAttrs<N>;
		for (const name of names) {
			const v = host.getAttribute(name);
			out[name] = v === null ? undefined : BOOLEAN_ATTRS.includes(name) ? true : v;
		}
		return out;
	};
	let current = $state(read());
	$effect(() => {
		const observer = new MutationObserver(() => (current = read()));
		observer.observe(host, { attributes: true, attributeFilter: [...names] });
		current = read();
		return () => observer.disconnect();
	});
	return {
		get current() {
			return current;
		}
	};
}

/**
 * Whether the element is disabled: by its own `disabled` or by a <fieldset disabled> around it (#253). The browser knows the
 * second part (nested fieldsets, the first <legend>, moves in the document) and reports it to `formDisabledCallback()`. The
 * own property is only read, so it stays as the page set it. For the inner control; `formControl()` returns the same.
 */
export function disabledState(host: HTMLElement, own: () => boolean): { readonly current: boolean } {
	// Includes the own attribute, which follows the property only with the next flush: hence the `||`.
	let matched = $state(host.matches(':disabled'));
	(host as FormHost).kernDisabled = (disabled) => (matched = disabled);
	return {
		get current() {
			return own() || matched;
		}
	};
}

type ConstraintControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
function isConstraintControl(el: HTMLElement | null | undefined): el is ConstraintControl {
	return el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement;
}
export type ProbeAttrs = Record<string, string | number | boolean | null | undefined>;

export interface FormControlConfig {
	/** What the form submits for this element; `null` = no entry. */
	value: () => string | FormData | null;
	/** Element the browser's message bubble points at and `reportValidity()` focuses; also gets `autofocus`. */
	anchor: () => HTMLElement | null | undefined;
	/** Mirror this native control's ValidityState as it is (it carries the constraints itself). */
	control?: () => ConstraintControl | null | undefined;
	/**
	 * Or: check the value on a detached <input> with these attributes, for controls whose inner
	 * element cannot express the constraint (a text field that holds a number or date, groups).
	 * The browser then also supplies its own, localised message.
	 */
	probe?: () => { attrs: ProbeAttrs; value: string };
	/** Reactive reads that should re-check validity when they change (value, required …). */
	watch?: () => unknown;
	/** Enter on a checkbox of the element submits the form, as on a native one. */
	enterSubmits?: boolean;
	/** The element's own `disabled`. A disabled control, also one in a disabled <fieldset>, is barred from constraint validation. */
	disabled: () => boolean;
}

const FLAGS = [
	'valueMissing',
	'typeMismatch',
	'patternMismatch',
	'tooLong',
	'tooShort',
	'rangeUnderflow',
	'rangeOverflow',
	'stepMismatch',
	'badInput'
] as const;

function readValidity(el: ConstraintControl | null | undefined): { flags: ValidityStateFlags; message: string } {
	const flags: ValidityStateFlags = {};
	if (!el || !el.willValidate) return { flags, message: '' };
	for (const f of FLAGS) if (el.validity[f]) flags[f] = true;
	return { flags, message: el.validationMessage };
}

function probeControl({ attrs, value }: { attrs: ProbeAttrs; value: string }): HTMLInputElement | null {
	const el = document.createElement('input');
	for (const [k, v] of Object.entries(attrs)) {
		if (v === null || v === undefined || v === false) continue;
		el.setAttribute(k, v === true ? '' : String(v));
	}
	// A radio without a name forms no group and is never "missing".
	if (el.type === 'radio' && !el.name) el.name = 'kern-probe';
	if (el.type === 'checkbox' || el.type === 'radio') el.checked = value !== '';
	// A file input's files cannot be set; a non-empty value means "has files", which is valid.
	else if (el.type === 'file') return value === '' ? el : null;
	else el.value = value;
	return el;
}

/**
 * Keeps the host's ElementInternals validity in step with the inner control (`required`,
 * `pattern`, `minlength`, `maxlength`, `min`, `max`, `step` …), so `form.checkValidity()`,
 * `form.reportValidity()`, `:invalid`/`:user-invalid` and the submit-time check work like
 * on native fields. Also keeps the submitted value current, honours `autofocus` on the host and
 * `setCustomValidity()`, takes over what the inner field says about text that is no date, colour or number (`badInput`, see
 * typed-text.svelte.ts), and submits the form on Enter in a one-line text field (implicit-submit.ts).
 * Returns the state for the `disabled` prop of the inner control (see `disabledState()`).
 */
export function formControl(host: HTMLElement, config: FormControlConfig): { readonly disabled: boolean } {
	const internals = (host as FormHost).internals;
	const disabled = disabledState(host, config.disabled);
	let form: ReturnType<typeof watchForm> | undefined;
	const typed: TypedTextHost = {
		changed() {
			form?.update();
			submitValue();
			update();
		}
	};
	(host as FormHost).kernTyped = typed;
	provideTypedTextHost(typed);
	let queued = false;

	function update() {
		queued = false;
		if (!internals) return;
		if (disabled.current) {
			internals.setValidity({});
			return;
		}
		const { flags, message: native } = config.control
			? readValidity(config.control())
			: config.probe
				? readValidity(probeControl(probe(config.probe)))
				: { flags: {}, message: '' };
		let message = native;
		const problem = typed.field?.problem;
		if (problem) {
			flags[problem.flag] = true;
			message = problem.message;
		}
		const custom = (host as FormHost).kernCustomValidity ?? '';
		if (custom) {
			flags.customError = true;
			message = custom;
		}
		if (Object.keys(flags).length === 0) {
			internals.setValidity({});
			return;
		}
		// setValidity needs a non-empty message while a flag is set.
		const text = message || 'Invalid value.';
		const anchor = config.anchor() ?? undefined;
		try {
			internals.setValidity(flags, text, anchor);
		} catch {
			internals.setValidity(flags, text);
		}
	}
	/** The constraints apply to what the field shows, also before the edit is committed. */
	function probe(read: NonNullable<FormControlConfig['probe']>): { attrs: ProbeAttrs; value: string } {
		const { attrs, value } = read();
		return { attrs, value: typed.field?.value ?? value };
	}
	function schedule() {
		if (queued) return;
		queued = true;
		queueMicrotask(() => {
			if (queued) update();
		});
	}
	/** The inner control enabled ahead of Svelte, see below. */
	let released: ConstraintControl | undefined;
	const follow = (host as FormHost).kernDisabled;
	/*
	 * The page may enable a fieldset and submit in the same task, before the next flush: the validity has to be back by then.
	 * A disabled control reports none and cannot take the focus for the message, so the inner one is enabled here already.
	 * Disabled again before the flush, Svelte sees no change and writes nothing, so that is undone here too. No `flushSync()`:
	 * the browser also calls this while Svelte reflects the attribute.
	 */
	(host as FormHost).kernDisabled = (now) => {
		follow?.(now);
		untrack(() => {
			if (disabled.current) {
				if (released) released.disabled = true;
				released = undefined;
				return;
			}
			const inner = config.control?.() ?? config.anchor();
			// A radio may be disabled for a reason of its own (an option), and a probe does not need it.
			if (isConstraintControl(inner) && inner.type !== 'radio' && inner.disabled) {
				inner.disabled = false;
				released = inner;
			}
			update();
		});
	};
	// Flushed: from here on Svelte writes the attribute itself.
	$effect(() => {
		if (!disabled.current) released = undefined;
	});
	const submitValue = () => setFormValue(host, config.value());
	(host as FormHost).kernSync = () => {
		flushNow();
		submitValue();
		update();
	};
	$effect(submitValue);

	$effect(() => {
		config.watch?.();
		void disabled.current;
		config.probe?.();
		void typed.field?.problem;
		void typed.field?.value;
		schedule();
	});
	$effect(() =>
		untrack(() => {
			// The element was removed and inserted again, see `disconnectedCallback()`. A value set in between wins.
			const kept = (host as FormHost).kernKept;
			(host as FormHost).kernKept = undefined;
			if (kept && kept.value === (host as { value?: unknown }).value) typed.field?.restore?.(kept.text);
		})
	);
	$effect(() =>
		untrack(() => {
			// Submitted without leaving the field (`requestSubmit()`): the edit counts, and `change` comes before the page's `submit`.
			if (typed.field)
				form = watchForm(
					host,
					() => internals?.form,
					() => typed.field,
					() => (host as FormHost).kernSync?.()
				);
			return () => {
				form?.destroy();
				// From here on there is no text to keep, see `disconnectedCallback()`.
				(host as FormHost).kernTyped = undefined;
			};
		})
	);
	$effect(() => {
		const root = host.shadowRoot;
		const onkeypress = (e: Event) => submitOnEnter(host, e as KeyboardEvent, config.enterSubmits);
		// Typing, and attribute changes on the inner control (forwarded `pattern`, `required` …).
		root?.addEventListener('input', schedule);
		root?.addEventListener('change', schedule);
		root?.addEventListener('keypress', onkeypress);
		host.addEventListener('k-validate', schedule);
		const observer = new MutationObserver(schedule);
		if (root)
			observer.observe(root, {
				attributes: true,
				subtree: true,
				attributeFilter: ['required', 'pattern', 'minlength', 'maxlength', 'min', 'max', 'step', 'type', 'disabled', 'readonly']
			});
		return () => {
			root?.removeEventListener('input', schedule);
			root?.removeEventListener('change', schedule);
			root?.removeEventListener('keypress', onkeypress);
			host.removeEventListener('k-validate', schedule);
			observer.disconnect();
		};
	});
	$effect(() => {
		if (!host.hasAttribute('autofocus')) return;
		queueMicrotask(() => config.anchor()?.focus());
	});
	return {
		get disabled() {
			return disabled.current;
		}
	};
}

/**
 * Puts the value back when the form is reset. The initial value is kept on the host: Svelte builds the component anew
 * when the element is removed and inserted again later, and by then the value is what the user typed.
 */
export function resetWithForm<T>(host: HTMLElement, current: T, restore: (initial: T) => void): void {
	const kept = ((host as FormHost).kernInitial ??= { value: current }) as { value: T };
	$effect(() => {
		const onreset = () => {
			const typed = (host as FormHost).kernTyped?.field;
			typed?.discard();
			restore(kept.value);
			// Once more for the initial value: the field follows a new value only with the next flush.
			typed?.discard();
		};
		host.addEventListener('k-reset', onreset);
		return () => host.removeEventListener('k-reset', onreset);
	});
}

/** First element in the host's shadow root that matches `selector`. */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- callers name the element type they expect
export function inShadow<E extends Element>(host: HTMLElement, selector: string): E | null {
	return host.shadowRoot?.querySelector<E>(selector) ?? null;
}
