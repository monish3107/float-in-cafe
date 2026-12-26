import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { DEFAULT_SITE_DATA } from './src/data/defaultSiteData.ts';
import type { SiteData } from './src/data/siteTypes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const SITE_DATA_FILE = path.resolve(DATA_DIR, 'site-data.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ─── Safe URL check ──────────────────────────────────────────────────────────
function isSafeUrl(val: string): boolean {
  if (!val) return true;
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  if (/^media:\/\/[a-zA-Z0-9_-]{1,128}$/.test(val)) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const safeUrlSchema = z.string().max(1000).refine(isSafeUrl, {
  message: 'URL must start with https://, http://, /, or media://',
});

const safeColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a 6-digit hex color');

const siteDataSchema = z.object({
  version: z.number().int().min(1),
  updatedAt: z.string(),
  business: z.object({
    name: z.string().min(1).max(120),
    hindiName: z.string().max(120),
    tagline: z.string().max(260),
    cityNeighbourhood: z.string().max(160),
    address: z.string().max(400),
    phone: z.string().max(40),
    whatsappNumber: z.string().max(40).default(''),
    whatsappMessage: z.string().max(300).default(''),
    openingHours: z.string().max(200),
    googleMapsUrl: safeUrlSchema,
    googleMapsEmbedUrl: safeUrlSchema,
    instagramUrl: safeUrlSchema,
    facebookUrl: safeUrlSchema,
    logoUrl: safeUrlSchema,
  }),
  theme: z.object({
    primaryColor: safeColorSchema,
    deepColor: safeColorSchema,
    surfaceColor: safeColorSchema,
    accentColor: safeColorSchema,
    skyColor: safeColorSchema,
    fontPreset: z.enum(['bricolage-dm', 'outfit-jakarta', 'jakarta-dm']),
  }),
  sections: z
    .array(
      z.object({
        id: z.enum([
          'hero',
          'highlights',
          'menu',
          'experience',
          'about',
          'signatureSips',
          'gallery',
          'reviews',
          'findUs',
        ]),
        navLabel: z.string().min(1).max(32),
        showInNav: z.boolean(),
        visible: z.boolean(),
      }),
    )
    .min(1)
    .max(20),
  hero: z.object({
    eyebrow: z.string().max(120),
    headline: z.string().min(1).max(120),
    subheadline: z.string().max(400),
    primaryCtaText: z.string().min(1).max(40),
    secondaryCtaText: z.string().min(1).max(40),
    backgroundImage: safeUrlSchema,
    secondaryImage: safeUrlSchema,
  }),
  highlightsHeading: z.string().max(100),
  highlightsIntro: z.string().max(300),
  menuHeading: z.string().max(100),
  menuIntro: z.string().max(300),
  menuCategories: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        name: z.string().min(1).max(80),
        subtitle: z.string().max(180).optional(),
        image: safeUrlSchema.optional(),
      }),
    )
    .max(40),
  menuItems: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        categoryId: z.string().min(1).max(60),
        name: z.string().min(1).max(140),
        price: z.number().finite().min(0).max(100000).optional(),
        sizes: z
          .array(
            z.object({
              label: z.string().min(1).max(30),
              price: z.number().finite().min(0).max(100000),
            }),
          )
          .max(8)
          .optional(),
        description: z.string().max(400).optional(),
        tag: z.string().max(40).optional(),
        featured: z.boolean().optional(),
        isVeg: z.boolean().optional(),
        spiceLevel: z.enum(['none', 'mild', 'medium', 'hot']).optional(),
        image: safeUrlSchema.optional(),
        needsVerification: z.boolean().optional(),
        verificationNote: z.string().max(300).optional(),
      }),
    )
    .max(400),
  experience: z.object({
    heading: z.string().max(120),
    intro: z.string().max(400),
    chapters: z
      .array(
        z.object({
          id: z.string().min(1).max(60),
          label: z.string().max(40),
          title: z.string().max(120),
          body: z.string().max(500),
          image: safeUrlSchema,
        }),
      )
      .max(8),
  }),
  about: z.object({
    heading: z.string().max(120),
    story: z.string().max(800),
    secondParagraph: z.string().max(800),
    primaryImage: safeUrlSchema,
    secondaryImage: safeUrlSchema,
    statItems: z
      .array(z.object({ label: z.string().max(60), value: z.string().max(24) }))
      .max(6),
  }),
  signatureSips: z.object({
    heading: z.string().max(120),
    intro: z.string().max(400),
    cards: z
      .array(
        z.object({
          id: z.string().min(1).max(60),
          title: z.string().max(80),
          subtitle: z.string().max(80),
          startingPrice: z.string().max(40),
          description: z.string().max(300),
          image: safeUrlSchema,
        }),
      )
      .max(6),
  }),
  galleryHeading: z.string().max(120),
  galleryIntro: z.string().max(300),
  gallery: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        image: safeUrlSchema,
        title: z.string().max(100),
        caption: z.string().max(260),
        category: z.enum(['interior', 'food', 'exterior', 'menu']),
        rotate90: z.boolean().optional(),
      }),
    )
    .max(60),
  reviewsHeading: z.string().max(120),
  reviews: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        author: z.string().min(1).max(80),
        rating: z.number().int().min(1).max(5),
        text: z.string().min(1).max(600),
        date: z.string().max(40),
        source: z.string().max(40),
        sourceUrl: safeUrlSchema.optional(),
      }),
    )
    .max(40),
  findUsHeading: z.string().max(120),
  findUsIntro: z.string().max(300),
  storefrontImage: safeUrlSchema,
  footerTagline: z.string().max(260),
  copyrightText: z.string().max(160),
});

