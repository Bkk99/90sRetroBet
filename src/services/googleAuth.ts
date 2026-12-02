import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  browserSessionPersistence,
  indexedDBLocalPersistence,
  browserPopupRedirectResolver,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut,
  Auth
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

function getFirebaseApp(): FirebaseApp {
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  const app = getFirebaseApp();
  try {
    cachedAuth = getAuth(app);
    return cachedAuth;
  } catch (err) {
    cachedAuth = initializeAuth(app, {
      popupRedirectResolver: browserPopupRedirectResolver,
      persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
    });
    return cachedAuth;
  }
}

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/meetings.space.created');
provider.addScope('https://www.googleapis.com/auth/meetings.space.readonly');
provider.addScope('https://www.googleapis.com/auth/meetings.space.settings');
provider.addScope('https://www.googleapis.com/auth/forms.body');
provider.addScope('https://www.googleapis.com/auth/forms.body.readonly');
provider.addScope('https://www.googleapis.com/auth/forms.responses.readonly');
provider.addScope('https://www.googleapis.com/auth/drive');
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/drive.readonly');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Token lost or page refreshed, user needs to re-authenticate via popup to get fresh OAuth token
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const auth = getFirebaseAuth();
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Google authentication');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const googleSignOut = async () => {
  const auth = getFirebaseAuth();
  await signOut(auth);
  cachedAccessToken = null;
};

// --- Google Meet API helpers ---

export interface MeetSpace {
  name: string; // e.g. "spaces/ABC123XYZ"
  meetingUri: string; // e.g. "https://meet.google.com/abc-defg-hij"
  meetingCode: string; // e.g. "abc-defg-hij"
  config?: {
    accessType?: 'OPEN' | 'TRUSTED' | 'RESTRICTED';
    entryPointAccess?: 'ALL' | 'CREATOR_APP_ONLY';
  };
  activeConference?: {
    conferenceRecord?: string;
  };
}

export const createMeetSpace = async (token: string, accessType: 'OPEN' | 'TRUSTED' | 'RESTRICTED' = 'OPEN'): Promise<MeetSpace> => {
  const res = await fetch('https://meet.googleapis.com/v2/spaces', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      config: {
        accessType: accessType
      }
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to create Google Meet space (${res.status})`);
  }

  return await res.json();
};

export const getMeetSpace = async (token: string, spaceName: string): Promise<MeetSpace> => {
  // spaceName format: "spaces/..." or just the ID
  const formattedName = spaceName.startsWith('spaces/') ? spaceName : `spaces/${spaceName}`;
  const res = await fetch(`https://meet.googleapis.com/v2/${formattedName}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to fetch Google Meet space (${res.status})`);
  }

  return await res.json();
};

