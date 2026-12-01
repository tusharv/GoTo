/* exported DEFAULT_UNSPLASH_QUERIES, getUnsplashQueriesFromStorage, pickRandomUnsplashQuery */

const DEFAULT_UNSPLASH_QUERIES = [
	'nature',
	'animals',
	'travel',
	'technology',
	'architecture',
	'minimalist',
	'abstract',
	'textures',
	'wallpapers',
	'ocean',
	'city'
];

const UNSPLASH_QUERIES_STORAGE_KEY = 'unsplashQueries';

function getUnsplashQueriesFromStorage() {
	try {
		const stored = localStorage.getItem(UNSPLASH_QUERIES_STORAGE_KEY);
		if (stored) {
			const parsed = JSON.parse(stored);
			if (Array.isArray(parsed) && parsed.length > 0) {
				return parsed.map(q => String(q).trim().toLowerCase()).filter(Boolean);
			}
		}
	} catch (e) {
		console.error('Error reading Unsplash queries:', e);
	}
	return [...DEFAULT_UNSPLASH_QUERIES];
}

function pickRandomUnsplashQuery(excludeQuery) {
	const queries = getUnsplashQueriesFromStorage();
	if (queries.length === 0) {
		return DEFAULT_UNSPLASH_QUERIES[0];
	}
	if (queries.length === 1) {
		return queries[0];
	}
	const exclude = excludeQuery ? String(excludeQuery).trim().toLowerCase() : '';
	let picked = queries[Math.floor(Math.random() * queries.length)];
	let attempts = 0;
	while (exclude && picked === exclude && attempts < 8) {
		picked = queries[Math.floor(Math.random() * queries.length)];
		attempts += 1;
	}
	return picked;
}