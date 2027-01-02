const KEY = "dia_attribution_v1";

export function captureAttribution() {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref") || "";
    const utmSource = params.get("utm_source") || "";
    const utmMedium = params.get("utm_medium") || "";
    const utmCampaign = params.get("utm_campaign") || "";
    const utmTerm = params.get("utm_term") || "";

    if (ref || utmSource || utmMedium || utmCampaign || utmTerm) {
      const existing = getAttribution();
      const next = {
        ...existing,
        ...(ref ? { ref: ref.slice(0, 60) } : {}),
        ...(utmSource ? { utmSource: utmSource.slice(0, 80) } : {}),
        ...(utmMedium ? { utmMedium: utmMedium.slice(0, 80) } : {}),
        ...(utmCampaign ? { utmCampaign: utmCampaign.slice(0, 120) } : {}),
        ...(utmTerm ? { utmTerm: utmTerm.slice(0, 120) } : {}),
        landingPath: existing.landingPath || window.location.pathname,
      };
      sessionStorage.setItem(KEY, JSON.stringify(next));
      return next;
    }
  } catch {
    // Ignore storage errors
  }
  return getAttribution();
}

export function getAttribution() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function formatAttributionLine() {
  const a = getAttribution();
  const parts = [];
  if (a.ref) parts.push(`Ref: ${a.ref}`);
  if (a.utmSource) parts.push(`Source: ${a.utmSource}`);
  if (a.utmMedium) parts.push(`Medium: ${a.utmMedium}`);
  if (a.utmCampaign) parts.push(`Campaign: ${a.utmCampaign}`);
  if (a.utmTerm) parts.push(`Term: ${a.utmTerm}`);
  if (a.landingPath) parts.push(`Landing: ${a.landingPath}`);
  return parts.join(" | ");
}

export function fireMarketingEvent(eventName, params = {}) {
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
    if (typeof window.fbq === "function") {
      if (eventName === "lead_submit") window.fbq("track", "Lead", params);
      else if (eventName === "whatsapp_click" || eventName === "phone_click") {
        window.fbq("track", "Contact", params);
      } else {
        window.fbq("trackCustom", eventName, params);
      }
    }
  } catch {
    // Non-fatal analytics hook
  }
}
