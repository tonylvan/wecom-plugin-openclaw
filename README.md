# WeCom Plugin for OpenClaw

企业微信插件，支持多 Agent 群聊。

## 功能

- **零配置多 Agent**：用户在群聊中 @任意名称，自动创建对应的 Agent session
- **跨 Agent 链式对话**：AgentA 在回复中 @AgentB，自动触发 AgentB
- **防循环机制**：maxChainLength 限制链式对话轮数

## 文件

- `monitor.js` - 主消息处理文件 (48KB)
- `mention-router.js` - @mention 解析器
- `discussion-chain.js` - 群聊讨论链状态管理
- `message-sender.js` - 消息发送
- `dynamic-routing.js` - 动态路由
- `types/config.d.ts` - TypeScript 类型定义

## 配置 (openclaw.json)

```json
{
  "channels": {
    "wecom": {
      "multiAgent": {
        "enabled": true,
        "crossAgent": {
          "enabled": true,
          "maxChainLength": 5,
          "chainCooldownSeconds": 3
        }
      }
    }
  }
}
```

无需预设 agents 列表，用户只需在群里 @任意名称即可。

## License

MIT
