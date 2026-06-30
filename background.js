import * as twentyAPI from './api/twenty.js';

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'SAVE_TO_TWENTY') {
    handleSaveToTwenty(request.payload)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    
    // Return true to indicate we wish to send a response asynchronously
    return true; 
  }
});

async function handleSaveToTwenty(payload) {
  // 1. Get API Key and URL from storage
  const result = await chrome.storage.local.get(['twentyApiKey', 'twentyApiUrl']);
  const apiKey = result.twentyApiKey;
  let apiUrl = result.twentyApiUrl || 'https://api.twenty.com';

  if (!apiKey) {
    throw new Error('Twenty CRM API key is not set. Please configure it in the extension popup.');
  }

  // Ensure apiUrl doesn't end with a slash
  apiUrl = apiUrl.replace(/\/$/, '');

  // 2. Search for existing contact by email (if email exists)
  let existingContact = null;
  if (payload.email) {
    existingContact = await twentyAPI.searchContactByEmail(apiUrl, apiKey, payload.email);
  }

  // 3. Update or Create
  if (existingContact) {
    return await twentyAPI.updateContact(apiUrl, apiKey, existingContact.id, payload);
  } else {
    return await twentyAPI.createContact(apiUrl, apiKey, payload);
  }
}
