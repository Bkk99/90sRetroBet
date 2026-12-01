import React, { useState, useEffect } from 'react';
import { getFootballLogoUrl, getLogoCandidateUrls, resolveNormalizedTeamName } from '../services/footballLogos';
import { searchTeam, getTeamLogo } from '../services/sportService';

interface TeamLogoProps {
  name: string;
  className?: string;
  fallbackUrl?: string;
  size?: number;
}

interface CacheEntry {
  url: string | null;
  expiresAt: number;
}

const CACHE_STORAGE_KEY = 'retrobet_team_logo_cache_v2';
const HIT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MISS_TTL_MS = 15 * 60 * 1000; // 15 minutes

// Module-level memory cache & in-flight deduplication
const memoryCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<string[]>>();

let storageHydrated = false;

function normalizeKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function hydrateFromStorage() {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, CacheEntry>;
    const now = Date.now();
    for (const [k, entry] of Object.entries(parsed)) {
      if (entry && typeof entry.expiresAt === 'number' && entry.expiresAt > now) {
        memoryCache.set(k, entry);
      }
    }
  } catch {
    // Ignore storage parse errors
  }
}

function persistToStorage() {
  if (typeof window === 'undefined') return;
  try {
    const now = Date.now();
    const obj: Record<string, CacheEntry> = {};
    let count = 0;
    for (const [k, entry] of memoryCache.entries()) {
      if (entry.expiresAt > now && count < 400) {
        obj[k] = entry;
        count++;
      }
    }
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore quota errors
  }
}

function setCachedLogo(key: string, url: string | null) {
  const ttl = url ? HIT_TTL_MS : MISS_TTL_MS;
  memoryCache.set(key, { url, expiresAt: Date.now() + ttl });
  persistToStorage();
}

function getCachedLogo(key: string): CacheEntry | undefined {
  hydrateFromStorage();
  const entry = memoryCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return undefined;
  }
  return entry;
}

async function resolveCandidateUrls(name: string, fallbackUrl?: string): Promise<string[]> {
  const key = normalizeKey(name);
  const candidates: string[] = [];
  const pushUnique = (u?: string | null) => {
    if (u && typeof u === 'string' && !u.includes('undefined') && !candidates.includes(u)) {
      candidates.push(u);
    }
  };

  // 1. Check verified cache hit first
  const cached = getCachedLogo(key);
  if (cached) {
    if (cached.url) {
      pushUnique(cached.url);
      pushUnique(fallbackUrl);
      return candidates;
    }
    // Cached negative result — still allow explicit valid fallbackUrl if supplied
    if (fallbackUrl) pushUnique(fallbackUrl);
    return candidates;
  }

  // 2. Deduplicate concurrent lookups for the same club name
  const existingPromise = inFlightRequests.get(key);
  if (existingPromise) {
    const shared = await existingPromise;
    shared.forEach((u) => pushUnique(u));
    pushUnique(fallbackUrl);
    return candidates;
  }

  const lookupPromise = (async (): Promise<string[]> => {
    const found: string[] = [];
    const addFound = (u?: string | null) => {
      if (u && typeof u === 'string' && !u.includes('undefined') && !found.includes(u)) {
        found.push(u);
      }
    };

    // A. Fast synchronous multi-source CDN & GitHub map candidates (API-Sports, luukhopman, Leo4815162342)
    getLogoCandidateUrls(name, fallbackUrl).forEach((u) => addFound(u));

    // B. Backend SQLite + ESPN Hidden API + RapidAPI + TheSportsDB route
    try {
      const normalizedQuery = resolveNormalizedTeamName(name);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`/api/team-logo?name=${encodeURIComponent(normalizedQuery || name)}`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data?.logo) addFound(data.logo);
      }
    } catch {
      // Non-fatal: proceed to direct sportService lookup
    }

    // C. Direct sportService lookup (when no local/API match or as extra fallback)
    if (found.length === 0) {
      try {
        const entity = await searchTeam(name);
        if (entity?.id) {
          const sofaUrl = await getTeamLogo(entity.id);
          addFound(sofaUrl);
        }
      } catch {
        // Ignore RapidAPI network/rate-limit errors cleanly
      }
    }

    if (found.length === 0) {
      setCachedLogo(key, null);
    }
    return found;
  })();

  inFlightRequests.set(key, lookupPromise);
  try {
    const resolved = await lookupPromise;
    return resolved;
  } finally {
    inFlightRequests.delete(key);
  }
}

