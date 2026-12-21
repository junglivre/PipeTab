// Settings kept in localStorage. Keys from before the rename (meet123.*) are still read,
// so nothing is lost on the first visit after updating.

const PREFIX = 'pipetab.';
const LEGACY_PREFIX = 'meet123.';

export function loadSetting(name: string): string | null {
	try {
		return localStorage.getItem(PREFIX + name) ?? localStorage.getItem(LEGACY_PREFIX + name);
	} catch {
		return null;
	}
}

export function saveSetting(name: string, value: string) {
	try {
		localStorage.setItem(PREFIX + name, value);
	} catch {
		// Private mode or storage disabled: the value lasts for this visit only.
	}
}
