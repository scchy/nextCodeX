<p align="center">
  <img src="resources/icon.png" width="128" height="128" alt="nextCodeX Logo">
</p>

<h1 align="center">nextCodeX ⚡</h1>
<p align="center">
  <strong>🇨🇳 中文</strong> | <a href="README_EN.md">🇺🇸 English</a>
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
  AI 驱动的 Python 代码生成助手，支持国产大模型 API
</p>

## 功能

- **Python 自动代码生成**：输入代码时智能提示，按 Tab 键接受建议
- **支持国产大模型**：兼容 OpenAI Compatible API 格式，支持 Kimi 等国产模型
- **一站式设置**：侧边栏设置页面，轻松配置 API 和参数

## 安装

1. 在 VSCode 扩展市场中搜索 "nextCodeX"
2. 点击安装

或者从 VSIX 安装：

```bash
code --install-extension nextCodeX-0.1.0.vsix
```

## 配置

### 快速配置

1. 点击 VSCode 左侧活动栏的 ⚡ nextCodeX 图标
2. 在侧边栏中配置以下参数：
   - **API Endpoint**: 默认为 `https://api.kimi.com/coding/v1`
   - **API Key**: 你的 API 密钥
   - **Model**: 默认为 `kimi-for-coding`

### 详细设置

你也可以通过 VSCode 设置页面进行配置：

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

## 使用方法

1. 打开一个 Python 文件
2. 输入代码，稍等片刻，AI 会自动生成建议
3. 按 **Tab** 键接受建议
4. 按 **Esc** 键取消建议

## 状态栏

- **⚡ 已启用**：nextCodeX 正常工作
- **⚪ 已禁用**：点击可切换状态

## 开发

### 本地开发

```bash
# 安装依赖
npm install

# 编译
npm run compile

# 调试
按 F5 启动调试
```

### 打包

```bash
npm install -g @vscode/vsce
vsce package
```

## 贡献

欢迎 [Star ⭐](https://github.com/scchy/nextcodex) 和 [Fork](https://github.com/scchy/nextcodex/fork)！

遇到问题？请提交 [Issue](https://github.com/scchy/nextcodex/issues)

## License

MIT