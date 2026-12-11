import { useCallback, useEffect, useState } from "react";
import {
  canInstall,
  isBeforeInstallPrompt,
  promptInstall,
  serviceWorkerStatus,
  type BeforeInstallPromptEvent,
} from "./pwa.js";

export function usePwaInstall() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    function onBeforeInstall(event: Event) {
      event.preventDefault();
      if (isBeforeInstallPrompt(event)) setDeferred(event);
    }
    function onInstalled() {
      setInstalled(true);
      setDeferred(null);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    const outcome = await promptInstall(deferred);
    if (outcome === "accepted") setDeferred(null);
    return outcome;
  }, [deferred]);

  return { canInstall: canInstall(deferred), installed, install, deferred };
}

export function useServiceWorkerUpdate() {
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return undefined;
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        if (registration.waiting) setUpdateReady(true);
        registration.addEventListener("updatefound", () => {
          if (registration.waiting) setUpdateReady(true);
        });
      }
    }).catch(() => undefined);
    return undefined;
  }, []);

  const status = serviceWorkerStatus();
  return { supported: status.supported, updateReady, status };
}
