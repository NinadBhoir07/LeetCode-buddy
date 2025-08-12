// Content script for LeetCode pages
let studentBuddySidebar = null;
let settings = {};

// Load settings
chrome.storage.sync.get(['isEnabled', 'apiKey', 'difficulty', 'hintLevel'], (result) => {
  settings = result;
  if (settings.isEnabled && settings.apiKey) {
    initializeStudentBuddy();
  }
});

// Listen for settings changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync') {
    Object.keys(changes).forEach(key => {
      settings[key] = changes[key].newValue;
    });

    if (settings.isEnabled && settings.apiKey) {
      if (!studentBuddySidebar) {
        initializeStudentBuddy();
      }
    } else {
      removeStudentBuddy();
    }
  }
});

function initializeStudentBuddy() {
  // Check if we're on a problem page
  if (!window.location.pathname.includes('/problems/')) {
    return;
  }

  // Avoid duplicate initialization
  if (studentBuddySidebar) {
    return;
  }

  // Create and inject the sidebar
  createSidebar();

  // Monitor for problem changes (SPA navigation)
  observePageChanges();
}

function createSidebar() {
  // Create sidebar container
  studentBuddySidebar = document.createElement('div');
  studentBuddySidebar.id = 'student-buddy-sidebar';
  studentBuddySidebar.innerHTML = `
    <div class="sb-header">
      <div class="sb-logo">
        <span class="sb-icon">🤖</span>
        <span class="sb-title">Student Buddy</span>
      </div>
      <button class="sb-toggle" id="sb-toggle">−</button>
    </div>
    <div class="sb-content" id="sb-content">
      <div class="sb-status" id="sb-status">
        <div class="sb-loading">
          <div class="sb-spinner"></div>
          <span>Analyzing problem...</span>
        </div>
      </div>
      <div class="sb-hints" id="sb-hints" style="display: none;">
        <div class="sb-section">
          <h3>💡 Quick Hint</h3>
          <div id="quick-hint" class="sb-hint-content">
            Click "Get Hint" to receive guidance!
          </div>
        </div>
        <div class="sb-section">
          <h3>📝 Approach</h3>
          <div id="approach-hint" class="sb-hint-content">
            Click "Get Approach" for solution strategy!
          </div>
        </div>
        <div class="sb-section">
          <h3>⚡ Complexity</h3>
          <div id="complexity-hint" class="sb-hint-content">
            Time & Space complexity will appear here
          </div>
        </div>
      </div>
      <div class="sb-actions">
        <button class="sb-btn sb-btn-primary" id="get-hint-btn">Get Hint</button>
        <button class="sb-btn sb-btn-secondary" id="get-approach-btn">Get Approach</button>
        <button class="sb-btn sb-btn-accent" id="analyze-code-btn">Analyze Code</button>
        <button class="sb-btn sb-btn-ghost" id="reset-btn">Reset</button>
      </div>
    </div>
  `;

  // Inject into page
  document.body.appendChild(studentBuddySidebar);

  // Add event listeners
  setupEventListeners();

  // Initial problem analysis
  setTimeout(() => {
    analyzeProblem();
  }, 1000);
}

function setupEventListeners() {
  // Toggle sidebar
  document.getElementById('sb-toggle').addEventListener('click', toggleSidebar);

  // Hint buttons
  document.getElementById('get-hint-btn').addEventListener('click', () => getHint('quick'));
  document.getElementById('get-approach-btn').addEventListener('click', () => getHint('approach'));
  document.getElementById('analyze-code-btn').addEventListener('click', analyzeUserCode);
  document.getElementById('reset-btn').addEventListener('click', resetHints);
}

function toggleSidebar() {
  const content = document.getElementById('sb-content');
  const toggle = document.getElementById('sb-toggle');

  if (content.style.display === 'none') {
    content.style.display = 'block';
    toggle.textContent = '−';
    studentBuddySidebar.classList.remove('sb-collapsed');
  } else {
    content.style.display = 'none';
    toggle.textContent = '+';
    studentBuddySidebar.classList.add('sb-collapsed');
  }
}

async function analyzeProblem() {
  try {
    // Extract problem information
    const problemTitle = extractProblemTitle();
    const problemDescription = extractProblemDescription();

    if (!problemTitle || !problemDescription) {
      showError('Could not extract problem information');
      return;
    }

    // Show hints section
    document.getElementById('sb-status').style.display = 'none';
    document.getElementById('sb-hints').style.display = 'block';

  } catch (error) {
    console.error('Error analyzing problem:', error);
    showError('Failed to analyze problem');
  }
}

