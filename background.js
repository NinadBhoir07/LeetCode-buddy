// Background script for Student Buddy Chrome Extension

// Install/Update handler
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default settings on first install
    chrome.storage.sync.set({
      isEnabled: true,
      apiKey: '',
      difficulty: 'medium',
      hintLevel: 'subtle'
    });

    // Open welcome page or show notification
    console.log('Student Buddy installed successfully!');
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // This will open the popup, but we can add additional logic here if needed
  console.log('Student Buddy icon clicked');
});

// Listen for tab updates to inject content script if needed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url &&
    (tab.url.includes('leetcode.com/problems/') || tab.url.includes('www.leetcode.com/problems/'))) {

    // Check if extension is enabled
    chrome.storage.sync.get(['isEnabled'], (result) => {
      if (result.isEnabled) {
        // Content script should auto-inject based on manifest, but we can add logic here
        console.log('LeetCode problem page loaded');
      }
    });
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getGeminiHint') {
    // This is where you'd integrate with Google Gemini API
    handleGeminiRequest(request.data)
      .then(response => sendResponse({ success: true, data: response }))
      .catch(error => sendResponse({ success: false, error: error.message }));

    return true; // Keep the message channel open for async response
  }
});

// Function to handle Gemini API requests
async function handleGeminiRequest(data) {
  try {
    // Get API key from storage
    const settings = await chrome.storage.sync.get(['apiKey', 'hintLevel']);

    if (!settings.apiKey) {
      throw new Error('Google Gemini API key not configured');
    }

    // Prepare the prompt based on request type
    let prompt = '';
    switch (data.type) {
      case 'quick':
        prompt = `As a coding tutor, provide a subtle hint for this LeetCode problem. Don't give away the solution directly.
        
Problem: ${data.problemTitle}
Description: ${data.problemDescription}
User's current code: ${data.userCode || 'No code yet'}

Provide a gentle nudge in the right direction. Hint level: ${settings.hintLevel}`;
        break;

      case 'approach':
        prompt = `As a coding tutor, explain the general approach to solve this LeetCode problem without giving the complete solution.
        
Problem: ${data.problemTitle}
Description: ${data.problemDescription}
User's current code: ${data.userCode || 'No code yet'}

Provide strategic guidance. Hint level: ${settings.hintLevel}`;
        break;

      case 'analyze':
        prompt = `Analyze this code for a LeetCode problem and provide feedback on correctness, efficiency, and potential improvements.
        
Problem: ${data.problemTitle}
Code: ${data.userCode}

Provide constructive analysis including time/space complexity if possible.`;
        break;
    }

    // Here you would make the actual API call to Google Gemini
    // For now, return a placeholder response
    const response = await makeGeminiAPICall(settings.apiKey, prompt);
    return response;

  } catch (error) {
    console.error('Error in Gemini request:', error);
    throw error;
  }
}

// Placeholder for actual Gemini API call
async function makeGeminiAPICall(apiKey, prompt) {
  // TODO: Replace with actual Google Gemini API integration
  // Example API call structure:
  /*
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + apiKey, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    })
  });
  
  if (!response.ok) {
    throw new Error('API request failed');
  }
  
  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
  */

  // Placeholder response for development
  return "This is a placeholder response. Integrate with Google Gemini API to get actual AI-powered hints and guidance.";
}