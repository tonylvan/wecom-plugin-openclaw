/**
 * @Mention 解析器 — 从群聊消息中提取被提及的 Agent
 */

/**
 * Parse @mentions from message text, return agent IDs ordered by position.
 */
export declare function parseMentions(
    text: string,
    agentConfigs: Record<string, { mentionPatterns?: string[] }>
): string[];

/**
 * Resolve target agent IDs from message text.
 * Returns mentioned agents, or [defaultAgentId] if none mentioned.
 */
export declare function resolveTargetAgents(
    text: string,
    agentConfigs: Record<string, { mentionPatterns?: string[] }>,
    defaultAgentId: string
): string[];

/**
 * Extract @mentions of other agents from an agent's response text.
 * Filters out already-triggered agents.
 */
export declare function extractMentionsFromResponse(
    responseText: string,
    agentConfigs: Record<string, { mentionPatterns?: string[] }>,
    alreadyTriggered: Set<string>
): string[];

/**
 * Remove @mention markers from text, return clean message.
 */
export declare function cleanMentionText(
    text: string,
    agentConfigs: Record<string, { mentionPatterns?: string[] }>
): string;
