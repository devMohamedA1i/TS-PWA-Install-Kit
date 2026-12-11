import { describe, expect, it, vi } from "vitest";
import { canInstall, promptInstall, serviceWorkerStatus } from "../src/pwa";

function fakePrompt(outcome: "accepted" | "dismissed") {
  return {
    prompt: vi.fn(async () => undefined),
    userChoice: Promise.resolve({ outcome }),
  } as unknown as Event;
}

describe("PWA install helpers", () => {
  it("detects install prompts", () => {
    expect(canInstall(fakePrompt("accepted"))).toBe(true);
    expect(canInstall(new Event("beforeinstallprompt"))).toBe(false);
    expect(canInstall(null)).toBe(false);
  });

  it("prompts and resolves user choice", async () => {
    await expect(promptInstall(fakePrompt("dismissed"))).resolves.toBe("dismissed");
    await expect(promptInstall(null)).resolves.toBe("unavailable");
  });

  it("reports service worker status", () => {
    const registration = { waiting: {} } as unknown as ServiceWorkerRegistration;
    const container = { controller: {} } as unknown as ServiceWorkerContainer;
    expect(serviceWorkerStatus(registration, container)).toEqual({
      supported: true,
      waiting: true,
      controlling: true,
    });
  });
});
