<p align="center">
  <img src="resources/icon.png" width="128" height="128" alt="nextCodeX Logo">
</p>

<h1 align="center">nextCodeX ⚡</h1>

<p align="center">
  <a href="README.md">🇨🇳 中文</a> | <strong>🇺🇸 English</strong>
</p>

<p align="center">
  <a href="https://github.com/scchy/nextcodex">
    <img src="https://img.shields.io/github/stars/scchy/nextcodex?style=for-the-badge&color=yellow" alt="GitHub Stars">
  </a>
  <a href="https://github.com/scchy/nextcodex/issues">
    <img src="https://img.shields.io/github/issues/scchy/nextcodex?style=for-the-badge&color=red" alt="GitHub Issues">
  </a>
  <a href="https://github.com/scchy/nextcodex/releases">
    <img src="https://img.shields.io/badge/version-0.1.0-blue.svg?style=for-the-badge" alt="Version">
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-green.svg?style=for-the-badge" alt="License">
  </a>
</p>

<p align="center">
  AI-powered Python code generation assistant, supporting domestic LLM APIs
</p>

## Features

- **Python Auto Code Generation**: Intelligent code suggestions as you type, press Tab to accept
- **Support for Domestic LLMs**: Compatible with OpenAI Compatible API format, supports Kimi and other domestic models
- **One-stop Settings**: Sidebar settings page for easy API and parameter configuration

## Installation

1. Search for "nextCodeX" in the VSCode Extensions marketplace
2. Click Install

Or install from VSIX:

```bash
code --install-extension nextCodeX-0.1.0.vsix
```

## Configuration

### Quick Setup

1. Click the ⚡ nextCodeX icon in the VSCode left activity bar
2. Configure the following parameters in the sidebar:
   - **API Endpoint**: Default is `https://api.kimi.com/coding/v1`
   - **API Key**: Your API key
   - **Model**: Default is `kimi-for-coding`

### Detailed Settings

You can also configure through the VSCode settings page:

```json
{
  "nextCodeX.enabled": true,
  "nextCodeX.apiEndpoint": "https://api.kimi.com/coding/v1",
  "nextCodeX.apiKey": "your-api-key",
  "nextCodeX.model": "kimi-for-coding",
  "nextCodeX.maxTokens": 256,
  "nextCodeX.temperature": 0.2
}
```

## Usage

1. Open a Python file
2. Type code, wait a moment, and AI will generate suggestions automatically
3. Press **Tab** to accept the suggestion
4. Press **Esc** to dismiss the suggestion

## Status Bar

- **⚡ Enabled**: nextCodeX is working normally
- **⚪ Disabled**: Click to toggle status

## Development

### Local Development

```bash
# Install dependencies
npm install

# Compile
npm run compile

# Debug
Press F5 to start debugging
```

### Packaging

```bash
npm install -g @vscode/vsce
vsce package
```

## Contributing

Welcome to [Star ⭐](https://github.com/scchy/nextcodex) and [Fork](https://github.com/scchy/nextcodex/fork)!

Encounter issues? Please submit an [Issue](https://github.com/scchy/nextcodex/issues)

## License

MIT
