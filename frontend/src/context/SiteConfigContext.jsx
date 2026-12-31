import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import API from "../api/api";
import { clearAdminSession, getAuthHeaders } from "../admin/auth";
import { defaultSiteConfig } from "../data/defaultSiteConfig";

const STORAGE_KEY = "digitalinapp_site_config_v1";

function mergeConfig(base, override) {
  if (!override || typeof override !== "object") return base;
  return {
    ...base,
    ...override,
    brand: { ...base.brand, ...(override.brand || {}) },
    contact: { ...base.contact, ...(override.contact || {}) },
    socials: { ...base.socials, ...(override.socials || {}) },
    seo: { ...base.seo, ...(override.seo || {}) },
    hero: {
      ...base.hero,
      ...(override.hero || {}),
      stats: Array.isArray(override.hero?.stats) ? override.hero.stats : base.hero.stats,
    },
    visibility: { ...base.visibility, ...(override.visibility || {}) },
    products: Array.isArray(override.products) ? override.products : base.products,
    services: Array.isArray(override.services) ? override.services : base.services,
    testimonials: Array.isArray(override.testimonials)
      ? override.testimonials
      : base.testimonials,
    faqs: Array.isArray(override.faqs) ? override.faqs : base.faqs,
  };
}

function readLocalConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const SiteConfigContext = createContext({
  config: defaultSiteConfig,
  syncMode: "local",
  lastSavedAt: null,
  saveConfig: async () => ({ ok: true, mode: "local" }),
  resetConfig: async () => ({ ok: true }),
});

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState(() =>
    mergeConfig(defaultSiteConfig, readLocalConfig())
  );
  const [syncMode, setSyncMode] = useState(API ? "api" : "local");
  const [lastSavedAt, setLastSavedAt] = useState(null);

  useEffect(() => {
    if (!API) return;
    let active = true;
    axios
      .get(`${API}/site-config`)
      .then((res) => {
        if (!active) return;
        if (res.data?.success && res.data?.config) {
          const merged = mergeConfig(defaultSiteConfig, res.data.config);
          setConfig(merged);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          setLastSavedAt(res.data.updatedAt || null);
        }
        setSyncMode("api");
      })
      .catch(() => {
        if (active) setSyncMode("local");
      });
    return () => {
      active = false;
    };
  }, []);

  const saveConfig = useCallback(async (nextConfig) => {
    const merged = mergeConfig(defaultSiteConfig, nextConfig);
    setConfig(merged);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    const nowIso = new Date().toISOString();

    if (!API) {
      setSyncMode("local");
      setLastSavedAt(nowIso);
      return {
        ok: true,
        mode: "local",
        message: "Saved locally in this browser. Connect VITE_API_URL to sync across all visitors.",
      };
    }

    try {
      const res = await axios.put(
        `${API}/site-config`,
        { config: merged },
        { headers: getAuthHeaders() }
      );
      setSyncMode("api");
      setLastSavedAt(res.data?.updatedAt || nowIso);
      return {
        ok: true,
        mode: "api",
        message: res.data?.message || "Website updated live on the server!",
      };
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        clearAdminSession();
        return {
          ok: false,
          mode: "api",
          message: "Session expired or unauthorized. Please sign in again.",
        };
      }
      setSyncMode("local");
      setLastSavedAt(nowIso);
      return {
        ok: true,
        mode: "local",
        message:
          err?.response?.data?.message ||
          "Backend unreachable — saved locally in browser preview.",
      };
    }
  }, []);

  const resetConfig = useCallback(async () => {
    setConfig(defaultSiteConfig);
    localStorage.removeItem(STORAGE_KEY);
    if (API) {
      try {
        await axios.post(`${API}/site-config/reset`, {}, { headers: getAuthHeaders() });
      } catch {
        // Ignore offline reset failure; local state is already restored
      }
    }
    setLastSavedAt(new Date().toISOString());
    return { ok: true, message: "Website reset to default configuration." };
  }, []);

  return (
    <SiteConfigContext.Provider
      value={{ config, syncMode, lastSavedAt, saveConfig, resetConfig }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
