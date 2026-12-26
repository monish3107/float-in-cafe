import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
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

// ── Uploaded Image Storage (/media/{mediaId}) ─────────────────────────────
// Compressed WebP/JPEG assets stored in immutable per-image docs so uploads work
// on Vercel Free without exceeding the 1 MB siteConfig/main document limit.

const MEDIA_PREFIX = 'media://';
const MEDIA_CACHE_PREFIX = 'fic_media_v1_';
const MAX_ENCODED_BYTES = 340_000;
const MAX_DATA_URL_LEN = 445_000;

const mediaMemoryCache = new Map<string, string>();
const mediaInFlight = new Map<string, Promise<string | null>>();

export function isMediaRef(url: string | undefined): url is string {
  return typeof url === 'string' && url.startsWith(MEDIA_PREFIX) && url.length > MEDIA_PREFIX.length;
}

export function extractMediaId(url: string): string | null {
  if (!isMediaRef(url)) return null;
  const id = url.slice(MEDIA_PREFIX.length).trim();
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id) ? id : null;
}

function cacheMediaLocally(mediaId: string, dataUrl: string): void {
  mediaMemoryCache.set(mediaId, dataUrl);
  try {
    localStorage.setItem(`${MEDIA_CACHE_PREFIX}${mediaId}`, dataUrl);
  } catch {
    // Ignore localStorage quota errors; memory cache still serves this session.
  }
}

export async function resolveMediaUrl(url: string | undefined): Promise<string | null> {
  if (!url) return null;
  if (!isMediaRef(url)) return url;
  const mediaId = extractMediaId(url);
  if (!mediaId) return null;

  const memHit = mediaMemoryCache.get(mediaId);
  if (memHit) return memHit;

  try {
    const lsHit = localStorage.getItem(`${MEDIA_CACHE_PREFIX}${mediaId}`);
    if (lsHit && lsHit.startsWith('data:image/')) {
      mediaMemoryCache.set(mediaId, lsHit);
      return lsHit;
    }
  } catch {
    // Ignore storage access errors.
  }

  const existing = mediaInFlight.get(mediaId);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const snap = await getDoc(doc(db, 'media', mediaId));
      if (!snap.exists()) return null;
      const dataUrl = snap.data()?.dataUrl;
      if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
        cacheMediaLocally(mediaId, dataUrl);
        return dataUrl;
      }
      return null;
    } catch (error) {
      console.error('Failed to load media asset:', mediaId, error);
      return null;
    } finally {
      mediaInFlight.delete(mediaId);
    }
  })();

  mediaInFlight.set(mediaId, promise);
  return promise;
}

function loadFileAsImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objUrl;
  });
}

async function compressImageFile(
  file: File,
  maxDim: number,
  initialQuality: number,
): Promise<{ dataUrl: string; mimeType: 'image/webp' | 'image/jpeg'; sizeBytes: number }> {
  const img = await loadFileAsImage(file);
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  let targetW = Math.max(1, Math.round(img.naturalWidth * scale));
  let targetH = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image processing is not available in this browser.');

  const tryEncode = (
    mime: 'image/webp' | 'image/jpeg',
    quality: number,
    w: number,
    h: number,
  ): string => {
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL(mime, quality);
  };

  // Detect WebP support; fall back cleanly to JPEG on older Safari/browsers.
  const webpProbe = tryEncode('image/webp', initialQuality, Math.min(16, targetW), Math.min(16, targetH));
  const mimeType: 'image/webp' | 'image/jpeg' = webpProbe.startsWith('data:image/webp;base64,')
    ? 'image/webp'
    : 'image/jpeg';

  const qualitySteps = [initialQuality, 0.7, 0.58, 0.45];
  for (let pass = 0; pass < 3; pass++) {
    for (const q of qualitySteps) {
      const dataUrl = tryEncode(mimeType, q, targetW, targetH);
      const base64Part = dataUrl.split(',')[1] || '';
      const approxBytes = Math.ceil((base64Part.length * 3) / 4);
      if (approxBytes <= MAX_ENCODED_BYTES && dataUrl.length <= MAX_DATA_URL_LEN) {
        return { dataUrl, mimeType, sizeBytes: approxBytes };
      }
    }
    targetW = Math.max(120, Math.round(targetW * 0.78));
    targetH = Math.max(120, Math.round(targetH * 0.78));
  }

  throw new Error('Image is still too large after compression. Please choose a smaller photo.');
}

export async function uploadCompressedImageToFirestore(
  file: File,
  options?: { maxDim?: number; quality?: number; label?: string },
): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with your owner Google account first.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid JPG, PNG, or WebP image.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Please select an image smaller than 15 MB.');
  }

  const maxDim = options?.maxDim ?? 560;
  const quality = options?.quality ?? 0.8;
  const label = (options?.label || file.name || 'Uploaded image').slice(0, 140);

  const { dataUrl, mimeType, sizeBytes } = await compressImageFile(file, maxDim, quality);
  const rand = Math.random().toString(36).slice(2, 8);
  const mediaId = `img-${Date.now()}-${rand}`;
  const docPath = `media/${mediaId}`;

  try {
    await setDoc(doc(db, 'media', mediaId), {
      id: mediaId,
      dataUrl,
      mimeType,
      sizeBytes,
      label,
      uploadedBy: user.uid,
      createdAt: serverTimestamp(),
    });
    cacheMediaLocally(mediaId, dataUrl);
    return `${MEDIA_PREFIX}${mediaId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteMediaAsset(url: string | undefined): Promise<void> {
  const mediaId = url ? extractMediaId(url) : null;
  if (!mediaId || !auth.currentUser) return;
  try {
    await deleteDoc(doc(db, 'media', mediaId));
    mediaMemoryCache.delete(mediaId);
    try {
      localStorage.removeItem(`${MEDIA_CACHE_PREFIX}${mediaId}`);
    } catch {
      // Ignore storage errors.
    }
  } catch (error) {
    console.warn('Could not delete unused media asset:', mediaId, error);
  }
}
