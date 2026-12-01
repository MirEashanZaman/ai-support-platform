'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let cachedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(cachedDeferredPrompt);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent;
    setIsIos(/iPad|iPhone|iPod/.test(ua));

    const handleSync = () => setDeferredPrompt(cachedDeferredPrompt);
    listeners.add(handleSync);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      cachedDeferredPrompt = e as BeforeInstallPromptEvent;
      notifyListeners();
    };

    const handleInstalled = () => {
      cachedDeferredPrompt = null;
      setIsInstalled(true);
      notifyListeners();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      listeners.delete(handleSync);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  async function triggerInstall(): Promise<'accepted' | 'dismissed' | 'manual'> {
    if (!deferredPrompt) return 'manual';
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      cachedDeferredPrompt = null;
      setIsInstalled(true);
      notifyListeners();
    }
    return choice.outcome;
  }

  return {
    canPromptInstall: Boolean(deferredPrompt),
    isInstalled,
    isIos,
    triggerInstall,
  };
}

export function NavInstallButton() {
  const { canPromptInstall, isInstalled, triggerInstall } = usePwaInstall();

  if (isInstalled || !canPromptInstall) return null;

  return (
    <button
      type="button"
      onClick={() => void triggerInstall()}
      className="app-nav-link"
      style={{
        background: 'var(--bg-nav-hover)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        color: 'var(--text-on-dark)',
        cursor: 'pointer',
      }}
      title="Install AI Support Platform as a standalone app"
    >
      <Download size={14} strokeWidth={1.5} />
      <span>Install app</span>
    </button>
  );
}

export function AppsInstallCardButton() {
  const { canPromptInstall, isInstalled, isIos, triggerInstall } =
    usePwaInstall();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleClick() {
    const result = await triggerInstall();
    if (result === 'accepted') {
      setStatusMessage('App installed on this device');
    } else if (result === 'dismissed') {
      setStatusMessage('Install prompt dismissed');
    } else if (isIos) {
      setStatusMessage(
        'On iOS Safari: tap Share, then select Add to Home Screen',
      );
    } else {
      setStatusMessage(
        'Use your browser address bar install icon or browser menu to install',
      );
    }
  }

  if (isInstalled) {
    return (
      <div className="sig-meta" style={{ color: 'var(--positive)' }}>
        <CheckCircle2 size={15} strokeWidth={1.5} />
        <span>Installed and running in standalone app mode</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>
        <button
          type="button"
          onClick={() => void handleClick()}
          className="btn btn-primary"
        >
          <Download size={15} strokeWidth={1.5} />
          <span>
            {canPromptInstall ? 'Install app now' : 'Install web app'}
          </span>
        </button>
      </div>
      {statusMessage && <div className="sig-meta">{statusMessage}</div>}
    </div>
  );
}
