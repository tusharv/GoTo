// Config data loaded from centralized JSON file
let config = {};
let customKeywords = {};

async function loadFullConfig() {
	try {
		const response = await fetch(chrome.runtime.getURL('config.json'));
		const baseConfig = await response.json();
		const loadedCustomKeywords = await loadCustomKeywords();
		const { filteredCustom, conflicts } = await resolveAndStoreConflicts(baseConfig, loadedCustomKeywords);

		config = { ...baseConfig, ...filteredCustom };
		customKeywords = filteredCustom;

		console.log('Base config loaded with keys:', Object.keys(baseConfig));
		console.log('Custom keywords loaded:', Object.keys(loadedCustomKeywords));
		console.log('Conflicting keywords:', conflicts.map(c => c.name));
		console.log('Final config loaded with keys:', Object.keys(config));
	} catch (error) {
		console.error('Error loading config:', error);
		try {
			const response = await fetch(chrome.runtime.getURL('config.json'));
			config = await response.json();
			customKeywords = {};
			console.log('Fallback: Base config loaded with keys:', Object.keys(config));
		} catch (fallbackError) {
			console.error('Critical error: Could not load any config', fallbackError);
			config = {};
			customKeywords = {};
		}
	}
	return config;
}

let configLoadPromise = loadFullConfig();

async function ensureConfigReady() {
	try {
		await configLoadPromise;
	} catch {
		configLoadPromise = loadFullConfig();
		await configLoadPromise;
	}
	return config;
}

function isConfigLoaded() {
	return !!config && Object.keys(config).length > 0;
}

async function loadCustomKeywords() {
	try {
		if (!chrome?.storage?.local) {
			console.log('Chrome storage API not available, skipping custom keywords');
			return {};
		}

		const result = await chrome.storage.local.get(['customKeywords']);
		const storedKeywords = result.customKeywords || [];
		const loaded = {};

		storedKeywords.forEach(keyword => {
			loaded[keyword.name] = {
				default: keyword.url,
				search: keyword.searchParam ? keyword.searchParam.replace('{0}', '{0}') : null,
				param: keyword.searchParam ? 'search term' : ''
			};
		});

		console.log('Custom keywords loaded:', Object.keys(loaded));
		return loaded;
	} catch (error) {
		console.error('Error loading custom keywords:', error);
		return {};
	}
}

async function refreshConfig() {
	try {
		console.log('Starting config refresh...');

		const response = await fetch(chrome.runtime.getURL('config.json'));
		const baseConfig = await response.json();
		console.log('Base config loaded with keys:', Object.keys(baseConfig));

		const loadedCustomKeywords = await loadCustomKeywords();
		const { filteredCustom, conflicts } = await resolveAndStoreConflicts(baseConfig, loadedCustomKeywords);

		config = { ...baseConfig, ...filteredCustom };
		customKeywords = filteredCustom;

		console.log('Config refreshed with custom keywords');
		console.log('Final config keys:', Object.keys(config));
		console.log('Custom keywords merged:', Object.keys(customKeywords));
		console.log('Conflicting keywords:', conflicts.map(c => c.name));
	} catch (error) {
		console.error('Error refreshing config:', error);
	}
}

let help = {
	content: 'help',
	description: 'Click here to see available options'
};

chrome.omnibox.onInputEntered.addListener(async (text) => {
	await ensureConfigReady();
	try {
		const newURL = getService(text);
		chrome.tabs.create({ url: newURL });
	} catch (error) {
		console.error('Error in onInputEntered:', error);
		chrome.tabs.create({
			url: 'https://www.google.com/search?q=' + encodeURIComponent(text || '')
		});
	}
});

chrome.omnibox.onInputChanged.addListener(async (text, suggest) => {
	if (!text || text.length <= 1) {
		return;
	}
	await ensureConfigReady();
	try {
		if (isConfigLoaded()) {
			suggest(updateList(text));
		} else {
			suggest([{
				content: text + ' ',
				description: '"' + text + '" - Config loading, please wait...'
			}]);
		}
	} catch (error) {
		console.error('Error in onInputChanged:', error);
		suggest([{
			content: text + ' ',
			description: 'Error occurred - Config loading, please wait...'
		}, help]);
	}
});

