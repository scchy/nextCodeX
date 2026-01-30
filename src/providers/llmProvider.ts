import * as https from 'https';
import { getConfig } from '../utils/config';

export interface LLMMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface LLMRequest {
    model: string;
    messages: LLMMessage[];
    max_tokens?: number;
    temperature?: number;
    stream?: boolean;
}

export interface LLMResponse {
    id: string;
    object: string;
    created: number;
    choices: {
        index: number;
        message: LLMMessage;
        finish_reason: string;
    }[];
    usage?: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
}

export interface TokenUsageCallback {
    (promptTokens: number, completionTokens: number): void;
}

export class LLMProvider {
    private apiEndpoint: string;
    private apiKey: string;
    private model: string;
    private onTokenUsage?: TokenUsageCallback;

    constructor(onTokenUsage?: TokenUsageCallback) {
        const config = getConfig();
        this.apiEndpoint = config.apiEndpoint;
        this.apiKey = config.apiKey;
        this.model = config.model;
        this.onTokenUsage = onTokenUsage;
    }

    async generateCode(prompt: string, context: string = ''): Promise<string | null> {
        try {
            const config = getConfig();
            const messages: LLMMessage[] = [
                {
                    role: 'system',
                    content: '你是一个专业的 Python 代码助手。根据用户输入的代码上下文，生成合适的代码补全。只返回代码，不要解释。'
                }
            ];

            if (context) {
                messages.push({
                    role: 'user',
                    content: `上下文代码:\n${context}\n\n请补全以下代码:\n${prompt}`
                });
            } else {
                messages.push({
                    role: 'user',
                    content: `请补全以下 Python 代码:\n${prompt}`
                });
            }

            const requestBody: LLMRequest = {
                model: config.model,
                messages,
                max_tokens: config.maxTokens,
                temperature: config.temperature,
                stream: false
            };

            const response = await this.makeRequest(requestBody);
            return this.extractCodeFromResponse(response);
        } catch (error) {
            console.error('LLM 请求失败:', error);
            return null;
        }
    }

    private async makeRequest(requestBody: LLMRequest): Promise<LLMResponse> {
        return new Promise((resolve, reject) => {
            const config = getConfig();
            const url = new URL(config.apiEndpoint + '/chat/completions');
            
            const postData = JSON.stringify(requestBody);
            
            const options: https.RequestOptions = {
                hostname: url.hostname,
                port: url.port || 443,
                path: url.pathname + url.search,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${config.apiKey}`,
                    'Content-Length': Buffer.byteLength(postData)
                }
            };

            const req = https.request(options, (res) => {
                let data = '';

                res.on('data', (chunk) => {
                    data += chunk;
                });

                res.on('end', () => {
                    try {
                        const response: LLMResponse = JSON.parse(data);
                        if (response.choices && response.choices.length > 0) {
                            // 记录 token 使用量
                            if (response.usage && this.onTokenUsage) {
                                this.onTokenUsage(
                                    response.usage.prompt_tokens,
                                    response.usage.completion_tokens
                                );
                            }
                            resolve(response);
                        } else {
                            reject(new Error('Invalid response from LLM'));
                        }
                    } catch (error) {
                        reject(new Error(`Failed to parse response: ${data}`));
                    }
                });
            });

            req.on('error', (error) => {
                reject(error);
            });

            req.write(postData);
            req.end();
        });
    }

    private extractCodeFromResponse(response: LLMResponse): string {
        if (response.choices && response.choices.length > 0) {
            const content = response.choices[0].message.content;
            // 清理 markdown 代码块
            return content
                .replace(/^```python\n?/, '')
                .replace(/^```\n?/, '')
                .replace(/\n?```$/, '')
                .trim();
        }
        return '';
    }

    refreshConfig(): void {
        const config = getConfig();
        this.apiEndpoint = config.apiEndpoint;
        this.apiKey = config.apiKey;
        this.model = config.model;
    }
}