const input = document.getElementById('base');
const status = document.getElementById('status');

function load() {
  try {
    chrome.storage.sync.get(['clipperAppBase'], (data) => {
      input.value = data.clipperAppBase || '';
    });
  } catch (_) {
    input.value = '';
  }
}

document.getElementById('save').addEventListener('click', () => {
  const value = (input.value || '').trim().replace(/\/$/, '');
  if (value && !/^https?:\/\//i.test(value)) {
    status.textContent = 'URL must start with http:// or https://';
    return;
  }

  chrome.storage.sync.set({ clipperAppBase: value }, () => {
    status.textContent = value ? `Saved: ${value}` : 'Cleared — using automatic defaults.';
  });
});

load();
