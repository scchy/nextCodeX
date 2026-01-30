import * as vscode from 'vscode';
import { CompletionProvider, CompletionTrigger } from './providers/completionProvider';
import { SidebarProvider } from './webview/sidebarProvider';
import { getConfig, updateConfig } from './utils/config';
import { TokenTracker } from './utils/tokenTracker';

let completionTrigger: CompletionTrigger;
let sidebarProvider: SidebarProvider;
let statusBarItem: vscode.StatusBarItem;
let tokenTracker: TokenTracker;

export function activate(context: vscode.ExtensionContext) {
    console.log('nextCodeX 插件已激活');

    // 初始化 token 追踪器
    tokenTracker = new TokenTracker(context);

    // 初始化状态栏
    initStatusBar(context);

    // 初始化代码补全
    completionTrigger = new CompletionTrigger((promptTokens, completionTokens) => {
        tokenTracker.recordUsage(promptTokens, completionTokens);
        updateStatusBar();
    });
    completionTrigger.register(context);

    // 初始化侧边栏
    sidebarProvider = new SidebarProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            SidebarProvider.viewType,
            sidebarProvider
        )
    );

    // 注册命令
    registerCommands(context);

    // 监听配置变化
    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('nextCodeX')) {
                completionTrigger.refresh();
                updateStatusBar();
            }
        })
    );

    // 初始更新状态栏
    updateStatusBar();
}

function initStatusBar(context: vscode.ExtensionContext) {
    statusBarItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    statusBarItem.command = 'nextCodeX.toggle';
    context.subscriptions.push(statusBarItem);
    statusBarItem.show();
}

function updateStatusBar() {
    const config = getConfig();
    const tokenUsage = tokenTracker?.getFormattedTodayUsage() || '0 tokens';
    
    if (config.enabled) {
        statusBarItem.text = `$(spark) nextCodeX | $(symbol-numeric) ${tokenUsage}`;
        statusBarItem.tooltip = `nextCodeX 已启用 - 今日使用: ${tokenUsage}\n点击切换启用/禁用`;
        statusBarItem.backgroundColor = undefined;
    } else {
        statusBarItem.text = `$(circle-slash) nextCodeX | $(symbol-numeric) ${tokenUsage}`;
        statusBarItem.tooltip = `nextCodeX 已禁用 - 今日使用: ${tokenUsage}\n点击切换启用/禁用`;
        statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
    }
}

function registerCommands(context: vscode.ExtensionContext) {
    // 切换启用/禁用
    context.subscriptions.push(
        vscode.commands.registerCommand('nextCodeX.toggle', async () => {
            const config = getConfig();
            await updateConfig('enabled', !config.enabled);
            vscode.window.showInformationMessage(
                `nextCodeX 已${!config.enabled ? '启用' : '禁用'}`
            );
        })
    );

    // 打开设置
    context.subscriptions.push(
        vscode.commands.registerCommand('nextCodeX.openSettings', () => {
            // 打开 VSCode 设置页面
            vscode.commands.executeCommand(
                'workbench.action.openSettings',
                'nextCodeX'
            );
        })
    );

    // 接受建议
    context.subscriptions.push(
        vscode.commands.registerCommand('nextCodeX.acceptSuggestion', async () => {
            // 设置上下文变量
            await vscode.commands.executeCommand('setContext', 'nextCodeX.suggestionVisible', false);
            // 执行默认的 Tab 行为
            await vscode.commands.executeCommand('acceptSelectedSuggestion');
        })
    );

    // 取消建议
    context.subscriptions.push(
        vscode.commands.registerCommand('nextCodeX.dismissSuggestion', async () => {
            await vscode.commands.executeCommand('setContext', 'nextCodeX.suggestionVisible', false);
            await vscode.commands.executeCommand('hideSuggestWidget');
        })
    );

    // 生成代码命令
    context.subscriptions.push(
        vscode.commands.registerCommand('nextCodeX.generateCode', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('请先打开一个文件');
                return;
            }

            const selection = editor.selection;
            const text = editor.document.getText(selection);

            if (!text) {
                vscode.window.showInformationMessage('请先选择要处理的代码');
                return;
            }

            // 这里可以添加代码生成功能
            vscode.window.showInformationMessage('代码生成请求已发送');
        })
    );
}

export function deactivate() {
    if (completionTrigger) {
        completionTrigger.dispose();
    }
    console.log('nextCodeX 插件已停用');
}