async function getHint(type) {
  const button = document.getElementById(type === 'quick' ? 'get-hint-btn' : 'get-approach-btn');
  const originalText = button.textContent;

  try {
    button.textContent = 'Loading...';
    button.disabled = true;

    const problemTitle = extractProblemTitle();
    const problemDescription = extractProblemDescription();
    const userCode = extractUserCode();

    // Here you would make the API call to Google Gemini
    // For now, we'll simulate the response
    const hint = await simulateGeminiResponse(type, problemTitle, problemDescription, userCode);

    const targetElement = type === 'quick' ? document.getElementById('quick-hint') : document.getElementById('approach-hint');
    targetElement.innerHTML = hint;

  } catch (error) {
    console.error('Error getting hint:', error);
    showError('Failed to get hint');
  } finally {
    button.textContent = originalText;
    button.disabled = false;
  }
}

async function analyzeUserCode() {
  const button = document.getElementById('analyze-code-btn');
  const originalText = button.textContent;

  try {
    button.textContent = 'Analyzing...';
    button.disabled = true;

    const userCode = extractUserCode();
    if (!userCode.trim()) {
      showError('No code found to analyze');
      return;
    }

    // Simulate code analysis
    const analysis = await simulateCodeAnalysis(userCode);

    // Show analysis in a modal or update the complexity section
    document.getElementById('complexity-hint').innerHTML = analysis;

  } catch (error) {
    console.error('Error analyzing code:', error);
    showError('Failed to analyze code');
  } finally {
    button.textContent = originalText;
    button.disabled = false;
  }
}

function resetHints() {
  document.getElementById('quick-hint').innerHTML = 'Click "Get Hint" to receive guidance!';
  document.getElementById('approach-hint').innerHTML = 'Click "Get Approach" for solution strategy!';
  document.getElementById('complexity-hint').innerHTML = 'Time & Space complexity will appear here';
}

// Helper functions for extracting page content
function extractProblemTitle() {
  const titleElement = document.querySelector('[data-cy="question-title"]') ||
    document.querySelector('.css-v3d350') ||
    document.querySelector('h1');
  return titleElement ? titleElement.textContent.trim() : null;
}

function extractProblemDescription() {
  const descElement = document.querySelector('[data-track-load="description_content"]') ||
    document.querySelector('.content__u3I1') ||
    document.querySelector('.question-content');
  return descElement ? descElement.textContent.trim() : null;
}

function extractUserCode() {
  // Try to find the code editor
  const codeEditor = document.querySelector('.monaco-editor .view-lines') ||
    document.querySelector('.CodeMirror-code') ||
    document.querySelector('textarea[data-mode]');

  if (codeEditor) {
    return codeEditor.textContent || codeEditor.value || '';
  }
  return '';
}

// Simulate API responses (replace with actual Gemini API calls)
async function simulateGeminiResponse(type, title, description, code) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (type === 'quick') {
    return `
      <div class="sb-hint-box">
        <p><strong>💡 Hint:</strong> Think about the data structure that would help you track elements efficiently.</p>
        <p>Consider: What's the time complexity requirement? Can you use extra space?</p>
      </div>
    `;
  } else {
    return `
      <div class="sb-hint-box">
        <p><strong>🎯 Approach:</strong></p>
        <ol>
          <li>Identify the problem pattern (Array/String/Tree/Graph)</li>
          <li>Choose appropriate data structure</li>
          <li>Implement step by step</li>
          <li>Optimize if needed</li>
        </ol>
        <p><em>Hint level: ${settings.hintLevel}</em></p>
      </div>
    `;
  }
}

async function simulateCodeAnalysis(code) {
  await new Promise(resolve => setTimeout(resolve, 1500));

  return `
    <div class="sb-analysis-box">
      <p><strong>📊 Code Analysis:</strong></p>
      <ul>
        <li><strong>Time Complexity:</strong> O(n)</li>
        <li><strong>Space Complexity:</strong> O(1)</li>
        <li><strong>Suggestions:</strong> Code looks good! Consider edge cases.</li>
      </ul>
    </div>
  `;
}

function showError(message) {
  document.getElementById('sb-status').innerHTML = `
    <div class="sb-error">
      <span>❌ ${message}</span>
    </div>
  `;
  document.getElementById('sb-status').style.display = 'block';
  document.getElementById('sb-hints').style.display = 'none';
}

function observePageChanges() {
  // Watch for URL changes in SPA
  let currentUrl = window.location.href;

  const observer = new MutationObserver(() => {
    if (window.location.href !== currentUrl) {
      currentUrl = window.location.href;
      if (currentUrl.includes('/problems/')) {
        setTimeout(() => analyzeProblem(), 1000);
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function removeStudentBuddy() {
  if (studentBuddySidebar) {
    studentBuddySidebar.remove();
    studentBuddySidebar = null;
  }
}