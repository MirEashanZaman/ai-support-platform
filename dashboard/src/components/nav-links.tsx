'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import {
  BarChart3,
  Building2,
  Download,
  FileText,
  Globe,
  Inbox,
  Layers,
  LayoutDashboard,
  LogIn,
  Plus,
} from 'lucide-react';
import { SPRING_SNAPPY } from './motion-primitives';
import { NavInstallButton } from './pwa-install';
import { getApiBaseUrl } from '../lib/api-url';
import {
  getStoredTenantInfo,
  isDemoModeEnabled,
  switchDemoTenant,
} from '../lib/api-client';

const API_BASE_URL = getApiBaseUrl();

const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/documents', label: 'Documents', icon: FileText },
  { href: '/inbox', label: 'Inbox', icon: Inbox },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/architecture', label: 'Architecture', icon: Layers },
  { href: '/apps', label: 'Apps', icon: Download },
  { href: '__PORTAL__', label: 'Customer portal', icon: Globe },
  { href: '/login', label: 'Sign in', icon: LogIn },
];

export default function NavLinks() {
  const pathname = usePathname();
  const [tenantKey, setTenantKey] = useState<'oil-supply' | 'city-clinic'>('oil-supply');
  const [switching, setSwitching] = useState(false);
  const demoMode = isDemoModeEnabled();

  useEffect(() => {
    const info = getStoredTenantInfo();
    if (info.tenantKey === 'city-clinic' || info.tenantKey === 'oil-supply') {
      setTenantKey(info.tenantKey);
    }
  }, []);

  async function handleTenantChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextKey = e.target.value as 'oil-supply' | 'city-clinic';
    if (nextKey === tenantKey || switching) return;
    setSwitching(true);
    const ok = await switchDemoTenant(nextKey);
    if (ok) {
      setTenantKey(nextKey);
      window.location.reload();
    } else {
      setSwitching(false);
    }
  }

  return (
    <nav className="app-nav" aria-label="Primary navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const resolvedHref =
          item.href === '__PORTAL__'
            ? `${API_BASE_URL}/widget-demo?tenant=${encodeURIComponent(tenantKey)}`
            : item.href;
        const isActive =
          resolvedHref === '/'
            ? pathname === '/'
            : !resolvedHref.startsWith('http') &&
              (pathname === resolvedHref || pathname?.startsWith(resolvedHref + '/'));

        return (
          <Link
            key={item.label}
            href={resolvedHref}
            className={`app-nav-link${isActive ? ' app-nav-link-active' : ''}`}
          >
            {isActive && (
              <motion.span
                layoutId="active-nav-pill"
                className="app-nav-pill"
                transition={SPRING_SNAPPY}
              />
            )}
            <span className="app-nav-label">
              <Icon size={15} strokeWidth={1.6} />
              <span>{item.label}</span>
            </span>
          </Link>
        );
      })}
      {demoMode && (
        <label className="app-tenant-switcher" title="Switch demo tenant workspace (PostgreSQL RLS)">
          <Building2 size={14} strokeWidth={1.6} />
          <select
            aria-label="Active tenant workspace"
            value={tenantKey}
            disabled={switching}
            onChange={handleTenantChange}
            className="app-tenant-select"
          >
            <option value="oil-supply">Oil Supply</option>
            <option value="city-clinic">City Clinic</option>
          </select>
        </label>
      )}
      <NavInstallButton />
      <Link href="/signup" className="app-nav-cta">
        <Plus size={14} strokeWidth={2} style={{ marginRight: 5 }} />
        <span>New workspace</span>
      </Link>
    </nav>
  );
}
