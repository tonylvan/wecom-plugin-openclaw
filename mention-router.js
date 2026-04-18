/**
 * @Mention 解析器 — 从群聊消息中提取被提及的 Agent
 * 参考 clowder-ai 的 parseMentions 实现
 */

// ASCII + CJK full-width punctuation that can follow a mention
const MENTION_BOUNDARY_RIGHT = '[\\s,.:;!?，。！？；：、)\\]）】」』]';
// Left boundary: @ must not be preceded by word chars
const MENTION_BOUNDARY_LEFT = '(?<!\\w)';

/**
 * Parse @mentions from message text, return agent IDs ordered by position.
 * @param {string} text
 * @param {Object.<string, {mentionPatterns: string[]}>} agentConfigs
 * @returns {string[]}
 */
export function parseMentions(text, agentConfigs) {
    if (!text || !agentConfigs) return [];

    const matches = [];
    const seen = new Set();

    for (const [agentId, config] of Object.entries(agentConfigs)) {
        const patterns = config?.mentionPatterns || [`@${agentId}`];
        for (const pattern of patterns) {
            const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            // Case-insensitive: use 'i' flag as second argument
            const regex = new RegExp(
                `${MENTION_BOUNDARY_LEFT}${escaped}(?=${MENTION_BOUNDARY_RIGHT}|$)`,
                'i'
            );
            const match = regex.exec(text);
            if (match && !seen.has(agentId)) {
                matches.push({ agentId, position: match.index });
                seen.add(agentId);
            }
        }
    }

    matches.sort((a, b) => a.position - b.position);
    return matches.map(m => m.agentId);
}

/**
 * Resolve target agent IDs from message text.
 * Returns mentioned agents, or [defaultAgentId] if none mentioned.
 * @param {string} text
 * @param {Object.<string, {mentionPatterns: string[]}>} agentConfigs
 * @param {string} defaultAgentId
 * @returns {string[]}
 */
export function resolveTargetAgents(text, agentConfigs, defaultAgentId) {
    const mentioned = parseMentions(text, agentConfigs);
    if (mentioned.length > 0) return mentioned;
    return defaultAgentId ? [defaultAgentId] : [];
}

/**
 * Extract @mentions of other agents from an agent's response text.
 * Filters out already-triggered agents.
 * @param {string} responseText
 * @param {Object.<string, {mentionPatterns: string[]}>} agentConfigs
 * @param {Set<string>} alreadyTriggered
 * @returns {string[]}
 */
export function extractMentionsFromResponse(responseText, agentConfigs, alreadyTriggered) {
    const mentioned = parseMentions(responseText, agentConfigs);
    return mentioned.filter(id => !alreadyTriggered.has(id));
}

/**
 * Remove @mention markers from text, return clean message.
 * @param {string} text
 * @param {Object.<string, {mentionPatterns: string[]}>} agentConfigs
 * @returns {string}
 */
export function cleanMentionText(text, agentConfigs) {
    if (!text || !agentConfigs) return text || '';
    let result = text;
    for (const [, config] of Object.entries(agentConfigs)) {
        const patterns = config?.mentionPatterns || [];
        for (const pattern of patterns) {
            const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`${MENTION_BOUNDARY_LEFT}${escaped}\\s*`, 'gi');
            result = result.replace(regex, '');
        }
    }
    return result.replace(/\n{3,}/g, '\n\n').trim() || text;
}
