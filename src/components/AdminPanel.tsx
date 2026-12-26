import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Loader2,
  LogOut,
  MapPin,
  Palette,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  Type,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type {
  GalleryItem,
  MenuItem,
  ReviewItem,
  SiteData,
  SpiceLevel,
} from '../data/siteTypes.ts';
import { DEFAULT_SITE_DATA, FONT_PRESETS } from '../data/defaultSiteData.ts';
import {
  auth,
  BOOTSTRAP_OWNER_EMAIL,
  checkIsOwnerAdmin,
  deleteMediaAsset,
  isMediaRef,
  loadSiteConfigFromFirestore,
  saveSiteConfigToFirestore,
  signInOwnerWithGoogle,
  signOutOwner,
  uploadCompressedImageToFirestore,
} from '../lib/firebase.ts';
import { PublicSite } from './PublicSite.tsx';
import { MediaImage } from './MediaImage.tsx';

type AdminTab =
  | 'sections'
  | 'content'
  | 'menu'
  | 'gallery'
  | 'reviews'
  | 'design'
  | 'business'
  | 'safety';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof Layers }> = [
  { id: 'sections', label: 'Sections', icon: Layers },
  { id: 'content', label: 'Text & Images', icon: Type },
  { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { id: 'gallery', label: 'Gallery', icon: ImagePlus },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'business', label: 'Business Info', icon: MapPin },
  { id: 'safety', label: 'Backup & Safety', icon: ShieldCheck },
];

const BUNDLED_IMAGE_OPTIONS: Array<{ label: string; url: string }> = [
  { label: 'Pool Vibes Booth', url: '/assets/aistudio/original_013_5e755862.jpg' },
  { label: 'Upside-Down Ceiling', url: '/assets/aistudio/original_026_747858c8.jpg' },
  { label: 'Main Seating Row', url: '/assets/aistudio/original_008_61ca2a16.jpg' },
  { label: 'Table & Decor', url: '/assets/aistudio/original_006_c6ba9f38.jpg' },
  { label: 'Corner Float Decor', url: '/assets/aistudio/original_027_d0d7002c.jpg' },
  { label: 'Pool Vibes Neon', url: '/assets/aistudio/original_028_67987fd7.jpg' },
  { label: 'Rippled Reflection', url: '/assets/aistudio/google_image_030_7c0e7c2a.jpg' },
  { label: 'Board Game (Ludo)', url: '/assets/aistudio/google_image_031_78388fb8.jpg' },
  { label: 'Food Spread', url: '/assets/aistudio/original_025_9b33aa90.jpg' },
  { label: 'Pasta Bowl', url: '/assets/aistudio/original_047_6a020ec5.jpg' },
  { label: 'Storefront Facade', url: '/assets/aistudio/original_004_136323d7.jpg' },
  { label: 'Cafe Logo', url: '/assets/aistudio/original_063_a06a6867.jpg' },
  { label: 'Board: Sandwiches/Burgers', url: '/assets/aistudio/original_071_053f7347.jpg' },
  { label: 'Board: Fries/Rolls', url: '/assets/aistudio/original_073_17bad8c2.jpg' },
  { label: 'Board: Pastas/Pizzas', url: '/assets/aistudio/original_067_d5540cea.jpg' },
  { label: 'Board: Mojitos', url: '/assets/aistudio/original_062_909cc519.jpg' },
  { label: 'Board: Float Shakes', url: '/assets/aistudio/original_069_3966db52.jpg' },
  { label: 'Board: Coffee & Scoops', url: '/assets/aistudio/original_065_aa511d2d.jpg' },
  { label: 'Dish: Cheesy Peri Peri Fries', url: '/generated-menu-images/cheesy-peri-peri-fries.jpg' },
  { label: 'Dish: Paneer Tikka Pizza', url: '/generated-menu-images/paneer-tikka-pizza.jpg' },
  { label: 'Dish: Ocean Blue Mint Mojito', url: '/generated-menu-images/ocean-blue-mint-mojito.jpg' },
  { label: 'Dish: Belgian Chocolate Deep Float', url: '/generated-menu-images/belgian-chocolate-deep-float.jpg' },
  { label: 'Dish: Spicy Tandoori Paneer Burger', url: '/generated-menu-images/spicy-tandoori-paneer-burger.jpg' },
  { label: 'Dish: Penne Pasta Pink Sauce', url: '/generated-menu-images/penne-pasta-pink-sauce.jpg' },
  { label: 'Dish: Exotica Garlic Bread', url: '/generated-menu-images/exotica-garlic-bread.jpg' },
  { label: 'Dish: Veg Club Sandwich', url: '/generated-menu-images/veg-club-sandwich.jpg' },
  { label: 'Dish: Tandoori Paneer Pop', url: '/generated-menu-images/tandoori-paneer-pop.jpg' },
  { label: 'Dish: Chocolate Thick Cold Coffee', url: '/generated-menu-images/chocolate-thick-cold-coffee.jpg' },
  { label: 'Dish: Nutella Float Cream', url: '/generated-menu-images/nutella-float-cream.jpg' },
  { label: 'Dish: Farm House Pizza', url: '/generated-menu-images/farm-house-pizza.jpg' },
];

