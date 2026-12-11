export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function isBeforeInstallPrompt(event: Event | null | undefined): event is BeforeInstallPromptEvent {
  return !!event && "prompt" in event && typeof (event as BeforeInstallPromptEvent).prompt === "function";
}

export function canInstall(event: Event | null | undefined): boolean {
  return isBeforeInstallPrompt(event);
}

export async function promptInstall(event: Event | null | undefined): Promise<"accepted" | "dismissed" | "unavailable"> {
  if (!isBeforeInstallPrompt(event)) return "unavailable";
  await event.prompt();
  const choice = await event.userChoice;
  return choice.outcome;
}

export interface ServiceWorkerStatus {
  supported: boolean;
  waiting: boolean;
  controlling: boolean;
}

export function serviceWorkerStatus(registration?: ServiceWorkerRegistration | null, container?: ServiceWorkerContainer): ServiceWorkerStatus {
  const nav = typeof navigator !== "undefined" ? navigator : undefined;
  const sw = container ?? nav?.serviceWorker;
  return {
    supported: !!sw,
    waiting: !!registration?.waiting,
    controlling: !!sw?.controller,
  };
}

export function onServiceWorkerUpdate(
  registration: ServiceWorkerRegistration,
  callback: (registration: ServiceWorkerRegistration) => void,
): () => void {
  function handler() {
    if (registration.waiting) callback(registration);
  }
  registration.addEventListener("updatefound", handler);
  return () => registration.removeEventListener("updatefound", handler);
}

export function reloadOnControllerChange(container: ServiceWorkerContainer = navigator.serviceWorker): () => void {
  let reloading = false;
  function handler() {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  }
  container.addEventListener("controllerchange", handler);
  return () => container.removeEventListener("controllerchange", handler);
}
