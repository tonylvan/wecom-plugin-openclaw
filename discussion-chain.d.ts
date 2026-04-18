/**
 * 群聊多 Agent 讨论链管理
 */

export interface TurnRecord {
    agentId: string;
    agentName: string;
    response: string;
    mentionsInResponse: string[];
    completedAt: number;
}

export interface DiscussionChain {
    chatId: string;
    originalMessage: string;
    senderId: string;
    turns: TurnRecord[];
    triggeredAgents: Set<string>;
    chainDepth: number;
    maxChainLength: number;
    cooldownSeconds: number;
    lastTriggerAt: number;
    completed: boolean;
    interrupted: boolean;
    canTriggerNext(agentId: string): boolean;
    addTurn(agentId: string, agentName: string, response: string, mentionsInResponse: string[]): void;
    getConversationContext(): string;
}

export declare function getOrCreateChain(
    chatId: string, userMessage: string, senderId: string,
    maxChainLength: number, cooldownSeconds: number
): DiscussionChain;

export declare function getChain(chatId: string): DiscussionChain | undefined;
export declare function completeChain(chatId: string): void;
export declare function interruptChain(chatId: string): void;
export declare function clearChain(chatId: string): void;
export declare function isChainActive(chatId: string): boolean;
export declare function cleanupExpired(maxAgeMs?: number): number;
export declare function resetChains(): void;
