import { useState } from 'react';
import { handled, useCommits } from '../harness';

/** What the page makes of a code: "1111" is refused (cleared), "2222" replaced by another full code, the rest is kept. */
function accept(code: string): string {
	return code === '1111' ? '' : code === '2222' ? '3333' : code;
}

/** Controlled one-time codes (#254) in a fieldset that React disables (#253). */
export function Codes() {
	const [pin, setPin] = useState('');
	const [code, setCode] = useState('');
	const [busy, setBusy] = useState(false);
	useCommits('codes');
	return (
		<>
			<fieldset disabled={busy}>
				<k-pin-input
					id="pin"
					label="PIN"
					length={4}
					value={pin}
					onchange={(e) => {
						handled('pin', e.type, e.detail);
						setPin(accept(e.detail));
					}}
					oncomplete={(e) => handled('pin', e.type, e.detail)}
				/>
				<k-code-field
					id="code"
					label="Code"
					length={4}
					value={code}
					onchange={(e) => {
						handled('code', e.type, e.detail);
						setCode(accept(e.detail));
					}}
					oncomplete={(e) => handled('code', e.type, e.detail)}
				/>
				<k-input id="locked" label="Locked" disabled />
			</fieldset>
			<button id="busy" type="button" onClick={() => setBusy((b) => !b)}>
				Busy
			</button>
			<output id="codes">{JSON.stringify({ pin, code })}</output>
		</>
	);
}
