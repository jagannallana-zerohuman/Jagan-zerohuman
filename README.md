# ZeroHuman Protocol (v18.0-CNSA2-P384)

**Quantum-Safe Proof of Humanity, Zero-PII Identity & AI Agent Control**

ZeroHuman Protocol lets banks, apps, and AI agents confirm real human users and enforce spend rules without saving personal data on central servers.

## Live Ecosystem Links
- **Command Hub:** [zerohumanprotocol.in](https://zerohumanprotocol.in "ZeroHuman Protocol Command Center")
- **API Key Portal:** [Developers Portal](https://zerohumanprotocol.in "ZeroHuman Developers Portal")
- **Checkout Demo:** [Merchant Demo](https://zerohumanprotocol.in "ZeroHuman Merchant Demo")
- **Security Suites (08–11):** Media Seal, Base Sepolia Bridge, A2A Handshake, and Panic Kill-Switch
- **Edge Verifier:** [Cloudflare Worker API](https://workers.dev "ZeroHuman Cloudflare Worker")
## v18.0-CNSA2-P384 Security Architecture
1. **NSA CNSA 2.0 & NIST P-256 Sunset:** Server issuer keys (`SYSTEM_ISSUER_JWK_P384_V18`) use ECDSA P-384 with SHA-384, removing all P-256 server keys ahead of 2027 compliance gates.
2. **FIPS 204 ML-DSA-65 Signatures:** Uses 1,952-byte public keys and 3,309-byte post-quantum signatures to protect archives and agent payouts from quantum threats.
3. **WebAuthn PRF Anti-Sybil:** Derives domain-scoped hardware nullifiers inside FIDO2 secure enclaves with 0 bytes of stored PII.
4. **KV Replay & DDoS Protection:** Enforces 300-second single-use nonces, 5-minute proof freshness windows, strict CORS, and per-IP rate limits.

## 3-Line B2B Quickstart
```html
<script src="https://zerohumanprotocol.in"></script>
<script>
  const res = await ZeroHuman.authorizeSpend({ maxINR: 25000, txINR: 4500 });
</script>
```
## Server Verification API (v18.0)
Send your signed payload to the edge verifier endpoint (`https://workers.dev`) with your `X-API-Key` header.

```bash
curl -X POST https://workers.dev \
  -H "Content-Type: application/json" \
  -H "X-API-Key: zh_live_YOUR_KEY" \
  -d '{"deviceId":"zh_dev_01","nullifier":"nul_01","expiresAt":1798675200000}'
```

## Regulatory & Formal Alignment
- **India DPDP Act & RBI KYC:** Zero-PII local checks avoid central biometric storage.
- **EU AI Act (Art. 50) & Lean 4:** Binds AI agents to verified human owners with strict spend limits.
- **US NIST 2030 & CNSA 2.0:** Hybrid P-384 and ML-DSA-65 signatures meet post-quantum standards.

## Leadership
- **Founder & Architect:** Nallana Jagannath Bharadwaj (Srikakulam, Andhra Pradesh)
- **Angel & Domain Sponsor:** Spandana
- **Whitepaper:** See `WHITEPAPER.md`
