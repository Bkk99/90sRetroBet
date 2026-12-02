import React, { useState, useEffect } from 'react';
import {
  getFootballLogoUrl,
  getLeagueLogoUrl,
  getLogoCandidateUrls,
  resolveNormalizedTeamName,
} from '../services/footballLogos';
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

const CACHE_STORAGE_KEY = 'retrobet_team_logo_cache_v3';
const HIT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MISS_TTL_MS = 2 * 60 * 1000; // 2 minutes short retry TTL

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
      if (entry && entry.url && typeof entry.expiresAt === 'number' && entry.expiresAt > now) {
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
      if (entry.url && entry.expiresAt > now && count < 500) {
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
  if (url) persistToStorage();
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

  if (fallbackUrl && (fallbackUrl.startsWith('http') || fallbackUrl.startsWith('/') || fallbackUrl.startsWith('data:'))) {
    pushUnique(fallbackUrl);
  }

  const cached = getCachedLogo(key);
  if (cached?.url) {
    pushUnique(cached.url);
    return candidates;
  }

  const existingPromise = inFlightRequests.get(key);
  if (existingPromise) {
    const shared = await existingPromise;
    shared.forEach((u) => pushUnique(u));
    return candidates;
  }

  const lookupPromise = (async (): Promise<string[]> => {
    const found: string[] = [];
    const addFound = (u?: string | null) => {
      if (u && typeof u === 'string' && !u.includes('undefined') && !found.includes(u)) {
        found.push(u);
      }
    };

    getLogoCandidateUrls(name, fallbackUrl).forEach((u) => addFound(u));

    // Query backend logo resolver (SQLite + ESPN + RapidAPI + TheSportsDB)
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
      // Non-fatal
    }

    if (found.length === 0) {
      try {
        const entity = await searchTeam(name);
        if (entity?.id) {
          const sofaUrl = await getTeamLogo(entity.id);
          addFound(sofaUrl);
        }
      } catch {
        // Ignore RapidAPI errors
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
    resolved.forEach((u) => pushUnique(u));
    return candidates;
  } finally {
    inFlightRequests.delete(key);
  }
}

const SHIELD_PALETTES = [
  ['#1d4ed8', '#38bdf8'],
  ['#dc2626', '#fb7185'],
  ['#059669', '#34d399'],
  ['#7c3aed', '#a78bfa'],
  ['#d97706', '#fbbf24'],
  ['#0284c7', '#60a5fa'],
  ['#be123c', '#f43f5e'],
  ['#0f766e', '#2dd4bf'],
];

function hashTeamName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** Deterministic Club Shield Crest Emblem Fallback (never renders a broken image) */
const ClubShieldFallback: React.FC<{ name: string; className: string }> = ({ name, className }) => {
  const clean = (name || 'FC').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase() || 'FC';
  const [primary, secondary] = SHIELD_PALETTES[hashTeamName(clean) % SHIELD_PALETTES.length];
  const gradId = `shield-${hashTeamName(clean)}`;

  return (
    <div
      className={`${className} shrink-0 relative inline-flex items-center justify-center select-none overflow-hidden`}
      title={clean}
      aria-label={clean}
    >
      <svg viewBox="0 0 32 32" className="w-full h-full drop-shadow-xs" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
        </defs>
        <path
          d="M16 2 L28 6.5 V15.5 C28 22.8 22.8 28 16 30.2 C9.2 28 4 22.8 4 15.5 V6.5 Z"
          fill={`url(#${gradId})`}
          stroke="#ffffff"
          strokeOpacity="0.85"
          strokeWidth="1.6"
        />
        <text
          x="16"
          y="19.5"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="10.5"
          fontWeight="900"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          letterSpacing="-0.5"
        >
          {initials}
        </text>
      </svg>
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

    const key = normalizeKey(name);
    const cached = getCachedLogo(key);
    const quickLocal = getFootballLogoUrl(name, fallbackUrl);

    if (cached?.url) {
      const initial = fallbackUrl && fallbackUrl !== cached.url ? [cached.url, fallbackUrl] : [cached.url];
      setCandidates(initial);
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
        // Fall through to deterministic club shield emblem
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
        className={`${className} shrink-0 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse`}
        aria-hidden="true"
      />
    );
  }

  if (!currentUrl) {
    return <ClubShieldFallback name={name} className={className} />;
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

interface LeagueLogoProps {
  src?: string;
  name: string;
  className?: string;
}

export const LeagueLogo: React.FC<LeagueLogoProps> = ({
  src,
  name,
  className = 'w-5 h-5',
}) => {
  const resolvedUrl = getLeagueLogoUrl(name, src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src, name]);

  if (resolvedUrl && !failed) {
    return (
      <img
        src={resolvedUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} rounded-full object-contain bg-white/95 p-0.5 shrink-0 shadow-xs`}
        loading="lazy"
      />
    );
  }

  // Emoji string fallback if src was an emoji (e.g. 🏴󠁧󠁢󠁥󠁮󠁧󠁿)
  if (src && !src.startsWith('http') && !src.startsWith('/')) {
    return <span className="text-base leading-none shrink-0">{src}</span>;
  }

  return (
    <span
      className={`${className} rounded-full bg-white/20 text-amber-300 inline-flex items-center justify-center text-[11px] font-black shrink-0`}
      aria-label={name}
    >
      🏆
    </span>
  );
};
