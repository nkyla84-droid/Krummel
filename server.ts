import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

type StockCategory =
  | 'Dry Mixes & Biscuits'
  | 'Dairy & Cold'
  | 'Chocolate & Pantry'
  | 'Packaging';

interface StockItem {
  id: string;
  name: string;
  category: StockCategory;
  unit: string;
  quantity: number;
  parLevel: number;
  unitCostZar: number;
  supplier: string;
  updatedAt: string;
}

interface StockLogEntry {
  id: string;
  timestamp: string;
  itemName: string;
  action: 'count' | 'restock' | 'used' | 'added' | 'removed';
  delta: number;
  resultingQty: number;
  note: string;
}

interface PasscodeRecord {
  salt: string;
  hash: string;
}

interface StockStore {
  passcodeHash: PasscodeRecord | null;
  lastStockTakeAt: string | null;
  items: StockItem[];
  logs: StockLogEntry[];
}

const ALLOWED_CATEGORIES: StockCategory[] = [
  'Dry Mixes & Biscuits',
  'Dairy & Cold',
  'Chocolate & Pantry',
  'Packaging',
];

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STOCK_FILE = path.resolve(DATA_DIR, 'stock-take.json');
const PORT = 3000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

if (!STOCK_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid stock store path configuration');
}

const activeSessions = new Map<string, number>();

function createInitialItems(): StockItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'ip-vanilla',
      name: 'Ina Paarman Vanilla Cake Mix (600g)',
      category: 'Dry Mixes & Biscuits',
      unit: 'boxes',
      quantity: 8,
      parLevel: 4,
      unitCostZar: 75,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'ip-chocolate',
      name: 'Ina Paarman Chocolate Cake Mix (650g)',
      category: 'Dry Mixes & Biscuits',
      unit: 'boxes',
      quantity: 6,
      parLevel: 4,
      unitCostZar: 75,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'ip-red-velvet',
      name: 'Ina Paarman Red Velvet Mix (580g)',
      category: 'Dry Mixes & Biscuits',
      unit: 'boxes',
      quantity: 4,
      parLevel: 3,
      unitCostZar: 78,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'ip-carrot',
      name: 'Ina Paarman Carrot Cake Mix (595g)',
      category: 'Dry Mixes & Biscuits',
      unit: 'boxes',
      quantity: 3,
      parLevel: 3,
      unitCostZar: 78,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'ip-lemon-meringue',
      name: 'Ina Paarman Lemon Meringue Mix (525g)',
      category: 'Dry Mixes & Biscuits',
      unit: 'boxes',
      quantity: 5,
      parLevel: 3,
      unitCostZar: 80,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'lotus-biscoff-biscuits',
      name: 'Lotus Biscoff Biscuits (250g)',
      category: 'Dry Mixes & Biscuits',
      unit: 'packs',
      quantity: 12,
      parLevel: 8,
      unitCostZar: 39,
      supplier: 'Wholesale / Checkers',
      updatedAt: now,
    },
    {
      id: 'lotus-biscoff-spread',
      name: 'Lotus Biscoff Smooth Spread (400g)',
      category: 'Chocolate & Pantry',
      unit: 'jars',
      quantity: 4,
      parLevel: 2,
      unitCostZar: 89,
      supplier: 'Wholesale / Checkers',
      updatedAt: now,
    },
    {
      id: 'bakers-tennis',
      name: 'Bakers Tennis Biscuits (200g)',
      category: 'Dry Mixes & Biscuits',
      unit: 'packs',
      quantity: 10,
      parLevel: 5,
      unitCostZar: 26,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'cream-cheese',
      name: 'Full-Fat Cream Cheese (230g)',
      category: 'Dairy & Cold',
      unit: 'tubs',
      quantity: 6,
      parLevel: 4,
      unitCostZar: 56,
      supplier: 'Checkers / Lancewood',
      updatedAt: now,
    },
    {
      id: 'butter-500',
      name: 'Salted & Unsalted Butter (500g)',
      category: 'Dairy & Cold',
      unit: 'blocks',
      quantity: 8,
      parLevel: 4,
      unitCostZar: 85,
      supplier: 'Checkers / Clover',
      updatedAt: now,
    },
    {
      id: 'whipping-cream',
      name: 'Fresh Whipping Cream (250ml)',
      category: 'Dairy & Cold',
      unit: 'cartons',
      quantity: 6,
      parLevel: 4,
      unitCostZar: 29,
      supplier: 'Checkers / Fair Cape',
      updatedAt: now,
    },
    {
      id: 'eggs-18',
      name: 'Extra-Large Eggs (18-pack tray)',
      category: 'Dairy & Cold',
      unit: 'trays',
      quantity: 2,
      parLevel: 3,
      unitCostZar: 72,
      supplier: 'Local Farm / PnP',
      updatedAt: now,
    },
    {
      id: 'coating-chocolate',
      name: 'White & Dark Coating Chocolate (1kg)',
      category: 'Chocolate & Pantry',
      unit: 'bags',
      quantity: 4,
      parLevel: 2,
      unitCostZar: 165,
      supplier: 'Baking Warehouse',
      updatedAt: now,
    },
    {
      id: 'caramel-treat',
      name: 'Nestlé Caramel Treat (360g)',
      category: 'Chocolate & Pantry',
      unit: 'tins',
      quantity: 6,
      parLevel: 3,
      unitCostZar: 40,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'peppermint-crisp',
      name: 'Nestlé Peppermint Crisp (49g)',
      category: 'Chocolate & Pantry',
      unit: 'bars',
      quantity: 10,
      parLevel: 4,
      unitCostZar: 18,
      supplier: 'Checkers / PnP',
      updatedAt: now,
    },
    {
      id: 'cake-boxes',
      name: 'Cake Boards & Presentation Boxes',
      category: 'Packaging',
      unit: 'sets',
      quantity: 18,
      parLevel: 10,
      unitCostZar: 18,
      supplier: 'Packaging Supplier',
      updatedAt: now,
    },
  ];
}