function formatSearchReplacement(key, query) {
	const searchUrl = config[key]?.search || '';
	if (searchUrl.includes('unsplash.com/images/')) {
		return query.trim().toLowerCase().replace(/\s+/g, '-');
	}
	return encodeURIComponent(query);
}

function getService(options) {
	if (!options || typeof options !== 'string' || options.trim() === '') {
		return 'https://www.google.com/search?q=';
	}

	const params = options.toLowerCase().trim().split(' ');
	const keyAction = params[0];

	if (!isConfigLoaded()) {
		return 'https://www.google.com/search?q=' + encodeURIComponent(options);
	}

	if (params.length === 1 && Object.prototype.hasOwnProperty.call(config, keyAction)) {
		return config[keyAction].default;
	}
	if (params.length === 2 && Object.prototype.hasOwnProperty.call(config, keyAction) && config[keyAction].search) {
		return config[keyAction].search.replace('{0}', formatSearchReplacement(keyAction, params[1]));
	}
	if (params.length >= 2 && Object.prototype.hasOwnProperty.call(config, keyAction) && config[keyAction].search) {
		const query = params.slice(1).join(' ');
		return config[keyAction].search.replace('{0}', formatSearchReplacement(keyAction, query));
	}

	return 'https://www.google.com/search?q=' + encodeURIComponent(options);
}

function updateList(text = '') {
	const list = [];

	if (!text || typeof text !== 'string' || text.trim() === '') {
		return [help];
	}

	if (!isConfigLoaded()) {
		return [{
			content: text + ' ',
			description: '"' + text + '" - Config loading, please wait...'
		}, help];
	}

	const params = text.toLowerCase().trim().split(' ');
	const keyAction = params[0];

	for (const site in config) {
		if (site.indexOf(keyAction) > -1 || site === keyAction) {
			const desc = site + ' for ' + config[site].default;
			list.push({
				content: site,
				description: desc
			});
		}
	}

	if (list.length === 0) {
		list.push({
			content: text + ' ',
			description: '"' + text + '" not found in GoTo, Press enter to search this in Google'
		}, help);
	}

	return list;
}

async function resolveAndStoreConflicts(baseConfig, loadedCustomKeywords) {
	try {
		const conflicts = [];
		const filteredCustom = { ...loadedCustomKeywords };
		for (const name of Object.keys(loadedCustomKeywords)) {
			if (Object.prototype.hasOwnProperty.call(baseConfig, name)) {
				conflicts.push({
					name,
					defaultUrl: baseConfig[name]?.default ?? '',
					customUrl: loadedCustomKeywords[name]?.default ?? ''
				});
				delete filteredCustom[name];
			}
		}
		if (chrome?.storage?.local) {
			await chrome.storage.local.set({ keywordConflicts: conflicts });
		}
		return { filteredCustom, conflicts };
	} catch (e) {
		console.error('Error resolving conflicts:', e);
		return { filteredCustom: loadedCustomKeywords, conflicts: [] };
	}
}

if (chrome?.storage?.onChanged) {
	chrome.storage.onChanged.addListener((changes, namespace) => {
		if (namespace === 'local' && changes.customKeywords) {
			console.log('Custom keywords changed, refreshing config...');
			refreshConfig();
		}
	});
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
	console.log('Background script received message:', request.action);

	if (request.action === 'refreshConfig') {
		console.log('Manual config refresh requested');
		refreshConfig().then(() => sendResponse({ success: true }));
		return true;
	}

	if (request.action === 'testConfig') {
		ensureConfigReady().then(() => {
			sendResponse({
				success: true,
				configKeys: Object.keys(config),
				customKeywords: Object.keys(customKeywords),
				hasPeer: Object.prototype.hasOwnProperty.call(config, 'peer'),
				peerConfig: config.peer,
				totalConfigKeys: Object.keys(config).length
			});
		});
		return true;
	}

	return false;
});