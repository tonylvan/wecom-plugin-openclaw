/**
 * 群聊多 Agent 讨论链管理
 * 跟踪: 谁回复了、@了谁、链深度、防循环
 *
 * In-memory store (cleared on plugin restart).
 * Discussion chains are ephemeral — they should not persist.
 */

/** @type {Map<string, DiscussionChain>} */
const activeChains = new Map();

/**
 * @typedef {Object} TurnRecord
 * @property {string} agentId
 * @property {string} agentName
 * @property {string} response
 * @property {string[]} mentionsInResponse
 * @property {number} completedAt
 */

class DiscussionChain {
    /**
     * @param {string} chatId
     * @param {string} userMessage
     * @param {string} senderId
     * @param {number} maxChainLength
     * @param {number} cooldownSeconds
     */
    constructor(chatId, userMessage, senderId, maxChainLength, cooldownSeconds) {
        this.chatId = chatId;
        this.originalMessage = userMessage;
        this.senderId = senderId;
        /** @type {TurnRecord[]} */
        this.turns = [];
        /** @type {Set<string>} */
        this.triggeredAgents = new Set();
        this.chainDepth = 0;
        this.maxChainLength = maxChainLength;
        this.cooldownSeconds = cooldownSeconds;
        this.lastTriggerAt = 0;
        this.completed = false;
        this.interrupted = false;
    }

    /**
     * Check if we can trigger another agent.
     * @param {string} agentId
     * @returns {boolean}
     */
    canTriggerNext(agentId) {
        if (this.triggeredAgents.has(agentId)) return false;
        if (this.chainDepth >= this.maxChainLength) return false;
        if (this.lastTriggerAt > 0) {
            const elapsed = Date.now() - this.lastTriggerAt;
            if (elapsed < this.cooldownSeconds * 1000) return false;
        }
        return true;
    }

    /**
     * Record an agent's completed turn.
     * @param {string} agentId
     * @param {string} agentName
     * @param {string} response
     * @param {string[]} mentionsInResponse
     */
    addTurn(agentId, agentName, response, mentionsInResponse) {
        this.turns.push({ agentId, agentName, response, mentionsInResponse, completedAt: Date.now() });
        this.triggeredAgents.add(agentId);
        this.chainDepth++;
        this.lastTriggerAt = Date.now();
    }

    /**
     * Build conversation context string for the next agent.
     * @returns {string}
     */
    getConversationContext() {
        const lines = [`[用户] ${this.originalMessage}`];
        for (const turn of this.turns) {
            lines.push(`[${turn.agentName}] ${turn.response}`);
        }
        return lines.join('\n\n');
    }
}

/**
 * Get existing chain or create a new one.
 * @param {string} chatId
 * @param {string} userMessage
 * @param {string} senderId
 * @param {number} maxChainLength
 * @param {number} cooldownSeconds
 * @returns {DiscussionChain}
 */
export function getOrCreateChain(chatId, userMessage, senderId, maxChainLength, cooldownSeconds) {
    let chain = activeChains.get(chatId);
    if (!chain || chain.completed || chain.interrupted) {
        chain = new DiscussionChain(chatId, userMessage, senderId, maxChainLength, cooldownSeconds);
        activeChains.set(chatId, chain);
    }
    return chain;
}

/**
 * Get existing chain without creating.
 * @param {string} chatId
 * @returns {DiscussionChain | undefined}
 */
export function getChain(chatId) {
    return activeChains.get(chatId);
}

/**
 * Mark chain as completed.
 * @param {string} chatId
 */
export function completeChain(chatId) {
    const chain = activeChains.get(chatId);
    if (chain) chain.completed = true;
}

/**
 * Mark chain as interrupted (user sent new message).
 * @param {string} chatId
 */
export function interruptChain(chatId) {
    const chain = activeChains.get(chatId);
    if (chain) chain.interrupted = true;
}

/**
 * Clear chain from store.
 * @param {string} chatId
 */
export function clearChain(chatId) {
    activeChains.delete(chatId);
}

/**
 * Check if there's an active (incomplete, non-interrupted) chain.
 * @param {string} chatId
 * @returns {boolean}
 */
export function isChainActive(chatId) {
    const chain = activeChains.get(chatId);
    return chain !== undefined && !chain.completed && !chain.interrupted;
}

/**
 * Clean up expired chains (older than maxAgeMs).
 * @param {number} maxAgeMs - default 5 minutes
 * @returns {number} count removed
 */
export function cleanupExpired(maxAgeMs = 5 * 60 * 1000) {
    const now = Date.now();
    let removed = 0;
    for (const [chatId, chain] of activeChains) {
        // Check using the last turn's time, or the start (approximated by lastTriggerAt)
        const lastActivity = chain.lastTriggerAt || now;
        if (now - lastActivity > maxAgeMs) {
            activeChains.delete(chatId);
            removed++;
        }
    }
    return removed;
}

/**
 * Clear all chains (for testing).
 */
export function resetChains() {
    activeChains.clear();
}
