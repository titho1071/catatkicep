export type EntryKind = "income" | "expense" | "debt";
export type TransactionFilter = "all" | EntryKind;
export type TransactionDateFilter = "all" | "today" | "7d" | "30d";
export type ReportPeriod = "today" | "7d" | "30d";
export type PageName = "Dashboard" | "Transaksi" | "Utang pelanggan" | "Laporan";

export type EntryId = string | number;

export type Transaction = {
  id: EntryId;
  title: string;
  time: string;
  occurredAt?: string;
  amount: number;
  kind: EntryKind;
};

export type DebtStatus = "unpaid" | "paid";

export type Debt = {
  id: EntryId;
  name: string;
  note: string;
  amount: number;
  initialAmount?: number;
  status?: DebtStatus;
  settledAt?: string | null;
  initials: string;
};

export type Ledger = {
  transactions: Transaction[];
  debts: Debt[];
};

export type ShopSession = {
  ownerName: string;
  shopName: string;
  shopCategory: string;
  email: string;
};

export const pages: PageName[] = ["Dashboard", "Transaksi", "Utang pelanggan", "Laporan"];

export const pageRoutes: Record<PageName, string> = {
  Dashboard: "/dashboard",
  Transaksi: "/transaksi",
  "Utang pelanggan": "/utang",
  Laporan: "/laporan",
};

export function getPageFromPathname(pathname: string): PageName {
  if (pathname.startsWith("/transaksi")) return "Transaksi";
  if (pathname.startsWith("/utang")) return "Utang pelanggan";
  if (pathname.startsWith("/laporan")) return "Laporan";
  return "Dashboard";
}

export const pageSubtitles: Record<PageName, string> = {
  Dashboard: "Semua catatan tokomu, tanpa hitung-hitungan lagi.",
  Transaksi: "Uang masuk dan keluar hari ini.",
  "Utang pelanggan": "Catatan jelas, tidak ada yang terlewat.",
  Laporan: "Lihat pergerakan uang tokomu hari ini.",
};

export const openingBalance = 0;

export const defaultSession: ShopSession = {
  ownerName: "Pemilik",
  shopName: "Toko Saya",
  shopCategory: "Toko kelontong",
  email: "",
};

const transactionStorageKey = "catatkicep:transactions";
const debtStorageKey = "catatkicep:debts";
const sessionStorageKey = "catatkicep:session";

