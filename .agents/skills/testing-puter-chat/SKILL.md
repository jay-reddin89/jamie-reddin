---
name: testing-puter-chat
description: Test the Puter.js AI Chat app end-to-end. Use when verifying chat UI, AI responses, or model switching.
---

# Testing the Puter.js AI Chat App

## Setup

1. Start a local HTTP server from the repo root:
   ```bash
   cd /home/ubuntu/repos/jamie-reddin && python3 -m http.server 8080
   ```
2. Open `http://localhost:8080` in the browser.

## Key Testing Notes

### Puter.js Authentication Requirement
- Puter.js requires users to sign in via `puter.com` before AI API calls work.
- The auth flow opens a popup window to puter.com with a Cloudflare "Verify you are human" captcha.
- **Automated browsers (e.g., Devin's Chrome) might fail the Cloudflare captcha.** This blocks testing of AI response streaming, model switching, and conversation history.
- Workaround: If the captcha fails, you can still verify all UI logic (welcome screen, message bubbles, typing indicator, input guards, layout) without completing auth.

### What Can Be Tested Without Puter Auth
- Welcome screen layout (header, model dropdown, suggestion buttons, input area, footer)
- Suggestion button click behavior (removes welcome, creates user bubble with correct `data-prompt` text, shows typing indicator, disables send button, clears input)
- Empty input guard (pressing Enter or clicking send with empty textarea does nothing)
- Model dropdown rendering and selection
- Responsive layout at different viewport sizes

### What Requires Puter Auth
- AI streaming response content
- Model switching producing different responses
- Multi-turn conversation history / context
- Error handling for API failures

### Tips
- The app is pure frontend (HTML/CSS/JS) — no build step, no backend, no npm install needed.
- Puter.js is loaded via CDN script tag: `https://js.puter.com/v2/`
- If you need to create a Puter account, go to puter.com and use "Sign up using email" — but Cloudflare captcha might block this in automated environments.
- For full AI response testing, a human tester should open the app in their own browser and sign in to Puter when prompted.

## Devin Secrets Needed
- No secrets required for UI testing.
- A Puter account (username/password) would enable full AI response testing, but account creation might be blocked by Cloudflare captcha in automated environments.
