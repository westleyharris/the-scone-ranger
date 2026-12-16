"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { flavorNames } from "@/lib/content";
import {
  defaultTier,
  emptyCustomer,
  MIN_SCONES,
  normalizeScones,
  retailTiers,
  type Customer,
  type OrderLine,
  type OrderMode,
} from "@/lib/order";

const STORAGE_KEY = "scone-ranger-slip-v2";

type Stored = {
  mode: OrderMode;
  lines: OrderLine[];
  customer: Customer;
};

const serverSnapshot: Stored = {
  mode: "retail",
  lines: [],
  customer: emptyCustomer,
};

let snapshot: Stored = serverSnapshot;
let clientReady = false;
const listeners = new Set<() => void>();

function lineKey(name: string, tier: string) {
  return `${name}::${tier}`;
}

function mergeLines(lines: OrderLine[]): OrderLine[] {
  const merged: OrderLine[] = [];
  for (const line of lines) {
    const index = merged.findIndex((item) => item.key === line.key);
    if (index === -1) merged.push({ ...line });
    else {
      const existing = merged[index];
      merged[index] = { ...existing, scones: existing.scones + line.scones };
    }
  }
  return merged;
}

const menu: readonly string[] = flavorNames;

/** Flavors renamed since some saved slips were written. */
const renamed: Record<string, string> = {
  "Egg Nog (Seasonal)": "Egg Nog",
  "Lemon Huckleberry": "Huckleberry Lemonade",
};

function sanitize(value: unknown): Stored {
  if (!value || typeof value !== "object") return serverSnapshot;
  const parsed = value as Partial<Stored>;
  const mode = parsed.mode === "wholesale" ? "wholesale" : "retail";
  const lines = Array.isArray(parsed.lines)
    ? parsed.lines.flatMap((line) => {
        if (!line || typeof line.name !== "string" || typeof line.tier !== "string") return [];
        const saved = line as OrderLine & { dozens?: number };
        const raw = Number(
          saved.scones ?? (typeof saved.dozens === "number" ? saved.dozens * 12 : NaN),
        );
        const scones = normalizeScones(raw);
        if (!Number.isFinite(raw) || raw < MIN_SCONES) return [];
        const name = renamed[line.name] ?? line.name;
        if (!menu.includes(name)) return [];
        const tier = retailTiers.some((item) => item.id === line.tier) ? line.tier : defaultTier(name);
        return [{ name, tier, scones, key: lineKey(name, tier) }];
      })
    : [];
  const customer = { ...emptyCustomer, ...(parsed.customer ?? {}) };
  if (customer.fulfillment !== "delivery") customer.fulfillment = "pickup";
  if (typeof customer.neededBy !== "string") customer.neededBy = "";
  return { mode, lines: mergeLines(lines), customer };
}

function readStorage(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return serverSnapshot;
    return sanitize(JSON.parse(raw));
  } catch {
    return serverSnapshot;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return clientReady ? snapshot : serverSnapshot;
}

function getServerSnapshot() {
  return serverSnapshot;
}

function write(next: Stored) {
  snapshot = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

type OrderContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  mode: OrderMode;
  setMode: (mode: OrderMode) => void;
  lines: OrderLine[];
  customer: Customer;
  setCustomer: (patch: Partial<Customer>) => void;
  /** Adds 6 of a flavor. Opens the slip drawer unless `reveal` is false (the slip is already on screen). */
  addFlavor: (name: string, options?: { reveal?: boolean }) => void;
  setScones: (key: string, scones: number) => void;
  setTier: (key: string, tier: string) => void;
  removeLine: (key: string) => void;
  clear: () => void;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    clientReady = true;
    snapshot = readStorage();
    listeners.forEach((listener) => listener());
  }, []);

  const value = useMemo<OrderContextValue>(
    () => ({
      open,
      setOpen,
      mode: stored.mode,
      lines: stored.lines,
      customer: stored.customer,
      setMode: (mode) => write({ ...stored, mode }),
      setCustomer: (patch) => write({ ...stored, customer: { ...stored.customer, ...patch } }),
      addFlavor: (name, options) => {
        const tier = defaultTier(name);
        const key = lineKey(name, tier);
        const existing = stored.lines.find((line) => line.key === key);
        const lines = existing
          ? stored.lines.map((line) =>
              line.key === key ? { ...line, scones: line.scones + MIN_SCONES } : line,
            )
          : [...stored.lines, { key, name, tier, scones: MIN_SCONES }];
        write({ ...stored, lines });
        if (options?.reveal !== false) setOpen(true);
      },
      setScones: (key, scones) => {
        write({
          ...stored,
          lines: stored.lines.map((line) =>
            line.key === key ? { ...line, scones: normalizeScones(scones) } : line,
          ),
        });
      },
      setTier: (key, tier) => {
        write({
          ...stored,
          lines: mergeLines(
            stored.lines.map((line) =>
              line.key === key ? { ...line, tier, key: lineKey(line.name, tier) } : line,
            ),
          ),
        });
      },
      removeLine: (key) =>
        write({ ...stored, lines: stored.lines.filter((line) => line.key !== key) }),
      clear: () => write({ ...stored, lines: [] }),
    }),
    [open, stored],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (!context) throw new Error("useOrder must be used within OrderProvider");
  return context;
}