export function createEntryId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatTodayLabel(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortDateLabel(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "?";
  return cleaned
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function getLedgerTotals(
  transactions: Transaction[],
  debts: Debt[],
  baseBalance = openingBalance,
) {
  const income = transactions
    .filter((item) => item.kind === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expense = transactions
    .filter((item) => item.kind === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const outstanding = debts.reduce((sum, item) => sum + item.amount, 0);

  return { income, expense, outstanding, balance: baseBalance + income - expense };
}

export type ReportBucket = {
  label: string;
  income: number;
  expense: number;
  incomePct: number;
  expensePct: number;
  isCurrent: boolean;
};

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatAxisLabel(value: number): string {
  if (value <= 0) return "0";
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1).replace(".", ",")} jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} rb`;
  }
  return String(value);
}

export function matchesDateFilter(
  occurredAt: string | undefined,
  filter: TransactionDateFilter,
  referenceDate: Date | null,
): boolean {
  if (filter === "all" || !referenceDate) return true;
  if (!occurredAt) return filter === "today";

  const todayStart = startOfLocalDay(referenceDate);
  const dayMs = 24 * 60 * 60 * 1000;
  const days = filter === "today" ? 1 : filter === "7d" ? 7 : 30;
  const rangeStart = new Date(todayStart.getTime() - (days - 1) * dayMs);
  const rangeEnd = new Date(todayStart.getTime() + dayMs - 1);
  const dt = new Date(occurredAt);
  return dt >= rangeStart && dt <= rangeEnd;
}

export function buildTransactionsCsv(items: Transaction[]): string {
  const kindLabel: Record<EntryKind, string> = {
    income: "Penjualan",
    expense: "Pengeluaran",
    debt: "Utang",
  };

  const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const header = ["Waktu", "Tanggal", "Jenis", "Catatan", "Jumlah (Rp)"].join(",");
  const rows = items.map((item) => {
    const dateText = item.occurredAt
      ? new Intl.DateTimeFormat("id-ID", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(new Date(item.occurredAt))
      : "-";
    return [
      escapeCsv(item.time),
      escapeCsv(dateText),
      escapeCsv(kindLabel[item.kind]),
      escapeCsv(item.title),
      String(item.amount),
    ].join(",");
  });

  return `\uFEFF${[header, ...rows].join("\r\n")}`;
}

export function getReportSummary(
  transactions: Transaction[],
  period: ReportPeriod,
  referenceDate: Date | null,
) {
  const now = referenceDate ?? new Date(0);
  const todayStart = startOfLocalDay(now);
  const dayMs = 24 * 60 * 60 * 1000;

  const periodDays = period === "today" ? 1 : period === "7d" ? 7 : 30;
  const periodStart = new Date(todayStart.getTime() - (periodDays - 1) * dayMs);

  const inPeriod = transactions.filter((item) => {
    if (!item.occurredAt) return period === "today";
    const dt = new Date(item.occurredAt);
    return dt >= periodStart && dt <= new Date(todayStart.getTime() + dayMs - 1);
  });

  const income = inPeriod
    .filter((item) => item.kind === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expense = inPeriod
    .filter((item) => item.kind === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const rawBuckets: { label: string; income: number; expense: number; isCurrent: boolean }[] = [];

  if (period === "30d") {
    for (let w = 3; w >= 0; w--) {
      const bucketEnd = new Date(todayStart.getTime() - w * 7 * dayMs + dayMs - 1);
      const bucketStart = new Date(todayStart.getTime() - (w * 7 + 6) * dayMs);
      let bIncome = 0;
      let bExpense = 0;

      for (const item of transactions) {
        if (!item.occurredAt) continue;
        const dt = new Date(item.occurredAt);
        if (dt >= bucketStart && dt <= bucketEnd) {
          if (item.kind === "income") bIncome += item.amount;
          if (item.kind === "expense") bExpense += item.amount;
        }
      }

      rawBuckets.push({
        label: w === 0 ? "Mg ini" : `Mg -${w}`,
        income: bIncome,
        expense: bExpense,
        isCurrent: w === 0,
      });
    }
  } else {
    const weekdayFmt = new Intl.DateTimeFormat("id-ID", { weekday: "short" });
    for (let offset = 6; offset >= 0; offset--) {
      const dayStart = new Date(todayStart.getTime() - offset * dayMs);
      const dayEnd = new Date(dayStart.getTime() + dayMs - 1);
      let dIncome = 0;
      let dExpense = 0;

      for (const item of transactions) {
        const dt = item.occurredAt ? new Date(item.occurredAt) : todayStart;
        if (dt >= dayStart && dt <= dayEnd) {
          if (item.kind === "income") dIncome += item.amount;
          if (item.kind === "expense") dExpense += item.amount;
        }
      }

      rawBuckets.push({
        label: referenceDate ? weekdayFmt.format(dayStart).replace(".", "") : "-",
        income: dIncome,
        expense: dExpense,
        isCurrent: offset === 0,
      });
    }
  }

  const maxBucket = Math.max(
    ...rawBuckets.map((b) => Math.max(b.income, b.expense)),
    1,
  );
  const scaleTop = Math.ceil(maxBucket / 50_000) * 50_000 || 100_000;

  const buckets: ReportBucket[] = rawBuckets.map((b) => ({
    ...b,
    incomePct: b.income > 0 ? Math.max(8, Math.round((b.income / scaleTop) * 92)) : 0,
    expensePct: b.expense > 0 ? Math.max(8, Math.round((b.expense / scaleTop) * 92)) : 0,
  }));

  const yLabels = [
    formatAxisLabel(scaleTop),
    formatAxisLabel(Math.round((scaleTop * 2) / 3)),
    formatAxisLabel(Math.round(scaleTop / 3)),
    "0",
  ];

  return {
    income,
    expense,
    net: income - expense,
    buckets,
    yLabels,
  };
}

export function createEntry(kind: EntryKind, title: string, amount: number, customer = "") {
  const id = createEntryId();
  const now = new Date();
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
  const occurredAt = now.toISOString();

  if (kind !== "debt") {
    return {
      transaction: { id, title, time, occurredAt, amount, kind },
      debt: null,
    };
  }

  const name = customer || title;
  const initials = getInitials(name);

  return {
    transaction: { id, title: `Utang ${name} · ${title}`, time, occurredAt, amount, kind },
    debt: { id, name, note: `${title} · hari ini`, amount, initials },
  };
}

export function createDebtPayment(debt: Debt, paidAmount = debt.amount): Transaction {
  const isPartial = paidAmount < debt.amount;
  const now = new Date();
  return {
    id: createEntryId(),
    title: isPartial ? `Cicilan utang - ${debt.name}` : `Pembayaran utang - ${debt.name}`,
    time: new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(now),
    occurredAt: now.toISOString(),
    amount: paidAmount,
    kind: "income",
  };
}

export function readLedger(): Partial<Ledger> {
  const transactions = localStorage.getItem(transactionStorageKey);
  const debts = localStorage.getItem(debtStorageKey);

  return {
    ...(transactions ? { transactions: JSON.parse(transactions) as Transaction[] } : {}),
    ...(debts ? { debts: JSON.parse(debts) as Debt[] } : {}),
  };
}

export function writeLedger(ledger: Ledger) {
  localStorage.setItem(transactionStorageKey, JSON.stringify(ledger.transactions));
  localStorage.setItem(debtStorageKey, JSON.stringify(ledger.debts));
}

export function readSession(): ShopSession | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(sessionStorageKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ShopSession;
  } catch {
    return null;
  }
}

export function writeSession(session: ShopSession | null) {
  if (typeof window === "undefined") return;
  if (!session) {
    localStorage.removeItem(sessionStorageKey);
    return;
  }
  localStorage.setItem(sessionStorageKey, JSON.stringify(session));
}