function isValidUrlInput(val: string): boolean {
  if (!val.trim()) return true;
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  if (/^media:\/\/[a-zA-Z0-9_-]{1,128}$/.test(val)) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function ImageField({
  value,
  onChange,
  label,
  maxDim = 960,
  showPreview = true,
  allowRemove = false,
}: {
  value: string;
  onChange: (next: string) => void;
  label: string;
  maxDim?: number;
  showPreview?: boolean;
  allowRemove?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const valid = isValidUrlInput(value);

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const previous = value;
      const refUrl = await uploadCompressedImageToFirestore(file, {
        maxDim,
        quality: 0.8,
        label: label || file.name,
      });
      onChange(refUrl);
      if (isMediaRef(previous)) {
        void deleteMediaAsset(previous);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Upload failed.';
      let detail = raw;
      try {
        const parsed = JSON.parse(raw) as { error?: string };
        if (parsed?.error) detail = parsed.error;
      } catch {
        // Keep raw error
      }
      setUploadError(detail);
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    const previous = value;
    onChange('');
    setUploadError('');
    if (isMediaRef(previous)) {
      void deleteMediaAsset(previous);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-sky-200/85">{label}</label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        {showPreview && (
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-sky-300/20 bg-[#06152D] flex items-center justify-center">
            {value && valid ? (
              <MediaImage
                src={value}
                alt={label}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="w-5 h-5 text-sky-300/35" />
            )}
            {allowRemove && value && (
              <button
                type="button"
                aria-label={`Remove ${label}`}
                onClick={handleClear}
                className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-[#06152D]/90 border border-white/20 flex items-center justify-center text-white hover:bg-rose-600 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        <div className="flex-1 flex flex-col sm:flex-row gap-2 min-w-0">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            className="hidden"
            onChange={handleFilePick}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F97316]/55 bg-[#F97316]/15 px-3 py-2 text-xs font-semibold text-[#FDBA74] hover:bg-[#F97316]/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
              </>
            )}
          </button>

          <select
            aria-label={`${label} preset`}
            value={BUNDLED_IMAGE_OPTIONS.some((o) => o.url === value) ? value : ''}
            onChange={(e) => {
              if (e.target.value) {
                setUploadError('');
                onChange(e.target.value);
              }
            }}
            className="rounded-lg border border-sky-300/20 bg-[#06152D] px-2.5 py-2 text-xs text-white sm:w-48 shrink-0"
          >
            <option value="">Choose preset photo...</option>
            {BUNDLED_IMAGE_OPTIONS.map((opt) => (
              <option key={opt.url} value={opt.url}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={isMediaRef(value) ? '' : value}
            onChange={(e) => {
              setUploadError('');
              onChange(e.target.value);
            }}
            placeholder={isMediaRef(value) ? 'Uploaded photo saved (paste URL to replace)' : 'Or paste https://... URL'}
            className="flex-1 min-w-0 rounded-lg border border-sky-300/20 bg-[#06152D] px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none"
          />
        </div>
      </div>
      {isMediaRef(value) && (
        <p className="text-[11px] text-emerald-300">
          Photo uploaded — click <span className="font-semibold">Save Changes</span> to publish it on the menu.
        </p>
      )}
      {uploadError && <p className="text-[11px] text-rose-300">{uploadError}</p>}
      {!valid && (
        <p className="text-[11px] text-amber-300">
          URL must start with https://, http://, or /
        </p>
      )}
    </div>
  );
}

function NumberInput({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className = '',
}: {
  value: number | undefined;
  onChange: (next: number | undefined) => void;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
}) {
  const [raw, setRaw] = useState(value === undefined ? '' : String(value));

  useEffect(() => {
    const numFromRaw = raw.trim() === '' ? undefined : Number(raw);
    if (numFromRaw !== value) {
      setRaw(value === undefined ? '' : String(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={raw}
      onChange={(e) => {
        const cleaned = e.target.value.replace(/[^\d.]/g, '');
        setRaw(cleaned);
        if (cleaned === '') {
          onChange(undefined);
        } else {
          const parsed = Number(cleaned);
          if (Number.isFinite(parsed) && parsed >= 0) {
            onChange(parsed);
          }
        }
      }}
      className={className}
    />
  );
}

export function AdminPanel({
  siteData,
  onSaved,
  onBackToSite,
}: {
  siteData: SiteData;
  onSaved: (next: SiteData) => void;
  onBackToSite: () => void;
}) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [draft, setDraft] = useState<SiteData>(siteData);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(JSON.stringify(siteData));
  const [activeTab, setActiveTab] = useState<AdminTab>('sections');
  const [showPreview, setShowPreview] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [menuCategoryFilter, setMenuCategoryFilter] = useState('all');
  const [showVerifyOnly, setShowVerifyOnly] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const editorScrollRef = useRef<HTMLDivElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const isDirty = useMemo(() => JSON.stringify(draft) !== savedSnapshot, [draft, savedSnapshot]);
  const verifyCount = useMemo(
    () => draft.menuItems.filter((i) => i.needsVerification).length,
    [draft.menuItems],
  );

  // Listen to Firebase Auth readiness & admin check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const ok = await checkIsOwnerAdmin(nextUser);
        setIsAdmin(ok);
        if (ok) {
          try {
            const remote = await loadSiteConfigFromFirestore();
            if (remote) {
              setDraft(remote);
              setSavedSnapshot(JSON.stringify(remote));
            }
          } catch {
            // Keep bundled data ready for first save
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    editorScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4200);
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const signedIn = await signInOwnerWithGoogle();
      const allowed = await checkIsOwnerAdmin(signedIn);
      if (!allowed) {
        setAuthError(
          `Signed in as ${signedIn.email}, which is not an approved owner account. Please sign in with ${BOOTSTRAP_OWNER_EMAIL}.`,
        );
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOutOwner();
    setIsAdmin(false);
    setAuthError('');
  };

  const handleSave = async () => {
    if (!user || !isAdmin) return;
    setSaving(true);
    try {
      const saved = await saveSiteConfigToFirestore(draft);
      setDraft(saved);
      setSavedSnapshot(JSON.stringify(saved));
      onSaved(saved);
      showToast('ok', 'Saved to Firebase Firestore and published live.');
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Failed to save changes.';
      let detail = raw;
      try {
        const parsed = JSON.parse(raw) as { error?: string };
        if (parsed?.error) detail = parsed.error;
      } catch {
        // Keep raw error text
      }
      if (detail.includes('Quota exceeded')) {
        showToast('err', 'Daily Firebase free quota reached. Resets at midnight Pacific.');
      } else {
        showToast('err', `Could not save to Firestore: ${detail}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setDraft(JSON.parse(savedSnapshot) as SiteData);
    showToast('ok', 'Unsaved changes discarded.');
  };

  const handleRestoreOriginal = async () => {
    setSaving(true);
    try {
      const saved = await saveSiteConfigToFirestore(DEFAULT_SITE_DATA);
      setDraft(saved);
      setSavedSnapshot(JSON.stringify(saved));
      onSaved(saved);
      setConfirmReset(false);
      showToast('ok', 'Original Float-In Cafe menu and layout restored.');
    } catch {
      showToast('err', 'Could not restore original data in Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `float-in-cafe-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as SiteData;
      if (!parsed || !Array.isArray(parsed.menuItems) || !Array.isArray(parsed.sections)) {
        showToast('err', 'That file does not look like a valid Float-In Cafe backup.');
        return;
      }
      setDraft(parsed);
      showToast('ok', 'Backup loaded into editor. Click Save Changes to publish.');
    } catch {
      showToast('err', 'Could not read JSON backup file.');
    }
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    return copy;
  };

  const filteredMenuItems = useMemo(() => {
    return draft.menuItems.filter((item) => {
      if (showVerifyOnly && !item.needsVerification) return false;
      if (menuCategoryFilter !== 'all' && item.categoryId !== menuCategoryFilter) return false;
      return true;
    });
  }, [draft.menuItems, menuCategoryFilter, showVerifyOnly]);

  const inputCls =
    'w-full rounded-lg border border-sky-300/20 bg-[#06152D] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30';
  const labelCls = 'block text-xs font-medium text-sky-200/85 mb-1.5';

  // ── Loading / Sign-In Screen ──────────────────────────────────────────────
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#06152D] text-sky-200 text-sm">
        Connecting to Firebase...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#06152D] pool-tiles px-5 py-12">
        <div className="pointer-events-none fixed inset-0 pool-caustics opacity-50" />
        <div className="relative w-full max-w-md rounded-3xl border border-sky-300/20 bg-[#0E2750]/92 backdrop-blur-xl p-8 shadow-[0_24px_60px_rgba(2,12,27,0.65)]">
          <div className="flex items-center gap-3 mb-6">
            <span className="h-11 w-11 rounded-full overflow-hidden ring-2 ring-orange-400/80 bg-white shrink-0">
              <img
                src={siteData.business.logoUrl}
                alt={siteData.business.name}
                className="h-full w-full object-cover scale-105"
              />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-white leading-tight">
                Owner Sign In
              </h1>
              <p className="text-xs text-sky-200/80">{siteData.business.name} · Firebase Manager</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            Sign in with your verified Google owner account ({BOOTSTRAP_OWNER_EMAIL}) to edit
            menus, veg/spice labels, gallery photos, WhatsApp details, and colours — synced live to
            Firebase Firestore on Vercel Free.
          </p>

          {authError && (
            <div className="mb-4 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F97316] px-5 py-3 text-sm font-semibold text-white hover:bg-[#FB923C] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {authBusy ? 'Opening Google sign-in...' : 'Sign in with Google'}
            </button>

            {user && !isAdmin && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-full border border-white/20 px-5 py-2.5 text-xs font-medium text-sky-200 hover:bg-white/10 transition-colors cursor-pointer"
              >
                Sign out ({user.email})
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-sky-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to public website
          </button>
        </div>
      </div>
    );
  }

  // ── Authenticated Admin Workspace ─────────────────────────────────────────
  return (
    <div className="h-screen flex flex-col bg-[#06152D] text-white overflow-hidden">
      <header className="shrink-0 h-16 px-4 sm:px-6 border-b border-sky-300/15 bg-[#0A1E3F] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-sky-100 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Site
          </button>
          <span className="font-display font-bold text-sm sm:text-base truncate">
            {draft.business.name} Manager
          </span>
          {isDirty && (
            <span className="hidden sm:inline text-xs font-medium text-amber-300 whitespace-nowrap shrink-0">
              · Unsaved changes
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-sky-100 hover:bg-white/10 whitespace-nowrap cursor-pointer"
          >
            {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
          {isDirty && (
            <button
              type="button"
              onClick={handleDiscard}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 whitespace-nowrap cursor-pointer"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#FB923C] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isDirty ? 'Save Changes' : 'Sync to Cloud'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            title={`Sign out (${user.email})`}
            className="h-8 w-8 rounded-lg border border-white/15 flex items-center justify-center text-sky-200 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {notice && (
        <div
          className={`shrink-0 px-6 py-2 text-xs font-medium flex items-center justify-center gap-2 ${
            notice.type === 'ok'
              ? 'bg-emerald-600/25 text-emerald-100 border-b border-emerald-400/30'
              : 'bg-rose-600/25 text-rose-100 border-b border-rose-400/30'
          }`}
        >
          {notice.type === 'ok' ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <aside className="w-14 sm:w-48 shrink-0 border-r border-sky-300/15 bg-[#081A38] overflow-y-auto py-3 px-2 space-y-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F97316] text-white'
                    : 'text-sky-100/80 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline truncate">{t.label}</span>
                {t.id === 'menu' && verifyCount > 0 && (
                  <span
                    className={`hidden sm:inline ml-auto text-[11px] tabular-nums font-bold ${
                      active ? 'text-white' : 'text-amber-300'
                    }`}
                  >
                    {verifyCount}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <div
          ref={editorScrollRef}
          className={`min-h-0 overflow-y-auto p-5 sm:p-6 space-y-6 bg-[#06152D] ${
            showPreview
              ? 'w-full lg:w-[50%] xl:w-[46%] shrink-0 border-r border-sky-300/15'
              : 'flex-1 max-w-4xl mx-auto'
          }`}
        >
          {/* SECTIONS TAB */}
          {activeTab === 'sections' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Sections & Navigation</h2>
                <p className="text-xs text-slate-300 mt-1">
                  Show, hide, reorder sections, or rename top-bar links.
                </p>
              </div>
              <div className="space-y-2.5">
                {draft.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-sky-300/15 bg-[#0E2750]/65 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-[160px] flex-1">
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setDraft((d) => ({ ...d, sections: moveItem(d.sections, idx, -1) }))
                          }
                          aria-label={`Move ${sec.navLabel} up`}
                          className="p-1 rounded border border-white/10 text-sky-200 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.sections.length - 1}
                          onClick={() =>
                            setDraft((d) => ({ ...d, sections: moveItem(d.sections, idx, 1) }))
                          }
                          aria-label={`Move ${sec.navLabel} down`}
                          className="p-1 rounded border border-white/10 text-sky-200 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="text-[11px] text-sky-300/75 block mb-1">
                          Section: {sec.id}
                        </label>
                        <input
                          type="text"
                          value={sec.navLabel}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((d) => ({
                              ...d,
                              sections: d.sections.map((s) =>
                                s.id === sec.id ? { ...s, navLabel: val } : s,
                              ),
                            }));
                          }}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                        <input
                          type="checkbox"
                          checked={sec.visible}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((d) => ({
                              ...d,
                              sections: d.sections.map((s) =>
                                s.id === sec.id ? { ...s, visible: checked } : s,
                              ),
                            }));
                          }}
                          className="accent-[#F97316]"
                        />
                        Visible
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200">
                        <input
                          type="checkbox"
                          checked={sec.showInNav}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((d) => ({
                              ...d,
                              sections: d.sections.map((s) =>
                                s.id === sec.id ? { ...s, showInNav: checked } : s,
                              ),
                            }));
                          }}
                          className="accent-[#F97316]"
                        />
                        In Nav
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEXT & IMAGES TAB */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Text & Images</h2>
                <p className="text-xs text-slate-300 mt-1">
                  Update headlines, story paragraphs, buttons, logo, and hero imagery.
                </p>
              </div>

              <div className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-4">
                <h3 className="font-display text-base font-bold text-white">Hero Banner</h3>
                <div>
                  <label className={labelCls}>Eyebrow line</label>
                  <input
                    type="text"
                    value={draft.hero.eyebrow}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, hero: { ...d.hero, eyebrow: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Headline</label>
                  <input
                    type="text"
                    value={draft.hero.headline}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, hero: { ...d.hero, headline: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Supporting line</label>
                  <textarea
                    rows={3}
                    value={draft.hero.subheadline}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, hero: { ...d.hero, subheadline: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Primary button</label>
                    <input
                      type="text"
                      value={draft.hero.primaryCtaText}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          hero: { ...d.hero, primaryCtaText: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Secondary button</label>
                    <input
                      type="text"
                      value={draft.hero.secondaryCtaText}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          hero: { ...d.hero, secondaryCtaText: e.target.value },
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
                <ImageField
                  label="Hero background photo"
                  value={draft.hero.backgroundImage}
                  onChange={(url) =>
                    setDraft((d) => ({ ...d, hero: { ...d.hero, backgroundImage: url } }))
                  }
                />
                <ImageField
                  label="Floating ceiling photo"
                  value={draft.hero.secondaryImage}
                  onChange={(url) =>
                    setDraft((d) => ({ ...d, hero: { ...d.hero, secondaryImage: url } }))
                  }
                />
              </div>

              <div className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-4">
                <h3 className="font-display text-base font-bold text-white">Logo & Storefront</h3>
                <ImageField
                  label="Logo image"
                  value={draft.business.logoUrl}
                  onChange={(url) =>
                    setDraft((d) => ({ ...d, business: { ...d.business, logoUrl: url } }))
                  }
                />
                <ImageField
                  label="Storefront photo"
                  value={draft.storefrontImage}
                  onChange={(url) => setDraft((d) => ({ ...d, storefrontImage: url }))}
                />
              </div>

              <div className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-4">
                <h3 className="font-display text-base font-bold text-white">About Section</h3>
                <div>
                  <label className={labelCls}>Heading</label>
                  <input
                    type="text"
                    value={draft.about.heading}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, about: { ...d.about, heading: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>First paragraph</label>
                  <textarea
                    rows={3}
                    value={draft.about.story}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, about: { ...d.about, story: e.target.value } }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Second paragraph</label>
                  <textarea
                    rows={3}
                    value={draft.about.secondParagraph}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        about: { ...d.about, secondParagraph: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-4">
                <h3 className="font-display text-base font-bold text-white">Footer Copy</h3>
                <div>
                  <label className={labelCls}>Tagline</label>
                  <input
                    type="text"
                    value={draft.footerTagline}
                    onChange={(e) => setDraft((d) => ({ ...d, footerTagline: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Copyright line</label>
                  <input
                    type="text"
                    value={draft.copyrightText}
                    onChange={(e) => setDraft((d) => ({ ...d, copyrightText: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {/* MENU TAB */}
          {activeTab === 'menu' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Menu Catalogue</h2>
                  <p className="text-xs text-slate-300 mt-1">
                    {draft.menuItems.length} items across {draft.menuCategories.length} categories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newItem: MenuItem = {
                      id: `item-${Date.now()}`,
                      categoryId:
                        menuCategoryFilter !== 'all'
                          ? menuCategoryFilter
                          : draft.menuCategories[0]?.id || 'fries',
                      name: 'New Menu Item',
                      price: 150,
                      isVeg: true,
                      spiceLevel: 'none',
                      description: '',
                    };
                    setDraft((d) => ({ ...d, menuItems: [newItem, ...d.menuItems] }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#FB923C] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Item
                </button>
              </div>

              {verifyCount > 0 && (
                <div className="rounded-xl border border-amber-400/35 bg-amber-500/12 p-3.5 flex items-center justify-between gap-3 text-xs text-amber-100">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <span>
                      <strong>{verifyCount} menu items</strong> had overlapping text on the source
                      menu photos — review and confirm them below.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowVerifyOnly((v) => !v)}
                    className="rounded-lg border border-amber-300/40 px-2.5 py-1 text-[11px] font-semibold hover:bg-amber-400/20 whitespace-nowrap cursor-pointer"
                  >
                    {showVerifyOnly ? 'Show All' : 'Show Flagged'}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter menu items by category"
                  value={menuCategoryFilter}
                  onChange={(e) => setMenuCategoryFilter(e.target.value)}
                  className="rounded-lg border border-sky-300/20 bg-[#0E2750] px-3 py-2 text-xs text-white"
                >
                  <option value="all">All Categories</option>
                  {draft.menuCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                {filteredMenuItems.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 space-y-3 ${
                      item.needsVerification
                        ? 'border-amber-400/40 bg-amber-500/5'
                        : 'border-sky-300/15 bg-[#0E2750]/55'
                    }`}
                  >
                    {item.needsVerification && (
                      <div className="flex items-start justify-between gap-2 text-xs text-amber-200 pb-2 border-b border-amber-300/20">
                        <span>{item.verificationNote || 'Please verify price & description.'}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id ? { ...m, needsVerification: false } : m,
                              ),
                            }))
                          }
                          className="text-[11px] font-semibold text-emerald-300 hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Mark Verified
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-6">
                        <label className={labelCls}>Item name</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id ? { ...m, name: val } : m,
                              ),
                            }));
                          }}
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className={labelCls}>Category</label>
                        <select
                          value={item.categoryId}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id ? { ...m, categoryId: val } : m,
                              ),
                            }));
                          }}
                          className={inputCls}
                        >
                          {draft.menuCategories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {!item.sizes && (
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Price (₹)</label>
                          <NumberInput
                            ariaLabel={`${item.name} price`}
                            value={item.price}
                            placeholder="0"
                            onChange={(val) =>
                              setDraft((d) => ({
                                ...d,
                                menuItems: d.menuItems.map((m) =>
                                  m.id === item.id ? { ...m, price: val } : m,
                                ),
                              }))
                            }
                            className={`${inputCls} tabular-nums`}
                          />
                        </div>
                      )}
                    </div>

                    {item.sizes && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {item.sizes.map((s, sIdx) => (
                          <div key={s.label}>
                            <label className={labelCls}>{s.label} (₹)</label>
                            <NumberInput
                              ariaLabel={`${item.name} ${s.label} price`}
                              value={s.price}
                              onChange={(val) => {
                                if (val === undefined) return;
                                setDraft((d) => ({
                                  ...d,
                                  menuItems: d.menuItems.map((m) =>
                                    m.id === item.id && m.sizes
                                      ? {
                                          ...m,
                                          sizes: m.sizes.map((sz, i) =>
                                            i === sIdx ? { ...sz, price: val } : sz,
                                          ),
                                        }
                                      : m,
                                  ),
                                }));
                              }}
                              className={`${inputCls} tabular-nums`}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-6">
                        <label className={labelCls}>Description</label>
                        <input
                          type="text"
                          value={item.description || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id ? { ...m, description: val } : m,
                              ),
                            }));
                          }}
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className={labelCls}>Spice level</label>
                        <select
                          value={item.spiceLevel || 'none'}
                          onChange={(e) => {
                            const val = e.target.value as SpiceLevel;
                            setDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id ? { ...m, spiceLevel: val } : m,
                              ),
                            }));
                          }}
                          className={inputCls}
                        >
                          <option value="none">None</option>
                          <option value="mild">Mild</option>
                          <option value="medium">Medium</option>
                          <option value="hot">Spicy</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className={labelCls}>Script label</label>
                        <input
                          type="text"
                          placeholder="e.g. top seller"
                          value={item.tag || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id ? { ...m, tag: val } : m,
                              ),
                            }));
                          }}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <ImageField
                      label="Item photo"
                      value={item.image || ''}
                      maxDim={560}
                      allowRemove
                      onChange={(nextUrl) =>
                        setDraft((d) => ({
                          ...d,
                          menuItems: d.menuItems.map((m) =>
                            m.id === item.id ? { ...m, image: nextUrl || undefined } : m,
                          ),
                        }))
                      }
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isVeg !== false}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setDraft((d) => ({
                                ...d,
                                menuItems: d.menuItems.map((m) =>
                                  m.id === item.id ? { ...m, isVeg: checked } : m,
                                ),
                              }));
                            }}
                            className="accent-emerald-500"
                          />
                          Vegetarian
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(item.featured)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setDraft((d) => ({
                                ...d,
                                menuItems: d.menuItems.map((m) =>
                                  m.id === item.id ? { ...m, featured: checked } : m,
                                ),
                              }));
                            }}
                            className="accent-[#F97316]"
                          />
                          Featured in Highlights
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            menuItems: d.menuItems.filter((m) => m.id !== item.id),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY TAB */}
          {activeTab === 'gallery' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Photo Gallery</h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Assign categories (Interior, Food, Exterior, Menu Boards) or add new photo URLs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next: GalleryItem = {
                      id: `gal-${Date.now()}`,
                      image: '/assets/aistudio/original_013_5e755862.jpg',
                      title: 'New Photo',
                      caption: '',
                      category: 'interior',
                    };
                    setDraft((d) => ({ ...d, gallery: [next, ...d.gallery] }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#FB923C] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Gallery Photo
                </button>
              </div>

              <div className="space-y-3">
                {draft.gallery.map((g, idx) => (
                  <div
                    key={g.id}
                    className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row gap-4">
                      <MediaImage
                        src={g.image}
                        alt={g.title}
                        className={`h-24 w-24 rounded-lg object-cover shrink-0 bg-[#06152D] ${
                          g.rotate90 ? 'rotate-90' : ''
                        }`}
                      />
                      <div className="flex-1 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={g.title}
                            placeholder="Photo title"
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraft((d) => ({
                                ...d,
                                gallery: d.gallery.map((it) =>
                                  it.id === g.id ? { ...it, title: val } : it,
                                ),
                              }));
                            }}
                            className={inputCls}
                          />
                          <select
                            value={g.category}
                            onChange={(e) => {
                              const val = e.target.value as GalleryItem['category'];
                              setDraft((d) => ({
                                ...d,
                                gallery: d.gallery.map((it) =>
                                  it.id === g.id ? { ...it, category: val } : it,
                                ),
                              }));
                            }}
                            className={inputCls}
                          >
                            <option value="interior">Interior</option>
                            <option value="food">Food & Drinks</option>
                            <option value="exterior">Exterior</option>
                            <option value="menu">Menu Board</option>
                          </select>
                        </div>
                        <input
                          type="text"
                          value={g.caption}
                          placeholder="Short caption"
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraft((d) => ({
                              ...d,
                              gallery: d.gallery.map((it) =>
                                it.id === g.id ? { ...it, caption: val } : it,
                              ),
                            }));
                          }}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <ImageField
                      label="Photo source"
                      value={g.image}
                      showPreview={false}
                      maxDim={1080}
                      onChange={(url) =>
                        setDraft((d) => ({
                          ...d,
                          gallery: d.gallery.map((it) =>
                            it.id === g.id ? { ...it, image: url } : it,
                          ),
                        }))
                      }
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setDraft((d) => ({ ...d, gallery: moveItem(d.gallery, idx, -1) }))
                          }
                          className="p-1.5 rounded border border-white/15 text-sky-200 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                          aria-label="Move photo up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.gallery.length - 1}
                          onClick={() =>
                            setDraft((d) => ({ ...d, gallery: moveItem(d.gallery, idx, 1) }))
                          }
                          className="p-1.5 rounded border border-white/15 text-sky-200 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                          aria-label="Move photo down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 ml-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(g.rotate90)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setDraft((d) => ({
                                ...d,
                                gallery: d.gallery.map((it) =>
                                  it.id === g.id ? { ...it, rotate90: checked } : it,
                                ),
                              }));
                            }}
                            className="accent-[#F97316]"
                          />
                          Rotate 90°
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            gallery: d.gallery.filter((it) => it.id !== g.id),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === 'reviews' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">Customer Reviews</h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Hidden on the public site while empty. Add real reviews with source links when ready.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next: ReviewItem = {
                      id: `rev-${Date.now()}`,
                      author: '',
                      rating: 5,
                      text: '',
                      date: '',
                      source: 'Google',
                      sourceUrl: '',
                    };
                    setDraft((d) => ({ ...d, reviews: [next, ...d.reviews] }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#FB923C] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Review
                </button>
              </div>

              {draft.reviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-sky-300/25 bg-[#0E2750]/40 p-8 text-center text-sm text-slate-300">
                  No reviews yet — the Reviews section is safely hidden from visitors.
                </div>
              ) : (
                <div className="space-y-3">
                  {draft.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          placeholder="Customer name"
                          value={rev.author}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              reviews: d.reviews.map((r) =>
                                r.id === rev.id ? { ...r, author: e.target.value } : r,
                              ),
                            }))
                          }
                          className={inputCls}
                        />
                        <select
                          value={rev.rating}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              reviews: d.reviews.map((r) =>
                                r.id === rev.id ? { ...r, rating: Number(e.target.value) } : r,
                              ),
                            }))
                          }
                          className={inputCls}
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} Stars
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Date (e.g. Dec 2026)"
                          value={rev.date}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              reviews: d.reviews.map((r) =>
                                r.id === rev.id ? { ...r, date: e.target.value } : r,
                              ),
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Real review quote"
                        value={rev.text}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            reviews: d.reviews.map((r) =>
                              r.id === rev.id ? { ...r, text: e.target.value } : r,
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Source (Google / Zomato)"
                          value={rev.source}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              reviews: d.reviews.map((r) =>
                                r.id === rev.id ? { ...r, source: e.target.value } : r,
                              ),
                            }))
                          }
                          className={inputCls}
                        />
                        <input
                          type="url"
                          placeholder="https://... source link"
                          value={rev.sourceUrl || ''}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              reviews: d.reviews.map((r) =>
                                r.id === rev.id ? { ...r, sourceUrl: e.target.value } : r,
                              ),
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      {!isValidUrlInput(rev.sourceUrl || '') && (
                        <p className="text-xs text-amber-300">
                          Warning: Source link must start with https:// or http://
                        </p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              reviews: d.reviews.filter((r) => r.id !== rev.id),
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DESIGN TAB */}
          {activeTab === 'design' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Theme & Typography</h2>
                <p className="text-xs text-slate-300 mt-1">
                  Customize Float-In Cafe colours and font pairing, or restore defaults.
                </p>
              </div>

              <div className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {(
                    [
                      ['deepColor', 'Deep Navy Canvas'],
                      ['primaryColor', 'Primary Pool Navy'],
                      ['surfaceColor', 'Card Surface'],
                      ['accentColor', 'Orange Accent'],
                      ['skyColor', 'Water Highlight'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="block text-xs text-sky-100">
                      <span className="block mb-1.5">{label}</span>
                      <div className="flex items-center gap-2 rounded-lg border border-sky-300/20 bg-[#06152D] p-1.5">
                        <input
                          type="color"
                          value={draft.theme[key]}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              theme: { ...d.theme, [key]: e.target.value },
                            }))
                          }
                          className="h-7 w-7 rounded border-0 bg-transparent cursor-pointer"
                        />
                        <span className="font-mono text-[11px] uppercase text-slate-200">
                          {draft.theme[key]}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>

                <div>
                  <label className={labelCls}>Font pairing</label>
                  <select
                    value={draft.theme.fontPreset}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        theme: {
                          ...d.theme,
                          fontPreset: e.target.value as SiteData['theme']['fontPreset'],
                        },
                      }))
                    }
                    className={inputCls}
                  >
                    {FONT_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, theme: DEFAULT_SITE_DATA.theme }))}
                  className="inline-flex items-center gap-1.5 text-xs text-sky-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore default colours & fonts
                </button>
              </div>
            </div>
          )}

          {/* BUSINESS INFO TAB */}
          {activeTab === 'business' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Business Details</h2>
                <p className="text-xs text-slate-300 mt-1">
                  Empty fields stay hidden publicly until you fill them in. Adding a WhatsApp number
                  enables the floating WhatsApp chat button and Find Us inquiry button.
                </p>
              </div>

              <div className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-4 space-y-4">
                {(
                  [
                    ['name', 'Café Name', 'text', 'Float-In Cafe'],
                    ['hindiName', 'Devanagari Name', 'text', 'फ्लोट-इन कैफे'],
                    ['cityNeighbourhood', 'City & Neighbourhood', 'text', 'e.g. Baner, Pune'],
                    ['address', 'Full Street Address', 'text', 'Shop no., building, street'],
                    ['phone', 'Phone Number', 'tel', '+91 98XXXXXXXX'],
                    ['whatsappNumber', 'WhatsApp Number (with country code)', 'tel', '9198XXXXXXXX'],
                    [
                      'whatsappMessage',
                      'Default WhatsApp Inquiry Message',
                      'text',
                      'Hi Float-In Cafe! I would like to inquire...',
                    ],
                    ['openingHours', 'Opening Hours', 'text', 'Daily, 12:00 PM – 11:00 PM'],
                    ['googleMapsUrl', 'Google Maps Directions URL', 'url', 'https://maps.google.com/...'],
                    ['googleMapsEmbedUrl', 'Verified Google Maps Embed URL', 'url', 'https://www.google.com/maps/embed?...'],
                    ['instagramUrl', 'Instagram URL', 'url', 'https://instagram.com/...'],
                    ['facebookUrl', 'Facebook URL', 'url', 'https://facebook.com/...'],
                  ] as const
                ).map(([key, label, type, placeholder]) => {
                  const val = draft.business[key];
                  const invalidUrl = type === 'url' && !isValidUrlInput(val);
                  const lower = val.toLowerCase();
                  const looksSwapped =
                    (key === 'instagramUrl' &&
                      (lower.includes('facebook.com') || lower.includes('fb.com'))) ||
                    (key === 'facebookUrl' && lower.includes('instagram.com'));
                  const hasExtraIframeAttrs =
                    key === 'googleMapsEmbedUrl' &&
                    (val.includes('"') || lower.includes('<iframe'));
                  return (
                    <div key={key}>
                      <label className={labelCls}>{label}</label>
                      <input
                        type={type}
                        value={val}
                        placeholder={placeholder}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            business: { ...d.business, [key]: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                      {invalidUrl && (
                        <p className="mt-1 text-xs text-amber-300">
                          Please enter a valid URL starting with https:// or http://
                        </p>
                      )}
                      {looksSwapped && (
                        <p className="mt-1 text-xs text-amber-300">
                          {key === 'instagramUrl'
                            ? 'This looks like a Facebook link — move it to Facebook URL.'
                            : 'This looks like an Instagram link — move it to Instagram URL.'}
                        </p>
                      )}
                      {hasExtraIframeAttrs && (
                        <p className="mt-1 text-xs text-amber-300">
                          Extra iframe attributes detected — paste only the
                          https://www.google.com/maps/embed?... URL (we also clean this on display).
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SAFETY & BACKUP TAB */}
          {activeTab === 'safety' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Backup & Safety</h2>
                <p className="text-xs text-slate-300 mt-1">
                  All changes save directly to Firebase Firestore. Export a JSON snapshot anytime or
                  restore the original Float-In Cafe menu.
                </p>
              </div>

              <div className="rounded-xl border border-sky-300/15 bg-[#0E2750]/55 p-5 space-y-4">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="inline-flex items-center gap-2 rounded-lg border border-sky-300/25 bg-[#06152D] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#F97316] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download Backup (JSON)
                  </button>
                  <input
                    ref={backupInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleLoadBackup}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => backupInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-sky-300/25 bg-[#06152D] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#F97316] cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Load Backup File
                  </button>
                </div>

                <div className="pt-4 border-t border-white/10">
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-2 rounded-lg border border-rose-400/35 bg-rose-500/12 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Restore Original PRD Data
                    </button>
                  ) : (
                    <div className="rounded-lg border border-rose-400/45 bg-rose-500/15 p-4 space-y-3">
                      <p className="text-xs text-rose-100">
                        This replaces all current edits in Firestore with the original Float-In Cafe
                        menu and layout. Continue?
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleRestoreOriginal}
                          className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                        >
                          Yes, Restore Original
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="rounded-lg border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {showPreview && (
          <div className="hidden lg:flex flex-1 min-w-0 flex-col bg-[#040D1E] overflow-hidden">
            <div className="shrink-0 h-10 px-4 border-b border-white/10 bg-[#081A38] flex items-center justify-between text-xs text-sky-200/80">
              <span>Live Preview (links stay inside editor)</span>
              <span>{isDirty ? 'Showing unsaved draft' : 'Synced with Firestore'}</span>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
              <PublicSite data={draft} previewMode />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
