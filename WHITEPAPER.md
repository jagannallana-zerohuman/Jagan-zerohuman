# ZeroHuman Protocol: Technical Whitepaper (v18.1-BANK-HARDENED)

**Post-Quantum Cryptographic Proof of Humanity, Zero-PII Identity & Autonomous AI Agent Governance**

**Author & Chief Architect:** Nallana Jagannath Bharadwaj (Srikakulam, Andhra Pradesh, India)  
**First Angel & Domain Sponsor:** Spandana  
**Protocol Version:** v18.1-BANK-HARDENED (NSA CNSA 2.0 & NIST P-256 Sunset Compliant)

## 1. Executive Summary
Centralized identity architectures accumulate sensitive personal data and biometric templates, creating systemic breach liabilities. ZeroHuman Protocol replaces central PII databases with hardware FIDO2 secure enclaves, deterministic WebAuthn PRF key derivation (`HKDF-SHA-384`), ECDSA P-384 + SHA-384 issuer credentials (`kid: "zh-p384-2027-01"`), and NIST FIPS 204 ML-DSA-65 post-quantum signatures. Cloudflare KV Edge nodes verify human authenticity and enforce AI agent spend ceilings while storing **0 bytes of Personally Identifiable Information (PII)**.

## 2. Threat Model & Hardening Evolution (v18.0 to v18.1-BANK-HARDENED)
- **Quantum Harvest-Now-Decrypt-Later:** Classical elliptic-curve signatures face future quantum cryptanalysis. ZeroHuman pairs hardware enclave attestations with 3,309-byte FIPS 204 ML-DSA-65 signatures (`hybridMode: "HARDWARE_ENCLAVE_PLUS_MLDSA65"`).
- **NIST P-256 Sunset & NSA CNSA 2.0:** All server-side issuer credentials use `ECDSA P-384 + SHA-384` pinned to key identifier `kid: "zh-p384-2027-01"` (`ISSUER_PRIVATE_JWK_P384`), eliminating legacy P-256 server keys ahead of 2027 compliance gates.
- **Red-Team Bank Hardening (v18.1):** Eliminates ephemeral random PQC keys in favor of hardware PRF-derived deterministic ML-DSA-65 keys, enforces server-side `SPEND_CAP_<MAX>_INR` policy auditing (HTTP `403` fail-closed), and locks down edge routes with strict CORS and atomic KV rate-limiting.

## 3. Formal Cryptographic Primitives (v18.1-BANK-HARDENED)
1. **Hardware Root of Trust & Deterministic PRF-HKDF-SHA-384:**
   During WebAuthn enrolment, the authenticator generates a hardware-bound keypair (`ES384` P-384 prioritized, `ES256` fallback) and evaluates the WebAuthn `prf` extension (`prfSecretHex`). The client derives a 256-bit post-quantum seed via `HKDF-SHA-384` (`salt: "ZEROHUMAN_CNSA2_P384_SALT_2027"`, `info: "ZH_MLDSA65_SEED_V18_1"`) to deterministically instantiate a FIPS 204 ML-DSA-65 keypair (1,952B public key, 4,032B secret key) alongside domain-scoped `SHA-384` anti-Sybil nullifiers.
2. **CNSA 2.0 Blinded Credential Issuance (`kid: "zh-p384-2027-01"`):**
   The client commits to a structured claim (e.g., `AGE_18_PLUS` or `SPEND_CAP_25000_INR`) using a 128-bit cryptographic blinding factor (`SHA-256`). After verifying the hardware WebAuthn assertion signature on-edge, the Cloudflare Worker signs the blinded commitment using `ECDSA P-384 + SHA-384` (`kid: "zh-p384-2027-01"`), supporting archival key rotation without cross-site linkability.
3. **Post-Quantum Attestation & Server-Side Spend-Cap Enforcement:**
   Every verification payload (`ZH-v18|deviceId|domainContext|nullifier|expiresAt|blindedCommitmentHex`) is signed with the deterministic ML-DSA-65 secret key, producing a 3,309-byte signature. During `/verify`, the edge worker validates both the P-384 issuer signature (`INVALID_ISSUER_SIGNATURE` HTTP `401`) and ML-DSA-65 signature (`INVALID_MLDSA65_SIGNATURE` HTTP `401`), and parses `SPEND_CAP_<MAX>_INR` to enforce `requestedAmount <= maxCap` (`SPEND_CAP_EXCEEDED` HTTP `403`).
4. **Atomic KV Replay Guard & Rate-Limiting (`ZH_LEDGER`):**
   Cloudflare KV enforces 300-second single-use challenges, 5-minute proof freshness windows, single-use nullifier consumption (`REPLAY_ATTACK_BLOCKED_NULLIFIER_SPENT` HTTP `409`), strict origin locking to `zerohumanprotocol.in`, and atomic per-IP rate-limiting across `/challenge`, `/create-api-key`, and `/verify`.

## 4. Ecosystem Architecture (Modules 01 to 11)
- **Modules 01–07 (Core Identity & Enterprise SDK):** Age 18+ ZKP gate, AI Agent Passports, programmable INR Spend-Cap policies, 50-year ML-DSA-65 notary, red-team tamper/forge/replay verifier, legacy OT PQC gateway, and Cloudflare KV risk engine (`zerohuman.js`, `Developers.html`, `merchant-demo.html`).
- **Module 08 (Camera Reality Seal — `media-seal.html`):** Computes local `SHA-512` optical sensor pixel digests (`0 bytes` uploaded) signed with WebAuthn PRF + deterministic ML-DSA-65 (`kid: "zh-p384-2027-01"`).
- **Module 09 (Off-Chain PQ → EVM Bridge — `evm-bridge.html`):** Verifies CNSA 2.0 + ML-DSA-65 proofs on Cloudflare Edge before minting domain-locked Base Sepolia (`84532`) EVM receipts (~3K `ecrecover` gas).
- **Module 10 (A2A Zero-Trust Handshake — `a2a-handshake.html`):** Derives mutual `ECDH P-384 + HKDF-SHA-384` session commitments anchored to a server-verified human principal.
- **Module 11 (1-Second Panic Kill-Switch — `kill-switch.html`):** Issues biometric + ML-DSA-65 signed global revocation certificates across Cloudflare KV in `<1 second` with single-use replay protection.

## 5. Statutory & Regulatory Compliance
- **India DPDP Act 2023 & RBI KYC:** Zero-PII local biometric verification (`piiStoredBytes: 0`) eliminates centralized identity honeypots.
- **EU AI Act (Article 50) & Autonomous Agent Safety:** Cryptographically binds autonomous AI agents to human principals with server-enforced spend caps and instant revocation.
- **NSA CNSA 2.0 (Jan 2027) & NIST P-256 Sunset:** Full compliance via `ECDSA P-384 + SHA-384` (`kid: "zh-p384-2027-01"`) and deterministic 3,309B FIPS 204 ML-DSA-65 signatures.

## 6. Conclusion
ZeroHuman Protocol **v18.1-BANK-HARDENED** delivers a bank-grade, mathematically verifiable, and post-quantum secure foundation for human sovereignty and autonomous AI commerce with zero central PII storage.
