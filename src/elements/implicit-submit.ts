/*
 * Enter in a one-line text field of a kern element submits the form, as in a native field (#249). The real <input> sits
 * in a shadow root and has no form owner, so the browser does not do it. The rules are those of the HTML standard
 * ("implicit submission"): the first submit button of the form is clicked; is it disabled, nothing happens; without one
 * the form submits only when it has a single text field.
 */
import type { FormHost } from './form.js';

/** The input types that "block implicit submission" in the HTML standard: everything the user types on one line. */
const TEXT_TYPES = ['text', 'search', 'tel', 'url', 'email', 'password', 'date', 'month', 'week', 'time', 'datetime-local', 'number'];

/** An element that may belong to a form: native controls and form-associated custom elements have these. */
type Candidate = HTMLElement & { readonly form?: unknown; readonly type?: unknown };

function isTextField(el: Candidate): boolean {
	return el.localName === 'input' && TEXT_TYPES.includes(el.type as string);
}

/** A native text field, or a kern element around one (the six boxes of a <k-pin-input> are one field). */
function hasTextField(el: Candidate): boolean {
	return isTextField(el) || Array.from(el.shadowRoot?.querySelectorAll('input') ?? []).some(isTextField);
}

/** What to click when `el` is a submit button. A <k-button> with `href` is a link and renders no <button>. */
function submitButton(el: Candidate): HTMLElement | null {
	if (el.localName === 'k-button') return el.type === 'submit' ? (el.shadowRoot?.querySelector('button') ?? null) : null;
	const native =
		el.localName === 'button' ? el.type === 'submit' : el.localName === 'input' && (el.type === 'submit' || el.type === 'image');
	return native ? el : null;
}

function implicitSubmit(form: HTMLFormElement): void {
	let fields = 0;
	// Not `form.elements`: it leaves out <input type="image">, and a control named "elements" shadows it.
	// Through the prototype: a form control named like the method shadows it on the form.
	for (const el of (Node.prototype.getRootNode.call(form) as ParentNode & Node).querySelectorAll<Candidate>('*')) {
		if (el.form !== form) continue;
		const button = submitButton(el);
		if (button) {
			// `:disabled` also covers a <k-button> in a disabled <fieldset>; click() on a disabled button does nothing.
			if (!el.matches(':disabled')) button.click();
			return;
		}
		if (hasTextField(el)) fields++;
	}
	if (fields === 1) HTMLFormElement.prototype.requestSubmit.call(form);
}

/**
 * `keypress` listener for the shadow root of a form element. The browser fires `keypress` only when the `keydown` was
 * neither cancelled (by the page, or by a component that gives Enter a meaning) nor part of an IME composition, which
 * is why it ties its own implicit submission to it. The submit waits for the end of the event: by then every listener
 * had its chance to cancel, and the browser has fired the `change` of a pending edit.
 *
 * Stricter than a native field: the key repeat of a held Enter is ignored. The first press may choose an option or add a
 * tag, and the repeat would then submit the half-filled form.
 *
 * `checkboxes`: also from the checkboxes of the element (<k-toggle-group>), which browsers treat the same way.
 */
export function submitOnEnter(host: FormHost, e: KeyboardEvent, checkboxes = false): void {
	if (e.key !== 'Enter' || e.isComposing || e.repeat || e.ctrlKey || e.metaKey) return;
	const field = e.target as Candidate;
	// Slotted content is not in the shadow root and submits on its own.
	if (!(isTextField(field) || (checkboxes && field.type === 'checkbox')) || field.getRootNode() !== host.shadowRoot) return;
	setTimeout(() => {
		const form = host.internals?.form;
		// In a disabled <fieldset> the inner field can still have the focus; a native one could not.
		if (form && !e.defaultPrevented && !host.matches(':disabled')) implicitSubmit(form);
	});
}
