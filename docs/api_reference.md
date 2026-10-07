# API Reference and Agentic Vault

**Version:** 1.1.1
**Security Classification:** Restricted

This document details how the **Agentic Layer** of Synapse OS interfaces with external financial institutions, trading platforms, and data aggregators.

## 1. The Agentic Vault Architecture

Synapse OS does not store raw API keys for external exchanges in its core database. Instead, it utilizes a highly secured, air-gapped **Agentic Vault**.

When the Master Admin issues a command (e.g., *"Allocate 5% of liquid reserves to short-term treasuries"*), the Agentic Layer requests an ephemeral, single-use token from the Vault to execute the specific external API call.

## 2. Standardized Agent Execution

Agents are spun up dynamically based on intent parsed by the Generative Layer.

### 2.1 Agent Interface (`IAgentExecutor`)
All micro-agents must implement the strict `IAgentExecutor` TypeScript interface:

```typescript
interface IAgentExecutor {
  agentId: string;
  targetProtocol: string;
  execute(intent: IntentObject, vaultToken: string): Promise<ExecutionResult>;
  rollback(transactionId: string): Promise<void>;
}
```

### 2.2 Supported External Protocols (v1.1.1)
- **FIX API (Financial Information eXchange):** Used for direct institutional equity and commodity trading.
- **REST/WebSocket Aggregators:** Alpaca, Interactive Brokers TWS API, Bloomberg Terminal Data Feeds.
- **On-Chain RPCs:** Secure Ethereum/Solana node routing for decentralized asset management.

## 3. Developing Custom Agents

Authorized contributors can develop new micro-agents for specific high-stakes operations.

1. Create a new agent class in `app/agentic/workers/`.
2. Implement the `IAgentExecutor` interface.
3. Define strict error-handling and `rollback()` procedures. An agent that cannot gracefully roll back a failed partial transaction will be rejected during Code Review.
4. Register the agent's trigger intents in `app/generative/intent-router.ts`.

## 4. Rate Limiting and Slippage Protection

The Agentic Layer automatically wraps all external API calls with proprietary slippage protection algorithms derived from the Inference Layer.

If an agent attempts to execute a trade and the real-time market data indicates a latency-induced price discrepancy greater than `0.01%`, the agent will abort the API call, execute a rollback, and request further verbal confirmation from the Master Admin.

## 5. Audit Logging

Every API call made by the Agentic Layer is logged immutably in the PostgreSQL database, recording:
- The exact voice command transcript that triggered it.
- The biometric hash confidence score.
- The exact HTTP/FIX payload sent.
- The execution latency in milliseconds.
