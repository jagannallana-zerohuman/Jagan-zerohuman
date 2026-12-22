❓ ZeroHuman Protocol — Official FAQ & Differentiation Guide

Protocol: ZeroHuman Protocol (v1.0)
Author: Nallana Jagannath Bharadwaj (Co-architected with Google AI)
Repository: https://github.com/jagannallana-zerohuman/Jagan-zerohuman

📊 1. How is ZeroHuman Protocol different from Worldcoin, Gitcoin Passport, and CAPTCHA?

Unlike existing solutions that compromise either user privacy, accessibility, or future quantum security, ZeroHuman Protocol unites hardware-bound biometrics, Zero-Knowledge math, and NIST Post-Quantum Cryptography on everyday smartphones:

Security & Privacy Pillar	Traditional CAPTCHA	Gitcoin Passport / Legacy PoH	Worldcoin (World ID)	ZeroHuman Protocol (Ours)
AI & Deepfake Resistance
	❌ Low (Bypassed by modern AI agents)	⚠️ Moderate (Vulnerable to AI social farms)	✅ High (Physical biometric scan)	✅ Maximum (Hardware WebAuthn + 2048-bit ZK-Math)
Privacy & Data Exposure
	⚠️ Tracks IP & browser cookies	⚠️ Links public wallets & social accounts	❌ Intrusive (Requires dedicated Iris-scanning hardware)	✅ Zero Data Exposed (Biometrics never leave your phone)
Quantum Resistance (PQC)
	❌ Vulnerable (Classical TLS/RSA)	❌ Vulnerable (Classical ECDSA)	❌ Vulnerable (Classical Semaphore ZK curves)	✅ 100% Quantum-Safe (NIST ML-DSA-65 + GF(p))
Hardware Accessibility
	✅ Any browser	⚠️ Requires Web3 wallet setup	❌ Requires physical Orb station	✅ Any Smartphone (Uses built-in Face ID / Touch ID)
Sybil & Replay Protection
	❌ None	⚠️ Partial	✅ Deterministic Nullifiers	✅ Unlinkable Nullifiers + 5-Min Anti-Replay Timer

📊 1. How is ZeroHuman Protocol different from Worldcoin, Gitcoin Passport, and CAPTCHA?Export to Sheets

💬 2. Technical & Security FAQs (Peer-Review Ready)


Q1: Does ZeroHuman store my Face ID, fingerprint, or personal data on any server?

No — Zero bytes of personal or biometric data ever leave your device.
ZeroHuman uses your phone's local Secure Enclave / Trusted Execution Environment (via WebAuthn) strictly as a local lock to derive a cryptographic secret witness (x). Only a mathematical Zero-Knowledge Proof (R, s) and an anonymous nullifier are shared with the verifier.

Q2: Why does ZeroHuman need Post-Quantum Cryptography (ML-DSA-65) today?

Legacy digital identity protocols rely on elliptic-curve cryptography (ECDSA / RSA), which future quantum computers running Shor's algorithm will break. Furthermore, adversaries use "Harvest Now, Decrypt Later" attacks to collect identity proofs today and forge them once quantum hardware matures. ZeroHuman integrates NIST FIPS 204 (ML-DSA-65) from day one so human proofs remain unforgeable in the post-quantum era.

Q3: How does ZeroHuman prevent one person from creating 1,000 fake accounts (Sybil Attacks)?

For every application context (app_id), your device computes a deterministic, one-way Nullifier:
\(N=\text{SHA3-512}(x\parallel \text{app\_id})\)
If the same human tries to register a second time on the same platform, the exact same Nullifier N is generated, and the verifier immediately rejects it (Sybil Attack Blocked). However, because app_id is different for every app, nobody can track you across different websites.

Q4: What stops a hacker from taking a screenshot of someone's QR Proof and reusing it?

Every ZeroHuman proof embeds a strict Unix timestamp with a 300-second (5-minute) validity window signed inside the cryptographic token. Any proof older than 5 minutes is automatically rejected by verifiers (Anti-Replay Protection).

Q5: Can someone steal this idea and patent it to block open-source adoption?

No. The ZeroHuman Whitepaper, cryptographic engine, and live prototype were publicly timestamped on GitHub on December 22, 2026 under the MIT Open-Source License, establishing permanent global Prior Art. No third party can claim exclusive patent rights over this published architecture.

Q6: What is the roadmap for ZeroHuman Protocol (v1.0 and beyond)?

• Phase 1 (Completed): Foundational Whitepaper, 2048-bit Finite Field ZK-Math + PQC Python Engine (v0.2), and Live Biometric Web App Prototype (v0.5).
• Phase 2 (Next): Developer REST API & JavaScript SDK (Sign in with ZeroHuman button for third-party websites and banks).
• Phase 3 (Future): Decentralized verifier smart contracts and enterprise security audits.