// ─── Site Data Persistence ───────────────────────────────────────────────────
function loadSiteData(): SiteData {
  try {
    if (fs.existsSync(SITE_DATA_FILE)) {
      const raw = JSON.parse(fs.readFileSync(SITE_DATA_FILE, 'utf8'));
      const parsed = siteDataSchema.safeParse(raw);
      if (parsed.success) {
        return parsed.data as SiteData;
      }
    }
  } catch {
    // Fall through to default data if file is unreadable or corrupt
  }
  return DEFAULT_SITE_DATA;
}

function saveSiteData(data: SiteData): void {
  const tmpFile = `${SITE_DATA_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, SITE_DATA_FILE);
}

// ─── Admin Auth (env override or one-time claimed scrypt hash) ───────────────
interface StoredAuth {
  salt: string;
  hash: string;
  createdAt: string;
}

function readStoredAuth(): StoredAuth | null {
  try {
    if (fs.existsSync(ADMIN_AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf8'));
      if (typeof parsed?.salt === 'string' && typeof parsed?.hash === 'string') {
        return parsed as StoredAuth;
      }
    }
  } catch {
    // Ignore malformed file
  }
  return null;
}

function saveStoredAuth(password: string): void {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const record: StoredAuth = {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  const tmpFile = `${ADMIN_AUTH_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(record, null, 2), 'utf8');
  fs.renameSync(tmpFile, ADMIN_AUTH_FILE);
}

function timingSafeMatchString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function isAdminPasswordConfigured(): boolean {
  return getEnvAdminPassword().length > 0 || readStoredAuth() !== null;
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    return timingSafeMatchString(candidate, envPass);
  }
  const stored = readStoredAuth();
  if (!stored) return false;
  const candidateHash = crypto.scryptSync(candidate, stored.salt, 64).toString('hex');
  return timingSafeMatchString(candidateHash, stored.hash);
}

// ─── Session Store (Bearer tokens in memory only) ────────────────────────────
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const sessions = new Map<string, number>();

function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isValidSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const expiresAt = sessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function extractBearerToken(req: express.Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice('Bearer '.length).trim();
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
): void {
  const token = extractBearerToken(req);
  if (!isValidSessionToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to continue.' });
    return;
  }
  next();
}

// ─── Rate Limiting for Login & Setup ─────────────────────────────────────────
interface RateLimitEntry {
  failures: number;
  lockedUntil: number;
  windowStart: number;
}

const loginAttempts = new Map<string, RateLimitEntry>();
const MAX_FAILURES = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000;
const WINDOW_MS = 15 * 60 * 1000;

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(key: string): { allowed: boolean; retryAfterSec?: number } {
  const entry = loginAttempts.get(key);
  if (!entry) return { allowed: true };
  const now = Date.now();
  if (entry.lockedUntil > now) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.lockedUntil - now) / 1000) };
  }
  if (now - entry.windowStart > WINDOW_MS) {
    loginAttempts.delete(key);
    return { allowed: true };
  }
  return { allowed: true };
}

function recordFailure(key: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    loginAttempts.set(key, { failures: 1, lockedUntil: 0, windowStart: now });
    return;
  }
  entry.failures += 1;
  if (entry.failures >= MAX_FAILURES) {
    entry.lockedUntil = now + LOCK_DURATION_MS;
  }
}

function clearFailures(key: string): void {
  loginAttempts.delete(key);
}

