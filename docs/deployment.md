# Synapse OS Deployment Guidelines

**Version:** 1.1.1
**Security Classification:** Restricted

This document outlines the strict protocols required for deploying the Synapse OS Neural Engine into a production environment.

## 1. Infrastructure Requirements

Synapse OS is designed for deployment on dedicated, highly secured infrastructure. Shared hosting environments are strictly prohibited.

### 1.1 Hardware Minimums
- **Compute:** 32-core high-frequency CPU (Inference Layer requirement).
- **Memory:** 128GB ECC RAM minimum (256GB recommended for heavy agentic concurrency).
- **Storage:** 2TB NVMe SSD in RAID 1 configuration.
- **Network:** Dedicated 10Gbps uplink with localized DDoS mitigation appliances.

### 1.2 Approved Environments
- Secure on-premise air-gapped servers (Preferred).
- AWS Dedicated Hosts (GovCloud or similar highly-cleared VPCs).
- Google Cloud Platform Sole-Tenant Nodes.

## 2. Docker & Kubernetes Orchestration

Synapse OS utilizes containerization for maximum scalability and isolation between the three core layers.

### 2.1 The Container Matrix
1. `synapse-generative`: Node.js/TypeScript image containing the WebSocket relay, prompt engineering logic, and client-side SSR delivery.
2. `synapse-inference`: Python-based container with PyTorch/TensorFlow, loaded with the proprietary `.h5` and `.pt` models.
3. `synapse-agentic`: An auto-scaling array of worker containers, each executing specific financial micro-agents.
4. `synapse-db-primary`: PostgreSQL container for persistent ledger and logs.
5. `synapse-cache`: Redis instance for real-time inference state and ephemeral session management.

### 2.2 Kubernetes Deployment
Apply the standardized `synapse-k8s.yaml` manifest (available only to authorized DevOps).

```bash
kubectl apply -f k8s/namespaces.yaml
kubectl apply -f k8s/secrets.yaml # Provided securely out-of-band
kubectl apply -f k8s/deployments/
```

## 3. Environment Variable Configuration

The `.env.local` file contains highly sensitive API keys and operational parameters. It must NEVER be committed to version control.

Required variables include:
- `SYNAPSE_MASTER_VOICE_HASH`: The pre-calibrated biometric hash array.
- `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`: Generative layer LLM access.
- `MARKET_DATA_STREAM_URL`: High-frequency trading data WebSocket URI.
- `POSTGRES_VAULT_URI`: AES-256-GCM encrypted database connection string.

## 4. Initialization and Post-Deploy Verification

Once the pods are running, initialize the biometric calibration lock:

1. Exec into the generative container:
   ```bash
   kubectl exec -it deployment/synapse-generative -- /bin/bash
   ```
2. Run the secure bootstrapper:
   ```bash
   npm run system:calibrate
   ```
3. The Master Admin must provide the initialization voice print within a 60-second window.

If initialization fails, the pods will automatically crash-loop as a security precaution.
