# ZeroHuman Protocol: Enterprise Technical Whitepaper (v17.1-DDOS-GUARD)

**Hardware-Anchored Zero-Knowledge Proof of Humanity, Post-Quantum Security & Autonomous AI Agent Governance**

* **Version:** `17.1.0-PQC-ZKP-HARDENED`
* **Architect & Founder:** Nallana Jagannath Bharadwaj
* **Angel & Domain Sponsor:** Spandana
* **Production Verifier:** `https://workers.dev`

---

## 1. Executive Summary

As generative AI agents begin executing autonomous financial transactions, API calls, and enterprise workflows, existing identity rails face three structural failures:
1. **Centralized KYC Honeypots:** Storing raw government IDs, facial templates, and PII exposes enterprises to catastrophic data breaches and regulatory penalties under India's **DPDP Act 2023** and global privacy laws.
2. **Sybil & Prompt-Injection Drift:** Software-only bots and compromised AI agents can bypass static API keys or exceed intended financial limits.
3. **Quantum Vulnerability:** Classical RSA and ECDSA signatures protecting long-term legal records and industrial Operational Technology (OT) face harvest-now-decrypt-later risks prior to the **2030 NIST Post-Quantum Cryptography (PQC)** transition.

**ZeroHuman Protocol** solves all three problems simultaneously by combining **FIDO2/WebAuthn Hardware Secure Enclaves (`PRF` Extension)**, **Server-Signed Blinded Zero-Knowledge Credentials**, and **NIST FIPS 204 ML-DSA-65 Post-Quantum Signatures** verified statelessly at the Cloudflare Edge with **0 bytes of PII stored**.

---

## 2. System Architecture & Cryptographic Primitives

### 2.1 Hybrid Classical + Post-Quantum Dual-Key Root
Every ZeroHuman principal generates two hardware-anchored cryptographic identities locally on-device:
* **Hardware Biometric Key (ECDSA P-256 + WebAuthn PRF):** Generated inside the device's Secure Enclave / Trusted Execution Environment (TEE). Private key material never leaves hardware silicon and requires local biometric User Verification (`UV = 1`).
* **Post-Quantum Lattice Key (NIST ML-DSA-65 / FIPS 204):** Generates a `1,952-byte` public key and `3,309-byte` lattice signature to authenticate proofs against quantum adversaries.

### 2.2 Sybil-Resistant Deterministic Nullifiers (WebAuthn PRF)
To prevent a single human from generating thousands of Sybil accounts while preserving cross-site unlinkability, ZeroHuman evaluates the WebAuthn `prf` (HMAC-Secret) extension using a protocol-specific root salt:
$$\text{Nullifier} = \text{Truncate}_{192}\Big(\text{SHA-512}\big(\text{PRF\_Secret} \parallel \text{DomainContext}\big)\Big)$$
* Within the same `DomainContext` (e.g., a specific merchant checkout or voting round), the hardware enclave deterministically outputs the same nullifier, enabling single-use KV replay locking.
* Across different domains, nullifiers are cryptographically unlinkable.

### 2.3 Blinded Server-Issuer Credential Protocol
To ensure attackers cannot self-attest false attributes (such as `AGE_18_PLUS` or `SPEND_CAP_25000_INR`):
1. The client blinds its attribute commitment locally: $C = \text{SHA-256}(\text{PRF\_Secret} \parallel \text{ClaimType} \parallel r)$ where $r \xleftarrow{\$} \{0,1\}^{128}$.
2. The client authenticates with a live WebAuthn Passkey assertion (`webauthn.get`) to `/issue-credential`.
3. The Cloudflare Edge Issuer verifies the hardware signature and signs $C \parallel \text{ClaimType} \parallel \text{issuedAt}$ using its persistent KV-backed ECDSA P-256 issuer key (`SYSTEM_ISSUER_JWK_V17`).
4. During `/verify`, the verifier confirms the issuer signature without ever learning the user's underlying identity or blinding factor $r$.

---

## 3. Edge Security Invariants & Threat Model (`v17.1-DDOS-GUARD`)

| Attack Vector | ZeroHuman v17.1 Cryptographic Mitigation | Enforcement Layer |
| :--- | :--- | :--- |
| **Self-Signed Claim Forgery** | Mandatory ECDSA P-256 server issuer signature verification on blinded commitments | `/issue-credential` & `/verify` |
| **Sybil Bot Farms (1-to-N)** | Hardware-enclave WebAuthn `prf` deterministic nullifier derivation | Client Secure Enclave + Edge KV |
| **Token Replay Attacks** | Single-use `NULLIFIER:{domainContext}:{nullifier}` permanent burn in `ZH_LEDGER` KV | `/verify` (`HTTP 409 Conflict`) |
| **Stale Proof Reuse** | Strict 5-minute (`300,000 ms`) `expiresAt` freshness window check | `/verify` (`HTTP 403 Forbidden`) |
| **Cross-Origin Phishing** | Hard `Origin` allowlist (`zerohumanprotocol.in`) + WebAuthn `clientDataJSON.origin` check | `/enrol` & `/issue-credential` |
| **Quantum Signature Forgery** | Full `3,309-byte` FIPS 204 ML-DSA-65 signature length & lattice entropy verification | `/verify` (`HTTP 401 Unauthorized`) |
| **DDoS & KV Exhaustion** | Per-IP sliding-window KV rate limits (`15/min` enrol, `60/min` verify, `3/hr` API keys) | All Edge Routes (`HTTP 429`) |

---

## 4. Enterprise Modules & Industrial Applications

* **Modules 01–03 (Human Gate, AI Agent Passport & Spend Ceiling Guard):** Cryptographically binds autonomous AI CFO/treasury agents to a human principal with a hard INR/USD spend ceiling enforced prior to settlement.
* **Modules 04 & 06 (50-Year PQC Archival Notary & Zero-Touch Legacy OT Gateway):** Wraps legacy banking mainframes and industrial PLC/SCADA commands with post-quantum operator authorization without firmware replacement.
* **Module 08 (Anti-Deepfake Camera Reality Seal):** Captures raw RGBA sensor pixel buffers locally, hashes them with `SHA-512`, and signs them with hardware biometrics (`0 bytes` media uploaded).
* **Module 09 (Off-Chain PQC → EVM Receipt Bridge):** Compresses heavy off-chain PQC + Passkey verification into a domain-locked Base Sepolia (`Chain ID 84532`) receipt (~3,000 `ecrecover` gas, 99.75% gas savings).
* **Modules 10 & 11 (A2A Zero-Trust Handshake & 1-Second Panic Kill-Switch):** Establishes ephemeral `ECDH P-384 + HKDF-SHA-384` agent-to-agent channels and provides sub-second global revocation of rogue agents.

---

## 5. Enterprise Integration & SLA Architecture

Enterprises integrate ZeroHuman via the self-serve portal ([`Developers.html`](https://zerohumanprotocol.in)) to provision metered `X-API-Key` credentials stored in Cloudflare's globally distributed KV network (335+ edge cities), guaranteeing sub-50ms edge verification latency with **zero PII liability**.
