import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { SiteData } from '../data/siteTypes.ts';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const BOOTSTRAP_OWNER_EMAIL = 'monksays3@gmail.com';
const SITE_DOC_PATH = 'siteConfig';
const SITE_DOC_ID = 'main';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection check per Firebase integration guidelines
async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInOwnerWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutOwner(): Promise<void> {
  await signOut(auth);
}

export async function checkIsOwnerAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAP_OWNER_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function loadSiteConfigFromFirestore(): Promise<SiteData | null> {
  const docPath = `${SITE_DOC_PATH}/${SITE_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_DOC_PATH, SITE_DOC_ID));
    if (!snap.exists()) return null;
    const raw = snap.data();
    const updatedAtIso =
      raw.updatedAt instanceof Timestamp
        ? raw.updatedAt.toDate().toISOString()
        : typeof raw.updatedAt === 'string'
          ? raw.updatedAt
          : new Date().toISOString();
    return {
      ...(raw as Omit<SiteData, 'updatedAt'>),
      updatedAt: updatedAtIso,
    } as SiteData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map(stripUndefined) as unknown as T;
  }
  if (
    obj &&
    typeof obj === 'object' &&
    (Object.getPrototypeOf(obj) === Object.prototype || Object.getPrototypeOf(obj) === null)
  ) {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (v !== undefined) {
        result[k] = stripUndefined(v);
      }
    }
    return result as T;
  }
  return obj;
}

export async function saveSiteConfigToFirestore(data: SiteData): Promise<SiteData> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with your owner Google account first.');
  }
  const docPath = `${SITE_DOC_PATH}/${SITE_DOC_ID}`;

  // Strip undefined strictly from plain data BEFORE adding FieldValue sentinels (serverTimestamp)
  const cleanData = stripUndefined({
    version: Math.max(1, Number(data.version) || 1),
    updatedBy: user.uid,
    business: data.business,
    theme: data.theme,
    sections: data.sections.slice(0, 15),
    hero: data.hero,
    highlightsHeading: (data.highlightsHeading || '').slice(0, 120),
    highlightsIntro: (data.highlightsIntro || '').slice(0, 360),
    menuHeading: (data.menuHeading || '').slice(0, 120),
    menuIntro: (data.menuIntro || '').slice(0, 360),
    menuCategories: data.menuCategories.slice(0, 40),
    menuItems: data.menuItems.slice(0, 250),
    experience: data.experience,
    about: data.about,
    signatureSips: data.signatureSips,
    galleryHeading: (data.galleryHeading || '').slice(0, 120),
    galleryIntro: (data.galleryIntro || '').slice(0, 360),
    gallery: data.gallery.slice(0, 60),
    reviewsHeading: (data.reviewsHeading || '').slice(0, 120),
    reviews: data.reviews.slice(0, 40),
    findUsHeading: (data.findUsHeading || '').slice(0, 120),
    findUsIntro: (data.findUsIntro || '').slice(0, 360),
    storefrontImage: (data.storefrontImage || '').slice(0, 600),
    footerTagline: (data.footerTagline || '').slice(0, 260),
    copyrightText: (data.copyrightText || '').slice(0, 160),
  });

  // Build exact allowlisted payload matching firestore.rules + firebase-blueprint.json
  const payload = {
    ...cleanData,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, SITE_DOC_PATH, SITE_DOC_ID), payload);
    return {
      ...data,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}
