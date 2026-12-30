import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  client as defaultClient,
  packages as defaultPackages,
  services as defaultServices,
  processSteps as defaultProcessSteps,
  trustPoints as defaultTrustPoints,
} from '../data/siteData.js';
import { projectStyles as defaultGallery } from '../data/galleryData.js';
import { verifiedReviews as defaultReviews } from '../data/reviewsData.js';

const API_BASE = import.meta.env.VITE_API_URL || '';

const defaults = {
  client: defaultClient,
  packages: defaultPackages,
  services: defaultServices,
  processSteps: defaultProcessSteps,
  trustPoints: defaultTrustPoints,
  gallery: defaultGallery,
  reviews: defaultReviews,
};

const mergeContent = (remote) => {
  if (!remote || typeof remote !== 'object') return defaults;
  return {
    client: remote.client ? { ...defaultClient, ...remote.client } : defaultClient,
    packages: Array.isArray(remote.packages) && remote.packages.length ? remote.packages : defaultPackages,
    services: Array.isArray(remote.services) && remote.services.length ? remote.services : defaultServices,
    processSteps: Array.isArray(remote.processSteps) && remote.processSteps.length ? remote.processSteps : defaultProcessSteps,
    trustPoints: Array.isArray(remote.trustPoints) && remote.trustPoints.length ? remote.trustPoints : defaultTrustPoints,
    gallery: Array.isArray(remote.gallery) && remote.gallery.length ? remote.gallery : defaultGallery,
    reviews: Array.isArray(remote.reviews) ? remote.reviews : defaultReviews,
  };
};

const SiteContentContext = createContext({
  ...defaults,
  source: 'defaults',
  updatedAt: null,
  defaults,
  applyContent: () => {},
  refreshContent: async () => {},
});

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(defaults);
  const [source, setSource] = useState('defaults');
  const [updatedAt, setUpdatedAt] = useState(null);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/content`);
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (data?.content) {
        setContent(mergeContent(data.content));
        setSource(data.source || 'database');
        setUpdatedAt(data.updatedAt || null);
      } else {
        setContent(defaults);
        setSource('defaults');
        setUpdatedAt(null);
      }
    } catch {
      // Keep built-in defaults seamlessly if backend is unreachable
    }
  }, []);

  const applyContent = useCallback((nextRemote, nextUpdatedAt = null) => {
    if (!nextRemote) {
      setContent(defaults);
      setSource('defaults');
      setUpdatedAt(null);
      return;
    }
    setContent(mergeContent(nextRemote));
    setSource('database');
    setUpdatedAt(nextUpdatedAt || new Date().toISOString());
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const value = useMemo(
    () => ({ ...content, source, updatedAt, defaults, applyContent, refreshContent }),
    [content, source, updatedAt, applyContent, refreshContent],
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
