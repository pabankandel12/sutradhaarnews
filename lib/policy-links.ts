function policyLink(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {}
}
export const termsUrl = policyLink(process.env.NEXT_PUBLIC_TERMS_URL);
export const privacyUrl = policyLink(process.env.NEXT_PUBLIC_PRIVACY_URL);
