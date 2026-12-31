# ZeroHuman Protocol: Technical Whitepaper (v18.0-CNSA2-P384)

**Post-Quantum Cryptographic Proof of Humanity, Zero-PII Identity & Autonomous AI Agent Governance**

**Author & Chief Architect:** Nallana Jagannath Bharadwaj (Srikakulam, Andhra Pradesh, India)  
**Angel & Domain Sponsor:** Spandana  
**Protocol Version:** v18.0-CNSA2-P384 (NSA CNSA 2.0 & NIST P-256 Sunset Compliant)

## 1. Executive Summary
Centralized identity systems store sensitive personal data and biometrics, creating massive breach risks. ZeroHuman Protocol replaces central databases with local FIDO2 hardware enclaves, domain-scoped WebAuthn PRF nullifiers, and NIST FIPS 204 ML-DSA-65 post-quantum signatures. Servers verify human authenticity and AI agent spending rules while storing zero bytes of Personally Identifiable Information (PII).

## 2. Threat Model & Cryptographic Evolution (v16.3 to v18.0)
- **Quantum Harvest-Now-Decrypt-Later:** Classical elliptic-curve signatures face future quantum decryption. ZeroHuman pairs classical hardware proofs with 3,309-byte ML-DSA-65 post-quantum signatures.
- **NIST Dec 30, 2026 P-256 Sunset & NSA CNSA 2.0:** In v18.0, all server-side issuer keys (`SYSTEM_ISSUER_JWK_P384_V18`) are upgraded to ECDSA P-384 with SHA-384, eliminating P-256 server keys ahead of 2027 regulatory cutoffs.
## 3. Core Cryptographic Primitives
1. **Hardware Root of Trust (FIDO2 / WebAuthn PRF):**
   During enrolment, the user's device generates an asymmetric keypair inside its Secure Enclave or TPM, prioritizing `ES384` (P-384) with `ES256` hardware fallback. Using the WebAuthn PRF extension, the client derives a domain-locked anti-Sybil nullifier (`SHA-512`) locally. No biometric template ever leaves the device.
2. **CNSA 2.0 Blinded Credential Issuance (ECDSA P-384 + SHA-384):**
   The client commits to a claim (such as `AGE_18_PLUS` or `SPEND_CAP_25000_INR`) using a random blinding factor and `SHA-384`. The Cloudflare Edge Worker signs this commitment using its persistent `SYSTEM_ISSUER_JWK_P384_V18` key (`ECDSA P-384 + SHA-384`), preventing cross-site tracking.
3. **Post-Quantum Attestation (FIPS 204 ML-DSA-65):**
   Every verification payload (`ZH-v18|deviceId|domainContext|nullifier|expiresAt|blindedCommitmentHex`) is signed with a 4,032-byte ML-DSA-65 secret key, producing a 3,309-byte signature verified against a 1,952-byte public key.
4. **Edge Replay & DDoS Defense (Cloudflare KV):**
   The edge verifier enforces a strict 300-second single-use challenge TTL, a 5-minute proof expiration window, origin validation, and per-IP rate limiting in `ZH_LEDGER`.
## 4. Ecosystem Modules (01 to 11)
- **Modules 01–07 (Core Identity & Fintech):** Zero-PII age/KYC proofs, WebAuthn PRF nullifiers, ML-DSA-65 signatures, and programmable INR spend caps (`merchant-demo.html`).
- **Module 08 (Camera Reality Seal - `media-seal.html`):** Signs sensor captures at the edge with ML-DSA-65 to stop deepfakes.
- **Module 09 (PQ-to-EVM Bridge - `evm-bridge.html`):** Anchors off-chain post-quantum proofs onto Base Sepolia smart contracts.
- **Module 10 (A2A Zero-Trust Handshake - `a2a-handshake.html`):** Establishes `ECDH P-384 + HKDF-SHA-384` mutually authenticated channels between autonomous AI agents.
- **Module 11 (1-Second Panic Kill-Switch - `kill-switch.html`):** Revokes compromised agent sessions globally across Cloudflare KV in under 1 second.

## 5. Global Regulatory Compliance
- **India DPDP Act 2023 & RBI Guidelines:** Zero-PII verification eliminates central biometric honeypots.
- **EU AI Act (Article 50) & Formal Verification:** Enforces deterministic human-in-the-loop spend limits verified in Lean 4.
- **US NIST 2030 & NSA CNSA 2.0:** Full transition to P-384 + SHA-384 server keys and FIPS 204 ML-DSA-65 quantum-resistant signatures.

## 6. Conclusion
ZeroHuman Protocol v18.0-CNSA2-P384 establishes a mathematically verifiable, quantum-safe foundation for human sovereignty and autonomous AI commerce with zero central PII exposure.
