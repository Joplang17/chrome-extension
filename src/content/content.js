// Intercept fetch
const originalFetch = window.fetch;
window.fetch = async function(...args) {
  chrome.runtime.sendMessage({ url: args[0] });
  return originalFetch.apply(this, args);
};

// Intercept XHR
const originalXhr = window.XMLHttpRequest.prototype.open;
window.XMLHttpRequest.prototype.open = function(method, url, ...rest) {
  chrome.runtime.sendMessage({ url });
  return originalXhr.apply(this, [method, url, ...rest]);
};
