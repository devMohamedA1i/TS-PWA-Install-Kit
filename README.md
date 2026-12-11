# ts-pwa-install-kit

Service-worker update detection and customisable PWA install-banner hook with clean TypeScript types.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

PWAs need to capture `beforeinstallprompt` before Chrome discards it and notify users when a waiting service worker is ready. This kit provides typed helpers and React hooks for both flows.

## Quickstart

1. Install:

```bash
npm install
```

2. Show an install button when available:

```tsx
import { usePwaInstall } from 'ts-pwa-install-kit';

const { canInstall, install } = usePwaInstall();
return canInstall ? <button onClick={() => void install()}>Install</button> : null;
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`usePwaInstall` captures and prevent-defaults `beforeinstallprompt`, tracks `appinstalled`, and prompts through the deferred event. `useServiceWorkerUpdate` inspects registrations for a waiting worker. Pure helpers support non-React usage and testing without a real service worker.

## Usage

```tsx
const { updateReady } = useServiceWorkerUpdate();
{updateReady ? <div>A new version is ready.</div> : null}
```

Exports are `usePwaInstall`, `useServiceWorkerUpdate`, `promptInstall`, `canInstall`, `serviceWorkerStatus`, `onServiceWorkerUpdate`, and `reloadOnControllerChange`.

## License

Apache-2.0. See [LICENSE](LICENSE).
