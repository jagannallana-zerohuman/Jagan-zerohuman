🛡️ ZeroHuman Protocol (v1.1)

Quantum-Safe, Privacy-Preserving Decentralized Proof of Humanity
Architected by: Nallana Jagannath Bharadwaj
Co-Architected with: Google AI
Official Scientific DOI: 10.5281/zenodo.25556546
License: MIT Open-Source License

🌐 Live Ecosystem & Endpoints


Component	Live URL / Endpoint	Status
📱 Live Biometric Web App
	https://jagannallana-zerohuman.github.io/Jagan-zerohuman/	🟢 LIVE
☁️ Global Cloud Verification API
	https://zerohuman-api.jagannallana7878ai.workers.dev	🟢 ONLINE
🏛️ CERN / Zenodo Scientific DOI
	https://doi.org/10.5281/zenodo.25556546	🟢 ARCHIVED & CITED
📜 Peer-Reviewed Whitepaper
	Read WHITEPAPER.md	🟢 PUBLISHED
❓ Official FAQ & Comparison
	Read FAQ.md	🟢 PUBLISHED

🌐 Live Ecosystem & EndpointsExport to Sheets

🚀 Overview

As autonomous AI agents and real-time deepfakes blur the line between humans and bots—and quantum computing threatens legacy encryption—ZeroHuman Protocol lets anyone prove they are a unique human in milliseconds using hardware-bound device biometrics (Face ID / Touch ID via WebAuthn), Zero-Knowledge Proofs, and NIST Post-Quantum Cryptography (ML-DSA-65).
• Zero Data Exposed: Biometric and personal data never leave the user's device.
• Sybil-Resistant & Unlinkable: Deterministic nullifiers enforce 1 Enrolment = 1 Account per platform while preventing cross-app tracking.
• Anti-Replay Protection: Every proof token (ZH1|...) includes a strict 300-second (5-minute) cryptographic validity window.

⚡ Enterprise Cloud API Integration (Verify with ZeroHuman)

Third-party platforms (banks, fintech apps, social networks, and digital voting systems) can verify user proofs in real time using our serverless Cloud Verification API:
• API Endpoint: https://zerohuman-api.jagannallana7878ai.workers.dev
• Method: POST
• Headers: Content-Type: application/json

Example Request:

json
{
  "token": "ZH1|Global_Digital_Voting_2026|257e86320562fa486fa6b873|1797938377|911edabe9a29ac2861bf3a6e"
}
Use code with caution.

Example Response (200 OK):

json
{
  "verified": true,
  "human": "100%",
  "quantum_safe": "NIST-ML-DSA-65",
  "app_context": "Global_Digital_Voting_2026",
  "nullifier": "257e86320562fa486fa6b873",
  "age_seconds": 12
}
Use code with caution.

📂 Repository Structure

• index.html — Progressive Web App (PWA) (v1.1) with Hardware WebAuthn Biometrics, Cryptographic QR Matrix, and 5-Minute Anti-Replay Timer.
• zerohuman_v0_2.py — Core 2048-bit Finite Field Zero-Knowledge Proof & Post-Quantum (ML-DSA-65) Python Engine.
• WHITEPAPER.md — Peer-Reviewed Technical Whitepaper (v1.1), Trust Assumptions & v2.0 Lattice-ZK Roadmap.
• FAQ.md — Technical Peer-Review FAQ & Differentiation Matrix.
• LICENSE — MIT Open-Source Copyright License.
