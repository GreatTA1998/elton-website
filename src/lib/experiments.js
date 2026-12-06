/**
 * TEMP discoverability A/B scaffold — delete this file, ExperimentsPanel.svelte,
 * expSurfaces.css, and every `// TEMP experiments` hook when the test is done.
 */
import { writable, get } from 'svelte/store';
import { ALBUM_IDS, nowPlaying } from './nowPlaying.js';

/** @typedef {{ id: string, key: string, label: string, hint: string }} FlagDef */
/** @typedef {{ id: string, key: string, label: string, min: number, max: number, step: number, def: number }} SliderDef */

/** Winners default-on. Rev clears stale LS. */
export const DEFAULT_ON = new Set(['defaultSecond', 'overlap', 'essayLayout']);
const WINNERS_REV_KEY = 'elton-exp-winners-rev';
const WINNERS_REV = '6';
const LEGACY_ESSAY_DATE_KEY = 'elton-exp-essay-date';
const LEGACY_ESSAY_DESC_KEY = 'elton-exp-essay-desc-mode';
/** Keys of experiments removed from the app; always cleared on migration. */
const REMOVED_KEYS = [
	'elton-exp-blur',
	'elton-exp-dock-selected',
	'elton-exp-color-theme',
	'elton-exp-text-read',
	'elton-exp-palette-border'
];

/** @type {FlagDef[]} */
export const FLAG_DEFS = [
	{ id: 'defaultSecond', key: 'elton-exp-default-second', label: 'Default select second', hint: 'Winner — 2nd album / app' },
	{ id: 'overlap', key: 'elton-exp-overlap', label: 'Tilted dock', hint: 'Winner — overlap + tilt' },
	{ id: 'essayLayout', key: 'elton-exp-essay-layout', label: 'Essay Title+copy pair', hint: 'Winner — Reading size + date' },
	{ id: 'essayThumbs', key: 'elton-exp-essay-thumbs', label: 'Essay thumbs', hint: 'TEMP — show media (off by default)' }
];

/** @type {SliderDef[]} */
export const OVERLAP_SLIDERS = [
	{ id: 'overlapV', key: 'elton-exp-v', label: 'Vertical overlap', min: 0, max: 25, step: 1, def: 15 },
	{ id: 'overlapH', key: 'elton-exp-h', label: 'Horizontal nudge', min: 0, max: 20, step: 1, def: 4 },
	{ id: 'tiltDeg', key: 'elton-exp-tilt', label: 'Tilt degree', min: 0, max: 12, step: 1, def: 2 },
	{ id: 'baseScale', key: 'elton-exp-scale', label: 'Base scale', min: 85, max: 110, step: 1, def: 100 },
	{ id: 'activeScale', key: 'elton-exp-active', label: 'Active scale', min: 105, max: 120, step: 1, def: 110 }
];

const PANEL_KEY = 'elton-exp-panel-open';
const LEGACY_PRESET_KEY = 'elton-exp-preset';
const LEGACY_ESSAY_MODE_KEY = 'elton-exp-essay-mode';

function migrateWinnersRev() {
	try {
		if (typeof localStorage === 'undefined' || localStorage.getItem(WINNERS_REV_KEY) === WINNERS_REV) return;
		for (const def of FLAG_DEFS) localStorage.removeItem(def.key);
		for (const def of OVERLAP_SLIDERS) localStorage.removeItem(def.key);
		for (const key of REMOVED_KEYS) localStorage.removeItem(key);
		localStorage.removeItem(LEGACY_PRESET_KEY);
		localStorage.removeItem(LEGACY_ESSAY_MODE_KEY);
		localStorage.removeItem(LEGACY_ESSAY_DESC_KEY);
		localStorage.removeItem(LEGACY_ESSAY_DATE_KEY);
		localStorage.setItem(WINNERS_REV_KEY, WINNERS_REV);
	} catch {
		/* ignore */
	}
}

/** @param {string} key @param {boolean} fallback */
function readFlag(key, fallback) {
	try {
		if (typeof localStorage === 'undefined') return fallback;
		const raw = localStorage.getItem(key);
		if (raw === '1') return true;
		if (raw === '0') return false;
	} catch {
		/* ignore */
	}
	return fallback;
}

/** @returns {Record<string, boolean | string | number>} */
function readAll() {
	migrateWinnersRev();
	/** @type {Record<string, boolean | string | number>} */
	const state = {};
	for (const def of FLAG_DEFS) state[def.id] = readFlag(def.key, DEFAULT_ON.has(def.id));
	for (const def of OVERLAP_SLIDERS) {
		state[def.id] = def.def;
		try {
			if (typeof localStorage === 'undefined') continue;
			const raw = localStorage.getItem(def.key);
			if (raw == null) continue;
			const n = Number(raw);
			if (Number.isFinite(n)) state[def.id] = Math.min(def.max, Math.max(def.min, n));
		} catch {
			/* ignore */
		}
	}
	return state;
}

