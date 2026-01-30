import * as vscode from 'vscode';
import { LLMProvider, TokenUsageCallback } from './llmProvider';
import { getConfig } from '../utils/config';

export class CompletionProvider implements vscode.InlineCompletionItemProvider {
    private llmProvider: LLMProvider;
    private debounceTimer: NodeJS.Timeout | null = null;
    private lastRequestTime: number = 0;
    private readonly DEBOUNCE_MS = 300;
    private readonly MIN_INTERVAL_MS = 500;

    constructor(onTokenUsage?: TokenUsageCallback) {
        this.llmProvider = new LLMProvider(onTokenUsage);
    }

    async provideInlineCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        context: vscode.InlineCompletionContext,
        token: vscode.CancellationToken
    ): Promise<vscode.InlineCompletionItem[] | null> {
        const config = getConfig();
        
        if (!config.enabled) {
            return null;
        }

        if (!config.apiKey) {
            return null;
        }

        // 只在 Python 文件中触发
        if (document.languageId !== 'python') {
            return null;
        }

        // 防抖处理
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }

        return new Promise((resolve) => {
            this.debounceTimer = setTimeout(async () => {
                try {
                    // 频率限制
                    const now = Date.now();
                    if (now - this.lastRequestTime < this.MIN_INTERVAL_MS) {
                        resolve(null);
                        return;
                    }

                    // 获取当前行和上文
                    const lineText = document.lineAt(position).text.substring(0, position.character);
                    const prefix = this.getContext(document, position);
                    
                    // 简单的触发条件：行长度大于3且在合理位置
                    if (lineText.trim().length < 3) {
                        resolve(null);
                        return;
                    }

                    this.lastRequestTime = Date.now();

                    // 调用 LLM 生成代码
                    const generatedCode = await this.llmProvider.generateCode(lineText, prefix);
                    
                    if (!generatedCode || generatedCode.trim().length === 0) {
                        resolve(null);
                        return;
                    }

                    const item = new vscode.InlineCompletionItem(
                        generatedCode,
                        new vscode.Range(position, position)
                    );
                    
                    // 设置命令，当用户接受时触发
                    item.command = {
                        command: 'nextCodeX.acceptSuggestion',
                        title: 'Accept Suggestion'
                    };

                    // 设置上下文变量，表示有建议显示
                    await vscode.commands.executeCommand('setContext', 'nextCodeX.suggestionVisible', true);

                    resolve([item]);
                } catch (error) {
                    console.error('Completion error:', error);
                    resolve(null);
                }
            }, this.DEBOUNCE_MS);
        });
    }

    private getContext(document: vscode.TextDocument, position: vscode.Position): string {
        const startLine = Math.max(0, position.line - 50);
        const range = new vscode.Range(
            new vscode.Position(startLine, 0),
            position
        );
        return document.getText(range);
    }

    refreshConfig(): void {
        this.llmProvider.refreshConfig();
    }
}

export class CompletionTrigger {
    private completionProvider: CompletionProvider;
    private disposable: vscode.Disposable | undefined;

    constructor(onTokenUsage?: TokenUsageCallback) {
        this.completionProvider = new CompletionProvider(onTokenUsage);
    }

    register(context: vscode.ExtensionContext): void {
        // 注册内联补全提供者
        this.disposable = vscode.languages.registerInlineCompletionItemProvider(
            { language: 'python' },
            this.completionProvider
        );
        context.subscriptions.push(this.disposable);
    }

    refresh(): void {
        this.completionProvider.refreshConfig();
    }

    dispose(): void {
        if (this.disposable) {
            this.disposable.dispose();
        }
    }
}