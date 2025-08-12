// Google Gemini API Service
class GeminiService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
  }

  async generateHint(problemData, hintType, hintLevel) {
    try {
      const prompt = this.buildPrompt(problemData, hintType, hintLevel);
      const response = await this.makeRequest(prompt);
      return this.formatResponse(response, hintType);
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('Failed to generate hint: ' + error.message);
    }
  }

  buildPrompt(problemData, hintType, hintLevel) {
    const { title, description, userCode, difficulty } = problemData;

    const baseContext = `You are an expert coding tutor helping students learn algorithmic problem solving. 
    
Problem Title: ${title}
Problem Description: ${description}
Problem Difficulty: ${difficulty}
Student's Current Code: ${userCode || 'No code written yet'}
Hint Level: ${hintLevel} (subtle/detailed/step-by-step)
`;

    switch (hintType) {
      case 'quick':
        return `${baseContext}

Provide a ${hintLevel} hint that guides the student toward the solution without giving it away completely. 
Focus on:
- Key insight or pattern to recognize
- Data structure that might be helpful
- General approach direction
- Important edge cases to consider

Keep it concise and encouraging. Format as HTML with appropriate tags.`;

      case 'approach':
        return `${baseContext}

Provide a ${hintLevel} explanation of the general approach to solve this problem. Include:
- Problem pattern identification (Two Pointers, Sliding Window, DP, etc.)
- High-level algorithm steps
- Time and space complexity considerations
- Alternative approaches if applicable

Don't provide complete code, but give enough detail to guide implementation. Format as HTML.`;

      case 'analyze':
        return `${baseContext}

Analyze the student's code and provide constructive feedback on:
- Correctness of the logic
- Time and space complexity
- Code quality and readability
- Potential bugs or edge cases missed
- Optimization suggestions
- Best practices

Be encouraging and educational. Format as HTML with clear sections.`;

      default:
        throw new Error('Invalid hint type');
    }
  }

  async makeRequest(prompt) {
    const url = `${this.baseURL}?key=${this.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1000,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE'
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API request failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid response format from Gemini API');
    }

    return data.candidates[0].content.parts[0].text;
  }

  formatResponse(response, hintType) {
    // Clean up the response and ensure proper HTML formatting
    let formattedResponse = response;

    // Add appropriate styling classes based on hint type
    const wrapperClass = {
      'quick': 'sb-hint-box',
      'approach': 'sb-hint-box',
      'analyze': 'sb-analysis-box'
    }[hintType] || 'sb-hint-box';

    // Wrap in appropriate container if not already formatted
    if (!formattedResponse.includes('<div')) {
      formattedResponse = `<div class="${wrapperClass}">${formattedResponse}</div>`;
    }

    return formattedResponse;
  }

  // Method to test API key validity
  async testConnection() {
    try {
      const testPrompt = "Say 'Hello, Student Buddy!' if you can hear me.";
      await this.makeRequest(testPrompt);
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export for use in background script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GeminiService;
} else if (typeof window !== 'undefined') {
  window.GeminiService = GeminiService;
}