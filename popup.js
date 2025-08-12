const { useState, useEffect } = React;

const PopupApp = () => {
  const [isEnabled, setIsEnabled] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [hintLevel, setHintLevel] = useState('subtle');

  useEffect(() => {
    // Load saved settings
    chrome.storage.sync.get(['isEnabled', 'apiKey', 'difficulty', 'hintLevel'], (result) => {
      setIsEnabled(result.isEnabled ?? true);
      setApiKey(result.apiKey || '');
      setDifficulty(result.difficulty || 'medium');
      setHintLevel(result.hintLevel || 'subtle');
    });
  }, []);

  const saveSettings = () => {
    chrome.storage.sync.set({
      isEnabled,
      apiKey,
      difficulty,
      hintLevel
    }, () => {
      // Show success message
      const button = document.getElementById('save-btn');
      const originalText = button.textContent;
      button.textContent = 'Saved!';
      button.classList.add('bg-green-500');
      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('bg-green-500');
      }, 2000);
    });
  };

  const openLeetCode = () => {
    chrome.tabs.create({ url: 'https://leetcode.com/problemset/' });
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
          <span className="text-white font-bold text-sm">SB</span>
        </div>
        <h1 className="text-xl font-bold text-gray-800">Student Buddy</h1>
      </div>

      <div className="space-y-4">
        {/* Enable/Disable Toggle */}
        <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
          <span className="text-sm font-medium text-gray-700">Enable Assistant</span>
          <button
            onClick={() => setIsEnabled(!isEnabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isEnabled ? 'bg-blue-600' : 'bg-gray-300'
              }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
          </button>
        </div>

        {/* API Key Input */}
        <div className="p-3 bg-white rounded-lg shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Google Gemini API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your API key"
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Required for AI-powered hints
          </p>
        </div>

        {/* Difficulty Setting */}
        <div className="p-3 bg-white rounded-lg shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Problem Difficulty
          </label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        {/* Hint Level Setting */}
        <div className="p-3 bg-white rounded-lg shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hint Level
          </label>
          <select
            value={hintLevel}
            onChange={(e) => setHintLevel(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="subtle">Subtle Hints</option>
            <option value="detailed">Detailed Guidance</option>
            <option value="step-by-step">Step-by-Step</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            id="save-btn"
            onClick={saveSettings}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
          >
            Save Settings
          </button>

          <button
            onClick={openLeetCode}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
          >
            Open LeetCode
          </button>
        </div>

        {/* Status */}
        <div className="text-center">
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${isEnabled && apiKey
              ? 'bg-green-100 text-green-800'
              : 'bg-yellow-100 text-yellow-800'
            }`}>
            {isEnabled && apiKey ? '✓ Ready to Help' : '⚠ Setup Required'}
          </div>
        </div>
      </div>
    </div>
  );
};

ReactDOM.render(<PopupApp />, document.getElementById('root'));