export const updateMeetSpaceConfig = async (
  token: string, 
  spaceName: string, 
  accessType: 'OPEN' | 'TRUSTED' | 'RESTRICTED'
): Promise<MeetSpace> => {
  const formattedName = spaceName.startsWith('spaces/') ? spaceName : `spaces/${spaceName}`;
  const res = await fetch(`https://meet.googleapis.com/v2/${formattedName}?updateMask=config.accessType`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      config: {
        accessType: accessType
      }
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to update Google Meet settings (${res.status})`);
  }

  return await res.json();
};

export const listConferenceRecords = async (token: string): Promise<any[]> => {
  const res = await fetch('https://meet.googleapis.com/v2/conferenceRecords', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok) {
    return [];
  }

  const data = await res.json();
  return data.conferenceRecords || [];
};

// --- Google Forms API Helpers ---

export interface GoogleFormItem {
  itemId?: string;
  title: string;
  description?: string;
  questionItem?: {
    question: {
      questionId?: string;
      required?: boolean;
      choiceQuestion?: {
        type: 'RADIO' | 'CHECKBOX' | 'DROP_DOWN';
        options: { value: string }[];
      };
      textQuestion?: {
        paragraph?: boolean;
      };
      scaleQuestion?: {
        low: number;
        high: number;
        lowLabel?: string;
        highLabel?: string;
      };
    };
  };
}

export interface GoogleFormResponseData {
  formId: string;
  info: {
    title: string;
    description?: string;
    documentTitle?: string;
  };
  responderUri: string;
  items?: GoogleFormItem[];
}

export interface GoogleFormAnswersResponse {
  responses?: Array<{
    responseId: string;
    createTime: string;
    lastSubmittedTime: string;
    answers?: Record<string, {
      questionId: string;
      textAnswers?: {
        answers: Array<{ value: string }>;
      };
    }>;
  }>;
  totalResponses?: number;
}

export const createBettingSurveyForm = async (
  token: string, 
  title: string = 'แบบสำรวจความพึงพอใจและทายผลบอล UFABET 2027'
): Promise<GoogleFormResponseData> => {
  // Step 1: Create initial Form
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      info: {
        title: title,
        documentTitle: title
      }
    })
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to create Google Form (${createRes.status})`);
  }

  const form: GoogleFormResponseData = await createRes.json();

  // Step 2: BatchUpdate to add survey questions
  const batchRes = await fetch(`https://forms.googleapis.com/v1/forms/${form.formId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        {
          createItem: {
            item: {
              title: 'ระดับความพึงพอใจต่อหน้าตาและราคาบอล (1 = ควรปรับปรุง, 5 = ยอดเยี่ยมมาก)',
              description: 'ให้คะแนนความลื่นไหลและความเร็วในการอัปเดตราคาบอล',
              questionItem: {
                question: {
                  required: true,
                  scaleQuestion: {
                    low: 1,
                    high: 5,
                    lowLabel: 'ควรปรับปรุง',
                    highLabel: 'พรีเมี่ยมยอดเยี่ยม'
                  }
                }
              }
            },
            location: { index: 0 }
          }
        },
        {
          createItem: {
            item: {
              title: 'ประเภทราคาเดิมพันที่คุณเล่นบ่อยที่สุดใน UFABET 2027',
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: 'RADIO',
                    options: [
                      { value: 'แฮนดิแคปเต็มเวลา (FT. HDP ต่อ-รอง)' },
                      { value: 'สูง-ต่ำเต็มเวลา (FT. Over/Under)' },
                      { value: 'ลูกเตะมุม (Corners Handicap & Over/Under)' },
                      { value: 'ใบเหลือง-ใบแดง (Cards & Bookings)' },
                      { value: 'บอลสเต็ป & มิกพาร์เลย์ (Mix Parlay)' }
                    ]
                  }
                }
              }
            },
            location: { index: 1 }
          }
        },
        {
          createItem: {
            item: {
              title: 'ลีกฟุตบอลที่ท่านติดตามและต้องการให้มีราคาเปิดเร็วที่สุด',
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: 'CHECKBOX',
                    options: [
                      { value: 'พรีเมียร์ลีก อังกฤษ (Premier League)' },
                      { value: 'ลาลีกา สเปน (La Liga)' },
                      { value: 'กัลโช่ เซเรีย อา (Serie A)' },
                      { value: 'บุนเดสลีกา เยอรมัน (Bundesliga)' },
                      { value: 'ไทยลีก (Thai League)' },
                      { value: 'ยูฟ่า แชมเปียนส์ลีก (UCL)' }
                    ]
                  }
                }
              }
            },
            location: { index: 2 }
          }
        },
        {
          createItem: {
            item: {
              title: 'ข้อเสนอแนะเพิ่มเติมเพื่อพัฒนาเว็บไซต์ UFABET 2027',
              description: 'ระบุฟีเจอร์หรือบริการที่ต้องการให้เราเพิ่มเติม',
              questionItem: {
                question: {
                  required: false,
                  textQuestion: {
                    paragraph: true
                  }
                }
              }
            },
            location: { index: 3 }
          }
        }
      ]
    })
  });

  if (!batchRes.ok) {
    console.warn('Batch update warned:', await batchRes.text());
  }

  // Refetch full form details with updated items and responderUri
  return await getFormDetails(token, form.formId);
};

export const getFormDetails = async (token: string, formId: string): Promise<GoogleFormResponseData> => {
  const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to fetch Google Form details (${res.status})`);
  }

  return await res.json();
};

export const getFormResponses = async (token: string, formId: string): Promise<GoogleFormAnswersResponse> => {
  const res = await fetch(`https://forms.googleapis.com/v1/forms/${formId}/responses`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Failed to fetch Google Form responses (${res.status})`);
  }

  const data = await res.json();
  return {
    responses: data.responses || [],
    totalResponses: (data.responses || []).length
  };
};

