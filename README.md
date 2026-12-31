# ZeroHuman Protocol (v18.1-BANK-HARDENED)

**Quantum-Safe Proof of Humanity, Zero-PII Identity & Autonomous AI Agent Control**

ZeroHuman Protocol lets banks, fintechs, and AI platforms verify unique human principals and enforce deterministic spend policies on Cloudflare KV Edge with **0 bytes of PII stored**.

## Live Ecosystem Links
- **Command Center (Modules 01–11):** [zerohumanprotocol.in](https://zerohumanprotocol.in)
- **Enterprise B2B Portal:** [Developers.html](https://zerohumanprotocol.in)
- **Fintech Checkout Sandbox:** [merchant-demo.html](https://zerohumanprotocol.in)
- **Specialized Suites (08–11):** [Camera Reality Seal](https://zerohumanprotocol.in) • [EVM Receipt Bridge](https://zerohumanprotocol.in) • [A2A Handshake](https://zerohumanprotocol.in) • [1-Sec Panic Kill-Switch](https://zerohumanprotocol.in)
- **Cloudflare Edge Verifier API:** [zerohuman-api.jagannallana7878ai.workers.dev/health](https://workers.dev)

## v18.1-BANK-HARDENED Red-Team Cryptographic Upgrades
1. **Hybrid Curve Transparency (`HARDWARE_ENCLAVE_PLUS_MLDSA65`):** Explicitly separates client WebAuthn hardware enclave attestation (`P-256`/`P-384`) from server-side `ECDSA P-384 + SHA-384` issuer signing (`kid: "zh-p384-2027-01"`).
2. **Deterministic PRF-Derived FIPS 204 ML-DSA-65 Keys:** Derives a 32-byte seed directly from hardware WebAuthn PRF (`prfSecretHex`) via `HKDF-SHA-384` (`salt: "ZEROHUMAN_CNSA2_P384_SALT_2027"`, `info: "ZH_MLDSA65_SEED_V18_1"`) to generate deterministic 1,952B public keys and 3,309B quantum-resistant signatures.
3. **Server-Side Spend-Cap Policy Enforcement:** Edge `/verify` parses `SPEND_CAP_<MAX>_INR` claims and enforces `requestedAmount <= maxCap` fail-closed (HTTP `403 SPEND_CAP_EXCEEDED`).
4. **Tamper, Forge & Replay Cryptographic Guards:** Independent test vectors validate `INVALID_ISSUER_SIGNATURE` (HTTP `401`), `INVALID_MLDSA65_SIGNATURE` (HTTP `401`), and KV single-use `REPLAY_ATTACK_BLOCKED_NULLIFIER_SPENT` (HTTP `409`).
5. **Edge Hardening & Archival Key Rotation:** Enforces `kid: "zh-p384-2027-01"` public JWK pinning, strict CORS lockdown to `zerohumanprotocol.in`, and atomic KV rate-limiting across `/challenge`, `/create-api-key`, and `/verify`.
## 3-Line B2B SDK Quickstart
```html
<script src="https://zerohumanprotocol.in"></script>
<script>
  const res = await ZeroHuman.authorizeSpend({ maxINR: 25000, txINR: 18000 });
</script>
```

## Server Verification API (v18.1-BANK-HARDENED)
Send your signed payload to `https://workers.dev` with your KV-backed `X-API-Key` header (`zh_live_v181_...`).

```bash
curl -X POST https://workers.dev \
  -H "Content-Type: application/json" \
  -H "X-API-Key: zh_live_v181_YOUR_KEY" \
  -d '{"deviceId":"zh_dev_01","nullifier":"nul_01","requestedAmount":18000,"expiresAt":1798675200000}'
```

## Regulatory & Formal Alignment
- **India DPDP Act 2023 & RBI KYC:** Zero-PII local biometric verification (`piiStoredBytes: 0`) eliminates central honeypots.
- **EU AI Act (Art. 50) & Autonomous Governance:** Cryptographically binds AI agents to human owners with edge-enforced spend caps and <1s revocation.
- **NSA CNSA 2.0 (Jan 2027) & NIST P-256 Sunset:** Combines ECDSA P-384 + SHA-384 issuer credentials with deterministic 3,309B FIPS 204 ML-DSA-65 signatures.

## Leadership
- **Founder & Architect:** Nallana Jagannath Bharadwaj (Srikakulam, Andhra Pradesh, India)
- **First Angel & Domain Sponsor:** Spandana
- **Formal Specification:** See `WHITEPAPER.md`
