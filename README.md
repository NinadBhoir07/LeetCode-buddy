# Student Buddy - LeetCode Assistant Chrome Extension

A Chrome extension that helps students learn algorithmic problem-solving by providing AI-powered hints and guidance while solving LeetCode problems. Uses Google Gemini AI to provide contextual assistance without giving away complete solutions.

## 🌟 Features

- **Smart Hints**: Get subtle hints that guide you in the right direction
- **Approach Guidance**: Understand the general strategy to solve problems
- **Code Analysis**: Get feedback on your current code implementation
- **Difficulty Awareness**: Tailored assistance based on problem difficulty
- **Customizable Hint Levels**: Choose from subtle, detailed, or step-by-step guidance
- **Beautiful UI**: Modern, gradient-based interface that doesn't interfere with LeetCode
- **Privacy Focused**: Your code and solutions stay private

## 📋 Prerequisites

### Required Software

1. **Google Chrome Browser** (version 88 or higher)
2. **Google Gemini API Key** - Get from [Google AI Studio](https://makersuite.google.com/app/apikey)

### API Setup

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key for Gemini
4. Copy the API key (you'll need this for the extension)

## 🚀 Installation

### Method 1: Load Unpacked Extension (Development)

1. Download and extract the project files
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked" button
5. Select the project folder containing `manifest.json`
6. The extension should now appear in your extensions list

### Method 2: Create Extension Package

1. Navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Pack extension" button
4. Select the project folder
5. Install the generated `.crx` file

## ⚙️ Setup & Configuration

1. **Install the Extension** (follow installation steps above)
2. **Click the Extension Icon** in Chrome toolbar
3. **Enter your Google Gemini API Key** in the popup
4. **Configure Settings**:
   - Toggle extension on/off
   - Set preferred difficulty level
   - Choose hint level (subtle/detailed/step-by-step)
5. **Save Settings** by clicking the "Save Settings" button
6. **Navigate to LeetCode** and start solving problems!

## 🎯 Usage

1. **Navigate to any LeetCode problem page**
2. **Look for the Student Buddy sidebar** on the right side
3. **Use the available buttons**:
   - **Get Hint**: Receive a subtle hint about the approach
   - **Get Approach**: Get detailed guidance on the solution strategy
   - **Analyze Code**: Get feedback on your current code
   - **Reset**: Clear all hints to start fresh

## 🔒 Privacy & Security

- **API Key Storage**: Stored locally in Chrome's sync storage
- **Code Privacy**: Your code is only sent to Google Gemini when you explicitly request analysis
- **No Data Tracking**: The extension doesn't track or store your personal data
- **Secure Communication**: All API calls use HTTPS

Happy coding and learning! 🎉
