import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardList,
  Lock,
  LogOut,
  Plus,
  Trash2,
  X,
} from 'lucide-react';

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
  action: string;
  delta: number;
  resultingQty: number;
  note: string;
}

interface StockResponse {
  items: StockItem[];
  logs: StockLogEntry[];
  lastStockTakeAt: string | null;
  summary: {
    totalItems: number;
    lowStockCount: number;
    totalValueZar: number;
  };
}

interface StockTakeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<'All' | 'Low Stock' | StockCategory> = [
  'All',
  'Low Stock',
  'Dry Mixes & Biscuits',
  'Dairy & Cold',
  'Chocolate & Pantry',
  'Packaging',
];

export const StockTakeModal: React.FC<StockTakeModalProps> = ({ isOpen, onClose }) => {
  const [token, setToken] = useState<string | null>(null);
  const [authConfigured, setAuthConfigured] = useState<boolean>(true);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState<StockResponse | null>(null);
  const [categoryFilter, setCategoryFilter] =
    useState<(typeof CATEGORIES)[number]>('All');
  const [auditMode, setAuditMode] = useState(false);
  const [draftCounts, setDraftCounts] = useState<Record<string, string>>({});
  const [auditSavedMsg, setAuditSavedMsg] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<StockCategory>('Dry Mixes & Biscuits');
  const [newUnit, setNewUnit] = useState('packs');
  const [newQty, setNewQty] = useState('1');
  const [newPar, setNewPar] = useState('2');
  const [newCost, setNewCost] = useState('50');
  const [newSupplier, setNewSupplier] = useState('Checkers / PnP');
  const [actionError, setActionError] = useState('');

  const fetchStock = useCallback(async (authToken: string) => {
    setLoading(true);
    setActionError('');
    try {
      const res = await fetch('/api/stock', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setData(null);
        return;
      }
      if (!res.ok) {
        throw new Error('Could not load stock inventory');
      }
      const json = (await res.json()) as StockResponse;
      setData(json);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to reach stock server.');
    } finally {
      setLoading(false);
    }
  }, []);

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/stock/auth/status', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return;
      const status = (await res.json()) as {
        configured: boolean;
        authenticated: boolean;
      };
      setAuthConfigured(status.configured);
      if (status.authenticated && token) {
        void fetchStock(token);
      }
    } catch {
      setAuthError('Stock take server is offline.');
    }
  }, [fetchStock, token]);

  useEffect(() => {
    if (isOpen) {
      void checkAuthStatus();
    }
  }, [isOpen, checkAuthStatus]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authConfigured ? '/api/stock/auth/login' : '/api/stock/auth/setup';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setToken(json.token);
      setPasscodeInput('');
      setAuthConfigured(true);
      await fetchStock(json.token);
    } catch {
      setAuthError('Could not connect to stock take server.');
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/stock/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken(null);
    setData(null);
    setAuditMode(false);
  };

  const handleQuickAdjust = async (item: StockItem, delta: number) => {
    if (!token) return;
    const nextQty = Math.max(0, Math.round((item.quantity + delta) * 100) / 100);
    setActionError('');
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          quantity: nextQty,
          note: delta > 0 ? 'Kitchen restock' : 'Kitchen usage',
        }),
      });
      if (!res.ok) throw new Error('Update failed');
      const json = (await res.json()) as StockResponse;
      setData(json);
    } catch {
      setActionError('Could not update item quantity.');
    }
  };

  const handleToggleAuditMode = () => {
    if (!data) return;
    if (!auditMode) {
      const initial: Record<string, string> = {};
      for (const item of data.items) {
        initial[item.id] = String(item.quantity);
      }
      setDraftCounts(initial);
      setAuditMode(true);
    } else {
      setAuditMode(false);
    }
  };

  const handleSubmitAudit = async () => {
    if (!token || !data) return;
    const counts = data.items
      .map((item) => {
        const parsed = Number(draftCounts[item.id]);
        return {
          id: item.id,
          quantity: Number.isFinite(parsed) && parsed >= 0 ? parsed : item.quantity,
        };
      });

    try {
      const res = await fetch('/api/stock/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          counts,
          note: 'Physical kitchen stock take',
        }),
      });
      if (!res.ok) throw new Error('Stock take save failed');
      const json = (await res.json()) as StockResponse;
      setData(json);
      setAuditMode(false);
      setAuditSavedMsg('Stock take saved');
      setTimeout(() => setAuditSavedMsg(''), 2500);
    } catch {
      setActionError('Failed to save physical stock take.');
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionError('');
    try {
      const res = await fetch('/api/stock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          unit: newUnit,
          quantity: Number(newQty),
          parLevel: Number(newPar),
          unitCostZar: Number(newCost),
          supplier: newSupplier,
        }),
      });
      const json = (await res.json()) as StockResponse & { error?: string };
      if (!res.ok) {
        setActionError(json.error || 'Could not add item.');
        return;
      }
      setData(json);
      setNewName('');
      setShowAddForm(false);
    } catch {
      setActionError('Could not add stock item.');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/stock/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Delete failed');
      const json = (await res.json()) as StockResponse;
      setData(json);
    } catch {
      setActionError('Could not remove item.');
    }
  };

  const filteredItems = (data?.items || []).filter((item) => {
    if (categoryFilter === 'All') return true;
    if (categoryFilter === 'Low Stock') return item.quantity <= item.parLevel;
    return item.category === categoryFilter;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Krummel Baker Stock Take Server Console"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6"
    >
      <div className="bg-[#FAF9F6] w-full max-w-5xl max-h-[90vh] rounded-xl border border-[#E4E0D8] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-5 bg-white border-b border-[#E4E0D8] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-5 h-5 text-[#9A4D1C]" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-[#9A4D1C]">
                Private Kitchen Inventory · Kyla Nel
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                Krummel Stock Take Server
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#6B645C] hover:text-[#1C1917] border border-[#E4E0D8] rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close stock take console"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E4E0D8] text-[#6B645C] hover:text-[#1C1917] hover:bg-[#F3F1EC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!token ? (
          <div className="p-8 sm:p-12 flex items-center justify-center">
            <form
              onSubmit={handleAuthSubmit}
              className="w-full max-w-md bg-white rounded-xl border border-[#E4E0D8] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-2.5 text-[#9A4D1C]">
                <Lock className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {authConfigured ? 'Baker Sign-In' : 'First-Run Baker Setup'}
                </span>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-1">
                  {authConfigured
                    ? 'Unlock Kitchen Stock Take'
                    : 'Set Your Baker Passcode'}
                </h3>
                <p className="text-sm text-[#6B645C]">
                  {authConfigured
                    ? 'Enter your Krummel baker passcode to manage pantry quantities and physical stock counts.'
                    : 'Create a private passcode (minimum 4 characters) to lock your stock take server before publishing.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="baker-passcode"
                  className="block text-xs font-medium text-[#44403C] mb-1.5"
                >
                  Baker Passcode
                </label>
                <input
                  id="baker-passcode"
                  type="password"
                  required
                  minLength={4}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6] focus:outline-none focus:border-[#9A4D1C]"
                />
              </div>

              {authError && (
                <p className="text-xs text-red-700 font-medium">{authError}</p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg transition-colors cursor-pointer"
              >
                {authConfigured ? 'Unlock Stock Take' : 'Save Passcode & Open Stock Take'}
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-[#E4E0D8] p-4">
                <p className="text-xs text-[#6B645C]">Tracked Stock Items</p>
                <p className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
                  {data?.summary.totalItems ?? 0}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-[#E4E0D8] p-4">
                <p className="text-xs text-[#6B645C]">At or Below Par Level</p>
                <p className="font-mono text-2xl font-semibold text-[#9A4D1C] tabular-nums mt-1">
                  {data?.summary.lowStockCount ?? 0} items
                </p>
              </div>
              <div className="bg-white rounded-xl border border-[#E4E0D8] p-4">
                <p className="text-xs text-[#6B645C]">Stock On-Hand Value (ZAR)</p>
                <p className="font-mono text-2xl font-semibold text-[#1C1917] tabular-nums mt-1">
                  R{(data?.summary.totalValueZar ?? 0).toLocaleString('en-ZA')}
                </p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-[#9A4D1C] text-white border-[#9A4D1C]'
                        : 'bg-white text-[#6B645C] border-[#E4E0D8] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {auditSavedMsg && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9A4D1C]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    {auditSavedMsg}
                  </span>
                )}

                {auditMode ? (
                  <>
                    <button
                      type="button"
                      onClick={handleSubmitAudit}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save Physical Count</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuditMode(false)}
                      className="px-3.5 py-2 text-xs font-medium text-[#6B645C] bg-white border border-[#E4E0D8] rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleAuditMode}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#E4E0D8] hover:border-[#9A4D1C] rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Run Physical Stock Take</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1C1917] hover:bg-[#292524] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Stock Item</span>
                </button>
              </div>
            </div>

            {actionError && (
              <p className="text-xs text-red-700 font-medium">{actionError}</p>
            )}

            {showAddForm && (
              <form
                onSubmit={handleAddItem}
                className="bg-white rounded-xl border border-[#E4E0D8] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Item Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Huletts Icing Sugar (500g)"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as StockCategory)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]"
                  >
                    <option value="Dry Mixes & Biscuits">Dry Mixes &amp; Biscuits</option>
                    <option value="Dairy & Cold">Dairy &amp; Cold</option>
                    <option value="Chocolate & Pantry">Chocolate &amp; Pantry</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    required
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    placeholder="packs, tubs, boxes"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Current Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Reorder Par Level
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={newPar}
                    onChange={(e) => setNewPar(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Unit Cost (ZAR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Supplier
                  </label>
                  <input
                    type="text"
                    value={newSupplier}
                    onChange={(e) => setNewSupplier(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E4E0D8] bg-[#FAF9F6]"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 text-xs font-medium text-[#6B645C] border border-[#E4E0D8] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-medium text-white bg-[#9A4D1C] hover:bg-[#7C3B12] rounded-lg cursor-pointer"
                  >
                    Save Item
                  </button>
                </div>
              </form>
            )}

            {/* Stock Table */}
            <div className="bg-white rounded-xl border border-[#E4E0D8] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E0D8] text-xs font-medium text-[#6B645C] bg-[#FAF9F6]">
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Par</th>
                    <th className="py-3 px-4 text-right">Unit Cost</th>
                    <th className="py-3 px-4 text-right">On Hand</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E0D8] text-sm">
                  {loading && !data ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#6B645C]">
                        Loading kitchen stock...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#6B645C]">
                        No stock items match this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => {
                      const isLow = item.quantity <= item.parLevel;
                      return (
                        <tr key={item.id} className="hover:bg-[#FAF9F6]">
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#1C1917]">{item.name}</p>
                            <p className="text-xs text-[#6B645C]">{item.supplier}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#6B645C]">
                            {item.category}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {isLow ? (
                              <span className="inline-flex items-center gap-1 font-medium text-[#9A4D1C]">
                                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Low Stock</span>
                              </span>
                            ) : (
                              <span className="text-[#44403C]">In Stock</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-[#6B645C] tabular-nums">
                            {item.parLevel} {item.unit}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-[#1C1917] tabular-nums">
                            R{item.unitCostZar}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {auditMode ? (
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={draftCounts[item.id] ?? String(item.quantity)}
                                onChange={(e) =>
                                  setDraftCounts((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                className="w-20 px-2 py-1 text-right font-mono text-sm rounded border border-[#9A4D1C] bg-[#FAF9F6] tabular-nums"
                              />
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjust(item, -1)}
                                  className="w-7 h-7 rounded border border-[#E4E0D8] bg-[#FAF9F6] hover:bg-[#F3F1EC] font-mono text-xs cursor-pointer"
                                  aria-label={`Use 1 ${item.name}`}
                                >
                                  -
                                </button>
                                <span className="font-mono text-xs font-semibold tabular-nums min-w-[64px] text-center">
                                  {item.quantity} {item.unit}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjust(item, 1)}
                                  className="w-7 h-7 rounded border border-[#E4E0D8] bg-[#FAF9F6] hover:bg-[#F3F1EC] font-mono text-xs cursor-pointer"
                                  aria-label={`Restock 1 ${item.name}`}
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`Delete ${item.name}`}
                              className="p-1.5 text-[#8C847B] hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Recent Stock Take Log */}
            {data && data.logs.length > 0 && (
              <div className="bg-white rounded-xl border border-[#E4E0D8] p-5">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                    Recent Stock Movements
                  </h3>
                  {data.lastStockTakeAt && (
                    <span className="text-xs text-[#6B645C]">
                      Last physical count:{' '}
                      {new Date(data.lastStockTakeAt).toLocaleString('en-ZA')}
                    </span>
                  )}
                </div>
                <ul className="divide-y divide-[#E4E0D8] text-xs">
                  {data.logs.slice(0, 8).map((log) => (
                    <li
                      key={log.id}
                      className="py-2 flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="text-[#1C1917] font-medium">
                        {log.itemName}{' '}
                        <span className="text-[#6B645C] font-normal">· {log.note}</span>
                      </span>
                      <span className="font-mono tabular-nums text-[#6B645C]">
                        {log.delta > 0 ? `+${log.delta}` : log.delta} → {log.resultingQty}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
