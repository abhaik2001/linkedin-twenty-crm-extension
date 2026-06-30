// Content script injected into Sales Navigator pages

// Create the floating button
function createFloatingButton() {
  const existingBtn = document.getElementById('twenty-crm-btn');
  if (existingBtn) return;

  const btn = document.createElement('button');
  btn.id = 'twenty-crm-btn';
  btn.innerText = 'Save to Twenty CRM';
  btn.className = 'twenty-btn-floating';

  btn.addEventListener('click', handleSaveClick);
  
  document.body.appendChild(btn);
}

// Create the notification container
function createNotificationContainer() {
  const existingContainer = document.getElementById('twenty-crm-notifications');
  if (existingContainer) return;

  const container = document.createElement('div');
  container.id = 'twenty-crm-notifications';
  document.body.appendChild(container);
}

// Show a notification
function showNotification(message, type = 'info') {
  const container = document.getElementById('twenty-crm-notifications');
  if (!container) return;

  const notif = document.createElement('div');
  notif.className = `twenty-notification ${type}`;
  notif.innerText = message;

  container.appendChild(notif);

  // Remove after 4 seconds
  setTimeout(() => {
    notif.style.opacity = '0';
    setTimeout(() => notif.remove(), 300);
  }, 4000);
}

// Handle button click
async function handleSaveClick() {
  showNotification('Extracting LinkedIn profile data...', 'loading');
  
  try {
    // Parse basic LinkedIn data
    const linkedInData = parseLinkedInProfile();
    
    // Attempt to wait for and parse Surfe data (with timeout)
    let surfeData = {};
    try {
      showNotification('Waiting for Surfe data...', 'loading');
      surfeData = await parseSurfeData();
    } catch (e) {
      console.warn('Could not extract Surfe data (maybe not loaded or not present):', e);
      // We continue even if Surfe fails
    }

    const payload = {
      ...linkedInData,
      ...surfeData
    };

    console.log('Final Payload to save:', payload);
    showNotification('Saving to Twenty CRM...', 'loading');

    // Send to background script
    chrome.runtime.sendMessage({ action: 'SAVE_TO_TWENTY', payload }, (response) => {
      if (chrome.runtime.lastError) {
        showNotification('Error: ' + chrome.runtime.lastError.message, 'error');
        return;
      }

      if (response && response.success) {
        showNotification('Successfully saved to Twenty CRM!', 'success');
        console.log('Twenty CRM Response:', response.data);
      } else {
        const errorMsg = response?.error || 'Unknown error occurred.';
        showNotification('Failed: ' + errorMsg, 'error');
        console.error('Twenty CRM Error:', errorMsg);
      }
    });

  } catch (err) {
    console.error('Extraction error:', err);
    showNotification('Error extracting data: ' + err.message, 'error');
  }
}

// Run setup when the DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

function init() {
  createFloatingButton();
  createNotificationContainer();
}
