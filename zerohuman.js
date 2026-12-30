(function(global){
  const EDGE = ["https://","zerohuman-api.jagannallana7878ai",".workers.dev"].join("");
  const toHex = u8 => Array.from(u8, b => b.toString(16).padStart(2, "0")).join("");
  const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const fb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

  const ZeroHuman = {
    version: "12.0.0-hardened",
    async authorizeSpend({ maxINR = 25000, txINR = 4500 } = {}){
      if(Number(txINR) > Number(maxINR)){
        return { verified: false, error: "POLICY_VIOLATION: SPEND_CAP_EXCEEDED (" + txINR + " > " + maxINR + ")" };
      }
      const { ml_dsa65 } = await import(["https://","esm.sh/","@noble/post-quantum@0.2.1/ml-dsa"].join(""));
      const ephemeralSeed = crypto.getRandomValues(new Uint8Array(32));
      const pqcKeys = ml_dsa65.keygen(ephemeralSeed);
      const principalId = "prin_" + toHex(crypto.getRandomValues(new Uint8Array(12)));

      const reg = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: "ZeroHuman Enterprise SDK v12", id: location.hostname },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: principalId + "@zerohumanprotocol.in", displayName: "Verified Principal" },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }],
          authenticatorSelection: { residentKey: "preferred", userVerification: "required" },
          timeout: 15000
        }
      });
      const cid = b64u(reg.rawId);
      const passkeySpkiB64 = b64u(reg.response.getPublicKey());

      await fetch(EDGE + "/enrol", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ principalId, credentialId: cid, passkeySpkiB64, mldsa65PublicKeyHex: toHex(pqcKeys.publicKey) }) });
            const kycAttestation = { provider: "DIGILOCKER_VID_ATTESTOR", attestationToken: "kyc_vid_" + toHex(crypto.getRandomValues(new Uint8Array(24))) };
      const issuerCredential = await fetch(EDGE + "/issue-credential", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ principalId, kycAttestation }) }).then(r => r.json());

      const challengeId = "chg_" + toHex(crypto.getRandomValues(new Uint8Array(12)));
      const payload = JSON.stringify({ ver: "ZH-v12.0-SDK", principalId, maxINR, txINR, challengeId, issuedAt: Math.floor(Date.now() / 1000), domain: location.hostname, piiStored: 0 });
      const pBytes = new TextEncoder().encode(payload);
      const chDigest = new Uint8Array(await crypto.subtle.digest("SHA-256", pBytes));
      const assertion = await navigator.credentials.get({ publicKey: { challenge: chDigest, rpId: location.hostname, allowCredentials: [{ type: "public-key", id: fb64u(cid) }], userVerification: "required", timeout: 15000 } });
      const mldsaSig = ml_dsa65.sign(pqcKeys.secretKey, pBytes);

      const bundle = { payload, issuerCredential, passkeyAssertion: { credentialId: cid, authenticatorData: b64u(assertion.response.authenticatorData), clientDataJSON: b64u(assertion.response.clientDataJSON), hardwareSig: b64u(assertion.response.signature) }, mldsa65PublicKeyHex: toHex(pqcKeys.publicKey), mldsa65SignatureHex: toHex(mldsaSig) };
      const res = await fetch(EDGE + "/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bundle }) });
      return res.json();
    }
  };
  global.ZeroHuman = ZeroHuman;
})(window);