/** 90s Retro Pixel-Crisp Football Crest Placeholder */
const RetroFootballPlaceholder: React.FC<{ name: string; className: string }> = ({
  name,
  className,
}) => {
  const initials = name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('')
    : '90';

  return (
    <div
      className={`${className} shrink-0 relative inline-flex items-center justify-center rounded border border-slate-400/70 dark:border-sky-400/40 bg-slate-100 dark:bg-slate-800 shadow-xs select-none overflow-hidden`}
      title={name ? `${name} (90s Classic Crest)` : 'Classic Football'}
      aria-label={name || 'Football club'}
    >
      <svg
        viewBox="0 0 32 32"
        className="w-[78%] h-[78%] text-slate-800 dark:text-slate-100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer classic leather ball */}
        <circle
          cx="16"
          cy="16"
          r="13"
          fill="currentColor"
          fillOpacity="0.06"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        {/* Classic 90s center pentagon */}
        <polygon
          points="16,9.5 22,13.8 19.7,20.8 12.3,20.8 10,13.8"
          fill="currentColor"
        />
        {/* Seams radiating out */}
        <line x1="16" y1="9.5" x2="16" y2="3.2" stroke="currentColor" strokeWidth="1.8" />
        <line x1="22" y1="13.8" x2="28" y2="11.5" stroke="currentColor" strokeWidth="1.8" />
        <line x1="19.7" y1="20.8" x2="24" y2="26.5" stroke="currentColor" strokeWidth="1.8" />
        <line x1="12.3" y1="20.8" x2="8" y2="26.5" stroke="currentColor" strokeWidth="1.8" />
        <line x1="10" y1="13.8" x2="4" y2="11.5" stroke="currentColor" strokeWidth="1.8" />
      </svg>
      <span className="sr-only">{initials}</span>
    </div>
  );
};

export const TeamLogo: React.FC<TeamLogoProps> = ({
  name,
  className = 'w-5 h-5',
  fallbackUrl,
}) => {
  const [candidates, setCandidates] = useState<string[]>([]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setCandidateIdx(0);

    if (!name) {
      setCandidates(fallbackUrl ? [fallbackUrl] : []);
      setLoading(false);
      return;
    }

    // Immediate synchronous fast-path check to prevent flash of loading skeleton
    const key = normalizeKey(name);
    const cached = getCachedLogo(key);
    const quickLocal = getFootballLogoUrl(name, fallbackUrl);

    if (cached?.url) {
      setCandidates([cached.url]);
      setLoading(false);
      return;
    }

    if (quickLocal) {
      setCandidates(fallbackUrl && fallbackUrl !== quickLocal ? [quickLocal, fallbackUrl] : [quickLocal]);
      setLoading(false);
    } else {
      setLoading(true);
    }

    resolveCandidateUrls(name, fallbackUrl)
      .then((urls) => {
        if (!isMounted) return;
        setCandidates(urls);
        setCandidateIdx(0);
        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [name, fallbackUrl]);

  const currentUrl = candidates[candidateIdx];

  const handleLoad = () => {
    if (name && currentUrl) {
      setCachedLogo(normalizeKey(name), currentUrl);
    }
  };

  const handleError = async () => {
    const nextIdx = candidateIdx + 1;
    if (nextIdx < candidates.length) {
      setCandidateIdx(nextIdx);
      return;
    }

    // Last-chance sportService lookup if we haven't queried it yet (e.g. static map URL 404ed)
    if (name && !candidates.some((u) => u.includes('sofascore.app'))) {
      try {
        const entity = await searchTeam(name);
        if (entity?.id) {
          const sofaUrl = await getTeamLogo(entity.id);
          if (sofaUrl && !candidates.includes(sofaUrl)) {
            setCandidates((prev) => [...prev, sofaUrl]);
            setCandidateIdx(candidates.length);
            return;
          }
        }
      } catch {
        // Fall through to retro football icon placeholder
      }
    }

    if (name) {
      setCachedLogo(normalizeKey(name), null);
    }
    setCandidateIdx(candidates.length + 1);
  };

  if (loading) {
    return (
      <div
        className={`${className} shrink-0 rounded bg-slate-200 dark:bg-slate-700 animate-pulse`}
        aria-hidden="true"
      />
    );
  }

  if (!currentUrl) {
    return <RetroFootballPlaceholder name={name} className={className} />;
  }

  return (
    <div className={`${className} shrink-0 flex items-center justify-center relative overflow-hidden`}>
      <img
        src={currentUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onLoad={handleLoad}
        onError={handleError}
        className="w-full h-full object-contain filter drop-shadow-xs transition-opacity duration-200"
        loading="lazy"
      />
    </div>
  );
};
