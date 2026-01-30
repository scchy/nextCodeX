import * as vscode from 'vscode';

export interface DailyTokenUsage {
    date: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
}

export class TokenTracker {
    private context: vscode.ExtensionContext;
    private static readonly STORAGE_KEY = 'nextCodeX.dailyTokenUsage';

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
    }

    /**
     * 记录 token 使用量
     */
    recordUsage(promptTokens: number, completionTokens: number): void {
        const today = this.getTodayString();
        const usage = this.getUsage();
        
        // 检查是否是新的一天
        if (usage.date !== today) {
            // 重置为新的一天
            usage.date = today;
            usage.promptTokens = 0;
            usage.completionTokens = 0;
            usage.totalTokens = 0;
        }

        usage.promptTokens += promptTokens;
        usage.completionTokens += completionTokens;
        usage.totalTokens += promptTokens + completionTokens;

        this.saveUsage(usage);
    }

    /**
     * 获取今日 token 使用量
     */
    getTodayUsage(): DailyTokenUsage {
        const today = this.getTodayString();
        const usage = this.getUsage();
        
        if (usage.date !== today) {
            return {
                date: today,
                promptTokens: 0,
                completionTokens: 0,
                totalTokens: 0
            };
        }
        
        return usage;
    }

    /**
     * 获取格式化的今日使用量字符串
     */
    getFormattedTodayUsage(): string {
        const usage = this.getTodayUsage();
        return `${this.formatNumber(usage.totalTokens)} tokens`;
    }

    /**
     * 清空历史记录
     */
    clearUsage(): void {
        const today: DailyTokenUsage = {
            date: this.getTodayString(),
            promptTokens: 0,
            completionTokens: 0,
            totalTokens: 0
        };
        this.saveUsage(today);
    }

    private getUsage(): DailyTokenUsage {
        const stored = this.context.globalState.get<DailyTokenUsage>(TokenTracker.STORAGE_KEY);
        if (stored) {
            return stored;
        }
        
        return {
            date: this.getTodayString(),
            promptTokens: 0,
            completionTokens: 0,
            totalTokens: 0
        };
    }

    private saveUsage(usage: DailyTokenUsage): void {
        this.context.globalState.update(TokenTracker.STORAGE_KEY, usage);
    }

    private getTodayString(): string {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    private formatNumber(num: number): string {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }
}
