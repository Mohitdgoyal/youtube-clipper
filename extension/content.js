/**
 * App origin resolution:
 * 1) chrome.storage.sync.clipperAppBase (set via extension options)
 * 2) http://localhost:3000 in development (default for unpacked extension)
 * 3) https://clippa.in otherwise
 */
let cachedStorageBase = null;
let storageReady = Promise.resolve();

try {
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
        storageReady = new Promise((resolve) => {
            chrome.storage.sync.get(['clipperAppBase'], (data) => {
                if (data?.clipperAppBase && /^https?:\/\//i.test(data.clipperAppBase)) {
                    cachedStorageBase = data.clipperAppBase.replace(/\/$/, '');
                }
                resolve();
            });
        });
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area !== 'sync' || !changes.clipperAppBase) return;
            const next = changes.clipperAppBase.newValue;
            cachedStorageBase = next && /^https?:\/\//i.test(next) ? String(next).replace(/\/$/, '') : null;
        });
    }
} catch (_) { /* ignore */ }

function getDefaultAppBase() {
    try {
        if (typeof chrome !== 'undefined' && chrome.runtime?.getManifest) {
            const manifest = chrome.runtime.getManifest();
            if (!manifest.update_url) {
                return 'http://localhost:3000';
            }
        }
    } catch (_) {
        /* ignore */
    }

    return 'https://clippa.in';
}

function getAppBase() {
    if (cachedStorageBase) return cachedStorageBase;
    return getDefaultAppBase();
}

function findActionsRow() {
    return (
        document.querySelector('#top-level-buttons-computed') ||
        document.querySelector('ytd-menu-renderer #top-level-buttons-computed') ||
        document.querySelector('#actions #top-level-buttons-computed') ||
        document.querySelector('#actions')
    );
}

function addClipButton() {
    if (document.getElementById('clipper-btn')) return;

    const targetRow = findActionsRow();
    if (!targetRow) return;

    const btn = document.createElement('button');
    btn.id = 'clipper-btn';
    btn.innerText = '✂️ Clip';
    btn.onclick = async () => {
        await storageReady;
        const videoUrl = window.location.href;
        const targetUrl = `${getAppBase()}?url=${encodeURIComponent(videoUrl)}`;
        window.open(targetUrl, '_blank');
    };

    targetRow.insertBefore(btn, targetRow.firstChild);
}

let currentObserver = null;

function attachObserver() {
    if (currentObserver) {
        currentObserver.disconnect();
        currentObserver = null;
    }
    const target = findActionsRow() || document.querySelector('#content') || document.body;
    if (!target || target.dataset.clipperObserved === '1') return;
    target.dataset.clipperObserved = '1';

    let scheduled = false;
    const observer = new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;
        setTimeout(() => {
            scheduled = false;
            addClipButton();
            // Re-scope if actions row appeared later
            if (!findActionsRow()?.dataset?.clipperObserved) {
                target.dataset.clipperObserved = '';
                observer.disconnect();
                if (currentObserver === observer) {
                    currentObserver = null;
                }
                attachObserver();
            }
        }, 500);
    });

    currentObserver = observer;
    currentObserver.observe(target, { childList: true, subtree: true });
}

addClipButton();
attachObserver();

window.addEventListener('yt-navigate-finish', () => {
    addClipButton();
    attachObserver();
});