/** @param {string} key @param {boolean} on @param {boolean} [defaultOn] */
function writeFlag(key, on, defaultOn = false) {
	try {
		if (typeof localStorage === 'undefined') return;
		if (on) {
			if (defaultOn) localStorage.removeItem(key);
			else localStorage.setItem(key, '1');
		} else if (defaultOn) localStorage.setItem(key, '0');
		else localStorage.removeItem(key);
	} catch {
		/* ignore */
	}
}

/** @type {Map<string, number>} */
const pendingNums = new Map();
let writeNumRaf = 0;

function flushNums() {
	writeNumRaf = 0;
	if (typeof localStorage === 'undefined') return pendingNums.clear();
	for (const [k, v] of pendingNums) {
		try {
			localStorage.setItem(k, String(v));
		} catch {
			/* ignore */
		}
	}
	pendingNums.clear();
}

/** @param {string} key @param {number} value */
function writeNum(key, value) {
	pendingNums.set(key, value);
	if (typeof requestAnimationFrame === 'undefined') return flushNums();
	if (!writeNumRaf) writeNumRaf = requestAnimationFrame(flushNums);
}

const initial = readAll();
export const experiments = writable(initial);
export const panelOpen = writable(true);
export const defaultSecondApply = writable(!!initial.defaultSecond);

/** @param {boolean} on */
function syncAlbum(on) {
	const id = on ? ALBUM_IDS[1] : ALBUM_IDS[0];
	nowPlaying.update((prev) => {
		if (!prev || prev.id === id) return prev;
		return { id, autoplay: false, nonce: (prev.nonce || 0) + 1 };
	});
}

if (typeof window !== 'undefined' && initial.defaultSecond) {
	nowPlaying.set({ id: ALBUM_IDS[1], autoplay: false, nonce: 0 });
}

export function hydrateExperiments() {
	const flags = readAll();
	experiments.set(flags);
	syncAlbum(!!flags.defaultSecond);
	defaultSecondApply.set(!!flags.defaultSecond);
	try {
		if (typeof localStorage === 'undefined') return;
		const raw = localStorage.getItem(PANEL_KEY);
		if (raw === '0') panelOpen.set(false);
		else if (raw === '1') panelOpen.set(true);
	} catch {
		/* ignore */
	}
}

/** @param {string} id @param {boolean} on */
export function setExperiment(id, on) {
	const def = FLAG_DEFS.find((d) => d.id === id);
	if (!def) return;
	writeFlag(def.key, on, DEFAULT_ON.has(id));
	experiments.update((prev) => ({ ...prev, [id]: on }));
	if (id === 'defaultSecond') {
		syncAlbum(on);
		defaultSecondApply.set(on);
	}
}

/** @param {string} id */
export function toggleExperiment(id) {
	setExperiment(id, !get(experiments)[id]);
}

/** @param {Record<string, boolean | string | number>} e */
export function needsSurfaceStyle(e) {
	return !!e.overlap;
}

/** @param {string} id @param {number} value */
export function setSlider(id, value) {
	const def = OVERLAP_SLIDERS.find((d) => d.id === id);
	if (!def) return;
	const n = Math.min(def.max, Math.max(def.min, Number(value)));
	if (!Number.isFinite(n)) return;
	writeNum(def.key, n);
	experiments.update((prev) => ({ ...prev, [id]: n }));
}

/** @param {boolean} open */
export function setPanelOpen(open) {
	panelOpen.set(!!open);
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(PANEL_KEY, open ? '1' : '0');
	} catch {
		/* ignore */
	}
}

/** @param {Record<string, boolean | string | number>} e */
export function overlapStyle(e) {
	let lift = 0;
	let nudge = 0;
	let tilt = 0;
	if (e.overlap) {
		lift += (Number(e.overlapV) || 0) * 1.1;
		nudge = -Math.max(Number(e.overlapH) || 0, 1);
		tilt = Math.min(12, Math.max(0, Number(e.tiltDeg) || 0));
	}
	return [
		`--exp-lift:${lift / 10}px`,
		`--exp-nudge:${nudge / 10}px`,
		`--exp-tilt:${tilt}deg`,
		`--exp-s:${(Number(e.baseScale) || 100) / 100}`,
		`--exp-a:${(Number(e.activeScale) || 110) / 100}`
	].join(';');
}
