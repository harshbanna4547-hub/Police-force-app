import { useEffect, useState } from "react";
import {
  completePortalMicrosoftLogin,
  PORTAL_ALLOWED_ACCOUNT_EMAIL,
  readPortalAuthSession,
  clearPortalAuthSession,
  startPortalMicrosoftLogin,
  verifyPortalMicrosoftLogin
} from "./microsoftAccountAuth.js";
import "./MicrosoftAccountAuth.css";

export default function MicrosoftAccountAuthGate({ onAuthorized }) {
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const authError = params.get("error");

    const finishCallback = async () => {
      try {
        if (authError) throw new Error(params.get("error_description") || authError);
        const session = await completePortalMicrosoftLogin(code);
        if (!active) return;
        window.history.replaceState({}, document.title, window.location.pathname);
        onAuthorized(session);
      } catch (callbackError) {
        clearPortalAuthSession();
        if (!active) return;
        setError(callbackError.message || "Microsoft login failed.");
        setChecking(false);
      }
    };

    if (code || authError) {
      void finishCallback();
      return () => { active = false; };
    }

    const existing = readPortalAuthSession();
    if (!existing) {
      window.setTimeout(() => {
        if (active) setChecking(false);
      }, 0);
      return undefined;
    }
    void verifyPortalMicrosoftLogin(existing.accessToken)
      .then((account) => {
        if (!active) return;
        onAuthorized({ ...existing, account });
      })
      .catch(() => {
        clearPortalAuthSession();
        if (!active) return;
        setChecking(false);
      });
    return () => { active = false; };
  }, [onAuthorized]);

  const handleLogin = async () => {
    setError("");
    try {
      await startPortalMicrosoftLogin();
    } catch (loginError) {
      setError(loginError.message || "Microsoft login could not start.");
    }
  };

  if (checking) {
    return (
      <main className="ms-auth-screen">
        <div className="ms-auth-card">
          <span className="ms-auth-spinner" aria-hidden="true" />
          <h1>Microsoft account verify ho raha hai…</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="ms-auth-screen">
      <section className="ms-auth-card" aria-labelledby="ms-auth-title">
        <div className="ms-auth-logo" aria-hidden="true">M</div>
        <h1 id="ms-auth-title">Police Force Portal</h1>
        <p>Sirf authorized Microsoft OneDrive account se access allowed hai.</p>
        <div className="ms-auth-account">{PORTAL_ALLOWED_ACCOUNT_EMAIL}</div>
        {error && <div role="alert" className="ms-auth-error">{error}</div>}
        <button type="button" onClick={() => void handleLogin()} className="ms-auth-login-btn">
          Sign in with Microsoft
        </button>
        <small>Login ke baad data OneDrive par permanently sync hota hai.</small>
      </section>
    </main>
  );
}
