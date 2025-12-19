# GhostEnv

**GhostEnv** is a stealthy browser environment emulator designed for advanced web scraping and reverse engineering. It is built on top of JSDOM and provides a robust set of API mocks and fingerprint protection techniques to bypass anti-bot detection systems.

## Key Features

- **Advanced Fingerprint Protection**: Mocks Canvas, WebGL, AudioContext, and more with noise injection to disrupt fingerprinting.
- **Stealth Mode**: Hides `webdriver` and other automation indicators deeply using Proxy and property traps.
- **Comprehensive API Mocks**: Includes support for `MatchMedia`, `MediaDevices` (WebRTC), `Battery`, `Vibration`, `Worker`, and `WebGL2`.
- **Easy Integration**: seamless `require` hook to load and execute obfuscated browser scripts in a Node.js environment.

## Installation

```bash
npm install
```

## Usage

See [USAGE.md](./USAGE.md) for detailed instructions.

```javascript
const envLoader = require('./env-loader');
const browser = envLoader.createBrowserContext();

// Your stealthy browser environment is ready
console.log(browser.window.navigator.webdriver); // undefined
```

## Project Structure

- `env-loader.js`: Core environment patcher and loader.
- `test_env_patch.js`: Verification script to test environment integrity.
- `ENV_PATCH_LIST.md`: Comprehensive list of applied patches.
