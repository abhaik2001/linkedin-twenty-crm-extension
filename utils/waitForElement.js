/**
 * Waits for an element matching the selector to appear in the DOM.
 * @param {string} selector - The CSS selector to wait for.
 * @param {number} timeout - Maximum time to wait in milliseconds.
 * @returns {Promise<Element>} A promise that resolves to the found element.
 */
function waitForElement(selector, timeout = 10000) {
  return new Promise((resolve, reject) => {
    // Check if it's already there
    const element = document.querySelector(selector);
    if (element) {
      return resolve(element);
    }

    let observer;
    let timer;

    // Set up the timeout
    timer = setTimeout(() => {
      if (observer) observer.disconnect();
      reject(new Error(`Timeout waiting for element: ${selector}`));
    }, timeout);

    // Set up the mutation observer
    observer = new MutationObserver((mutations) => {
      const el = document.querySelector(selector);
      if (el) {
        clearTimeout(timer);
        observer.disconnect();
        resolve(el);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  });
}

// Make globally available for content script
window.waitForElement = waitForElement;
