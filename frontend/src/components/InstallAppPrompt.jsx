import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

export default function InstallAppPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem("dia_install_dismissed") === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferred(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferred || hidden) return null;

  const install = async () => {
    try {
      await deferred.prompt();
      await deferred.userChoice;
    } catch {
      // Ignore user cancellation
    }
    setDeferred(null);
  };

  return (
    <div className="fixed bottom-20 left-4 z-40 flex items-center gap-2.5 rounded-2xl border border-indigo-400/30 bg-[#09090B]/95 px-3.5 py-2.5 text-white shadow-2xl backdrop-blur md:bottom-5">
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 text-xs font-bold text-white hover:text-indigo-200"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600">
          <Download size={14} />
        </span>
        Install Digital In App
      </button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={() => {
          setHidden(true);
          try {
            sessionStorage.setItem("dia_install_dismissed", "1");
          } catch {
            // Ignore
          }
        }}
        className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
      >
        <X size={13} />
      </button>
    </div>
  );
}
