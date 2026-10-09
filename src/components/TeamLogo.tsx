import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import { getFootballLogoUrl } from '../services/footballLogos';

interface TeamLogoProps {
  name: string;
  className?: string;
  fallbackUrl?: string;
  size?: number;
}

export const TeamLogo: React.FC<TeamLogoProps> = ({ 
  name, 
  className = "w-5 h-5", 
  fallbackUrl,
  size = 20
}) => {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setHasError(false);
    setLoading(true);

    if (!name) {
      setImgSrc(fallbackUrl || null);
      setLoading(false);
      return;
    }

    // 1. Try local/github map first
    const mapped = getFootballLogoUrl(name, fallbackUrl);
    if (mapped) {
      setImgSrc(mapped);
      setLoading(false);
      return;
    }

    // 2. Fetch from backend database / API
    const fetchApiLogo = async () => {
      try {
        const res = await fetch(`/api/team-logo?name=${encodeURIComponent(name)}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.logo) {
            setImgSrc(data.logo);
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        // Ignore fetch errors, fallback to vector badge
      }
      if (isMounted) {
        setHasError(true);
        setLoading(false);
      }
    };

    fetchApiLogo();

    return () => { isMounted = false; };
  }, [name, fallbackUrl]);

  // Handle image load failure
  const handleError = () => {
    if (imgSrc && !imgSrc.includes('/api/team-logo')) {
      // Try backend route before giving up
      setImgSrc(`/api/team-logo?name=${encodeURIComponent(name)}`);
    } else {
      setHasError(true);
    }
  };

  if (hasError || (!imgSrc && !loading)) {
    // Generate styled fallback badge with initials
    const initials = name
      ? name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase()).join('')
      : 'FC';

    // Generate consistent color hash based on team name
    const hash = name ? name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : 0;
    const colors = [
      'from-blue-600 to-indigo-800 text-white border-blue-400/40',
      'from-red-600 to-rose-900 text-white border-red-400/40',
      'from-emerald-600 to-teal-900 text-white border-emerald-400/40',
      'from-amber-500 to-orange-800 text-white border-amber-400/40',
      'from-purple-600 to-indigo-900 text-white border-purple-400/40',
      'from-sky-500 to-blue-800 text-white border-sky-400/40',
    ];
    const colorClass = colors[hash % colors.length];

    return (
      <div 
        className={`${className} shrink-0 rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center font-black text-[9px] shadow-xs border select-none`}
        title={name}
      >
        <span>{initials}</span>
      </div>
    );
  }

  return (
    <div className={`${className} shrink-0 flex items-center justify-center relative overflow-hidden`}>
      {loading ? (
        <div className="w-full h-full rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse" />
      ) : (
        <img
          src={imgSrc || ''}
          alt={name}
          onError={handleError}
          className="w-full h-full object-contain filter drop-shadow-xs transition-opacity duration-200"
          loading="lazy"
        />
      )}
    </div>
  );
};