// ─── Magic-byte Image Inspection ─────────────────────────────────────────────
function detectImageType(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

// ─── Express App ─────────────────────────────────────────────────────────────
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Public site data
app.get('/api/site', (_req, res) => {
  const data = loadSiteData();
  res.json(data);
});

// Admin auth status (never exposes password or hash)
app.get('/api/admin/status', (req, res) => {
  const envConfigured = getEnvAdminPassword().length > 0;
  const setupRequired = !isAdminPasswordConfigured();
  const authenticated = isValidSessionToken(extractBearerToken(req));
  res.json({ setupRequired, envConfigured, authenticated });
});

// One-time first-run admin password setup (disabled once claimed or if env var is set)
const setupSchema = z.object({
  password: z.string().min(10, 'Password must be at least 10 characters').max(128),
});

app.post('/api/admin/setup', (req, res) => {
  if (getEnvAdminPassword().length > 0) {
    res.status(409).json({
      error: 'Admin password is managed by server environment settings.',
    });
    return;
  }
  if (readStoredAuth() !== null) {
    res.status(409).json({
      error: 'Admin password has already been configured. Please sign in.',
    });
    return;
  }
  const parsed = setupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password.' });
    return;
  }
  saveStoredAuth(parsed.data.password);
  const token = createSession();
  res.status(201).json({ token });
});

// Admin login
const loginSchema = z.object({
  password: z.string().min(1).max(128),
});

app.post('/api/admin/login', (req, res) => {
  const clientKey = getClientKey(req);
  const rate = checkRateLimit(clientKey);
  if (!rate.allowed) {
    res.status(429).json({
      error: `Too many failed attempts. Try again in ${rate.retryAfterSec} seconds.`,
    });
    return;
  }
  if (!isAdminPasswordConfigured()) {
    res.status(409).json({
      error: 'Admin password has not been set up yet.',
      setupRequired: true,
    });
    return;
  }
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid password.' });
    return;
  }
  if (!verifyAdminPassword(parsed.data.password)) {
    recordFailure(clientKey);
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }
  clearFailures(clientKey);
  const token = createSession();
  res.json({ token });
});

// Admin logout
app.post('/api/admin/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// Protected: save full site data
app.put('/api/site', requireAdmin, (req, res) => {
  const parsed = siteDataSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid site data.',
      details: parsed.error.issues.slice(0, 5).map((i) => `${i.path.join('.')}: ${i.message}`),
    });
    return;
  }
  const updated: SiteData = {
    ...(parsed.data as SiteData),
    updatedAt: new Date().toISOString(),
  };
  saveSiteData(updated);
  res.json(updated);
});

// Protected: restore original PRD site data
app.post('/api/site/reset', requireAdmin, (_req, res) => {
  const restored: SiteData = {
    ...DEFAULT_SITE_DATA,
    updatedAt: new Date().toISOString(),
  };
  saveSiteData(restored);
  res.json(restored);
});

// Protected: image upload (base64 JSON payload, magic-byte verified, 5MB cap)
const uploadSchema = z.object({
  filename: z.string().max(180).optional(),
  dataBase64: z.string().min(10).max(7_500_000),
});

app.post('/api/upload', requireAdmin, (req, res) => {
  const parsed = uploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid upload payload.' });
    return;
  }
  // Strip optional data URI header if sent by client FileReader
  const raw = parsed.data.dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  let buffer: Buffer;
  try {
    buffer = Buffer.from(raw, 'base64');
  } catch {
    res.status(400).json({ error: 'Could not decode image data.' });
    return;
  }
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be between 1 byte and 5 MB.' });
    return;
  }
  const detected = detectImageType(buffer);
  if (!detected) {
    res.status(400).json({
      error: 'Only valid JPG, PNG, or WebP images are accepted (file contents verified).',
    });
    return;
  }
  const safeName = `${crypto.randomUUID()}${detected.ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, safeName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid destination path.' });
    return;
  }
  fs.writeFileSync(targetPath, buffer);
  res.status(201).json({
    url: `/api/uploads/${safeName}`,
    mime: detected.mime,
    size: buffer.length,
  });
});

// Serve uploaded images safely with path traversal check
app.get('/api/uploads/:filename', (req, res) => {
  const filename = path.basename(String(req.params.filename || ''));
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(filename)) {
    res.status(404).end();
    return;
  }
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(targetPath)) {
    res.status(404).end();
    return;
  }
  const ext = path.extname(filename).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  res.setHeader('Content-Type', mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  fs.createReadStream(targetPath).pipe(res);
});

// Unknown API route handler
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Float-In Cafe server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
