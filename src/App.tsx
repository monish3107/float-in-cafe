import { useEffect, useState } from 'react';
import { DEFAULT_SITE_DATA } from './data/defaultSiteData.ts';
import type { SiteData } from './data/siteTypes.ts';
import { loadSiteConfigFromFirestore } from './lib/firebase.ts';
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
    loadSiteConfigFromFirestore()
      .then((remote) => {
        if (active && remote && Array.isArray(remote.menuItems)) {
          setSiteData({
            ...DEFAULT_SITE_DATA,
            ...remote,
            business: {
              ...DEFAULT_SITE_DATA.business,
              ...remote.business,
            },
          });
        }
      })
      .catch(() => {
        // Keep bundled PRD defaults gracefully until owner seeds Firestore
      });
    return () => {
      active = false;
    };
  }, []);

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
