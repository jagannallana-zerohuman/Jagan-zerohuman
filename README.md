# 🛡️ ZeroHuman Protocol (`v17.1-DDOS-GUARD`)

**Post-Quantum Cryptographic Proof of Humanity, Zero-PII Identity & Autonomous AI Agent Governance**

[![Protocol Version](https://shields.io)](https://zerohumanprotocol.in)
[![Post-Quantum](https://shields.io)](https://zerohumanprotocol.in)
[![Hardware Auth](https://shields.io)](https://zerohumanprotocol.in)
[![Privacy](https://shields.io)](https://zerohumanprotocol.in)

**ZeroHuman Protocol** is a zero-PII, hardware-anchored cryptographic infrastructure enabling enterprises, fintechs, banks, and autonomous AI systems to verify **human uniqueness**, **age/policy compliance**, and **human-principled AI delegation** without storing personal identifiable information (PII) or biometric templates on central servers.

---

## 🌐 Live Production Ecosystem

| Surface / Suite | Production Endpoint | Description |
| :--- | :--- | :--- |
| **11-Module Command Center** | [zerohumanprotocol.in](https://zerohumanprotocol.in) | Full interactive ZKP + PQC cryptographic suite |
| **Self-Serve B2B API Portal** | [zerohumanprotocol.in/Developers.html](https://zerohumanprotocol.in) | Instant KV-backed `X-API-Key` provisioning (100 free calls) |
| **Fintech Checkout Sandbox** | [zerohumanprotocol.in/merchant-demo.html](https://zerohumanprotocol.in) | Hardware spend-ceiling & replay-guard payment demo |
| **Module 08: Camera Reality Seal** | [zerohumanprotocol.in/media-seal.html](https://zerohumanprotocol.in) | Anti-deepfake live optical sensor RGBA SHA-512 + PQC seal |
| **Module 09: EVM Receipt Bridge** | [zerohumanprotocol.in/evm-bridge.html](https://zerohumanprotocol.in) | Off-chain PQC/Passkey to Base Sepolia (`84532`) receipt (~3K gas) |
| **Module 10: A2A Handshake** | [zerohumanprotocol.in/a2a-handshake.html](https://zerohumanprotocol.in) | Ephemeral ECDH P-384 + HKDF-SHA-384 agent session exchange |
| **Module 11: Panic Kill-Switch** | [zerohumanprotocol.in/kill-switch.html](https://zerohumanprotocol.in) | Sub-second hardware-signed emergency agent revocation |
| **B2B Browser SDK** | [zerohumanprotocol.in/zerohuman.js](https://zerohumanprotocol.in) | Drop-in client SDK for WebAuthn PRF + ML-DSA-65 proofs |
| **Cloudflare Edge Verifier** | `https://workers.dev` | Stateless global edge verifier backed by `ZH_LEDGER` KV |

---

## 🔐 v17.1-DDOS-GUARD Cryptographic Hardening

ZeroHuman `v17.1` enforces defense-in-depth across client secure enclaves and Cloudflare's global edge network:

1. **Server Issuer-Signed Blinded Credentials (ECDSA P-256):** Eliminates self-signed claim forgery. Claims (e.g., `AGE_18_PLUS`, `SPEND_CAP_25000_INR`) are blinded on-device via SHA-256 and signed by the edge issuer keypair (`SYSTEM_ISSUER_JWK_V17`).
2. **Sybil-Resistant Hardware Nullifiers (`WebAuthn PRF`):** Uses the FIDO2 `prf` (HMAC-Secret) extension inside the device secure enclave to derive deterministic domain-scoped nullifiers (`1 Human = 1 Hardware Principal`), blocking Sybil farm creation.
3. **Single-Use KV Challenges & Biometric UV Enforcement:** `/challenge` issues 300-second single-use nonces burned upon `/enrol`; `/issue-credential` verifies WebAuthn `clientDataJSON` origin, User Verified (`UV`) biometric flags, and IEEE P1363 ECDSA signatures.
4. **Full 3,309-Byte NIST ML-DSA-65 Post-Quantum Signatures (FIPS 204):** Protects long-term notarization, OT gateways, and agentic authorizations against harvest-now-decrypt-later quantum threats (`1,952B` public key, `3,309B` signature).
5. **5-Minute Freshness Window, Strict CORS & Edge DDoS Rate-Limiting:** Enforces strict `expiresAt` replay windows, locks enrolment/issuance origins to `https://zerohumanprotocol.in`, and enforces per-IP KV rate limits across all public endpoints.

---

## ⚡ 3-Line B2B Enterprise Quickstart

### 1. Client-Side Authorization (`zerohuman.js`)
```html
<script src="https://zerohumanprotocol.in"></script>
<script>
  const receipt = await ZeroHuman.authorizeSpend({
    maxINR: 25000,
    txINR: 4500,
    domainContext: 'MERCHANT_CHECKOUT_PROD'
  });
  console.log(receipt); // { verified: true, pqcVerifiedBytes: 3309, piiStoredBytes: 0 }
</script>
```

### 2. Server-Side Edge Verification (`cURL`)
```bash
curl -X POST https://workers.dev \
  -H "Content-Type: application/json" \
  -H "X-API-Key: zh_live_YOUR_ENTERPRISE_KEY" \
  -d '{
    "deviceId": "zh_dev_...",
    "nullifier": "nul_...",
    "domainContext": "FINTECH_CHECKOUT_PROD",
    "expiresAt": 1798675200000,
    "blindedCredential": { ... },
    "mldsaSignatureHex": "...3309_BYTES_HEX...",
    "signedMessage": "ZH-v17|..."
  }'
```

---

## 📜 Statutory & Regulatory Alignment

* **India DPDP Act 2023 & RBI Digital KYC:** Zero-PII data minimization architecture; no central Aadhaar/biometric honeypot stored on servers.
* **EU AI Act (Article 50) & Formal Invariants:** Cryptographically binds autonomous AI agents to verified human principals with hardware spend ceilings and emergency kill-switches modeled in Lean 4.
* **US NIST 2030 PQC Mandate:** Hybrid classical + FIPS 204 ML-DSA-65 signatures for 50-year archival notarization and legacy OT infrastructure.

---

## 👤 Leadership & Governance

* **Founder & Chief Architect:** Nallana Jagannath Bharadwaj (Srikakulam, Andhra Pradesh, India)
* **First Angel & Domain Sponsor:** Spandana
* **Full Technical Whitepaper:** See [`WHITEPAPER.md`](./WHITEPAPER.md)
