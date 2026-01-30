import * as vscode from 'vscode';
import { getConfig, updateConfig, isConfigValid } from '../utils/config';

export class SidebarProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'nextCodeX-sidebar';
    private _view?: vscode.WebviewView;

    constructor(private readonly _extensionUri: vscode.Uri) {}

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // 处理来自 webview 的消息
        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'getConfig':
                    this.sendConfig();
                    break;
                case 'updateConfig':
                    await updateConfig(data.key, data.value);
                    this.sendConfig();
                    break;
                case 'testConnection':
                    await this.testConnection();
                    break;
                case 'openSettings':
                    await vscode.commands.executeCommand('nextCodeX.openSettings');
                    break;
            }
        });

        // 当配置改变时更新 webview
        vscode.workspace.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('nextCodeX')) {
                this.sendConfig();
            }
        });

        // 初始发送配置
        this.sendConfig();
    }

    private sendConfig() {
        if (this._view) {
            const config = getConfig();
            this._view.webview.postMessage({
                type: 'config',
                config: config,
                isValid: isConfigValid()
            });
        }
    }

    private async testConnection() {
        if (!this._view) return;
        
        // 简单的连接测试
        const config = getConfig();
        if (!config.apiKey) {
            this._view.webview.postMessage({
                type: 'testResult',
                success: false,
                message: '请先配置 API Key'
            });
            return;
        }

        this._view.webview.postMessage({
            type: 'testResult',
            success: true,
            message: '配置已保存'
        });
    }

    private _getHtmlForWebview(webview: vscode.Webview): string {
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>nextCodeX</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 16px;
            color: var(--vscode-foreground);
            background: var(--vscode-sidebar-background);
        }
        .header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
            padding-bottom: 16px;
            border-bottom: 1px solid var(--vscode-widget-border);
        }
        .header h1 {
            font-size: 18px;
            font-weight: 600;
        }
        .status {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 16px;
            padding: 10px 12px;
            border-radius: 6px;
            font-size: 13px;
        }
        .status.enabled {
            background: var(--vscode-testing-iconPassed);
            opacity: 0.15;
            color: var(--vscode-testing-iconPassed);
        }
        .status.disabled {
            background: var(--vscode-testing-iconFailed);
            opacity: 0.15;
            color: var(--vscode-testing-iconFailed);
        }
        .section {
            margin-bottom: 20px;
        }
        .section-title {
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: var(--vscode-descriptionForeground);
            margin-bottom: 12px;
        }
        .form-group {
            margin-bottom: 16px;
        }
        .form-group label {
            display: block;
            font-size: 12px;
            margin-bottom: 6px;
            color: var(--vscode-foreground);
        }
        .form-group input,
        .form-group select {
            width: 100%;
            padding: 8px 10px;
            border: 1px solid var(--vscode-input-border);
            border-radius: 4px;
            background: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            font-size: 13px;
            font-family: inherit;
        }
        .form-group input:focus,
        .form-group select:focus {
            outline: none;
            border-color: var(--vscode-focusBorder);
        }
        .form-group input::placeholder {
            color: var(--vscode-input-placeholderForeground);
        }
        .btn {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            font-size: 13px;
            cursor: pointer;
            transition: background 0.2s;
        }
        .btn:hover {
            background: var(--vscode-button-hoverBackground);
        }
        .btn-secondary {
            background: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        .btn-secondary:hover {
            background: var(--vscode-button-secondaryHoverBackground);
        }
        .actions {
            display: flex;
            gap: 8px;
            margin-top: 16px;
        }
        .info {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            margin-top: 16px;
            padding: 12px;
            background: var(--vscode-textBlockQuote-background);
            border-radius: 4px;
            border-left: 3px solid var(--vscode-textBlockQuote-border);
        }
        .test-result {
            margin-top: 12px;
            padding: 10px 12px;
            border-radius: 4px;
            font-size: 13px;
        }
        .test-result.success {
            background: var(--vscode-testing-iconPassed);
            opacity: 0.15;
            color: var(--vscode-testing-iconPassed);
        }
        .test-result.error {
            background: var(--vscode-testing-iconFailed);
            opacity: 0.15;
            color: var(--vscode-testing-iconFailed);
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>⚡ nextCodeX</h1>
    </div>

    <div id="status" class="status">
        <span id="statusIcon">●</span>
        <span id="statusText">加载中...</span>
    </div>

    <div class="section">
        <div class="section-title">Provider</div>
        <div class="form-group">
            <input type="text" id="provider" placeholder="OpenAI Compatible" value="OpenAI Compatible" readonly>
        </div>
    </div>

    <div class="section">
        <div class="section-title">API Configuration</div>
        <div class="form-group">
            <label for="apiEndpoint">Endpoint</label>
            <input type="text" id="apiEndpoint" placeholder="https://api.kimi.com/coding/v1">
        </div>
        <div class="form-group">
            <label for="apiKey">API Key</label>
            <input type="password" id="apiKey" placeholder="输入你的 API Key">
        </div>
        <div class="form-group">
            <label for="model">Model</label>
            <input type="text" id="model" placeholder="kimi-for-coding">
        </div>
    </div>

    <div class="section">
        <div class="section-title">Generation Settings</div>
        <div class="form-group">
            <label for="maxTokens">Max Tokens</label>
            <input type="number" id="maxTokens" min="1" max="4096" value="256">
        </div>
        <div class="form-group">
            <label for="temperature">Temperature (0-2)</label>
            <input type="number" id="temperature" min="0" max="2" step="0.1" value="0.2">
        </div>
    </div>

    <div class="actions">
        <button class="btn" onclick="saveConfig()">保存设置</button>
        <button class="btn btn-secondary" onclick="testConnection()">测试连接</button>
    </div>

    <div id="testResult"></div>

    <div class="info">
        <strong>提示:</strong> 在 Python 文件中输入代码时，按 Tab 键接受 AI 生成的代码建议。
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        let currentConfig = {};

        // 请求配置
        vscode.postMessage({ type: 'getConfig' });

        // 监听来自扩展的消息
        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.type) {
                case 'config':
                    currentConfig = message.config;
                    updateUI(message.config, message.isValid);
                    break;
                case 'testResult':
                    showTestResult(message.success, message.message);
                    break;
            }
        });

        function updateUI(config, isValid) {
            document.getElementById('apiEndpoint').value = config.apiEndpoint || '';
            document.getElementById('apiKey').value = config.apiKey || '';
            document.getElementById('model').value = config.model || '';
            document.getElementById('maxTokens').value = config.maxTokens || 256;
            document.getElementById('temperature').value = config.temperature || 0.2;

            const statusEl = document.getElementById('status');
            const statusIcon = document.getElementById('statusIcon');
            const statusText = document.getElementById('statusText');

            if (config.enabled && isValid) {
                statusEl.className = 'status enabled';
                statusIcon.textContent = '✓';
                statusText.textContent = '已启用';
            } else {
                statusEl.className = 'status disabled';
                statusIcon.textContent = '✗';
                statusText.textContent = config.enabled ? '未配置 API' : '已禁用';
            }
        }

        function saveConfig() {
            const updates = [
                { key: 'apiEndpoint', value: document.getElementById('apiEndpoint').value },
                { key: 'apiKey', value: document.getElementById('apiKey').value },
                { key: 'model', value: document.getElementById('model').value },
                { key: 'maxTokens', value: parseInt(document.getElementById('maxTokens').value) },
                { key: 'temperature', value: parseFloat(document.getElementById('temperature').value) }
            ];

            updates.forEach(update => {
                vscode.postMessage({
                    type: 'updateConfig',
                    key: update.key,
                    value: update.value
                });
            });

            showTestResult(true, '设置已保存');
        }

        function testConnection() {
            saveConfig();
            vscode.postMessage({ type: 'testConnection' });
        }

        function showTestResult(success, message) {
            const resultEl = document.getElementById('testResult');
            resultEl.className = 'test-result ' + (success ? 'success' : 'error');
            resultEl.textContent = message;
            
            setTimeout(() => {
                resultEl.className = '';
                resultEl.textContent = '';
            }, 3000);
        }

        // 输入变化时自动保存
        ['apiEndpoint', 'apiKey', 'model', 'maxTokens', 'temperature'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', () => {
                    vscode.postMessage({
                        type: 'updateConfig',
                        key: id,
                        value: id === 'maxTokens' ? parseInt(el.value) : 
                               id === 'temperature' ? parseFloat(el.value) : el.value
                    });
                });
            }
        });
    </script>
</body>
</html>`;
    }
}