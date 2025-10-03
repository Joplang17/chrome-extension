// background.js
let requests = [];

// Listen to all requests
chrome.webRequest.onCompleted.addListener(
  (details) => {
    if (details && details.url) {
      requests.push(details.url);
      // Keep only last 100 to avoid memory issues
      if (requests.length > 100) requests.shift();
    }
  },
  { urls: ["<all_urls>"] }
);

// Listen for popup requests
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "getUrls") {
    sendResponse({ urls: requests });
  }
});
