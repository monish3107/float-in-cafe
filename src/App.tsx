import { useEffect, useState } from 'react';
import { DEFAULT_SITE_DATA } from './data/defaultSiteData.ts';
import type { SiteData } from './data/siteTypes.ts';
import { PublicSite } from './components/PublicSite.tsx';
import { AdminPanel } from './components/AdminPanel.tsx';

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(DEFAULT_SITE_DATA);
  const [routeAdmin, setRouteAdmin] = useState<boolean>(isAdminPath);

  useEffect(() => {
    const onPopState = () => setRouteAdmin(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/site')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.menuItems)) {
          setSiteData(data as SiteData);
        }
      })
      .catch(() => {
        // Keep bundled PRD defaults if backend is briefly unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep page title synced with business name
  useEffect(() => {
    document.title = `${siteData.business.name} — ${siteData.hero.headline}`;
  }, [siteData.business.name, siteData.hero.headline]);

  const navigateTo = (target: '/' | '/admin') => {
    window.history.pushState({}, '', target);
    setRouteAdmin(target === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (routeAdmin) {
    return (
      <AdminPanel
        siteData={siteData}
        onSaved={(next) => setSiteData(next)}
        onBackToSite={() => navigateTo('/')}
      />
    );
  }

  return <PublicSite data={siteData} onNavigateAdmin={() => navigateTo('/admin')} />;
}
