import { writable, derived, get } from 'svelte/store';

/** @typedef {'en' | 'zh' | 'ja'} Locale */

export const LOCALE_LABELS = {
	en: 'EN',
	zh: '中',
	ja: '日'
};

const STORAGE_KEY = 'elton-site-lang';

/** @type {Record<Locale, Record<string, string>>} */
const DICT = {
	en: {
		welcome: 'Welcome to my home!',
		welcomeBody:
			"Hello! I'm Elton, a struggling founder. This website centralizes my software, music and essays.",
		softwareApps: 'apps',
		videoEssays: 'essays',
		emailUpdates: 'Get updates',
		actionsDesc: 'Put to-do lists on the calendar. Fully using since 2024.',
		actionsStatus: '2022 – current',
		visit: 'Visit',
		readMore: 'Read more', ready: 'Ready',
		blackboardsDesc:
			'Previously explain.mit.edu — ~800 students/teachers across ~10 MIT classes during COVID-19.',
		blackboardsStatus: '2018 (under rework) – current',
		zetteldrawDesc: 'notebook for jotting down ideas first, and worrying about organization later',
		zetteldrawStatus: '2026 (in private testing) – current',
		zenDesc: 'A calmer, less interruptive messaging system.',
		zenStatus: '2024 (in development)',
		sayonaraDesc: 'A move-out sale site you can share as a URL. Also for others to use.',
		sayonaraStatus: '2026 – current',
		comingSoon: 'coming soon',
		placesLived: 'Places lived',
		musicPlayer: 'Music player',
		play: 'Play',
		pause: 'Pause',
		recordings: 'Recordings',
		myPlaying: 'my playing',
		bachComingSoon: 'Coming soon',
		bachComingSoonTitle: 'Bach — coming soon',
		modeUpdates: 'On every major update',
		modeDigest: 'A summary every ~3 months',
		email: 'Email',
		subscribe: 'Confirm',
		sending: 'Sending…',
		subscribed: 'Subscribed',
		onTheList: 'You’re on the list.',
		invalidEmail: 'That email doesn’t look right.',
		somethingWrong: 'Something went wrong. Try again in a bit.',
		couldntReach: 'Couldn’t reach the server. Check your connection and try again.',
		notConfigured:
			'Email isn’t configured yet. Set RESEND_API_KEY and SUBSCRIBE_NOTIFY_TO on the host.',
		backHome: '← Home',
		subscribeTitle: 'Email updates',
		subscribeSub:
			'Major updates, or a summary every ~3 months. Change your mind later by writing me.',
		contactSocial: 'Contact and social links',
		language: 'Language'
	},
	zh: {
		welcome: '歡迎來到我的主頁！',
		welcomeBody:
			'你好！我是 Elton，一個拼命存活的 startup founder。這個網站集中了我的軟體、音樂和隨筆。',
		softwareApps: '應用',
		videoEssays: '隨筆',
		emailUpdates: '取得更新',
		actionsDesc: '把待辦事項放進行事曆。2024 年起一直在用。',
		actionsStatus: '2022 – 至今',
		visit: '前往',
		readMore: '閱讀全文', ready: '可用',
		blackboardsDesc:
			'前身 explain.mit.edu — COVID-19 期間約 800 名學生/教師、約 10 門 MIT 課程使用。',
		blackboardsStatus: '2018（重製中）– 至今',
		zetteldrawDesc: '先隨手記下想法，整理以後再說的筆記本',
		zetteldrawStatus: '2026（私下測試中）– 至今',
		zenDesc: '更安靜、少打斷的訊息系統。',
		zenStatus: '2024（開發中）',
		sayonaraDesc: '可以把搬家出清做成網址分享的網站。其他人也可用。',
		sayonaraStatus: '2026 – 至今',
		comingSoon: '即將推出',
		placesLived: '曾住過的地方',
		musicPlayer: '音樂播放器',
		play: '播放',
		pause: '暫停',
		recordings: '錄音',
		myPlaying: '我的演奏',
		bachComingSoon: '即將推出',
		bachComingSoonTitle: '巴赫 — 即將推出',
		modeUpdates: '每次重大更新時',
		modeDigest: '大約每三個月一份摘要',
		email: '電子郵件',
		subscribe: '確認',
		sending: '傳送中…',
		subscribed: '已訂閱',
		onTheList: '已加入名單。',
		invalidEmail: '這個電子郵件看起來不太對。',
		somethingWrong: '出了點問題，請稍後再試。',
		couldntReach: '連不上伺服器，請檢查網路後再試。',
		notConfigured: '電子郵件尚未設定。請在主機上設定 RESEND_API_KEY 和 SUBSCRIBE_NOTIFY_TO。',
		backHome: '← 首頁',
		subscribeTitle: '電子郵件更新',
		subscribeSub: '重大更新，或大約每三個月一份摘要。之後想更改，寫信給我就好。',
		contactSocial: '聯絡與社群連結',
		language: '語言'
	},
	ja: {
		welcome: '私のホームへようこそ！',
		welcomeBody:
			'こんにちは！もがきながら頑張っている創業者の Elton です。このサイトには、私のソフトウェア、音楽、エッセイをまとめています。',
		softwareApps: 'アプリ',
		videoEssays: 'エッセイ',
		emailUpdates: '更新を受け取る',
		actionsDesc: 'ToDoをカレンダーに。2024年からずっと使っています。',
		actionsStatus: '2022 – 現在',
		visit: '開く',
		readMore: '続きを読む', ready: '利用可',
		blackboardsDesc:
			'旧 explain.mit.edu — COVID-19期に約800人の学生/教師、約10のMIT授業で利用。',
		blackboardsStatus: '2018（再構築中）– 現在',
		zetteldrawDesc: 'まず考えを書き、整理は後回しにするためのノート',
		zetteldrawStatus: '2026（非公開テスト中）– 現在',
		zenDesc: 'より静かで、割り込みの少ないメッセージシステム。',
		zenStatus: '2024（開発中）',
		sayonaraDesc: '引っ越しセールをURLで共有できるサイト。他の人にも使えます。',
		sayonaraStatus: '2026 – 現在',
		comingSoon: '近日公開',
		placesLived: '住んだ場所',
		musicPlayer: 'ミュージックプレーヤー',
		play: '再生',
		pause: '一時停止',
		recordings: '録音',
		myPlaying: '自分の演奏',
		bachComingSoon: '近日公開',
		bachComingSoonTitle: 'バッハ — 近日公開',
		modeUpdates: '大きな更新のたび',
		modeDigest: 'だいたい3か月ごとのまとめ',
		email: 'メール',
		subscribe: '確認',
		sending: '送信中…',
		subscribed: '登録済み',
		onTheList: 'リストに追加しました。',
		invalidEmail: 'メールアドレスが正しくないようです。',
		somethingWrong: '問題が発生しました。しばらくしてから再度お試しください。',
		couldntReach: 'サーバーに接続できません。接続を確認してもう一度お試しください。',
		notConfigured:
			'メールは未設定です。ホストで RESEND_API_KEY と SUBSCRIBE_NOTIFY_TO を設定してください。',
		backHome: '← ホーム',
		subscribeTitle: 'メール更新',
		subscribeSub:
			'大きな更新、またはだいたい3か月ごとのまとめ。あとから変更したくなったら、メールください。',
		contactSocial: '連絡先とソーシャル',
		language: '言語'
	}
};

