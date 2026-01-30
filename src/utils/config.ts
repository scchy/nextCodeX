import * as vscode from 'vscode';

export interface NextCodeXConfig {
    enabled: boolean;
    provider: string;
    apiEndpoint: string;
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
}

export function getConfig(): NextCodeXConfig {
    const config = vscode.workspace.getConfiguration('nextCodeX');
    return {
        enabled: config.get<boolean>('enabled', true),
        provider: config.get<string>('provider', 'OpenAI Compatible'),
        apiEndpoint: config.get<string>('apiEndpoint', 'https://api.kimi.com/coding/v1'),
        apiKey: config.get<string>('apiKey', ''),
        model: config.get<string>('model', 'kimi-for-coding'),
        maxTokens: config.get<number>('maxTokens', 256),
        temperature: config.get<number>('temperature', 0.2),
    };
}

export async function updateConfig(key: keyof NextCodeXConfig, value: any): Promise<void> {
    const config = vscode.workspace.getConfiguration('nextCodeX');
    await config.update(key, value, true);
}

export function isConfigValid(): boolean {
    const config = getConfig();
    return config.apiKey.length > 0 && config.apiEndpoint.length > 0;
}