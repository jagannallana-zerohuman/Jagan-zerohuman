/**
 * ZeroHuman Protocol Core SDK — v19.1-REDTEAM-HARDENED
 * Strict FIDO2 Hardware Enclave / YubiKey + Real FIPS 204 ML-DSA-65
 * One-Time Server Challenge + Memory Zeroization • 0 Bytes PII
 */

const ZH_CONFIG = {
  VERSION: "19.1.0-REDTEAM-HARDENED",
    API_BASE: ["https:", "", "zerohuman-api.jagannallana7878ai.workers.dev"].join("/"),
  HARDWARE_LAYER: "FIDO2_SECURE_ENCLAVE_OR_YUBIKEY",
  PQC_LAYER: "SOFTWARE_FIPS204_MLDSA65_PRF_DERIVED",
  ISSUER_CURVE: "P-384+SHA-384",
  ISSUER_KEY_ID: "zh-p384-2027-01",
  PQC_ALGORITHM: "FIPS-204-ML-DSA-65",
  PQC_SIG_BYTES: 3309
};

let _mldsa65 = null;
async function getMldsaEngine() {
  if (!_mldsa65) {
            const mod = await import(["https:", "", "cdn.jsdelivr.net", "npm", "@noble", "post-quantum@0.2.1", "ml-dsa.js", "+esm"].join("/"));
    _mldsa65 = mod.ml_dsa65;
  }
  return _mldsa65;
}
void getMldsaEngine();
function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex) {
  const clean = hex.replace(/^0x/, "");
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
  return out;
}

function bytesToBase64Url(bytes) {
  let bin = "";
  const u8 = new Uint8Array(bytes);
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(b64u) {
  const b64 = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  return Uint8Array.from(atob(b64 + pad), c => c.charCodeAt(0));
}

function zeroizeBuffer(buf) {
  if (buf && typeof buf.fill === "function") buf.fill(0);
}

function derToP1363(derBuf, size = 32) {
  const der = new Uint8Array(derBuf);
  if (der.length === size * 2) return der;
  let o = 2;
  if (der[1] & 0x80) o += der[1] & 0x7f;
  const rLen = der[o + 1];
  let r = der.slice(o + 2, o + 2 + rLen);
  o += 2 + rLen;
  const sLen = der[o + 1];
  let s = der.slice(o + 2, o + 2 + sLen);
  if (r.length > size) r = r.slice(r.length - size);
  if (s.length > size) s = s.slice(s.length - size);
  const raw = new Uint8Array(size * 2);
  raw.set(r, size - r.length);
  raw.set(s, size * 2 - s.length);
  return raw;
}

// Deterministic 32-Byte Seed Derivation from Hardware WebAuthn PRF via HKDF-SHA-384
async function deriveDeterministicPqcSeed(prfSecretHex, domainLabel = "ZH_MLDSA65_SEED_V18_1") {
  if (!prfSecretHex || prfSecretHex.length < 32) {
    throw new Error("HARDWARE_PRF_SECRET_REQUIRED: No software fallback permitted.");
  }
  const rawBytes = new TextEncoder().encode(prfSecretHex);
  const baseKey = await crypto.subtle.importKey(
    "raw",
    rawBytes,
    { name: "HKDF" },
    false,
    ["deriveBits"]
  );
  zeroizeBuffer(rawBytes);
  const salt = new TextEncoder().encode("ZEROHUMAN_CNSA2_P384_SALT_2027");
  const info = new TextEncoder().encode(domainLabel);
  const derivedBits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-384", salt, info },
    baseKey,
    256
  );
  return new Uint8Array(derivedBits);
}

