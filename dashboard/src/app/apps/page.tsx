'use client';

import React, { useState } from 'react';
import { Check, Copy, Laptop, MonitorSmartphone, Smartphone } from 'lucide-react';
import { AppsInstallCardButton } from '../../components/pwa-install';
import {
  PageMotion,
  SpotlightCard,
  StaggerCard,
  StaggerGrid,
} from '../../components/motion-primitives';

const DESKTOP_COMMANDS = `cd desktop
npm install
npm start
npm run build:win`;

const MOBILE_COMMANDS = `cd mobile
npm install
npx cap add android
npx cap sync android
npx cap open android`;

export default function AppsInstallPage() {
  const [copiedTarget, setCopiedTarget] = useState<'desktop' | 'mobile' | null>(
    null,
  );

  async function handleCopy(target: 'desktop' | 'mobile', text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      setCopiedTarget(null);
    }
  }

  return (
    <PageMotion>
      <div className="page-header">
        <div>
          <h1 className="page-title">Desktop and mobile apps</h1>
          <p className="page-subtitle">
            Install AI Support Platform directly on your device or build the dedicated Electron desktop and Capacitor mobile packages.
          </p>
        </div>
        <div className="sig-meta">
          <span className="sig-dot sig-dot-ready" />
          <span>Windows · macOS · Linux · Android · iOS</span>
        </div>
      </div>

      <SpotlightCard style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div style={{ maxWidth: 620, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MonitorSmartphone size={16} strokeWidth={1.5} color="var(--text-secondary)" />
              <h2 className="card-title">Instant one-click install (PWA)</h2>
            </div>
            <p className="card-desc" style={{ margin: 0 }}>
              Install the live console straight from your browser onto Windows, macOS, Linux, Android, or iOS. Launches in its own native window with an app icon, offline shell caching, and instant updates.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              <span className="sig-tag sig-tag-positive">Zero store approval</span>
              <span className="sig-tag">Standalone window</span>
              <span className="sig-tag">Auto-updated</span>
            </div>
          </div>
          <AppsInstallCardButton />
        </div>
      </SpotlightCard>

      <StaggerGrid
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
        }}
      >
        <StaggerCard className="card">
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Laptop size={16} strokeWidth={1.5} color="var(--text-secondary)" />
                <h2 className="card-title">Dedicated desktop app</h2>
              </div>
              <span className="sig-tag sig-tag-accent">Electron</span>
            </div>
            <p className="card-desc" style={{ margin: 0 }}>
              Located in <code className="mono">desktop/</code>. Packages the live operations console into native Windows (<code className="mono">.exe</code>), macOS (<code className="mono">.dmg</code>), and Linux (<code className="mono">.AppImage</code>) binaries with a native menu bar and offline fallback screen.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="sig-tag">Windows .exe</span>
              <span className="sig-tag">macOS .dmg</span>
              <span className="sig-tag">Linux .AppImage</span>
            </div>
            <pre
              className="mono"
              style={{
                margin: 0,
                padding: 12,
                borderRadius: 8,
                background: '#141415',
                color: '#f4f4f5',
                fontSize: 12,
                lineHeight: 1.6,
                overflowX: 'auto',
              }}
            >
              {DESKTOP_COMMANDS}
            </pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => void handleCopy('desktop', DESKTOP_COMMANDS)}
                className="btn btn-secondary"
              >
                {copiedTarget === 'desktop' ? (
                  <>
                    <Check size={14} strokeWidth={1.8} />
                    <span>Copied commands</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={1.8} />
                    <span>Copy build commands</span>
                  </>
                )}
              </button>
              <a
                href="https://github.com/MirEashanZaman/ai-support-platform/tree/main/desktop"
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                View desktop/ source
              </a>
            </div>
          </div>
        </StaggerCard>

        <StaggerCard className="card">
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Smartphone size={16} strokeWidth={1.5} color="var(--text-secondary)" />
                <h2 className="card-title">Dedicated mobile app</h2>
              </div>
              <span className="sig-tag sig-tag-accent">Capacitor</span>
            </div>
            <p className="card-desc" style={{ margin: 0 }}>
              Located in <code className="mono">mobile/</code>. Wraps the live console into native Android (<code className="mono">.apk</code> / <code className="mono">.aab</code>) and iOS (<code className="mono">.ipa</code>) projects ready for Android Studio or Xcode.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="sig-tag">Android .apk</span>
              <span className="sig-tag">iOS Xcode project</span>
              <span className="sig-tag">HTTPS live sync</span>
            </div>
            <pre
              className="mono"
              style={{
                margin: 0,
                padding: 12,
                borderRadius: 8,
                background: '#141415',
                color: '#f4f4f5',
                fontSize: 12,
                lineHeight: 1.6,
                overflowX: 'auto',
              }}
            >
              {MOBILE_COMMANDS}
            </pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => void handleCopy('mobile', MOBILE_COMMANDS)}
                className="btn btn-secondary"
              >
                {copiedTarget === 'mobile' ? (
                  <>
                    <Check size={14} strokeWidth={1.8} />
                    <span>Copied commands</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={1.8} />
                    <span>Copy build commands</span>
                  </>
                )}
              </button>
              <a
                href="https://github.com/MirEashanZaman/ai-support-platform/tree/main/mobile"
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                View mobile/ source
              </a>
            </div>
          </div>
        </StaggerCard>
      </StaggerGrid>
    </PageMotion>
  );
}
