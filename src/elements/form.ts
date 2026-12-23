import type { TypedTextHost } from '../lib/components/typed-text.svelte.js';

/** A form-associated kern host: `formAssociated()` attaches the internals in its constructor. */
export interface FormHost extends HTMLElement {
	internals?: ElementInternals | undefined;
	/** Message set with `setCustomValidity()`; '' when none. */
	kernCustomValidity?: string | undefined;
	/** Set by `formControl()`: applies pending prop changes and updates the form value and the validity now. */
	kernSync?: (() => void) | undefined;
	/** Set by `disabledState()`: takes the new state of `:disabled` (own attribute or a disabled <fieldset> around the element). */
	kernDisabled?: ((disabled: boolean) => void) | undefined;
	/** Set by `resetWithForm()`: the value of the first mount, which a form reset restores. */
	kernInitial?: { value: unknown } | undefined;
	/** Set by `formControl()`: the text field whose text the value may not hold (date, colour, number). */
	kernTyped?: TypedTextHost | undefined;
	/** Typed text of a removed element, and the value next to it; `formControl()` puts it back. */
	kernKept?: { text: string; value: unknown } | undefined;
}

/** Props the user changes. Those that are not reflected would be lost when the element is removed and inserted again. */
const USER_PROPS = ['value', 'checked', 'indeterminate'] as const;

/**
 * Makes a Svelte custom element take part in <form>: value, reset, validity. The host gets the
 * same validation API as a native control (`form`, `validity`, `checkValidity()` …); the wrapper
 * fills in the validity with `formControl()` from control.svelte.ts.
 */
export function formAssociated(Base: typeof HTMLElement) {
	return class extends Base implements FormHost {
		static formAssociated = true;
		internals: ElementInternals;
		kernCustomValidity = '';
		// Assigned later by `formControl()`; `declare` emits no field, so nothing resets it.
		declare kernSync?: (() => void) | undefined;
		declare kernDisabled?: ((disabled: boolean) => void) | undefined;
		declare kernInitial?: { value: unknown } | undefined;
		declare kernTyped?: TypedTextHost | undefined;
		declare kernKept?: { text: string; value: unknown } | undefined;
		constructor() {
			super();
			this.internals = this.attachInternals();
		}
		/** The browser calls it whenever `:disabled` changes for the element, whatever the cause (#253). */
		formDisabledCallback(disabled: boolean) {
			this.kernDisabled?.(disabled);
		}
		formResetCallback() {
			this.dispatchEvent(new CustomEvent('k-reset'));
			// `form.reset()` may be followed by a submit in the same task.
			this.kernSync?.();
		}
		/**
		 * Svelte destroys the component of a removed element and builds it from the props the page set, not from what the
		 * user entered since. Setting a prop to its current value hands the entry over.
		 */
		disconnectedCallback() {
			const props = this as Partial<Record<(typeof USER_PROPS)[number], unknown>>;
			for (const prop of USER_PROPS) {
				const current = props[prop];
				if (current !== undefined) props[prop] = current;
			}
			// Not mounted (inserted and moved on in one task): what was kept before still counts.
			if (this.kernTyped) {
				const text = this.kernTyped.field?.text;
				this.kernKept = text === undefined ? undefined : { text, value: props.value };
			}
			(Base.prototype as { disconnectedCallback?: () => void }).disconnectedCallback?.call(this);
		}
		get form(): HTMLFormElement | null {
			return this.internals.form;
		}
		/**
		 * Native `form` is read-only; the attribute names the owner by id. A framework that sets props
		 * (React 19 sets `form="id"` as a property because the element has one) would throw on a getter without setter.
		 */
		set form(owner: HTMLFormElement | string | null | undefined) {
			const id = owner instanceof HTMLFormElement ? owner.id : owner;
			if (!id) this.removeAttribute('form');
			else this.setAttribute('form', id);
		}
		get labels(): NodeList {
			return this.internals.labels;
		}
		// Reads through the element are current even right after `el.value = …` in the same task.
		get validity(): ValidityState {
			this.kernSync?.();
			return this.internals.validity;
		}
		get validationMessage(): string {
			this.kernSync?.();
			return this.internals.validationMessage;
		}
		get willValidate(): boolean {
			return this.internals.willValidate;
		}
		checkValidity(): boolean {
			this.kernSync?.();
			return this.internals.checkValidity();
		}
		reportValidity(): boolean {
			this.kernSync?.();
			return this.internals.reportValidity();
		}
		/** Like the native method: a non-empty message makes the element invalid (`customError`). */
		setCustomValidity(message: string): void {
			// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-conversion -- plain-JS callers may pass anything, like the native method
			this.kernCustomValidity = String(message ?? '');
			this.dispatchEvent(new CustomEvent('k-validate'));
		}
	};
}

/**
 * Sets the form value of the host element, if it is form-associated. The state (what the browser stores to restore the
 * field after a navigation) is `null`: kern does not restore it, and a password or code should not be stored.
 */
export function setFormValue(host: HTMLElement, value: string | FormData | null) {
	(host as FormHost).internals?.setFormValue(value, null);
}

/**
 * Dispatches a bubbling, composed event from the host element. With `cancelable`, returns false
 * when a listener called `preventDefault()`. A form element updates its form value and validity first (they
 * otherwise follow with the next flush): a listener may read `FormData` or submit the form at once (#248).
 */
export function emit(host: HTMLElement, type: string, detail?: unknown, cancelable = false): boolean {
	(host as FormHost).kernSync?.();
	return host.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true, cancelable }));
}

/** True when the host has light-DOM children assigned to the named slot. */
export function hasSlot(host: HTMLElement, name: string) {
	return !!host.querySelector(`:scope > [slot="${name}"]`);
}