async function generateDeterministicMldsa65Signature(prfSecretHex, messageStr) {
  const ml_dsa65 = await getMldsaEngine();
  const seed32 = await deriveDeterministicPqcSeed(prfSecretHex);
  const keys = ml_dsa65.keygen(seed32);
  zeroizeBuffer(seed32);
  const sig = ml_dsa65.sign(keys.secretKey, new TextEncoder().encode(messageStr));
  zeroizeBuffer(keys.secretKey);
  return {
    algorithm: ZH_CONFIG.PQC_ALGORITHM,
    pqcLayer: ZH_CONFIG.PQC_LAYER,
    byteLength: sig.length,
    signatureHex: bytesToHex(sig),
    signatureB64Url: bytesToBase64Url(sig),
    publicKeyHex: bytesToHex(keys.publicKey)
  };
}
let _preChg = null;
const warmChg = () => fetch(`${ZH_CONFIG.API_BASE}/challenge`, { method: "POST" }).then(r => r.json()).then(d => { if (d.challenge) _preChg = d; }).catch(() => {});
warmChg();
// Strict Hardware Passkey Enrolment (Platform Secure Enclave or Cross-Platform YubiKey)
async function enrolHardwarePasskeyWithPRF(userLabel = "ZeroHuman Sovereign Identity", attachment = undefined) {
  if (!window.PublicKeyCredential || !navigator.credentials) {
    throw new Error("WEBAUTHN_HARDWARE_UNAVAILABLE: Requires FIDO2 hardware device.");
  }
    const chgRes = _preChg || await fetch(`${ZH_CONFIG.API_BASE}/challenge`, { method: "POST" }).then(r => r.json());
  _preChg = null; warmChg();
  if (!chgRes.challenge) throw new Error("EDGE_CHALLENGE_FAILED");
  const deviceId = "zh_dev_" + bytesToHex(crypto.getRandomValues(new Uint8Array(12)));
  const prfSalt = new TextEncoder().encode("ZH_WEBAUTHN_PRF_ROOT_V19");
  const authSel = { userVerification: "required", residentKey: "preferred" };
  if (attachment === "platform" || attachment === "cross-platform") {
    authSel.authenticatorAttachment = attachment;
  }

  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: hexToBytes(chgRes.challenge),
      rp: { name: "ZeroHuman Hardware Root v19", id: window.location.hostname || "zerohumanprotocol.in" },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: `${deviceId}@zerohumanprotocol.in`, displayName: userLabel },
      pubKeyCredParams: [
        { type: "public-key", alg: -35 },
        { type: "public-key", alg: -7 }
      ],
      authenticatorSelection: authSel,
      attestation: "direct",
      extensions: { prf: { eval: { first: prfSalt } } },
      timeout: 60000
    }
  });

  const extResults = cred.getClientExtensionResults ? cred.getClientExtensionResults() : {};
  if (!extResults.prf || !extResults.prf.results || !extResults.prf.results.first) {
    throw new Error("HARDWARE_PRF_NOT_SUPPORTED_BY_DEVICE: Software fallback disabled in v19.1.");
  }
  const prfRaw = new Uint8Array(extResults.prf.results.first);
  const prfSecretHex = bytesToHex(prfRaw);
  zeroizeBuffer(prfRaw);
  const alg = cred.response.getPublicKeyAlgorithm ? cred.response.getPublicKeyAlgorithm() : -7;
  const curve = alg === -35 ? "P-384" : "P-256";
  const spki = cred.response.getPublicKey();
  const importedPub = await crypto.subtle.importKey("spki", spki, { name: "ECDSA", namedCurve: curve }, true, ["verify"]);
  const passkeyPubJwk = await crypto.subtle.exportKey("jwk", importedPub);
  const authDataBytes = cred.response.getAuthenticatorData();

  const ml_dsa65 = await getMldsaEngine();
  const pqcSeed = await deriveDeterministicPqcSeed(prfSecretHex);
  const pqcKeys = ml_dsa65.keygen(pqcSeed);
  zeroizeBuffer(pqcKeys.secretKey);

  const enrolRes = await fetch(`${ZH_CONFIG.API_BASE}/enrol`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      challenge: chgRes.challenge,
      deviceId,
      passkeyPubJwk,
      mldsaPubKeyHex: bytesToHex(pqcKeys.publicKey),
      authenticatorDataB64: bytesToBase64Url(authDataBytes),
      authenticatorAttachment: cred.authenticatorAttachment || attachment || "hardware"
    })
  }).then(r => r.json());

  if (!enrolRes.enrolled) throw new Error(enrolRes.error || "SERVER_HARDWARE_ENROL_REJECTED");

  const nullifierDigest = await crypto.subtle.digest("SHA-384", pqcSeed);
  zeroizeBuffer(pqcSeed);
  const nullifier = "zh_null_" + bytesToHex(new Uint8Array(nullifierDigest).subarray(0, 24));
  return {
    version: ZH_CONFIG.VERSION,
    deviceId,
    credentialId: bytesToBase64Url(cred.rawId),
    curve,
    aaguid: enrolRes.aaguid,
    initialSignCount: enrolRes.initialSignCount,
    prfSecretHex,
    nullifier,
    piiStoredBytes: 0
  };
}