/** @type {import('svelte/store').Writable<Locale>} */
export const locale = writable('en');

/** @type {import('svelte/store').Writable<Locale[]>} */
export const offeredLocales = writable(/** @type {Locale[]} */ (['en']));

export const messages = derived(locale, ($locale) => DICT[$locale] || DICT.en);

/** @returns {Locale | null} */
export function detectSecondaryLocale() {
	if (typeof navigator === 'undefined') return null;
	const primary = (navigator.languages && navigator.languages[0]) || navigator.language || '';
	const tag = String(primary).toLowerCase();
	if (tag.startsWith('zh')) return 'zh';
	if (tag.startsWith('ja')) return 'ja';
	return null;
}

/** Call once in the browser (e.g. WelcomeSplash onMount). */
export function initLocale() {
	if (typeof window === 'undefined') return;

	const secondary = detectSecondaryLocale();
	/** @type {Locale[]} */
	const offered = secondary ? ['en', secondary] : ['en'];
	offeredLocales.set(offered);

	let saved = null;
	try {
		saved = localStorage.getItem(STORAGE_KEY);
	} catch (e) {
		/* ignore */
	}

	if (saved && offered.includes(/** @type {Locale} */ (saved))) {
		locale.set(/** @type {Locale} */ (saved));
	} else {
		locale.set(secondary || 'en');
	}
}

/** @param {Locale} next */
export function setLocale(next) {
	const offered = get(offeredLocales);
	if (!offered.includes(next)) return;
	locale.set(next);
	try {
		localStorage.setItem(STORAGE_KEY, next);
	} catch (e) {
		/* ignore */
	}
}
