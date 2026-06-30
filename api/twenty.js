// API functions for Twenty CRM

/**
 * Helper to make API requests
 */
async function fetchTwentyAPI(url, apiKey, method = 'GET', body = null) {
  const headers = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };

  const options = {
    method,
    headers
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Twenty API Error (${response.status}): ${errorText}`);
  }

  // Handle empty responses
  if (response.status === 204) return null;
  
  return response.json();
}

/**
 * Searches for a contact by email
 */
export async function searchContactByEmail(apiUrl, apiKey, email) {
  if (!email) return null;

  // Assuming Twenty uses a GraphQL or REST approach.
  // Using a standard REST filtering approach for Twenty.
  // Twenty exposes a GraphQL API and a REST API. We will use REST: /rest/people
  const endpoint = `${apiUrl}/rest/people?filter[emails][contains]=${encodeURIComponent(email)}`;
  
  try {
    const data = await fetchTwentyAPI(endpoint, apiKey);
    if (data && data.data && data.data.length > 0) {
      return data.data[0]; // Return the first matched contact
    }
    return null;
  } catch (error) {
    console.error('Error searching contact:', error);
    return null; // Don't fail the whole process if search fails
  }
}

/**
 * Formats the payload for Twenty API
 */
function formatPersonPayload(data) {
  return {
    name: {
      firstName: data.firstName || '',
      lastName: data.lastName || ''
    },
    jobTitle: data.jobTitle || '',
    linkedinLink: {
      primaryLinkUrl: data.linkedInUrl || '',
      primaryLinkLabel: 'LinkedIn'
    },
    emails: data.email ? [data.email] : [],
    phones: data.phone ? [data.phone] : [],
    city: data.location || ''
    // Note: Company association usually requires creating a Company record and linking it.
    // For simplicity, we just save the Person record here.
  };
}

/**
 * Creates a new contact
 */
export async function createContact(apiUrl, apiKey, data) {
  const endpoint = `${apiUrl}/rest/people`;
  const payload = formatPersonPayload(data);

  const result = await fetchTwentyAPI(endpoint, apiKey, 'POST', payload);
  return result;
}

/**
 * Updates an existing contact
 */
export async function updateContact(apiUrl, apiKey, contactId, data) {
  const endpoint = `${apiUrl}/rest/people/${contactId}`;
  
  // For update, we might only want to send fields we have, or merge them.
  // Here we'll just send the formatted payload which overwrites fields.
  const payload = formatPersonPayload(data);

  const result = await fetchTwentyAPI(endpoint, apiKey, 'PATCH', payload);
  return result;
}
