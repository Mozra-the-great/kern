import { useState } from 'react';
import type { KNumberInputElement } from '@mozra-the-great/kern/elements';
import { handled } from '../harness';

/** A number field controlled on every key (#260): React writes back what the element reports, and other values on its own. */
export function Numbers() {
	const [amount, setAmount] = useState<number | null>(7);
	const [locked, setLocked] = useState(false);
	return (
		<>
			<k-number-input
				id="amount"
				label="Amount"
				locale="en"
				readonly={locked}
				value={amount}
				oninput={(e) => setAmount((e.currentTarget as KNumberInputElement).value ?? null)}
				onchange={(e) => {
					handled('amount', e.type, e.detail);
					setAmount(e.detail);
				}}
			/>
			<button id="three" type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setAmount(3)}>
				Three
			</button>
			<button id="lock" type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setLocked(true)}>
				Lock
			</button>
			<output id="amount-state">{JSON.stringify(amount)}</output>
		</>
	);
}