// Hardware-Verified Credential Issuance + Real FIPS 204 ML-DSA-65 Proof (One-Time Server Challenge)
async function createZeroHumanProof({ deviceId, credentialId, curve = "P-256", prfSecretHex, nullifier, claimType = "ZH2_AGE18_HUMAN_VERIFIED", requestedAmount = null }) {
  if (!deviceId || !credentialId || !prfSecretHex) {
    throw new Error("ENROLLED_HARDWARE_DEVICE_REQUIRED");
  }
    const chgRes = _preChg || await fetch(`${ZH_CONFIG.API_BASE}/challenge`, { method: "POST" }).then(r => r.json());
  _preChg = null; warmChg();
  if (!chgRes.challenge) throw new Error("EDGE_ASSERTION_CHALLENGE_FAILED");

  const prfSalt = new TextEncoder().encode("ZH_WEBAUTHN_PRF_ROOT_V19");
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge: hexToBytes(chgRes.challenge),
      rpId: window.location.hostname || "zerohumanprotocol.in",
      allowCredentials: [{ type: "public-key", id: base64UrlToBytes(credentialId) }],
      userVerification: "required",
      extensions: { prf: { eval: { first: prfSalt } } },
      timeout: 60000
    }
  });
  const assertExt = assertion.getClientExtensionResults ? assertion.getClientExtensionResults() : {};
  let livePrfHex = prfSecretHex;
  if (assertExt.prf && assertExt.prf.results && assertExt.prf.results.first) {
    const assertRaw = new Uint8Array(assertExt.prf.results.first);
    livePrfHex = bytesToHex(assertRaw);
    zeroizeBuffer(assertRaw);
  }
  if (livePrfHex !== prfSecretHex) {
    throw new Error("HARDWARE_PRF_MISMATCH: Assertion hardware key does not match enrolled device.");
  }

  const p1363Sig = derToP1363(assertion.response.signature, curve === "P-384" ? 48 : 32);
  const issueRes = await fetch(`${ZH_CONFIG.API_BASE}/issue-credential`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-ZeroHuman-Version": ZH_CONFIG.VERSION },
    body: JSON.stringify({
      challenge: chgRes.challenge,
      deviceId,
      claimType,
      commitment: nullifier,
      assertionSignatureHex: bytesToHex(p1363Sig),
      authenticatorDataB64: bytesToBase64Url(assertion.response.authenticatorData),
      clientDataJSONB64: bytesToBase64Url(assertion.response.clientDataJSON)
    })
  });
  const issued = await issueRes.json();
  if (!issueRes.ok || !issued.issued) throw new Error(issued.error || `ISSUER_ERROR_${issueRes.status}`);

  const signPayload = JSON.stringify({ nullifier, blindedCredential: issued.blindedCredential, requestedAmount });
  const pqcSig = await generateDeterministicMldsa65Signature(livePrfHex, signPayload);

  return {
    version: ZH_CONFIG.VERSION,
    hardwareVerified: issued.hardwareVerified,
    hardwareAaguid: issued.hardwareAaguid,
    hardwareSignCount: issued.hardwareSignCount,
    issuerKeyId: issued.issuerKeyId || ZH_CONFIG.ISSUER_KEY_ID,
    nullifier,
    blindedCredential: issued.blindedCredential,
    issuerSignature: issued.issuerSignature,
    mldsa65Signature: pqcSig.signatureB64Url,
    requestedAmount,
    piiStoredBytes: 0
  };
}

async function verifyZeroHumanProof(proofBundle) {
  const res = await fetch(`${ZH_CONFIG.API_BASE}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-ZeroHuman-Version": ZH_CONFIG.VERSION },
    body: JSON.stringify({
      nullifier: proofBundle.nullifier,
      blindedCredential: proofBundle.blindedCredential,
      issuerSignature: proofBundle.issuerSignature,
      mldsa65Signature: proofBundle.mldsa65Signature,
      requestedAmount: proofBundle.requestedAmount ?? null
    })
  });
  return { httpStatus: res.status, ...(await res.json()) };
}

window.ZeroHumanSDK = {
  config: ZH_CONFIG,
  enrolHardwarePasskeyWithPRF,
  deriveDeterministicPqcSeed,
  generateDeterministicMldsa65Signature,
  createZeroHumanProof,
  verifyZeroHumanProof
};