async function ensureStore(): Promise<StockStore> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STOCK_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StockStore;
    if (!Array.isArray(parsed.items)) {
      throw new Error('Corrupt stock file');
    }
    return parsed;
  } catch {
    const initial: StockStore = {
      passcodeHash: null,
      lastStockTakeAt: null,
      items: createInitialItems(),
      logs: [],
    };
    await writeStore(initial);
    return initial;
  }
}

async function writeStore(store: StockStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = path.resolve(DATA_DIR, `stock-take.${process.pid}.tmp`);
  if (!tempFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp file path');
  }
  await fs.writeFile(tempFile, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tempFile, STOCK_FILE);
}

function hashPasscode(passcode: string): PasscodeRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscodeRecord(passcode: string, record: PasscodeRecord): boolean {
  const derived = crypto.scryptSync(passcode, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const envDigest = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(inputDigest, envDigest);
}

function issueSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const expiresAt = activeSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Authentication required for kitchen stock take.' });
    return;
  }
  next();
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanNonNegativeNumber(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(value * 100) / 100;
}

function summarizeStore(store: StockStore) {
  const totalValueZar = store.items.reduce(
    (sum, item) => sum + item.quantity * item.unitCostZar,
    0
  );
  const lowStockCount = store.items.filter(
    (item) => item.quantity <= item.parLevel
  ).length;
  return {
    items: store.items,
    logs: store.logs.slice(0, 40),
    lastStockTakeAt: store.lastStockTakeAt,
    summary: {
      totalItems: store.items.length,
      lowStockCount,
      totalValueZar: Math.round(totalValueZar * 100) / 100,
    },
  };
}

