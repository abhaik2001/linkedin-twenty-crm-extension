// Parser for LinkedIn Sales Navigator and Surfe Data

/**
 * Extracts data from the LinkedIn Sales Navigator profile.
 * Note: These selectors are best-effort and might need updates if LinkedIn changes its DOM.
 */
function parseLinkedInProfile() {
  const data = {
    firstName: '',
    lastName: '',
    jobTitle: '',
    company: '',
    location: '',
    linkedInUrl: window.location.href.split('?')[0] // remove query params
  };

  try {
    // Name element in Sales Nav usually has this structure
    const nameEl = document.querySelector('span[data-anonymize="person-name"]');
    if (nameEl) {
      const fullName = nameEl.innerText.trim();
      const parts = fullName.split(' ');
      data.firstName = parts[0] || '';
      data.lastName = parts.slice(1).join(' ') || '';
    }

    // Job Title
    const titleEl = document.querySelector('span[data-anonymize="title"]');
    if (titleEl) {
      data.jobTitle = titleEl.innerText.trim();
    }

    // Company
    const companyEl = document.querySelector('a[data-anonymize="company-name"]');
    if (companyEl) {
      data.company = companyEl.innerText.trim();
    } else {
      // Fallback for company
      const altCompanyEl = document.querySelector('[data-anonymize="company-name"]');
      if (altCompanyEl) data.company = altCompanyEl.innerText.trim();
    }

    // Location
    const locationEl = document.querySelector('div[data-anonymize="location"]');
    if (locationEl) {
      data.location = locationEl.innerText.trim();
    }

  } catch (error) {
    console.error('Error parsing LinkedIn profile:', error);
  }

  return data;
}

/**
 * Waits for the Surfe panel and extracts email and phone.
 */
async function parseSurfeData() {
  const data = {
    email: '',
    phone: ''
  };

  // The Surfe extension injects a side panel or specific elements.
  // We need to wait for its container to be present.
  // These are hypothetical selectors based on typical Surfe injection.
  const SURFE_CONTAINER_SELECTOR = '#surfe-extension-root, .surfe-panel';
  
  try {
    // Wait up to 5 seconds for the Surfe container
    const container = await waitForElement(SURFE_CONTAINER_SELECTOR, 5000);
    
    if (container) {
      // Extract Email - look for mailto links or specific classes inside Surfe
      const emailEl = container.querySelector('a[href^="mailto:"]') || 
                      container.querySelector('[data-surfe-field="email"]');
      if (emailEl) {
        data.email = emailEl.href ? emailEl.href.replace('mailto:', '').trim() : emailEl.innerText.trim();
      }

      // Extract Phone - look for tel links or specific classes
      const phoneEl = container.querySelector('a[href^="tel:"]') || 
                      container.querySelector('[data-surfe-field="phone"]');
      if (phoneEl) {
        data.phone = phoneEl.href ? phoneEl.href.replace('tel:', '').trim() : phoneEl.innerText.trim();
      }
    }
  } catch (error) {
    console.log('Surfe panel did not load or timed out.');
  }

  return data;
}

// Make functions available globally for the content script
window.parseLinkedInProfile = parseLinkedInProfile;
window.parseSurfeData = parseSurfeData;
