document.addEventListener('DOMContentLoaded', () => {
  const apiUrlInput = document.getElementById('apiUrl');
  const apiKeyInput = document.getElementById('apiKey');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');

  // Load existing settings
  chrome.storage.local.get(['twentyApiKey', 'twentyApiUrl'], (result) => {
    if (result.twentyApiUrl) apiUrlInput.value = result.twentyApiUrl;
    if (result.twentyApiKey) apiKeyInput.value = result.twentyApiKey;
  });

  // Save settings
  saveBtn.addEventListener('click', () => {
    const apiUrl = apiUrlInput.value.trim() || 'https://api.twenty.com';
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      showStatus('API Key is required!', 'error');
      return;
    }

    chrome.storage.local.set({
      twentyApiUrl: apiUrl,
      twentyApiKey: apiKey
    }, () => {
      showStatus('Settings saved successfully!', 'success');
      // Hide status after a few seconds
      setTimeout(() => {
        statusDiv.textContent = '';
        statusDiv.className = '';
      }, 3000);
    });
  });

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = type;
  }
});
