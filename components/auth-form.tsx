"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { browserApi } from "@/lib/api";
import { privacyUrl, termsUrl } from "@/lib/policy-links";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    submitting.current = true;
    setBusy(true);
    setMessage("");
    try {
      const result = await browserApi<{ accessToken: string }>(registering ? "/auth/register" : "/auth/login", {
        method: "POST",
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          ...(registering ? { name: form.get("name") } : {}),
          email: form.get("email"), password: form.get("password"),
        }),
      });
      localStorage.setItem("sutradhaar_reader_token", result.accessToken);
      router.push("/profile");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "खाता अनुरोध पूरा भएन।");
      submitting.current = false;
      setBusy(false);
    }
  };
  return <div className="auth-card">
    <div className="auth-brand"><span>सूत्रधार</span><small>पाठक खाता</small></div>
    <h1>{registering ? "नयाँ खाता बनाउनुहोस्" : "आफ्नो खातामा लगइन गर्नुहोस्"}</h1>
    <p>{registering ? "समाचारमा प्रतिक्रिया दिन पाठक खाता बनाउनुहोस्।" : "समाचारमा प्रतिक्रिया दिन आफ्नो खातामा लगइन गर्नुहोस्।"}</p>
    <form onSubmit={submit}>
      {registering && <label>पूरा नाम<input required name="name" autoComplete="name" placeholder="तपाईंको पूरा नाम" /></label>}
      <label>इमेल ठेगाना<input required type="email" name="email" autoComplete="email" placeholder="name@example.com" /></label>
      <label>पासवर्ड<input required type="password" name="password" autoComplete={registering ? "new-password" : "current-password"} minLength={registering ? 8 : undefined} placeholder={registering ? "कम्तीमा ८ अक्षर" : undefined} /></label>
      {registering && termsUrl && privacyUrl && <div className="check">
        <label><input type="checkbox" required /> म प्रयोगका सर्त र गोपनीयता नीतिमा सहमत छु।</label>
        <p><a href={termsUrl} target="_blank" rel="noopener noreferrer">प्रयोगका सर्त</a>{" · "}<a href={privacyUrl} target="_blank" rel="noopener noreferrer">गोपनीयता नीति</a></p>
      </div>}
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? "प्रक्रियामा…" : registering ? "खाता बनाउनुहोस्" : "लगइन गर्नुहोस्"}</button>
      {message && <div className="form-message" role="alert">{message}</div>}
    </form>
    <div className="auth-switch">{registering ? "पहिले नै खाता छ?" : "खाता छैन?"} <Link href={registering ? "/login" : "/register"}>{registering ? "लगइन" : "नयाँ खाता"}</Link></div>
  </div>;
}
