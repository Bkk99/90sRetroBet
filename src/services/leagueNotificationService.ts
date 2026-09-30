import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  onSnapshot, 
  arrayUnion, 
  arrayRemove, 
  serverTimestamp,
  Firestore
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { toast } from 'sonner';

// Initialize Firebase App & Firestore instance
let db: Firestore | null = null;
try {
  const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  db = getFirestore(app);
} catch (err) {
  console.warn('[LeagueNotificationService] Firestore init warning:', err);
}

const LOCAL_STORAGE_KEY = 'followed_leagues_cache';

// Helper to get fallback cached leagues from localStorage
export function getLocalFollowedLeagues(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalFollowedLeagues(leagues: string[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(leagues));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

/**
 * Request browser push notification permission
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission === 'granted') {
    return true;
  }
  if (Notification.permission !== 'denied') {
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Real-time Firestore subscription to user's followed leagues.
 * Uses onSnapshot to receive real-time updates when leagues are followed/unfollowed.
 * Returns an unsubscribe function.
 */
export function subscribeToFollowedLeagues(
  userId: string,
  onUpdate: (leagues: string[]) => void
): () => void {
  const localList = getLocalFollowedLeagues();
  onUpdate(localList);

  if (!db || !userId) {
    return () => {};
  }

  const userDocRef = doc(db, 'league_subscriptions', userId);

  try {
    const unsubscribe = onSnapshot(
      userDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const leagues: string[] = Array.isArray(data?.leagues) ? data.leagues : [];
          saveLocalFollowedLeagues(leagues);
          onUpdate(leagues);
        } else {
          // If no doc exists yet, create an empty document or keep local
          onUpdate(localList);
        }
      },
      (error) => {
        console.warn('[Firestore] Real-time subscribe error, falling back to local storage:', error.message);
        onUpdate(getLocalFollowedLeagues());
      }
    );

    return unsubscribe;
  } catch (err) {
    console.warn('[Firestore] Subscribe failed:', err);
    return () => {};
  }
}

/**
 * Follow a league in Firestore with real-time sync
 */
export async function followLeague(userId: string, leagueName: string): Promise<boolean> {
  // Request notification permission on user gesture
  await requestNotificationPermission();

  const current = getLocalFollowedLeagues();
  if (!current.includes(leagueName)) {
    const next = [...current, leagueName];
    saveLocalFollowedLeagues(next);
  }

  if (!db) {
    return true;
  }

  try {
    const userDocRef = doc(db, 'league_subscriptions', userId);
    await setDoc(
      userDocRef,
      {
        leagues: arrayUnion(leagueName),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: any) {
    console.warn('[Firestore] followLeague save error:', err);
    return true;
  }
}

/**
 * Unfollow a league in Firestore with real-time sync
 */
export async function unfollowLeague(userId: string, leagueName: string): Promise<boolean> {
  const current = getLocalFollowedLeagues();
  const next = current.filter(l => l !== leagueName);
  saveLocalFollowedLeagues(next);

  if (!db) {
    return true;
  }

  try {
    const userDocRef = doc(db, 'league_subscriptions', userId);
    await setDoc(
      userDocRef,
      {
        leagues: arrayRemove(leagueName),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: any) {
    console.warn('[Firestore] unfollowLeague save error:', err);
    return true;
  }
}

// Track notified match start events to prevent duplicate notifications
const notifiedMatchStartIds = new Set<string>();

/**
 * Triggers a push notification and in-app toast when a match in a followed league starts
 */
export function notifyMatchStartForFollowedLeague(
  leagueName: string,
  homeTeam: string,
  awayTeam: string,
  matchId: string,
  isThai: boolean = true
) {
  const notifyKey = `match_start_${matchId}`;
  if (notifiedMatchStartIds.has(notifyKey)) {
    return;
  }
  notifiedMatchStartIds.add(notifyKey);

  const title = isThai 
    ? `⚽ บอลเริ่มแข่งแล้ว! [${leagueName}]` 
    : `⚽ Match Kickoff! [${leagueName}]`;
  const body = `${homeTeam} vs ${awayTeam} เริ่มคิกออฟแล้ว! ติดตามผลสดได้ทันที`;

  // 1. In-app Toast
  toast.success(title, {
    description: body,
    icon: '🔔',
    duration: 8000
  });

  // 2. Native Web Push Notification
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/icon.png',
        tag: `match-start-${matchId}`,
        silent: false
      });
    } catch (err) {
      console.warn('Native notification failed:', err);
    }
  }
}
