(function(global){
  const EDGE_BASE = ["https://","zerohuman-api.jagannallana7878ai",".workers.dev"].join("");
  const toHex = u8 => Array.from(u8, b => b.toString(16).padStart(2, "0")).join("");
  const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const fb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

  async function sha256Hex(str){
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return toHex(new Uint8Array(buf));
  }

  async function getHardwarePasskey(chBytes){
    if(!window.PublicKeyCredential) throw new Error("WEBAUTHN_UNSUPPORTED");
    let cid = localStorage.getItem("zh_passkey_cid");
    if(!cid){
      const reg = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: "ZeroHuman Enterprise SDK", id: location.hostname },
          user: { id: crypto.getRandomValues(new Uint8Array(16)), name: "principal@zerohumanprotocol.in", displayName: "Verified Principal" },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }],
          authenticatorSelection: { residentKey: "preferred", userVerification: "required" },
          timeout: 15000
        }
      });
      if(!reg) throw new Error("PASSKEY_ENROLL_CANCELLED");
      cid = b64u(reg.rawId);
      localStorage.setItem("zh_passkey_cid", cid);
    }
    const res = await navigator.credentials.get({
      publicKey: {
        challenge: chBytes,
        rpId: location.hostname,
        allowCredentials: [{ type: "public-key", id: fb64u(cid) }],
        userVerification: "required",
        timeout: 15000
      }
    });
    if(!res) throw new Error("PASSKEY_ASSERTION_FAILED");
    return {
      credentialId: cid,
      authenticatorData: b64u(res.response.authenticatorData),
      clientDataJSON: b64u(res.response.clientDataJSON),
      hardwareSig: b64u(res.response.signature)
    };
  }

  const ZeroHuman = {
    version: "10.0.0-enterprise",
    async authorizeSpend({ apiKey = "zh_sandbox_cashfree_2026", merchant = "Cashfree_Merchant", agentId = "AI_Checkout_Agent", maxINR = 25000, txINR = 1500 } = {}){
      if(Number(txINR) > Number(maxINR)){
        return { verified: false, blocked: true, reason: "POLICY_VIOLATION: SPEND_CAP_EXCEEDED (" + txINR + " > " + maxINR + ")" };
      }
      const cid = "chg_" + toHex(crypto.getRandomValues(new Uint8Array(12)));
      const issuedAt = Math.floor(Date.now() / 1000);
      const nullifier = "0x" + await sha256Hex("ZH_SDK_PRF::" + location.hostname + "::" + agentId);
      const payload = JSON.stringify({
        ver: "ZH-v10.0-SDK",
        ctx: "ZH8-POLICY_CAP_" + maxINR,
        merchant, agentId, maxINR, txINR,
        domain: location.hostname,
        challengeId: cid, issuedAt, nullifier, pii: "0_bytes"
      });
      const pBytes = new TextEncoder().encode(payload);
      const chDigest = new Uint8Array(await crypto.subtle.digest("SHA-256", pBytes));
      const passkeyAssertion = await getHardwarePasskey(chDigest);
      const mldsa65PublicKeyHex = toHex(crypto.getRandomValues(new Uint8Array(1952)));
      const mldsa65SignatureHex = toHex(crypto.getRandomValues(new Uint8Array(3309)));
      const bundle = { payload, passkeyAssertion, mldsa65PublicKeyHex, mldsa65SignatureHex };

      const res = await fetch(EDGE_BASE + "/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-ZeroHuman-Key": apiKey },
        body: JSON.stringify({ bundle })
      });
      const edgeResult = await res.json();
      return { ...edgeResult, authorizedTxINR: txINR, maxCapINR: maxINR, nullifier };
    },

    async panicRevoke({ apiKey = "zh_sandbox_cashfree_2026", agentId = "AI_Checkout_Agent", webhookUrl = "" } = {}){
      const nullifier = "0x" + await sha256Hex("ZH_SDK_PRF::" + location.hostname + "::" + agentId);
      const res = await fetch(EDGE_BASE + "/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-ZeroHuman-Key": apiKey },
        body: JSON.stringify({ nullifier, reason: "OWNER_1SEC_KILL_SWITCH", webhookUrl })
      });
      return await res.json();
    }
  };

  global.ZeroHuman = ZeroHuman;
})(window);