async function startServer() {
  await ensureStore();

  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'krummel-stock-take-server' });
  });

  app.get('/api/stock/auth/status', async (req, res) => {
    const store = await ensureStore();
    const envPasscode = (process.env.BAKER_PASSCODE || '').trim();
    const token = extractBearerToken(req);
    res.json({
      configured: Boolean(envPasscode || store.passcodeHash),
      envManaged: Boolean(envPasscode),
      authenticated: isTokenValid(token),
    });
  });

  app.post('/api/stock/auth/setup', async (req, res) => {
    const envPasscode = (process.env.BAKER_PASSCODE || '').trim();
    if (envPasscode) {
      res.status(409).json({
        error: 'Baker passcode is configured via environment secret.',
      });
      return;
    }
    const store = await ensureStore();
    if (store.passcodeHash) {
      res.status(409).json({
        error: 'Baker passcode has already been set. Please sign in.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({
        error: 'Passcode must be between 4 and 64 characters.',
      });
      return;
    }

    store.passcodeHash = hashPasscode(passcode);
    await writeStore(store);
    const token = issueSessionToken();
    res.status(201).json({ token });
  });

  app.post('/api/stock/auth/login', async (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Please enter your baker passcode.' });
      return;
    }

    const envPasscode = (process.env.BAKER_PASSCODE || '').trim();
    if (envPasscode) {
      if (!verifyEnvPasscode(passcode, envPasscode)) {
        res.status(401).json({ error: 'Incorrect baker passcode.' });
        return;
      }
      res.json({ token: issueSessionToken() });
      return;
    }

    const store = await ensureStore();
    if (!store.passcodeHash) {
      res.status(400).json({ error: 'Baker passcode is not set up yet.' });
      return;
    }

    if (!verifyPasscodeRecord(passcode, store.passcodeHash)) {
      res.status(401).json({ error: 'Incorrect baker passcode.' });
      return;
    }

    res.json({ token: issueSessionToken() });
  });

  app.post('/api/stock/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(token);
    }
    res.json({ ok: true });
  });

  app.get('/api/stock', requireAuth, async (_req, res) => {
    const store = await ensureStore();
    res.json(summarizeStore(store));
  });

  app.post('/api/stock', requireAuth, async (req, res) => {
    const name = cleanString(req.body?.name, 100);
    const categoryRaw = cleanString(req.body?.category, 40) as StockCategory;
    const unit = cleanString(req.body?.unit, 24) || 'units';
    const supplier = cleanString(req.body?.supplier, 60) || 'Local Supplier';
    const quantity = cleanNonNegativeNumber(req.body?.quantity);
    const parLevel = cleanNonNegativeNumber(req.body?.parLevel);
    const unitCostZar = cleanNonNegativeNumber(req.body?.unitCostZar);

    if (
      !name ||
      !ALLOWED_CATEGORIES.includes(categoryRaw) ||
      quantity === null ||
      parLevel === null ||
      unitCostZar === null
    ) {
      res.status(400).json({ error: 'Invalid stock item details.' });
      return;
    }

    const store = await ensureStore();
    const now = new Date().toISOString();
    const newItem: StockItem = {
      id: `stk-${crypto.randomBytes(5).toString('hex')}`,
      name,
      category: categoryRaw,
      unit,
      quantity,
      parLevel,
      unitCostZar,
      supplier,
      updatedAt: now,
    };

    store.items.unshift(newItem);
    store.logs.unshift({
      id: `log-${crypto.randomBytes(5).toString('hex')}`,
      timestamp: now,
      itemName: name,
      action: 'added',
      delta: quantity,
      resultingQty: quantity,
      note: `Added to kitchen stock (${unit})`,
    });
    store.logs = store.logs.slice(0, 100);
    await writeStore(store);
    res.status(201).json(summarizeStore(store));
  });

  app.patch('/api/stock/:id', requireAuth, async (req, res) => {
    const itemId = cleanString(req.params.id, 40);
    const store = await ensureStore();
    const index = store.items.findIndex((item) => item.id === itemId);
    if (index === -1) {
      res.status(404).json({ error: 'Stock item not found.' });
      return;
    }

    const current = store.items[index];
    const nextQty = cleanNonNegativeNumber(req.body?.quantity);
    if (nextQty === null) {
      res.status(400).json({ error: 'Quantity must be zero or greater.' });
      return;
    }

    const nextPar =
      req.body?.parLevel !== undefined
        ? cleanNonNegativeNumber(req.body.parLevel)
        : current.parLevel;
    const nextCost =
      req.body?.unitCostZar !== undefined
        ? cleanNonNegativeNumber(req.body.unitCostZar)
        : current.unitCostZar;

    if (nextPar === null || nextCost === null) {
      res.status(400).json({ error: 'Invalid par level or unit cost.' });
      return;
    }

    const delta = Math.round((nextQty - current.quantity) * 100) / 100;
    const now = new Date().toISOString();
    const note = cleanString(req.body?.note, 120) || 'Manual stock adjustment';

    store.items[index] = {
      ...current,
      quantity: nextQty,
      parLevel: nextPar,
      unitCostZar: nextCost,
      updatedAt: now,
    };

    if (delta !== 0) {
      store.logs.unshift({
        id: `log-${crypto.randomBytes(5).toString('hex')}`,
        timestamp: now,
        itemName: current.name,
        action: delta > 0 ? 'restock' : 'used',
        delta,
        resultingQty: nextQty,
        note,
      });
      store.logs = store.logs.slice(0, 100);
    }

    await writeStore(store);
    res.json(summarizeStore(store));
  });

  app.post('/api/stock/audit', requireAuth, async (req, res) => {
    const counts = Array.isArray(req.body?.counts) ? req.body.counts : [];
    const note = cleanString(req.body?.note, 120) || 'Physical stock take count';
    if (counts.length === 0 || counts.length > 200) {
      res.status(400).json({ error: 'Provide valid stock take counts.' });
      return;
    }

    const store = await ensureStore();
    const now = new Date().toISOString();

    for (const entry of counts) {
      const id = cleanString(entry?.id, 40);
      const qty = cleanNonNegativeNumber(entry?.quantity);
      if (!id || qty === null) continue;
      const idx = store.items.findIndex((i) => i.id === id);
      if (idx === -1) continue;

      const prevQty = store.items[idx].quantity;
      const delta = Math.round((qty - prevQty) * 100) / 100;
      store.items[idx] = {
        ...store.items[idx],
        quantity: qty,
        updatedAt: now,
      };
      if (delta !== 0) {
        store.logs.unshift({
          id: `log-${crypto.randomBytes(5).toString('hex')}`,
          timestamp: now,
          itemName: store.items[idx].name,
          action: 'count',
          delta,
          resultingQty: qty,
          note,
        });
      }
    }

    store.lastStockTakeAt = now;
    store.logs = store.logs.slice(0, 100);
    await writeStore(store);
    res.json(summarizeStore(store));
  });

  app.delete('/api/stock/:id', requireAuth, async (req, res) => {
    const itemId = cleanString(req.params.id, 40);
    const store = await ensureStore();
    const target = store.items.find((item) => item.id === itemId);
    if (!target) {
      res.status(404).json({ error: 'Stock item not found.' });
      return;
    }

    const now = new Date().toISOString();
    store.items = store.items.filter((item) => item.id !== itemId);
    store.logs.unshift({
      id: `log-${crypto.randomBytes(5).toString('hex')}`,
      timestamp: now,
      itemName: target.name,
      action: 'removed',
      delta: -target.quantity,
      resultingQty: 0,
      note: 'Removed from stock list',
    });
    store.logs = store.logs.slice(0, 100);
    await writeStore(store);
    res.json(summarizeStore(store));
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Krummel server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Krummel server:', err);
  process.exit(1);
});
