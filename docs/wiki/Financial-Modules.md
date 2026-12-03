# Financial Modules

- **Market Watch**: Live quotes via Yahoo Finance (primary) → Alpha Vantage → Finnhub → 60s LRU cache.
- **Net Worth Consolidation**: Aggregates tracked holdings (valued at live prices) + PostgreSQL cash accounts.
- **QBurns**: Computes monthly burn rate, net burn, and runway months from PostgreSQL transactions.
- **InvestIQ**: Scores portfolio diversification, momentum, and liquidity on a 0–100 scale.
